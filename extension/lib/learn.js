// Learns which sites to keep awake: if you keep waking a site Tabmoon put to sleep, it stays awake.

import { LEARN_WAKES, LEARN_WINDOW_MS } from './config.js';
import { matchesAny } from './sites.js';

// wakes: { [site]: [ms, ...] }. Returns a new object with wakes older than 7 days dropped.
export function recordWake(wakes, site, now) {
  const out = {};
  for (const [s, times] of Object.entries(wakes)) {
    const recent = times.filter((t) => now - t < LEARN_WINDOW_MS);
    if (recent.length) out[s] = recent;
  }
  out[site] = [...(out[site] || []), now];
  return out;
}

export function shouldLearn(wakes, site, now, settings) {
  if (!site) return false;
  if (matchesAny(site, settings.awakeSites) || settings.learnBlock.includes(site)) return false;
  const recent = (wakes[site] || []).filter((t) => now - t < LEARN_WINDOW_MS);
  return recent.length >= LEARN_WAKES;
}
