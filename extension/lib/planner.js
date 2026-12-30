// Decides which tabs may sleep, and which to sleep first. No browser calls here, so it can be tested.

import { RECENT_MS, STALE_MS, TARGET_SHARE, LOW_SYSTEM_SHARE, HEAVY_TAB_BYTES, GB } from './config.js';
import { isWebUrl, siteOf, matchesAny, isHeavySite } from './sites.js';
import { isAsleep } from './memory.js';

// ctx: { now, awakeSites: [], dirty: {tabId: true}, lastUsed: {tabId: ms} }
// Returns why a tab must stay awake, or '' if it may sleep.
export function keepAwakeReason(tab, ctx, { ignoreRecent = false } = {}) {
  if (isAsleep(tab)) return 'asleep';
  if (!isWebUrl(tab.url)) return 'browser-page';
  if (tab.active) return 'active';
  if (tab.pinned) return 'pinned';
  if (tab.audible) return 'sound';
  if (tab.status === 'loading') return 'loading';
  if (ctx.dirty && ctx.dirty[tab.id]) return 'typing';
  if (matchesAny(siteOf(tab.url), ctx.awakeSites || [])) return 'site';
  if (!ignoreRecent && ctx.now - lastUsed(tab, ctx) < RECENT_MS) return 'recent';
  return '';
}

export function lastUsed(tab, ctx) {
  const ours = ctx.lastUsed ? ctx.lastUsed[tab.id] : 0;
  return Math.max(tab.lastAccessed || 0, ours || 0);
}

export function canSleep(tab, ctx, opts) {
  return keepAwakeReason(tab, ctx, opts) === '';
}

// Heaviest first. Same size: the one unused longest goes first.
export function sleepOrder(tabs, estimates, ctx) {
  return tabs
    .filter((t) => canSleep(t, ctx))
    .sort((a, b) => (estimates[b.id] || 0) - (estimates[a.id] || 0) || lastUsed(a, ctx) - lastUsed(b, ctx));
}

// How many bytes to free now. 0 means nothing to do.
// Over the limit: get back under 90% of it. Computer short on memory: free up to the safe share.
export function bytesToFree({ total, limitBytes, system }) {
  let need = 0;
  if (total > limitBytes) need = total - TARGET_SHARE * limitBytes;
  if (system && system.capacity > 0 && system.available < LOW_SYSTEM_SHARE * system.capacity) {
    need = Math.max(need, (LOW_SYSTEM_SHARE + 0.04) * system.capacity - system.available);
  }
  return Math.max(0, need);
}

export function planSleep(tabs, estimates, ctx, need) {
  const picked = [];
  let freed = 0;
  if (need <= 0) return { picked, freed };
  for (const t of sleepOrder(tabs, estimates, ctx)) {
    if (freed >= need) break;
    picked.push(t);
    freed += estimates[t.id] || 0;
  }
  return { picked, freed };
}

// Tabs that onboarding offers to sleep: not used for 2+ days and allowed to sleep.
export function staleTabs(tabs, ctx) {
  return tabs.filter((t) => {
    const used = lastUsed(t, ctx);
    return used > 0 && ctx.now - used >= STALE_MS && canSleep(t, ctx);
  });
}

// Heavy video or social tabs. `snooze` holds tabs the user said "Not now" to.
export function heavyTabs(tabs, estimates, ctx) {
  return tabs.filter((t) => {
    if (isAsleep(t) || !isHeavySite(siteOf(t.url))) return false;
    if ((estimates[t.id] || 0) < HEAVY_TAB_BYTES) return false;
    if (ctx.snooze && ctx.snooze[t.id] > ctx.now) return false;
    return true;
  });
}

// What to do with one heavy tab.
// 'card'    you're looking at it, and you asked to be asked
// 'refresh' you're looking at it, and you said "just fix it"
// 'sleep'   it's in the background
// ''        leave it (it plays sound, you're typing in it, or you keep it awake)
export function heavyAction(tab, ctx, heavyMode) {
  if (tab.active) {
    // Never refresh a tab under you while it plays: ask instead, even in "just fix it" mode.
    if (tab.audible) return 'card';
    return heavyMode === 'auto' ? 'refresh' : 'card';
  }
  return canSleep(tab, ctx, { ignoreRecent: true }) ? 'sleep' : '';
}

export function limitBytesOf(settings) {
  return settings.limitGB * GB;
}
