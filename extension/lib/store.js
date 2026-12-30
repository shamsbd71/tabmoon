// Small wrappers around chrome.storage. Everything stays on this computer:
// chrome.storage.local for settings, the action log and backups; chrome.storage.session
// (memory only, cleared when the browser closes) for per-tab state.

import { DEFAULT_SETTINGS, LOG_SIZE } from './config.js';
import { signature, backupsToDelete } from './backups.js';

// Storage writes run one after another so two events can't overwrite each other's changes.
// Never call a serial() function from inside another one: the inner call would wait forever.
let chain = Promise.resolve();
export function serial(fn) {
  const run = chain.then(fn, fn);
  chain = run.catch(() => {});
  return run;
}

export async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  return { ...DEFAULT_SETTINGS, ...(settings || {}) };
}

export function saveSettings(patch) {
  return serial(async () => {
    const next = { ...(await getSettings()), ...patch };
    await chrome.storage.local.set({ settings: next });
    return next;
  });
}

// ---- Per-tab state for this browser session ----

const SESSION_KEYS = ['reports', 'dirty', 'lastUsed', 'slept', 'snooze', 'pendingToast'];

export async function getSession() {
  const s = await chrome.storage.session.get([...SESSION_KEYS, 'onbTab']);
  for (const k of SESSION_KEYS) s[k] = s[k] || {};
  return s;
}

// fn gets the session object, changes it, and the changed keys are saved.
export function updateSession(fn) {
  return serial(async () => {
    const s = await getSession();
    const result = await fn(s);
    await chrome.storage.session.set(s);
    return result;
  });
}

export function forgetTab(tabId) {
  return updateSession((s) => {
    for (const k of SESSION_KEYS) delete s[k][tabId];
  });
}

// ---- Action log (what Tabmoon did, with Undo) ----

export async function getLog() {
  const { log } = await chrome.storage.local.get('log');
  return log || [];
}

export function addLog(entry) {
  return serial(async () => {
    const log = await getLog();
    const full = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: Date.now(), ...entry };
    log.unshift(full);
    await chrome.storage.local.set({ log: log.slice(0, LOG_SIZE) });
    return full;
  });
}

export function updateLog(id, patch) {
  return serial(async () => {
    const log = await getLog();
    const e = log.find((x) => x.id === id);
    if (e) Object.assign(e, patch);
    await chrome.storage.local.set({ log });
    return e;
  });
}

// ---- Backups ----
// Each backup is its own key ("backup:<ms>"), and "backups" lists them with tab and window counts.

export async function listBackups() {
  const { backups } = await chrome.storage.local.get('backups');
  return backups || [];
}

export async function getBackup(ts) {
  const key = 'backup:' + ts;
  return (await chrome.storage.local.get(key))[key] || null;
}

// Saves the snapshot unless nothing changed since the last one. Returns true if saved.
export function saveBackup(snap, { force = false } = {}) {
  return serial(async () => {
    const list = await listBackups();
    const sig = signature(snap);
    const last = list.find((b) => !b.source);
    if (!force && last && last.sig === sig) return false;
    if (list.some((b) => b.ts === snap.ts)) snap = { ...snap, ts: snap.ts + 1 };
    const tabs = snap.windows.reduce((n, w) => n + w.tabs.length, 0);
    const entry = { ts: snap.ts, tabs, windows: snap.windows.length, sig, ...(snap.source ? { source: snap.source } : {}) };
    const next = [entry, ...list].sort((a, b) => b.ts - a.ts);
    const drop = new Set(backupsToDelete(next.filter((b) => !b.source).map((b) => b.ts), Date.now()));
    await chrome.storage.local.set({ ['backup:' + snap.ts]: { ts: snap.ts, windows: snap.windows }, backups: next.filter((b) => !drop.has(b.ts)) });
    if (drop.size) await chrome.storage.local.remove([...drop].map((t) => 'backup:' + t));
    return true;
  });
}

export function deleteBackup(ts) {
  return serial(async () => {
    const list = await listBackups();
    await chrome.storage.local.set({ backups: list.filter((b) => b.ts !== ts) });
    await chrome.storage.local.remove('backup:' + ts);
  });
}
