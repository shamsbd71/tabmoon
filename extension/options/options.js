import { send, el, LOGO_SVG, timeAgo } from '../shared/page.js';
import { formatGB } from '../lib/memory.js';
import { cleanSite, siteOf } from '../lib/sites.js';
import { GB } from '../lib/config.js';
import { getSettings, listBackups, getBackup } from '../lib/store.js';

const $ = (id) => document.getElementById(id);
$('logo').innerHTML = LOGO_SVG + '<span>Tabmoon</span>';

// ---------- Sections ----------

function route() {
  const backups = location.hash === '#backups';
  $('settingsView').hidden = backups;
  $('backupsView').hidden = !backups;
  $(backups ? 'navBackups' : 'navSettings').setAttribute('aria-current', 'page');
  $(backups ? 'navSettings' : 'navBackups').removeAttribute('aria-current');
  if (backups) renderBackups();
}
window.addEventListener('hashchange', route);

// ---------- Settings ----------

let settings = null;
let info = null;

async function save(patch) {
  settings = await send('saveSettings', { patch });
  $('saved').textContent = 'Saved.';
  setTimeout(() => ($('saved').textContent = ''), 1500);
  renderSettings();
}

function seg(container, items, current, onPick) {
  container.replaceChildren(
    ...items.map((it) =>
      el('button', { role: 'radio', 'aria-checked': String(it.value === current), onclick: () => onPick(it.value) }, el('b', { text: it.title }), it.sub ? el('span', { text: it.sub }) : null),
    ),
  );
}

function renderSettings() {
  if (!settings || !info) return;
  $('ramLine').textContent = `This computer has ${Math.round(info.capacity / GB)} GB of memory. When the browser goes over the limit, the heaviest tab you aren’t using goes to sleep first.`;
  const opts = [...new Set([...info.options, settings.limitGB])].sort((a, b) => a - b);
  const names = { [info.options[0]]: 'Fast computer', [info.options[1]]: 'A bit of both', [info.options[2]]: 'Tabs ready' };
  seg($('limit'), opts.map((v) => ({ value: v, title: formatGB(v), sub: names[v] || 'Your choice' })), settings.limitGB, (v) => save({ limitGB: v }));
  seg(
    $('heavy'),
    [
      { value: 'ask', title: 'Ask me', sub: 'A small card: Refresh it, or Not now' },
      { value: 'auto', title: 'Just fix it', sub: 'Refresh or sleep it. You can undo' },
    ],
    settings.heavyMode,
    (v) => save({ heavyMode: v }),
  );
  const box = $('sites');
  box.replaceChildren(
    ...settings.awakeSites.map((s) =>
      el('span', { class: 'site' }, s, el('button', { 'aria-label': 'Remove ' + s, title: 'Remove', text: '×', onclick: () => save({ awakeSites: settings.awakeSites.filter((x) => x !== s) }) })),
    ),
  );
  if (!settings.awakeSites.length) box.append(el('span', { class: 'muted small', text: 'None yet.' }));
}

$('addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const site = cleanSite($('addSite').value);
  $('addSite').value = '';
  if (!site || settings.awakeSites.includes(site)) return;
  save({ awakeSites: [...settings.awakeSites, site], learnBlock: settings.learnBlock.filter((x) => x !== site) });
});

// ---------- Backups ----------

function whenText(ts) {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date(Date.now() - 864e5);
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === today.toDateString()) return `Today ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday ${time}`;
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' }) + ' ' + time;
}

function tabLinks(tabs) {
  return el(
    'ul',
    { class: 'tablist' },
    tabs.map((t) => el('li', {}, el('a', { href: t.url, target: '_blank', rel: 'noopener', title: t.url }, t.title || t.url, ' ', el('span', { class: 'host', text: siteOf(t.url) })))),
  );
}

function status(text, err = false) {
  $('backupStatus').textContent = text;
  $('backupStatus').classList.toggle('err', err);
}

async function renderBackups() {
  const list = await listBackups();
  $('points').replaceChildren(
    ...list.map((b) => {
      const li = el('li', { class: 'point' });
      const details = el('div', { hidden: true });
      const toggle = el('button', {
        class: 'link small',
        text: 'Show tabs',
        onclick: async () => {
          if (details.hidden && !details.childElementCount) {
            const snap = await getBackup(b.ts);
            if (snap) {
              details.append(
                ...snap.windows.map((w, i) =>
                  el(
                    'div',
                    { class: 'win' },
                    el('div', { class: 'line' }, el('span', { class: 'grow', text: `Window ${i + 1} · ${w.tabs.length} tabs` }), el('button', { class: 'link small', text: 'Open this window', onclick: () => restore(b.ts, i) })),
                    tabLinks(w.tabs),
                  ),
                ),
              );
            }
          }
          details.hidden = !details.hidden;
          toggle.textContent = details.hidden ? 'Show tabs' : 'Hide tabs';
        },
      });
      li.append(
        el(
          'div',
          { class: 'line' },
          el('span', { class: 'when', text: whenText(b.ts) }),
          b.source ? el('span', { class: 'src', text: 'Imported' }) : null,
          el('span', { class: 'meta grow', text: `${b.tabs} tabs${b.windows > 1 ? ` in ${b.windows} windows` : ''}` }),
          toggle,
          el('button', { class: 'btn btn-soft', style: 'padding:6px 12px;font-size:13px', text: 'Open all', onclick: () => restore(b.ts) }),
        ),
        details,
      );
      return li;
    }),
  );
  if (!list.length) $('points').append(el('li', { class: 'point muted', text: 'No backups yet. The first one is made within 5 minutes.' }));
}

async function restore(ts, windowIndex) {
  status('Opening… tabs open asleep, so this stays light.');
  const r = await send('restore', { ts, windowIndex });
  status(r.ok ? `Opened ${r.opened} tabs.` : 'That backup could not be opened.', !r.ok);
}

$('backupNow').addEventListener('click', async () => {
  const r = await send('backupNow');
  status(r.ok ? 'Backed up.' : 'Nothing to back up.');
  renderBackups();
});

$('export').addEventListener('click', async () => {
  const list = await listBackups();
  const backups = [];
  for (const b of list) {
    const snap = await getBackup(b.ts);
    if (snap) backups.push(snap);
  }
  const data = { app: 'Tabmoon', format: 1, exportedAt: new Date().toISOString(), backups };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  const a = el('a', { href: url, download: `tabmoon-backup-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  status(`Exported ${backups.length} backups.`);
});

$('importFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const r = await send('importBackups', { text: await file.text() });
  if (r.count) status(`Imported ${r.count} backup${r.count === 1 ? '' : 's'} with ${r.tabs} tabs.`);
  else status('No tabs found in that file.', true);
  renderBackups();
});

let findTimer = 0;
$('find').addEventListener('input', () => {
  clearTimeout(findTimer);
  findTimer = setTimeout(find, 150);
});

async function find() {
  const q = $('find').value.trim().toLowerCase();
  if (!q) {
    $('found').replaceChildren();
    $('points').hidden = false;
    return;
  }
  const seen = new Map();
  for (const b of await listBackups()) {
    const snap = await getBackup(b.ts);
    if (!snap) continue;
    for (const w of snap.windows) {
      for (const t of w.tabs) {
        if (seen.has(t.url)) continue;
        if ((t.title || '').toLowerCase().includes(q) || t.url.toLowerCase().includes(q)) seen.set(t.url, t);
      }
    }
    if (seen.size >= 200) break;
  }
  $('points').hidden = true;
  $('found').replaceChildren(seen.size ? tabLinks([...seen.values()]) : el('p', { class: 'muted', text: 'No tab matches.' }));
}

// ---------- Start ----------

(async () => {
  [settings, info] = await Promise.all([getSettings(), send('memoryInfo')]);
  renderSettings();
  route();
})();
