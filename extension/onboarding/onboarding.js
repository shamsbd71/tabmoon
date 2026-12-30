import { send, el, LOGO_SVG } from '../shared/page.js';
import { formatBytes, formatGB } from '../lib/memory.js';
import { friendlyList } from '../lib/sites.js';
import { GB } from '../lib/config.js';

const ORDER = ['hello', 'goal', 'awake', 'heavy', 'ready'];
const QUESTIONS = ['goal', 'awake', 'heavy'];
const COLORS = ['#D93025', '#4A154B', '#00832D', '#1DB954', '#128C7E', '#1A73E8', '#15181E', '#A259FF', '#0052CC', '#10A37F', '#5865F2', '#0079BF'];

const state = {
  info: null,
  goal: 1, // index into the limit options: 0 fast, 1 a bit of both, 2 tabs ready
  sites: new Map(), // site -> picked
  heavy: 'ask',
  undoId: null,
};

const $ = (id) => document.getElementById(id);

// ---------- Navigation ----------

function show(name) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.dataset.screen !== name;
  const q = QUESTIONS.indexOf(name);
  const dots = document.querySelector('.dots');
  dots.classList.toggle('on', q >= 0);
  [...dots.children].forEach((d, i) => d.classList.toggle('on', i <= q));
  $('skip').hidden = q < 0;
  const screen = document.querySelector(`[data-screen="${name}"]`);
  const focus = screen.querySelector('.title');
  if (focus) {
    focus.setAttribute('tabindex', '-1');
    focus.focus({ preventScroll: true });
  }
  if (name === 'ready') finish();
}

let current = 'hello';
function next() {
  current = ORDER[ORDER.indexOf(current) + 1];
  show(current);
}

for (const b of document.querySelectorAll('[data-next]')) b.addEventListener('click', next);
// Skip keeps the answers already picked.
$('skip').addEventListener('click', () => {
  current = 'ready';
  show('ready');
});

// ---------- Screens ----------

function renderHello() {
  $('logo').innerHTML = LOGO_SVG + '<span>Tabmoon</span>';
  const more = state.info ? Math.max(0, state.info.tabCount - 4) : 0;
  const rows = [
    ['Inbox – Gmail', '#D93025', false],
    ['Trip ideas – Notion', '#9AA1AD', true],
    ['Q1 budget – Sheets', '#9AA1AD', true],
    ['Design review – Figma', '#A259FF', false],
  ];
  const box = $('helloTabs');
  box.replaceChildren(
    ...rows.map(([name, color, asleep]) =>
      el('div', { class: 't' + (asleep ? ' asleep' : '') }, el('i', { style: `background:${color}` }), name, asleep ? el('span', { class: 'mark', text: '☽ asleep' }) : null),
    ),
    more ? el('div', { class: 't asleep', text: `+ ${more} more, all kept` }) : null,
  );
}

function radio(container, items, selected, onPick) {
  container.replaceChildren(
    ...items.map((it, i) =>
      el(
        'button',
        { class: 'opt', role: 'radio', 'aria-checked': String(i === selected), onclick: () => onPick(i) },
        el('span', { class: 'icon', style: `background:${it.tint}`, text: it.icon }),
        el('span', { class: 'text' }, el('b', {}, it.title, it.rec ? el('span', { class: 'rec', text: 'Recommended' }) : null), el('span', { class: 'sub', text: it.sub })),
        el('span', { class: 'ring' }),
      ),
    ),
  );
}

function renderGoal() {
  const opts = state.info ? state.info.options : [4, 6, 8];
  if (state.info) {
    const gb = Math.round(state.info.capacity / GB);
    const who = state.info.platform === 'mac' ? 'Your Mac' : 'Your computer';
    $('ramLine').textContent = `${who} has ${gb} GB of memory.`;
  }
  radio(
    $('goalOptions'),
    [
      { icon: '⚡', tint: '#FFF1DC', title: 'A fast computer', sub: `Tabs sleep sooner. Browser stays under ${formatGB(opts[0])}.` },
      { icon: '⚖️', tint: '#E3EBFF', title: 'A bit of both', sub: `Browser stays under ${formatGB(opts[1])}.`, rec: true },
      { icon: '🗂️', tint: '#E3F4EA', title: 'Tabs ready to use', sub: `Fewer reloads. Browser stays under ${formatGB(opts[2])}.` },
    ],
    state.goal,
    (i) => {
      state.goal = i;
      renderGoal();
    },
  );
}

function renderAwake() {
  const chips = [...state.sites.entries()];
  const box = $('chips');
  if (!chips.length) {
    $('awakeLead').textContent = 'You can add sites any time in Settings.';
    box.replaceChildren(el('p', { class: 'empty', text: 'No websites are open right now.' }));
  } else {
    box.replaceChildren(
      ...chips.map(([site, c], i) =>
        el(
          'button',
          {
            class: 'chip',
            'aria-pressed': String(c.picked),
            title: site,
            onclick: () => {
              c.picked = !c.picked;
              renderAwake();
            },
          },
          el('span', { class: 'letter', style: `background:${COLORS[i % COLORS.length]}`, text: c.label[0].toUpperCase() }),
          el('span', { class: 'name', text: c.label }),
          el('span', { class: 'mark', text: c.picked ? '✓' : '+' }),
        ),
      ),
    );
  }
  const n = chips.filter(([, c]) => c.picked).length;
  $('awakeNext').textContent = n ? `Continue · ${n} always awake` : 'Continue';
}

function renderHeavy() {
  const items = [
    { id: 'ask', icon: '🙋', tint: '#E3EBFF', title: 'Ask me', sub: 'A small card: Refresh it, or Not now.', rec: true },
    { id: 'auto', icon: '✨', tint: '#FFF1DC', title: 'Just fix it', sub: 'It refreshes or sleeps the tab by itself. You can undo.' },
  ];
  radio(
    $('heavyOptions'),
    items,
    items.findIndex((x) => x.id === state.heavy),
    (i) => {
      state.heavy = items[i].id;
      renderHeavy();
    },
  );
}

// ---------- Finish ----------

let finished = false;
async function finish() {
  if (finished) return;
  finished = true;
  await infoReady;
  const opts = state.info ? state.info.options : [4, 6, 8];
  const limitGB = opts[state.goal];
  const picked = [...state.sites.entries()].filter(([, c]) => c.picked);
  const r = await send('onbFinish', { limitGB, awakeSites: picked.map(([s]) => s), heavyMode: state.heavy });

  const done = [];
  if (r.tabCount) done.push(`All ${r.tabCount} tabs saved${r.windowCount > 1 ? `, in ${r.windowCount} windows` : ''}`);
  done.push(`Browser stays under ${formatGB(limitGB)}`);
  if (picked.length) {
    const names = picked.map(([, c]) => c.label);
    done.push(`${friendlyList(names)} ${names.length === 1 ? 'stays' : 'stay'} awake`);
  }
  $('doneList').replaceChildren(...done.map((t) => el('li', { text: t })));

  if (r.staleCount > 0) {
    $('offerCount').textContent = `${r.staleCount} tab${r.staleCount === 1 ? ' hasn’t' : 's haven’t'} been used in 2+ days`;
    $('offerBytes').textContent = '≈ ' + formatBytes(r.staleBytes);
    $('offer').hidden = false;
    $('offerButtons').hidden = false;
  } else {
    $('nothing').textContent = `Tabs you stop using will sleep when the browser nears ${formatGB(limitGB)}.`;
    $('nothing').hidden = false;
    $('close').hidden = false;
  }
}

$('sleepNow').addEventListener('click', async () => {
  $('sleepNow').disabled = true;
  const r = await send('sleepStale');
  $('offer').hidden = true;
  $('offerButtons').hidden = true;
  $('close').hidden = false;
  if (!r.count) {
    $('nothing').textContent = 'Those tabs are in use now, so they stay awake.';
    $('nothing').hidden = false;
    return;
  }
  state.undoId = r.undoId;
  $('sleptLine').textContent = `Slept ${r.count} tab${r.count === 1 ? '' : 's'}. Freed about ${formatBytes(r.freed)}.`;
  $('sleptSub').textContent = `Your browser now uses about ${formatBytes(r.total)} of ${formatBytes(r.limitBytes)}.`;
  $('slept').hidden = false;
});

$('notNow').addEventListener('click', () => {
  $('offerButtons').hidden = true;
  $('offer').hidden = true;
  $('nothing').textContent = 'They’ll sleep on their own when the browser needs the memory.';
  $('nothing').hidden = false;
  $('close').hidden = false;
});

$('undo').addEventListener('click', async () => {
  if (!state.undoId) return;
  await send('undo', { id: state.undoId });
  state.undoId = null;
  $('sleptLine').textContent = 'Undone. Those tabs are waking up.';
  $('sleptSub').textContent = '';
  $('undo').hidden = true;
});

$('close').addEventListener('click', () => send('closeMe'));

// ---------- Start ----------

renderHello();
renderGoal();
renderHeavy();
renderAwake();

const infoReady = send('onbInfo').then((info) => {
  if (!info || info.error) return;
  state.info = info;
  for (const c of info.chips) state.sites.set(c.site, { label: c.label, picked: c.picked });
  renderHello();
  renderGoal();
  renderAwake();
}).catch(() => {});
