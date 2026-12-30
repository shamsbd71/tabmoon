import { test } from 'node:test';
import assert from 'node:assert/strict';

import { GB, MB, RECENT_MS, STALE_MS } from '../extension/lib/config.js';
import { siteOf, cleanSite, siteMatches, suggestSites, friendlyList, isHeavySite } from '../extension/lib/sites.js';
import { estimateTabs, browserTotal, limitOptions, formatBytes, badgeText, TAB_BASE_BYTES, UNKNOWN_TAB_BYTES, BROWSER_BASE_BYTES, HEAP_FACTOR } from '../extension/lib/memory.js';
import { keepAwakeReason, sleepOrder, bytesToFree, planSleep, staleTabs, heavyTabs, heavyAction } from '../extension/lib/planner.js';
import { makeSnapshot, signature, backupsToDelete, parseOneTab, parseImport, countTabs } from '../extension/lib/backups.js';
import { recordWake, shouldLearn } from '../extension/lib/learn.js';

const NOW = 1_800_000_000_000;
const old = NOW - 3 * 60 * 60 * 1000; // 3 hours ago
const tab = (id, url, extra = {}) => ({ id, url, lastAccessed: old, status: 'complete', ...extra });
const ctx = (extra = {}) => ({ now: NOW, awakeSites: [], dirty: {}, lastUsed: {}, ...extra });

test('siteOf and cleanSite', () => {
  assert.equal(siteOf('https://www.youtube.com/watch?v=1'), 'youtube.com');
  assert.equal(siteOf('http://localhost:3000/x'), 'localhost');
  assert.equal(siteOf('chrome://settings'), '');
  assert.equal(cleanSite(' https://www.GitHub.com/foo '), 'github.com');
  assert.equal(cleanSite('mail.google.com'), 'mail.google.com');
  assert.equal(cleanSite(''), '');
});

test('siteMatches covers subdomains only', () => {
  assert.ok(siteMatches('team.atlassian.net', 'atlassian.net'));
  assert.ok(siteMatches('github.com', 'github.com'));
  assert.ok(!siteMatches('notgithub.com', 'github.com'));
  assert.ok(isHeavySite('m.youtube.com'));
  assert.ok(!isHeavySite('docs.google.com'));
});

test('suggestSites picks message and sound sites, offers work sites', () => {
  const tabs = [
    tab(1, 'https://mail.google.com/mail/u/0'),
    tab(2, 'https://github.com/a'),
    tab(3, 'https://github.com/b'),
    tab(4, 'http://localhost:5173/'),
    tab(5, 'https://example.com/'),
    tab(6, 'https://radio.example.org/', { audible: true }),
    tab(7, 'chrome://extensions'),
  ];
  const chips = suggestSites(tabs);
  const by = Object.fromEntries(chips.map((c) => [c.site, c]));
  assert.equal(by['mail.google.com'].picked, true);
  assert.equal(by['mail.google.com'].label, 'Gmail');
  assert.equal(by['radio.example.org'].picked, true);
  assert.equal(by['github.com'].picked, false);
  assert.equal(by['localhost'].picked, false);
  assert.equal(by['example.com'].picked, false);
  assert.equal(chips.length, 5);
  assert.equal(chips[0].site, 'mail.google.com');
});

test('friendlyList', () => {
  assert.equal(friendlyList(['Gmail']), 'Gmail');
  assert.equal(friendlyList(['Gmail', 'Slack']), 'Gmail and Slack');
  assert.equal(friendlyList(['A', 'B', 'C', 'D']), 'A, B, C and D');
  assert.equal(friendlyList(['A', 'B', 'C', 'D', 'E', 'F']), 'A, B, C and 3 more');
});

test('estimateTabs: asleep is 0, unknown gets a default, shared heaps split', () => {
  const tabs = [
    tab(1, 'https://a.com/1'),
    tab(2, 'https://a.com/2'),
    tab(3, 'https://b.com/'),
    tab(4, 'https://c.com/', { discarded: true }),
    tab(5, 'https://d.com/'),
  ];
  const reports = { 1: { heap: 100 * MB }, 2: { heap: 100 * MB }, 3: { heap: 100 * MB }, 4: { heap: 50 * MB } };
  const e = estimateTabs(tabs, reports);
  assert.equal(e[4], 0);
  assert.equal(e[5], UNKNOWN_TAB_BYTES);
  assert.equal(e[3], TAB_BASE_BYTES + 100 * MB * HEAP_FACTOR);
  assert.equal(e[1], TAB_BASE_BYTES + (100 * MB * HEAP_FACTOR) / 2);
  assert.equal(browserTotal({ 1: 10, 2: 20 }), BROWSER_BASE_BYTES + 30);
});

test('limitOptions follow the computer memory', () => {
  assert.deepEqual(limitOptions(8 * GB), [3, 4, 5]);
  assert.deepEqual(limitOptions(16 * GB), [4, 6, 8]);
  assert.deepEqual(limitOptions(32 * GB), [8, 12, 16]);
  assert.deepEqual(limitOptions(64 * GB), [12, 16, 24]);
});

test('formatBytes and badgeText', () => {
  assert.equal(formatBytes(4.2 * GB), '4.2 GB');
  assert.equal(formatBytes(300 * MB), '300 MB');
  assert.equal(formatBytes(12 * GB), '12 GB');
  assert.equal(badgeText(5.24 * GB), '5.2');
  assert.equal(badgeText(12.6 * GB), '13G');
});

test('keepAwakeReason protects the right tabs', () => {
  const c = ctx({ awakeSites: ['mail.google.com'], dirty: { 6: true } });
  assert.equal(keepAwakeReason(tab(1, 'https://x.com', { active: true }), c), 'active');
  assert.equal(keepAwakeReason(tab(2, 'https://x.com', { pinned: true }), c), 'pinned');
  assert.equal(keepAwakeReason(tab(3, 'https://x.com', { audible: true }), c), 'sound');
  assert.equal(keepAwakeReason(tab(4, 'https://mail.google.com/'), c), 'site');
  assert.equal(keepAwakeReason(tab(5, 'https://x.com', { lastAccessed: NOW - RECENT_MS + 1000 }), c), 'recent');
  assert.equal(keepAwakeReason(tab(6, 'https://x.com'), c), 'typing');
  assert.equal(keepAwakeReason(tab(7, 'chrome://settings'), c), 'browser-page');
  assert.equal(keepAwakeReason(tab(8, 'https://x.com', { discarded: true }), c), 'asleep');
  assert.equal(keepAwakeReason(tab(9, 'https://x.com', { status: 'unloaded' }), c), 'asleep');
  assert.equal(keepAwakeReason(tab(10, 'https://x.com'), c), '');
  // Our own record of use counts too.
  assert.equal(keepAwakeReason(tab(11, 'https://x.com'), ctx({ lastUsed: { 11: NOW - 1000 } })), 'recent');
});

test('sleepOrder: heaviest first, then least recently used', () => {
  const tabs = [
    tab(1, 'https://a.com', { lastAccessed: old }),
    tab(2, 'https://b.com', { lastAccessed: old - 1000 }),
    tab(3, 'https://c.com'),
    tab(4, 'https://d.com', { pinned: true }),
  ];
  const est = { 1: 100, 2: 100, 3: 500, 4: 9999 };
  assert.deepEqual(sleepOrder(tabs, est, ctx()).map((t) => t.id), [3, 2, 1]);
});

test('bytesToFree: only when over the limit or the computer is short', () => {
  assert.equal(bytesToFree({ total: 5 * GB, limitBytes: 6 * GB }), 0);
  assert.equal(Math.round(bytesToFree({ total: 7 * GB, limitBytes: 6 * GB }) / MB), Math.round((7 - 5.4) * 1024));
  const low = bytesToFree({ total: 2 * GB, limitBytes: 6 * GB, system: { capacity: 16 * GB, available: 0.5 * GB } });
  assert.ok(low > 1 * GB);
  assert.equal(bytesToFree({ total: 2 * GB, limitBytes: 6 * GB, system: { capacity: 16 * GB, available: 8 * GB } }), 0);
});

test('planSleep stops once enough is freed', () => {
  const tabs = [tab(1, 'https://a.com'), tab(2, 'https://b.com'), tab(3, 'https://c.com')];
  const est = { 1: 3 * GB, 2: 1 * GB, 3: 2 * GB };
  const { picked, freed } = planSleep(tabs, est, ctx(), 2.5 * GB);
  assert.deepEqual(picked.map((t) => t.id), [1]);
  assert.equal(freed, 3 * GB);
  assert.deepEqual(planSleep(tabs, est, ctx(), 0).picked, []);
});

test('staleTabs: unused for 2+ days and allowed to sleep', () => {
  const tabs = [
    tab(1, 'https://a.com', { lastAccessed: NOW - STALE_MS - 1 }),
    tab(2, 'https://b.com', { lastAccessed: NOW - STALE_MS + 60_000 }),
    tab(3, 'https://c.com', { lastAccessed: NOW - STALE_MS - 1, pinned: true }),
    tab(4, 'https://d.com', { lastAccessed: undefined }),
  ];
  assert.deepEqual(staleTabs(tabs, ctx()).map((t) => t.id), [1]);
});

test('heavyTabs and heavyAction', () => {
  const tabs = [
    tab(1, 'https://www.youtube.com/watch', { active: true }),
    tab(2, 'https://facebook.com/'),
    tab(3, 'https://docs.google.com/'),
    tab(4, 'https://reddit.com/', { lastAccessed: NOW - 1000 }),
    tab(5, 'https://instagram.com/'),
  ];
  const est = { 1: 4 * GB, 2: 2.3 * GB, 3: 5 * GB, 4: 1.5 * GB, 5: 0.5 * GB };
  const c = ctx({ snooze: {} });
  assert.deepEqual(heavyTabs(tabs, est, c).map((t) => t.id), [1, 2, 4]);
  assert.deepEqual(heavyTabs(tabs, est, ctx({ snooze: { 1: NOW + 1000 } })).map((t) => t.id), [2, 4]);
  assert.equal(heavyAction(tabs[0], c, 'ask'), 'card');
  assert.equal(heavyAction(tabs[0], c, 'auto'), 'refresh');
  assert.equal(heavyAction({ ...tabs[0], audible: true }, c, 'auto'), 'card');
  assert.equal(heavyAction(tabs[1], c, 'ask'), 'sleep');
  // A background heavy tab used a minute ago still sleeps.
  assert.equal(heavyAction(tabs[3], c, 'ask'), 'sleep');
  assert.equal(heavyAction({ ...tabs[1], audible: true }, c, 'ask'), '');
});

test('makeSnapshot skips incognito, popups and our own pages', () => {
  const wins = [
    { type: 'normal', tabs: [{ url: 'https://a.com', title: 'A', pinned: true }, { url: 'chrome-extension://me/onboarding.html' }] },
    { type: 'normal', incognito: true, tabs: [{ url: 'https://secret.com' }] },
    { type: 'popup', tabs: [{ url: 'https://p.com' }] },
    { type: 'normal', tabs: [] },
  ];
  const s = makeSnapshot(wins, NOW, 'chrome-extension://me/');
  assert.equal(s.windows.length, 1);
  assert.deepEqual(s.windows[0].tabs, [{ url: 'https://a.com', title: 'A', pinned: true }]);
  assert.equal(countTabs(s), 1);
  assert.equal(signature(s), signature(makeSnapshot(wins, NOW + 5, 'chrome-extension://me/')));
  assert.notEqual(signature(s), signature(makeSnapshot([{ type: 'normal', tabs: [{ url: 'https://b.com' }] }], NOW)));
});

test('backupsToDelete keeps the last hour, hourly for a day, daily for 30 days', () => {
  const H = 3600_000;
  const D = 24 * H;
  const times = [
    NOW - 5 * 60_000, NOW - 10 * 60_000, NOW - 50 * 60_000, // last hour: all kept
    NOW - 2 * H, NOW - 2 * H - 60_000, // within a day: one per clock hour
    NOW - 3 * D, NOW - 3 * D - 60_000, // older: one per day
    NOW - 40 * D, // too old
  ];
  // Pick times that don't straddle an hour/day boundary.
  const del = backupsToDelete(times, NOW);
  assert.ok(del.includes(NOW - 40 * D));
  assert.ok(!del.includes(NOW - 5 * 60_000) && !del.includes(NOW - 50 * 60_000));
  assert.equal(del.filter((t) => t === NOW - 2 * H || t === NOW - 2 * H - 60_000).length <= 1, true);
  assert.equal(del.length >= 2, true);
  // The newest is always kept, however old.
  assert.deepEqual(backupsToDelete([NOW - 90 * D], NOW), []);
});

test('parseOneTab and parseImport', () => {
  const text = 'https://a.com | A\nhttps://b.com | B\n\nhttps://c.com | C\nnot a url\n';
  const s = parseOneTab(text, NOW);
  assert.equal(s.windows.length, 2);
  assert.deepEqual(s.windows[1].tabs, [{ url: 'https://c.com', title: 'C' }]);
  const own = JSON.stringify({ app: 'Tabmoon', backups: [{ ts: 5, windows: [{ tabs: [{ url: 'https://x.com', title: 'X' }, { bad: 1 }] }] }] });
  const list = parseImport(own, NOW);
  assert.equal(list.length, 1);
  assert.deepEqual(list[0].windows[0].tabs, [{ url: 'https://x.com', title: 'X' }]);
  assert.deepEqual(parseImport('nothing here', NOW), []);
});

test('learning: three wakes in a week keeps a site awake', () => {
  const settings = { awakeSites: [], learnBlock: [] };
  let w = {};
  w = recordWake(w, 'mail.google.com', NOW - 2000);
  w = recordWake(w, 'mail.google.com', NOW - 1000);
  assert.equal(shouldLearn(w, 'mail.google.com', NOW, settings), false);
  w = recordWake(w, 'mail.google.com', NOW);
  assert.equal(shouldLearn(w, 'mail.google.com', NOW, settings), true);
  assert.equal(shouldLearn(w, 'mail.google.com', NOW, { awakeSites: [], learnBlock: ['mail.google.com'] }), false);
  assert.equal(shouldLearn(w, 'mail.google.com', NOW + 8 * 24 * 3600_000, settings), false);
  // Old wakes of other sites are dropped.
  assert.deepEqual(Object.keys(recordWake(w, 'x.com', NOW + 8 * 24 * 3600_000)), ['x.com']);
});
