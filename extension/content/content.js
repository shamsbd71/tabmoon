// Tabmoon content script. It stays idle until the background asks something. It:
// - reports this page's JavaScript heap (an estimate of its memory) and whether you're typing,
// - shows the heavy-tab card and the one-line messages with Undo,
// - keeps a video's place when the page is refreshed.
// It never reads page text and sends nothing anywhere except to Tabmoon's own background.
(() => {
  // After an update, the old copy of this script is cut off from Tabmoon but can still be in the page.
  // Ask on a DOM event: a live copy answers, an old one cleans up and stays quiet.
  const PING = '__tabmoon_ping';
  const ALIVE = 'data-tabmoon-alive';
  const html = document.documentElement;
  html.removeAttribute(ALIVE);
  document.dispatchEvent(new Event(PING));
  if (html.hasAttribute(ALIVE)) {
    html.removeAttribute(ALIVE);
    return;
  }
  const life = new AbortController();
  const on = { capture: true, signal: life.signal };
  document.addEventListener(
    PING,
    () => {
      let alive = false;
      try {
        alive = !!chrome.runtime.id;
      } catch {
        alive = false;
      }
      if (alive) html.setAttribute(ALIVE, '1');
      else {
        life.abort();
        if (host) remove(host);
      }
    },
    on,
  );

  const RESUME_KEY = '__tabmoon_resume';

  // ---------- Typing ----------
  // A tab with something typed and not sent is never put to sleep.
  const edited = new Set();
  let lastDirty = false;

  function isField(el) {
    if (!el || !el.tagName) return false;
    if (el.isContentEditable) return true;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName !== 'INPUT') return false;
    const type = (el.type || 'text').toLowerCase();
    return !['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'color', 'file', 'hidden', 'image', 'search'].includes(type);
  }

  function hasText(el) {
    if (!el.isConnected) return false;
    if (el.isContentEditable) return (el.textContent || '').trim().length > 0;
    return String(el.value || '').trim().length > 0;
  }

  function isDirty() {
    for (const el of edited) if (!hasText(el)) edited.delete(el);
    return edited.size > 0;
  }

  function reportDirty() {
    const d = isDirty();
    if (d !== lastDirty) {
      lastDirty = d;
      chrome.runtime.sendMessage({ type: 'dirty', value: d }).catch(() => {});
    }
  }

  document.addEventListener(
    'input',
    (e) => {
      const el = e.composedPath ? e.composedPath()[0] : e.target;
      if (isField(el)) {
        edited.add(el);
        reportDirty();
      }
    },
    on,
  );
  document.addEventListener(
    'submit',
    (e) => {
      for (const el of [...edited]) if (e.target.contains(el)) edited.delete(el);
      setTimeout(reportDirty, 0);
    },
    on,
  );

  function heap() {
    const m = performance.memory;
    return m && m.usedJSHeapSize ? m.usedJSHeapSize : 0;
  }

  // ---------- Small UI (in a closed shadow root, so the page can't style or read it) ----------

  let host = null;
  let root = null;
  function ui() {
    if (root && host.isConnected) return root;
    host = document.createElement('tabmoon-ui');
    host.style.cssText = 'all: initial; position: fixed; z-index: 2147483647; inset: auto 0 0 auto;';
    root = host.attachShadow({ mode: 'closed' });
    root.innerHTML = `<style>
      :host { all: initial; }
      * { box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
      .toast, .card { position: fixed; color: #15181E; background: #FFFFFF; border-radius: 12px;
        box-shadow: 0 8px 28px rgba(16, 24, 40, .22), 0 0 0 1px rgba(16, 24, 40, .06); }
      .toast { left: 16px; bottom: 16px; max-width: 520px; display: flex; gap: 14px; align-items: center;
        padding: 11px 12px 11px 14px; font-size: 13.5px; line-height: 1.35; background: #15181E; color: #FFFFFF; }
      .toast .moon { color: #FFB45C; }
      .card { right: 16px; bottom: 16px; width: 320px; padding: 16px; font-size: 14px; }
      .card h1 { font-size: 15.5px; margin: 0 0 4px; font-weight: 650; }
      .card p { margin: 0 0 14px; color: #4A5261; line-height: 1.4; font-size: 13.5px; }
      .row { display: flex; gap: 8px; }
      button { font: inherit; font-size: 13.5px; font-weight: 600; border: 0; border-radius: 8px; padding: 8px 12px; cursor: pointer; }
      .primary { background: #1D4FD8; color: #FFFFFF; }
      .primary:hover { background: #1A45BE; }
      .ghost { background: #EEF2FB; color: #15181E; }
      .link { background: none; color: #9DB8FF; padding: 4px 6px; }
      button:focus-visible { outline: 2px solid #1D4FD8; outline-offset: 2px; }
      .brand { font-size: 11.5px; color: #6B7280; margin-bottom: 8px; }
      @media (prefers-reduced-motion: no-preference) {
        .toast, .card { animation: rise .18s ease-out; }
        @keyframes rise { from { transform: translateY(8px); opacity: 0; } }
      }
    </style>`;
    (document.body || document.documentElement).appendChild(host);
    return root;
  }

  function remove(el) {
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  let toastEl = null;
  let toastTimer = 0;
  function toast(text, undoId) {
    const r = ui();
    remove(toastEl);
    clearTimeout(toastTimer);
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    const span = document.createElement('span');
    const moon = document.createElement('span');
    moon.className = 'moon';
    moon.textContent = '☽ ';
    span.append(moon, text);
    toastEl.append(span);
    if (undoId) {
      const b = document.createElement('button');
      b.className = 'link';
      b.textContent = 'Undo';
      b.onclick = async () => {
        await chrome.runtime.sendMessage({ type: 'undo', id: undoId }).catch(() => {});
        span.textContent = 'Undone.';
        b.remove();
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => remove(toastEl), 2500);
      };
      toastEl.append(b);
    }
    r.append(toastEl);
    toastTimer = setTimeout(() => remove(toastEl), 9000);
  }

  // ---------- Video place ----------

  function mainVideo() {
    const vids = [...document.querySelectorAll('video')].filter((v) => v.currentTime > 1 && v.duration > 0);
    vids.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight);
    return vids[0] || null;
  }

  function clock(sec) {
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = String(sec % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
  }

  function gb(bytes) {
    return bytes >= 0.95 * 1024 ** 3 ? (bytes / 1024 ** 3).toFixed(1) + ' GB' : Math.round(bytes / 1024 ** 2) + ' MB';
  }

  function refreshPage(bytes) {
    const v = mainVideo();
    try {
      sessionStorage.setItem(
        RESUME_KEY,
        JSON.stringify({ href: location.href, t: v ? v.currentTime : 0, note: `Refreshed. It was using about ${gb(bytes)}.` }),
      );
    } catch {
      // Some pages block storage. The refresh still frees the memory.
    }
    location.reload();
  }

  function resumeAfterRefresh() {
    let data = null;
    try {
      data = JSON.parse(sessionStorage.getItem(RESUME_KEY) || 'null');
      sessionStorage.removeItem(RESUME_KEY);
    } catch {
      return;
    }
    if (!data || data.href !== location.href) return;
    if (data.note) setTimeout(() => toast(data.note), 1200);
    if (!(data.t > 1)) return;
    const until = Date.now() + 20000;
    const tryIt = () => {
      const v = [...document.querySelectorAll('video')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
      if (v && v.readyState >= 1) {
        v.currentTime = data.t;
        return;
      }
      if (Date.now() < until) setTimeout(tryIt, 500);
    };
    tryIt();
  }

  // ---------- Heavy-tab card ----------

  let cardEl = null;
  let cardDismissed = false;

  // Never interrupt: no card while you type, watch full screen, or the tab is hidden.
  function busy() {
    return document.hidden || !!document.fullscreenElement || isDirty();
  }

  function card(bytes) {
    if (cardDismissed || busy()) return false;
    if (cardEl && cardEl.isConnected) return true;
    const r = ui();
    const v = mainVideo();
    cardEl = document.createElement('div');
    cardEl.className = 'card';
    cardEl.setAttribute('role', 'dialog');
    cardEl.setAttribute('aria-label', 'Heavy tab');
    cardEl.innerHTML = `<div class="brand">☽ Tabmoon</div><h1></h1><p></p>
      <div class="row"><button class="primary" data-a="refresh">Refresh it</button><button class="ghost" data-a="later">Not now</button></div>`;
    cardEl.querySelector('h1').textContent = `This tab is using about ${gb(bytes)}`;
    cardEl.querySelector('p').textContent = v
      ? `Refreshing frees most of it. Your video picks up at ${clock(v.currentTime)}.`
      : 'Refreshing frees most of it and keeps your place.';
    cardEl.querySelector('[data-a="refresh"]').onclick = async () => {
      await chrome.runtime.sendMessage({ type: 'refreshed', bytes }).catch(() => {});
      refreshPage(bytes);
    };
    cardEl.querySelector('[data-a="later"]').onclick = () => {
      cardDismissed = true;
      remove(cardEl);
      chrome.runtime.sendMessage({ type: 'notNow' }).catch(() => {});
    };
    r.append(cardEl);
    return true;
  }

  // ---------- Messages from the background ----------

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    switch (msg.type) {
      case 'measure':
        reply({ heap: heap(), dirty: isDirty() });
        return;
      case 'toast':
        toast(msg.text, msg.undoId);
        reply({ ok: true });
        return;
      case 'card':
        reply({ ok: card(msg.bytes) });
        return;
      case 'refresh':
        if (busy()) {
          reply({ ok: false });
          return;
        }
        reply({ ok: true });
        setTimeout(() => refreshPage(msg.bytes), 50);
        return;
      default:
        reply({});
    }
  });

  resumeAfterRefresh();
})();
