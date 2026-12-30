import { AWAKE_SUGGESTED, WORK_OFFERED, HEAVY_SITES } from './config.js';

export function isWebUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

// "https://www.youtube.com/watch?v=1" -> "youtube.com". Returns '' for non-web addresses.
export function siteOf(url) {
  if (!isWebUrl(url)) return '';
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

// Turns what a person types ("https://www.github.com/x", "GitHub.com") into a site pattern.
export function cleanSite(text) {
  let s = String(text || '').trim().toLowerCase();
  if (!s) return '';
  if (!/^[a-z]+:\/\//.test(s)) s = 'http://' + s;
  try {
    return new URL(s).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// "mail.google.com" matches "mail.google.com" and "google.com"'s pattern only if equal or a subdomain.
export function siteMatches(site, pattern) {
  if (!site || !pattern) return false;
  return site === pattern || site.endsWith('.' + pattern);
}

export function matchesAny(site, patterns) {
  return patterns.some((p) => siteMatches(site, p));
}

export function isHeavySite(site) {
  return matchesAny(site, HEAVY_SITES);
}

function labelFor(site) {
  for (const [p, label] of [...AWAKE_SUGGESTED, ...WORK_OFFERED]) {
    if (siteMatches(site, p)) return label;
  }
  return site;
}

// Chips for the onboarding "never sleep" question, built from the open tabs.
// Known message, call and music sites (and anything playing sound) come first and are picked.
// Known work sites come next, not picked. Then the most-opened other sites, not picked.
export function suggestSites(tabs, max = 12) {
  const counts = new Map();
  const audible = new Set();
  for (const t of tabs) {
    const site = siteOf(t.url);
    if (!site) continue;
    counts.set(site, (counts.get(site) || 0) + 1);
    if (t.audible) audible.add(site);
  }
  const out = [];
  const used = new Set();
  const add = (pattern, label, picked) => {
    if (used.has(pattern) || out.length >= max) return;
    used.add(pattern);
    out.push({ site: pattern, label, picked });
  };
  const open = [...counts.keys()];
  for (const [pattern, label] of AWAKE_SUGGESTED) {
    if (open.some((s) => siteMatches(s, pattern))) add(pattern, label, true);
  }
  for (const s of audible) add(s, labelFor(s), true);
  for (const [pattern, label] of WORK_OFFERED) {
    if (open.some((s) => siteMatches(s, pattern))) add(pattern, label, false);
  }
  const others = [...counts.entries()]
    .filter(([s]) => ![...used].some((p) => siteMatches(s, p)))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  for (const [s] of others) add(s, s, false);
  return out;
}

export function friendlyList(names) {
  if (names.length <= 1) return names.join('');
  if (names.length === 2) return names.join(' and ');
  if (names.length <= 4) return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  return names.slice(0, 3).join(', ') + ' and ' + (names.length - 3) + ' more';
}
