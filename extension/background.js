// Tabmoon background worker. It wakes up on a timer and on tab events, measures, and puts tabs to
// sleep with the browser's own tab sleeping (chrome.tabs.discard), so sleeping tabs stay in the tab
// bar and survive even if Tabmoon is removed.

import { NAME, GB, CHECK_MINUTES, BACKUP_MINUTES, SNOOZE_MS } from './lib/config.js';
import { siteOf, isWebUrl, suggestSites } from './lib/sites.js';
import { estimateTabs, browserTotal, limitOptions, formatBytes, badgeText, isAsleep } from './lib/memory.js';
import { sleepOrder, bytesToFree, planSleep, staleTabs, heavyTabs, heavyAction, limitBytesOf } from './lib/planner.js';
import { makeSnapshot, countTabs, parseImport } from './lib/backups.js';
import { recordWake, shouldLearn } from './lib/learn.js';
import * as store from './lib/store.js';

const OWN_PREFIX = chrome.runtime.getURL('');
const CONTENT_FILE = 'content/content.js';

// ---------- Setup ----------

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await ensureAlarms();
  if (reason === 'install') {
    const sys = await systemMemory();
    const opts = limitOptions(sys.capacity);
    await store.saveSettings({ limitGB: opts[1], installedAt: Date.now() });
    const tab = await chrome.tabs.create({ url: 'onboarding/onboarding.html' });
    await chrome.storage.session.set({ onbTab: tab.id });
    await injectAll();
    await backupNow();
    await check();
  } else {
    await injectAll();
  }
});

chrome.runtime.onStartup.addListener(async () => {
  await ensureAlarms();
  await backupNow();
});

async function ensureAlarms() {
  if (!(await chrome.alarms.get('check'))) chrome.alarms.create('check', { periodInMinutes: CHECK_MINUTES });
  if (!(await chrome.alarms.get('backup'))) chrome.alarms.create('backup', { periodInMinutes: BACKUP_MINUTES });
}

chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name === 'check') await check();
  if (a.name === 'backup') await backupNow();
});

// Pages that were open before install don't have the content script yet.
async function injectAll() {
  const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
  await inBatches(tabs.filter((t) => !isAsleep(t)), 20, (t) =>
    chrome.scripting.executeScript({ target: { tabId: t.id }, files: [CONTENT_FILE] }).catch(() => {}),
  );
}

async function inBatches(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  return out;
}

async function systemMemory() {
  try {
    const m = await chrome.system.memory.getInfo();
    return { capacity: m.capacity, available: m.availableCapacity };
  } catch {
    return { capacity: 16 * GB, available: 8 * GB };
  }
}

// ---------- Measuring ----------

function sendToTab(tabId, msg, timeoutMs = 1500) {
  return Promise.race([
    chrome.tabs.sendMessage(tabId, msg).catch(() => null),
    new Promise((r) => setTimeout(() => r(null), timeoutMs)),
  ]);
}

// Asks every awake web tab for its JavaScript heap and whether you're typing in it.
async function measure(tabs) {
  const awake = tabs.filter((t) => isWebUrl(t.url) && !isAsleep(t));
  const answers = await inBatches(awake, 25, async (t) => [t.id, await sendToTab(t.id, { type: 'measure' })]);
  return store.updateSession((s) => {
    const alive = new Set(tabs.map((t) => t.id));
    for (const id of Object.keys(s.reports)) if (!alive.has(Number(id))) delete s.reports[id];
    for (const [id, a] of answers) {
      if (!a) continue;
      s.reports[id] = { heap: a.heap || 0, at: Date.now() };
      if (a.dirty) s.dirty[id] = true;
      else delete s.dirty[id];
    }
    return s;
  });
}

async function snapshotState({ fresh = false } = {}) {
  const [tabs, settings, sys] = await Promise.all([chrome.tabs.query({}), store.getSettings(), systemMemory()]);
  const session = fresh ? await measure(tabs) : await store.getSession();
  const estimates = estimateTabs(tabs, session.reports);
  const total = browserTotal(estimates);
  const ctx = { now: Date.now(), awakeSites: settings.awakeSites, dirty: session.dirty, lastUsed: session.lastUsed, snooze: session.snooze };
  return { tabs, settings, sys, session, estimates, total, ctx, limitBytes: limitBytesOf(settings) };
}

function updateBadge(total, limitBytes) {
  const near = total >= 0.9 * limitBytes;
  chrome.action.setBadgeText({ text: badgeText(total) });
  chrome.action.setBadgeBackgroundColor({ color: near ? '#C2620A' : '#5B6472' });
  if (chrome.action.setBadgeTextColor) chrome.action.setBadgeTextColor({ color: '#FFFFFF' });
  chrome.action.setTitle({ title: `${NAME}: about ${formatBytes(total)} of ${formatBytes(limitBytes)}` });
}

// ---------- The regular check ----------

let checking = false;
async function check() {
  if (checking) return;
  checking = true;
  try {
    const st = await snapshotState({ fresh: true });
    updateBadge(st.total, st.limitBytes);
    if (!st.settings.onboarded) return;

    let total = st.total;
    for (const t of heavyTabs(st.tabs, st.estimates, st.ctx)) {
      const action = heavyAction(t, st.ctx, st.settings.heavyMode);
      const bytes = st.estimates[t.id];
      if (action === 'card') await sendToTab(t.id, { type: 'card', bytes });
      if (action === 'refresh') {
        const r = await sendToTab(t.id, { type: 'refresh', bytes });
        if (r && r.ok) await store.addLog({ kind: 'refresh', text: `Refreshed ${siteOf(t.url)}. It was using about ${formatBytes(bytes)}.` });
      }
      if (action === 'sleep') {
        const done = await sleepTabs([t], {
          text: `${siteOf(t.url)} grew to ${formatBytes(bytes)} in the background, so it’s asleep now.`,
          estimates: st.estimates,
        });
        if (done) total -= bytes;
      }
    }

    const need = bytesToFree({ total, limitBytes: st.limitBytes, system: st.sys });
    if (need > 0) {
      const fresh = await chrome.tabs.query({});
      const { picked } = planSleep(fresh, st.estimates, st.ctx, need);
      if (picked.length) {
        const why = total > st.limitBytes ? `to stay under ${formatBytes(st.limitBytes)}` : 'because the computer is low on memory';
        const text = picked.length === 1 ? `Slept “${shortTitle(picked[0])}” ${why}.` : `Slept ${picked.length} tabs ${why}.`;
        await sleepTabs(picked, { text, estimates: st.estimates });
      }
    }
  } finally {
    checking = false;
  }
}

function shortTitle(tab) {
  const t = tab.title || siteOf(tab.url) || 'a tab';
  return t.length > 48 ? t.slice(0, 46) + '…' : t;
}

// ---------- Sleeping, toasts and Undo ----------

// Sleeps tabs, logs it with Undo, and shows one line in the tab you're looking at.
async function sleepTabs(tabs, { text, estimates = {}, toast = true, by = 'auto' }) {
  const done = []; // [old tab, new id]
  for (const t of tabs) {
    try {
      // Look again right before sleeping. A tab with no address yet would come back empty, so never
      // sleep that, nor a tab that just became the one you're looking at.
      const now = await chrome.tabs.get(t.id);
      if (!now.url || now.active || isAsleep(now)) continue;
      // Chrome can give a tab a new id when it sleeps; use the one it returns.
      const d = await chrome.tabs.discard(t.id);
      done.push([t, d && d.id != null ? d.id : t.id]);
    } catch {
      // The tab became active or was closed. Leave it.
    }
  }
  if (!done.length) return null;
  const freed = done.reduce((n, [t]) => n + (estimates[t.id] || 0), 0);
  await store.updateSession((s) => {
    for (const [t, id] of done) {
      if (id !== t.id) moveTabState(s, t.id, id);
      s.slept[id] = Date.now();
    }
  });
  const entry = await store.addLog({ kind: 'sleep', by, tabIds: done.map(([, id]) => id), text, freed });
  if (toast) await showToast(null, text, entry.id);
  return entry;
}

async function showToast(tabId, text, undoId) {
  if (tabId == null) {
    const [active] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (!active) return;
    tabId = active.id;
  }
  await sendToTab(tabId, { type: 'toast', text, undoId });
}

async function undo(id) {
  const log = await store.getLog();
  const e = log.find((x) => x.id === id);
  if (!e || e.undone) return { ok: false };
  if (e.kind === 'sleep') {
    for (const tabId of e.tabIds || []) {
      const t = await chrome.tabs.get(tabId).catch(() => null);
      if (t && isAsleep(t)) await chrome.tabs.reload(tabId).catch(() => {});
    }
    await store.updateSession((s) => {
      for (const tabId of e.tabIds || []) delete s.slept[tabId];
    });
  }
  if (e.kind === 'learn') {
    const settings = await store.getSettings();
    await store.saveSettings({
      awakeSites: settings.awakeSites.filter((x) => x !== e.site),
      learnBlock: [...new Set([...settings.learnBlock, e.site])],
    });
  }
  await store.updateLog(id, { undone: true });
  return { ok: true };
}

// ---------- Tab events ----------

chrome.tabs.onActivated.addListener(({ tabId }) => onUsed(tabId));
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) return;
  const [t] = await chrome.tabs.query({ active: true, windowId });
  if (t) onUsed(t.id);
});

chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.status === 'loading' && tab.active) await onUsed(tabId);
  if (info.status === 'complete') {
    const s = await store.getSession();
    const p = s.pendingToast[tabId];
    if (p) {
      await store.updateSession((x) => {
        delete x.pendingToast[tabId];
      });
      setTimeout(() => showToast(tabId, p.text, p.undoId), 800);
    }
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  await store.forgetTab(tabId);
  const { onbTab } = await chrome.storage.session.get('onbTab');
  if (onbTab === tabId) {
    // Closed onboarding early: use the answers that were already picked.
    const settings = await store.getSettings();
    if (!settings.onboarded) {
      const picked = suggestSites(await chrome.tabs.query({})).filter((c) => c.picked).map((c) => c.site);
      await store.saveSettings({ onboarded: true, awakeSites: [...new Set([...settings.awakeSites, ...picked])] });
    }
  }
});

function moveTabState(s, from, to) {
  for (const k of ['reports', 'dirty', 'lastUsed', 'slept', 'snooze', 'pendingToast']) {
    if (s[k][from] !== undefined) s[k][to] = s[k][from];
    delete s[k][from];
  }
}

chrome.tabs.onReplaced.addListener((added, removed) => store.updateSession((s) => moveTabState(s, removed, added)));

// Records use, and notices when you wake a tab Tabmoon put to sleep.
async function onUsed(tabId) {
  const now = Date.now();
  const woke = await store.updateSession((s) => {
    s.lastUsed[tabId] = now;
    if (s.slept[tabId]) {
      delete s.slept[tabId];
      return true;
    }
    return false;
  });
  if (!woke) return;
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  const site = tab && siteOf(tab.url);
  if (!site) return;
  const settings = await store.getSettings();
  const { wakes = {} } = await chrome.storage.local.get('wakes');
  const next = recordWake(wakes, site, now);
  await chrome.storage.local.set({ wakes: next });
  if (shouldLearn(next, site, now, settings)) {
    await store.saveSettings({ awakeSites: [...settings.awakeSites, site] });
    const text = `You keep waking ${site}, so it stays awake from now on.`;
    const entry = await store.addLog({ kind: 'learn', site, text });
    await store.updateSession((s) => {
      s.pendingToast[tabId] = { text, undoId: entry.id };
    });
  }
}

// ---------- Backups ----------

async function backupNow({ force = false } = {}) {
  const windows = await chrome.windows.getAll({ populate: true });
  const snap = makeSnapshot(windows, Date.now(), OWN_PREFIX);
  if (!snap.windows.length) return null;
  await store.saveBackup(snap, { force });
  return snap;
}

const RESTORABLE = /^(https?|ftp|file):/i;

// Opens a backup in new windows. Tabs open asleep, except the first of each window.
async function restore(ts, windowIndex) {
  const snap = await store.getBackup(ts);
  if (!snap) return { ok: false };
  const wins = windowIndex == null ? snap.windows : [snap.windows[windowIndex]].filter(Boolean);
  let opened = 0;
  for (const w of wins) {
    const tabs = w.tabs.filter((t) => RESTORABLE.test(t.url));
    if (!tabs.length) continue;
    const win = await chrome.windows.create({ url: tabs[0].url, focused: true });
    opened++;
    if (tabs[0].pinned) chrome.tabs.update(win.tabs[0].id, { pinned: true }).catch(() => {});
    const waits = [];
    for (const t of tabs.slice(1)) {
      const created = await chrome.tabs.create({ windowId: win.id, url: t.url, active: false, pinned: !!t.pinned }).catch(() => null);
      if (!created) continue;
      opened++;
      waits.push(sleepOnceAddressed(created.id));
    }
    await Promise.all(waits);
  }
  return { ok: true, opened };
}

// Sleeps a new tab as soon as its address is set. Sleeping it earlier would leave an empty tab.
async function sleepOnceAddressed(tabId, timeoutMs = 15000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const t = await chrome.tabs.get(tabId).catch(() => null);
    if (!t || t.active) return;
    if (t.url) {
      await chrome.tabs.discard(tabId).catch(() => {});
      return;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
}

// ---------- Messages from pages and tabs ----------

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  handle(msg, sender).then(reply, (err) => reply({ error: String(err && err.message ? err.message : err) }));
  return true;
});

// Web pages get only the few messages the content script needs. Everything else must come from
// Tabmoon's own pages.
const FROM_WEB_PAGES = new Set(['dirty', 'notNow', 'refreshed', 'undo']);

async function handle(msg, sender) {
  const tabId = sender.tab && sender.tab.id;
  const ownPage = (sender.url || '').startsWith(OWN_PREFIX);
  if (!ownPage && !FROM_WEB_PAGES.has(msg.type)) return { error: 'not allowed' };
  switch (msg.type) {
    // From the content script
    case 'dirty':
      await store.updateSession((s) => {
        if (msg.value) s.dirty[tabId] = true;
        else delete s.dirty[tabId];
      });
      return {};
    case 'notNow':
      await store.updateSession((s) => {
        s.snooze[tabId] = Date.now() + SNOOZE_MS;
      });
      return {};
    case 'refreshed':
      await store.addLog({ kind: 'refresh', text: `Refreshed ${siteOf(sender.tab.url)}. It was using about ${formatBytes(msg.bytes || 0)}.` });
      return {};
    case 'undo':
      return undo(msg.id);

    // From the popup
    case 'status':
      return status();
    case 'free':
      return freeMemory();

    // From onboarding
    case 'onbInfo':
      return onboardingInfo();
    case 'onbFinish':
      return onboardingFinish(msg);
    case 'sleepStale':
      return sleepStale();
    case 'closeMe':
      if (tabId != null) await chrome.tabs.remove(tabId);
      return {};

    // From the settings and backups page
    case 'backupNow':
      return { ok: !!(await backupNow({ force: true })) };
    case 'restore':
      return restore(msg.ts, msg.windowIndex);
    case 'check':
      await check();
      return status();
    case 'saveSettings':
      return store.saveSettings(cleanPatch(msg.patch || {}));
    case 'memoryInfo': {
      const sys = await systemMemory();
      return { capacity: sys.capacity, options: limitOptions(sys.capacity) };
    }
    case 'importBackups':
      return importBackups(msg.text || '');
    default:
      return { error: 'unknown message ' + msg.type };
  }
}

// Only known settings, with sane values, can be saved from a page.
function cleanPatch(p) {
  const out = {};
  if (typeof p.limitGB === 'number' && p.limitGB >= 0.5 && p.limitGB <= 256) out.limitGB = p.limitGB;
  if (p.heavyMode === 'ask' || p.heavyMode === 'auto') out.heavyMode = p.heavyMode;
  const list = (v) => [...new Set(v.filter((x) => typeof x === 'string' && x && x.length < 254))];
  if (Array.isArray(p.awakeSites)) out.awakeSites = list(p.awakeSites);
  if (Array.isArray(p.learnBlock)) out.learnBlock = list(p.learnBlock);
  return out;
}

async function importBackups(text) {
  let list = [];
  try {
    list = parseImport(text, Date.now());
  } catch {
    return { count: 0 };
  }
  let tabs = 0;
  for (const snap of list) {
    await store.saveBackup({ ...snap, source: 'import' }, { force: true });
    tabs += countTabs(snap);
  }
  return { count: list.length, tabs };
}

async function status() {
  const st = await snapshotState();
  updateBadge(st.total, st.limitBytes);
  const asleep = st.tabs.filter(isAsleep).length;
  const log = (await store.getLog()).slice(0, 3);
  const bytesInUse = await chrome.storage.local.getBytesInUse(null).catch(() => 0);
  const backups = await store.listBackups();
  return {
    total: st.total,
    limitBytes: st.limitBytes,
    awake: st.tabs.length - asleep,
    asleep,
    canSleep: sleepOrder(st.tabs, st.estimates, st.ctx).length,
    log,
    storageBytes: bytesInUse,
    lastBackup: backups.find((b) => !b.source) || null,
  };
}

// The popup's "Free memory": sleeps every tab that is allowed to sleep, heaviest first.
async function freeMemory() {
  const st = await snapshotState({ fresh: true });
  const tabs = sleepOrder(st.tabs, st.estimates, st.ctx);
  if (!tabs.length) return { count: 0 };
  const freed = tabs.reduce((n, t) => n + (st.estimates[t.id] || 0), 0);
  const entry = await sleepTabs(tabs, {
    text: `Slept ${tabs.length} tab${tabs.length === 1 ? '' : 's'}. Freed about ${formatBytes(freed)}.`,
    estimates: st.estimates,
    toast: false,
    by: 'you',
  });
  return { count: entry ? entry.tabIds.length : 0, freed: entry ? entry.freed : 0, undoId: entry && entry.id };
}

async function onboardingInfo() {
  const st = await snapshotState({ fresh: true });
  const windows = new Set(st.tabs.map((t) => t.windowId)).size;
  return {
    capacity: st.sys.capacity,
    options: limitOptions(st.sys.capacity),
    tabCount: st.tabs.filter((t) => !t.url.startsWith(OWN_PREFIX)).length,
    windowCount: windows,
    chips: suggestSites(st.tabs),
    platform: (await chrome.runtime.getPlatformInfo()).os,
  };
}

async function onboardingFinish({ limitGB, awakeSites, heavyMode }) {
  await store.saveSettings({ limitGB, awakeSites, heavyMode, onboarded: true });
  const snap = await backupNow({ force: true });
  const st = await snapshotState({ fresh: true });
  const stale = staleTabs(st.tabs, st.ctx);
  return {
    tabCount: snap ? countTabs(snap) : 0,
    windowCount: snap ? snap.windows.length : 0,
    staleCount: stale.length,
    staleBytes: stale.reduce((n, t) => n + (st.estimates[t.id] || 0), 0),
    total: st.total,
  };
}

async function sleepStale() {
  const st = await snapshotState({ fresh: true });
  const stale = staleTabs(st.tabs, st.ctx);
  const freed = stale.reduce((n, t) => n + (st.estimates[t.id] || 0), 0);
  const entry = await sleepTabs(stale, {
    text: `Slept ${stale.length} tabs you hadn’t used for 2+ days. Freed about ${formatBytes(freed)}.`,
    estimates: st.estimates,
    toast: false,
    by: 'you',
  });
  return { count: entry ? entry.tabIds.length : 0, freed, undoId: entry && entry.id, total: Math.max(0, st.total - freed), limitBytes: st.limitBytes };
}
