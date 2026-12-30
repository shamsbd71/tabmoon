import { send, el, LOGO_SVG, timeAgo } from '../shared/page.js';
import { formatBytes } from '../lib/memory.js';

const $ = (id) => document.getElementById(id);
$('logo').innerHTML = LOGO_SVG + '<span>Tabmoon</span>';

let freedUndoId = null;

async function render() {
  const s = await send('status');
  if (!s || s.error) return;
  $('used').textContent = formatBytes(s.total);
  $('of').textContent = 'of ' + formatBytes(s.limitBytes);
  const pct = Math.min(100, (s.total / s.limitBytes) * 100);
  $('bar').firstElementChild.style.width = pct + '%';
  $('bar').classList.toggle('near', pct >= 90);
  $('bar').setAttribute('role', 'img');
  $('bar').setAttribute('aria-label', `About ${formatBytes(s.total)} used of a ${formatBytes(s.limitBytes)} limit`);
  $('counts').textContent = `${s.awake} awake · ${s.asleep} asleep`;
  $('free').disabled = s.canSleep === 0;
  $('free').textContent = s.canSleep === 0 ? 'Nothing to sleep right now' : 'Free memory';

  const items = s.log.map((e) =>
    el(
      'li',
      { class: (e.by === 'auto' || e.kind === 'learn' ? 'auto' : '') + (e.undone ? ' undone' : '') },
      el('span', { class: 'text' }, e.text, ' ', el('span', { class: 'when', text: '· ' + timeAgo(e.ts) })),
      !e.undone && e.kind !== 'refresh'
        ? el('button', {
            class: 'link small',
            text: 'Undo',
            onclick: async () => {
              await send('undo', { id: e.id });
              render();
            },
          })
        : null,
    ),
  );
  $('recent').replaceChildren(...items);
  $('recentBox').hidden = !items.length;
  $('backupLine').textContent = s.lastBackup ? `· saved ${timeAgo(s.lastBackup.ts)}` : '';
}

$('free').addEventListener('click', async () => {
  $('free').disabled = true;
  const r = await send('free');
  if (r.count) {
    freedUndoId = r.undoId;
    $('freedText').textContent = `Freed about ${formatBytes(r.freed)}`;
    $('freed').hidden = false;
    $('free').hidden = true;
  }
  render();
});

$('freedUndo').addEventListener('click', async () => {
  if (freedUndoId) await send('undo', { id: freedUndoId });
  freedUndoId = null;
  $('freed').hidden = true;
  $('free').hidden = false;
  render();
});

$('settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
$('backups').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('options/options.html#backups') });
  window.close();
});

render();
