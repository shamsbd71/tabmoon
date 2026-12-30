// Memory estimates. Stable Chrome and Edge don't tell extensions how much memory a tab uses,
// so Tabmoon estimates it from each page's JavaScript heap (performance.memory) plus a fixed
// cost per awake tab. The numbers are shown as estimates everywhere. See README "How memory is measured".

import { MB, GB } from './config.js';
import { siteOf } from './sites.js';

// Cost of an awake tab beyond its JavaScript heap: page layout, images, its share of the GPU and so on.
export const TAB_BASE_BYTES = 40 * MB;
// An awake tab we have no number for yet (a browser page, or not measured yet).
export const UNKNOWN_TAB_BYTES = 80 * MB;
// The rest of the browser: its main process, GPU process, extensions.
export const BROWSER_BASE_BYTES = 400 * MB;
// The JavaScript heap is only part of what a page uses.
export const HEAP_FACTOR = 1.5;

export function isAsleep(tab) {
  return !!tab.discarded || tab.status === 'unloaded';
}

// reports: { [tabId]: { heap: bytes } }
// Tabs from the same site often share one process, and then each reports the same heap.
// Tabs of one site with exactly the same heap number split it instead of counting it twice.
export function estimateTabs(tabs, reports) {
  const groups = new Map();
  for (const t of tabs) {
    const r = reports[t.id];
    if (isAsleep(t) || !r || !(r.heap > 0)) continue;
    const key = siteOf(t.url) + '|' + r.heap;
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  const out = {};
  for (const t of tabs) {
    if (isAsleep(t)) {
      out[t.id] = 0;
      continue;
    }
    const r = reports[t.id];
    if (!r || !(r.heap > 0)) {
      out[t.id] = UNKNOWN_TAB_BYTES;
      continue;
    }
    const share = groups.get(siteOf(t.url) + '|' + r.heap) || 1;
    out[t.id] = TAB_BASE_BYTES + (r.heap * HEAP_FACTOR) / share;
  }
  return out;
}

export function browserTotal(estimates) {
  let sum = BROWSER_BASE_BYTES;
  for (const v of Object.values(estimates)) sum += v;
  return sum;
}

// Limit choices from the computer's memory: fast / a bit of both / tabs ready.
export function limitOptions(capacityBytes) {
  const gb = capacityBytes / GB;
  if (gb <= 4.5) return [1.5, 2, 2.5];
  if (gb <= 8.5) return [3, 4, 5];
  if (gb <= 16.5) return [4, 6, 8];
  if (gb <= 32.5) return [8, 12, 16];
  return [12, 16, 24];
}

export function formatBytes(bytes) {
  if (bytes >= 0.95 * GB) return (bytes / GB).toFixed(1).replace(/\.0$/, '') + ' GB';
  return Math.max(1, Math.round(bytes / MB)) + ' MB';
}

// Short text for the toolbar badge (4 characters fit).
export function badgeText(bytes) {
  const gb = bytes / GB;
  if (gb >= 10) return Math.round(gb) + 'G';
  return gb.toFixed(1);
}

export function formatGB(gb) {
  return (Number.isInteger(gb) ? gb : gb.toFixed(1)) + ' GB';
}
