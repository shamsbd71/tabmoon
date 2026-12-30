// Backups: snapshots of every window and tab, and which old ones to delete.

import { BACKUP_KEEP_DAYS } from './config.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// windows: chrome.windows.getAll({ populate: true }) result.
export function makeSnapshot(windows, now, ownPrefix = '') {
  const out = [];
  for (const w of windows) {
    if (w.incognito || (w.type && w.type !== 'normal')) continue;
    const tabs = (w.tabs || [])
      .filter((t) => t.url && !(ownPrefix && t.url.startsWith(ownPrefix)))
      .map((t) => {
        const tab = { url: t.url, title: t.title || t.url };
        if (t.pinned) tab.pinned = true;
        return tab;
      });
    if (tabs.length) out.push({ tabs });
  }
  return { ts: now, windows: out };
}

export function countTabs(snap) {
  return snap.windows.reduce((n, w) => n + w.tabs.length, 0);
}

// A short fingerprint: two snapshots with the same windows, tabs and order get the same one.
export function signature(snap) {
  const text = snap.windows.map((w) => w.tabs.map((t) => (t.pinned ? '*' : '') + t.url).join('\n')).join('\n--\n');
  // FNV-1a, 32 bits, plus the length. Only used to skip saving a backup when nothing changed.
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36) + '.' + text.length.toString(36);
}

// Given backup times (ms), returns the ones to delete.
// Keeps: every backup from the last hour, the newest of each hour for a day,
// the newest of each day for 30 days. Always keeps the newest backup.
export function backupsToDelete(times, now) {
  const sorted = [...times].sort((a, b) => b - a);
  const keep = new Set();
  const hours = new Set();
  const days = new Set();
  sorted.forEach((t, i) => {
    const age = now - t;
    if (i === 0 || age < HOUR) {
      keep.add(t);
      return;
    }
    if (age < DAY) {
      const h = Math.floor(t / HOUR);
      if (!hours.has(h)) {
        hours.add(h);
        keep.add(t);
      }
      return;
    }
    if (age < BACKUP_KEEP_DAYS * DAY) {
      const d = Math.floor(t / DAY);
      if (!days.has(d)) {
        days.add(d);
        keep.add(t);
      }
    }
  });
  return sorted.filter((t) => !keep.has(t));
}

// ---- Import ----

// OneTab export: "url | title" per line, a blank line between groups.
export function parseOneTab(text, now) {
  const windows = [];
  let tabs = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      if (tabs.length) windows.push({ tabs });
      tabs = [];
      continue;
    }
    const bar = line.indexOf(' | ');
    const url = (bar >= 0 ? line.slice(0, bar) : line).trim();
    const title = bar >= 0 ? line.slice(bar + 3).trim() : url;
    if (/^https?:\/\//i.test(url)) tabs.push({ url, title: title || url });
  }
  if (tabs.length) windows.push({ tabs });
  return { ts: now, windows };
}

// Tabmoon's own export file, or a single snapshot.
export function parseExport(text) {
  const data = JSON.parse(text);
  const list = Array.isArray(data.backups) ? data.backups : data.windows ? [data] : [];
  const clean = [];
  for (const s of list) {
    if (!s || !Array.isArray(s.windows)) continue;
    const windows = s.windows
      .map((w) => ({
        tabs: (w.tabs || [])
          .filter((t) => t && typeof t.url === 'string')
          .map((t) => ({ url: t.url, title: String(t.title || t.url), ...(t.pinned ? { pinned: true } : {}) })),
      }))
      .filter((w) => w.tabs.length);
    if (windows.length) clean.push({ ts: Number(s.ts) || Date.now(), windows });
  }
  return clean;
}

export function parseImport(text, now) {
  const trimmed = String(text).trim();
  if (trimmed.startsWith('{')) return parseExport(trimmed);
  const snap = parseOneTab(trimmed, now);
  return snap.windows.length ? [snap] : [];
}
