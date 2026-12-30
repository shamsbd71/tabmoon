// Helpers for Tabmoon's own pages.

export function send(type, data = {}) {
  return chrome.runtime.sendMessage({ type, ...data });
}

export const LOGO_SVG = `<svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
  <rect x="3" y="8" width="26" height="19" rx="4" fill="#1D4FD8"/>
  <path d="M7 8V6.5A2.5 2.5 0 0 1 9.5 4h6A2.5 2.5 0 0 1 18 6.5V8" fill="#1D4FD8"/>
  <path d="M19.5 13.2a4.6 4.6 0 1 0 3.3 7.6 5.3 5.3 0 0 1-3.3-7.6z" fill="#FFFFFF"/></svg>`;

export function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) node.append(kid);
  return node;
}

export function timeAgo(ts, now = Date.now()) {
  const s = Math.round((now - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60);
  if (h < 24) return h + ' h ago';
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : d + ' days ago';
}
