import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// Loads the extension into a real browser and walks through onboarding, the popup, sleeping, Undo,
// limits, import and restore. Screenshots go to test/e2e/shots/.
//
// Branded Chrome and Edge no longer load unpacked extensions from the command line, so this uses
// Chrome for Testing or Chromium. Either set CHROME_PATH, or run `npx playwright-core install chromium`.
const EXT = path.resolve(import.meta.dirname, '../../extension');
const OUT = path.resolve(import.meta.dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });
const exe = process.env.CHROME_PATH || chromium.executablePath();

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const n = u.searchParams.get('n') || '';
  res.setHeader('content-type', 'text/html');
  if (u.pathname === '/heavy') {
    res.end(`<title>Heavy ${n}</title><h1>Heavy page</h1><script>window.big=[];for(let i=0;i<60;i++){window.big.push(new Array(1e6).fill(i+0.5))}</script>`);
  } else if (u.pathname === '/form') {
    res.end(`<title>Form</title><form><textarea id="t"></textarea><button>Send</button></form>`);
  } else if (u.pathname === '/video') {
    res.end(`<title>Video</title><p>no video</p>`);
  } else {
    res.end(`<title>Page ${n}</title><h1>Page ${n}</h1><p>Hello</p>`);
  }
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tm-e2e-'));

const results = [];
const ok = (name, cond, extra = '') => {
  results.push(`${cond ? 'PASS' : 'FAIL'} ${name} ${extra}`);
};

const ctx = await chromium.launchPersistentContext(userDir, {
  executablePath: exe,
  headless: false,
  args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, '--headless=new', '--window-size=1280,860'],
  viewport: { width: 1280, height: 860 },
});

try {
  // Open some tabs first so onboarding has something to show. (Install happens at launch, so
  // the onboarding tab appears right away; these tabs open alongside.)
  let [sw] = ctx.serviceWorkers();
  if (!sw) sw = await ctx.waitForEvent('serviceworker', { timeout: 15000 });
  const extId = sw.url().split('/')[2];
  ok('service worker started', !!extId, extId);

  const pages = [];
  for (let i = 1; i <= 5; i++) {
    const p = await ctx.newPage();
    await p.goto(`${base}/page?n=${i}`);
    pages.push(p);
  }
  const heavy = await ctx.newPage();
  await heavy.goto(`${base}/heavy?n=1`);
  const form = await ctx.newPage();
  await form.goto(`${base}/form`);
  await form.fill('#t', 'half-written message');

  // Find the onboarding page.
  await new Promise((r) => setTimeout(r, 1500));
  let onb = ctx.pages().find((p) => p.url().includes('onboarding'));
  ok('onboarding opened by itself', !!onb);
  if (!onb) {
    onb = await ctx.newPage();
    await onb.goto(`chrome-extension://${extId}/onboarding/onboarding.html`);
  }
  await onb.bringToFront();
  await onb.setViewportSize({ width: 520, height: 860 });
  await onb.reload();
  await onb.waitForTimeout(1500);
  await onb.screenshot({ path: `${OUT}/1-hello.png` });
  await onb.click('text=Let’s go');
  await onb.waitForTimeout(400);
  const ram = await onb.textContent('#ramLine');
  ok('goal screen shows memory', /has \d+ GB/.test(ram), ram);
  await onb.screenshot({ path: `${OUT}/2-goal.png` });
  await onb.click('[data-screen="goal"] [data-next]');
  await onb.waitForTimeout(300);
  const chips = await onb.$$eval('.chip', (els) => els.map((e) => e.textContent));
  ok('awake screen shows chips from open tabs', chips.length > 0, JSON.stringify(chips));
  await onb.screenshot({ path: `${OUT}/3-awake.png` });
  await onb.click('#awakeNext');
  await onb.waitForTimeout(300);
  await onb.screenshot({ path: `${OUT}/4-heavy.png` });
  // Pretend three days passed, so the open tabs count as unused for 2+ days.
  await sw.evaluate(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + 3 * 24 * 3600 * 1000;
  });
  await onb.click('[data-screen="heavy"] [data-next]');
  await onb.waitForTimeout(2500);
  await onb.screenshot({ path: `${OUT}/5-ready.png` });
  const done = await onb.$$eval('#doneList li', (els) => els.map((e) => e.textContent));
  ok('ready screen lists what was done', done.length >= 2, JSON.stringify(done));
  const offer = await onb.textContent('#offerCount');
  ok('ready screen offers to sleep unused tabs', /haven’t been used/.test(offer), offer);
  await onb.click('#sleepNow');
  await onb.waitForTimeout(2000);
  await onb.screenshot({ path: `${OUT}/5b-ready-slept.png` });
  ok('sleep them now', /Slept \d+ tab/.test(await onb.textContent('#sleptLine')), await onb.textContent('#sleptLine'));
  await onb.click('#undo');
  await onb.waitForTimeout(2500);

  const settings = await sw.evaluate(() => chrome.storage.local.get('settings'));
  ok('settings saved as onboarded', settings.settings && settings.settings.onboarded === true, JSON.stringify(settings.settings));

  // Measurements
  const sess = await sw.evaluate(() => chrome.storage.session.get(['reports', 'dirty']));
  const heavyId = await sw.evaluate(async () => (await chrome.tabs.query({ title: 'Heavy 1' }))[0].id);
  const formId = await sw.evaluate(async () => (await chrome.tabs.query({ title: 'Form' }))[0].id);
  const heavyHeap = sess.reports && sess.reports[heavyId] ? sess.reports[heavyId].heap : 0;
  ok('heavy page heap measured', heavyHeap > 100 * 1024 * 1024, `${Math.round(heavyHeap / 1048576)} MB`);
  ok('typing tab marked as typing', !!(sess.dirty && sess.dirty[formId]));

  const backups = await sw.evaluate(() => chrome.storage.local.get('backups'));
  ok('a backup exists', backups.backups && backups.backups.length > 0, JSON.stringify(backups.backups && backups.backups.map((b) => b.tabs)));

  // Popup: pretend 3 hours passed so tabs count as unused.
  await sw.evaluate(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + 3 * 3600 * 1000;
  });
  const popup = await ctx.newPage();
  await popup.setViewportSize({ width: 340, height: 520 });
  await popup.goto(`chrome-extension://${extId}/popup/popup.html`);
  await popup.waitForTimeout(800);
  await popup.screenshot({ path: `${OUT}/6-popup.png` });
  const counts1 = await popup.textContent('#counts');
  await popup.click('#free');
  await popup.waitForTimeout(2500);
  await popup.screenshot({ path: `${OUT}/7-popup-freed.png` });
  const tabs = await sw.evaluate(async () => (await chrome.tabs.query({})).map((t) => ({ title: t.title, discarded: t.discarded, active: t.active })));
  const slept = tabs.filter((t) => t.discarded).map((t) => t.title);
  ok('Free memory slept tabs', slept.length >= 4, JSON.stringify(slept));
  ok('typing tab stayed awake', !slept.includes('Form'));
  
  // Undo
  await popup.click('#freedUndo');
  await popup.waitForTimeout(2500);
  const after = await sw.evaluate(async () => (await chrome.tabs.query({})).filter((t) => t.discarded).length);
  ok('Undo woke the tabs', after === 0, `still asleep: ${after}`);

  // Heavy card and toast UI inside a page
  await new Promise((r) => setTimeout(r, 1500));
  const heavy2 = ctx.pages().find((p) => p.url().includes('/heavy'));
  await heavy2.bringToFront();
  const heavyNow = await sw.evaluate(async () => (await chrome.tabs.query({ url: '*://*/heavy*' }))[0].id);
  await sw.evaluate(async (id) => {
    await chrome.tabs.sendMessage(id, { type: 'card', bytes: 4.1 * 1024 ** 3 });
    await chrome.tabs.sendMessage(id, { type: 'toast', text: 'Slept “Q1 budget – Sheets” to stay under 6 GB.', undoId: 'x' });
  }, heavyNow);
  await heavy2.waitForTimeout(600);
  await heavy2.screenshot({ path: `${OUT}/8-card-toast.png` });

  // Limit: set a tiny limit and run a check from an own page.
  const opts = await ctx.newPage();
  await opts.goto(`chrome-extension://${extId}/options/options.html`);
  await opts.waitForTimeout(800);
  await opts.screenshot({ path: `${OUT}/9-settings.png`, fullPage: true });
  await opts.evaluate(() => chrome.runtime.sendMessage({ type: 'saveSettings', patch: { limitGB: 0.5 } }));
  const st = await opts.evaluate(() => chrome.runtime.sendMessage({ type: 'check' }));
  ok('over-limit check slept tabs', st.asleep > 0, JSON.stringify({ total: Math.round(st.total / 1048576), asleep: st.asleep, log: st.log.map((l) => l.text) }));

  // Waking a tab Tabmoon slept is noticed (this is how it learns which sites to keep awake).
  const woke = await sw.evaluate(async () => {
    const { slept } = await chrome.storage.session.get('slept');
    const id = Number(Object.keys(slept || {})[0]);
    if (!id) return { error: 'nothing slept' };
    await chrome.tabs.update(id, { active: true });
    await new Promise((r) => setTimeout(r, 1500));
    const { wakes } = await chrome.storage.local.get('wakes');
    return { wakes };
  });
  ok('waking a slept tab is noticed', woke.wakes && Object.keys(woke.wakes).length === 1, JSON.stringify(woke));

  // Import a OneTab list
  const oneTab = path.join(OUT, 'onetab.txt');
  fs.writeFileSync(oneTab, `${base}/page?n=91 | Imported A\n${base}/page?n=92 | Imported B\n`);
  await opts.goto(`chrome-extension://${extId}/options/options.html#backups`);
  await opts.waitForTimeout(600);
  await opts.setInputFiles('#importFile', oneTab);
  await opts.waitForTimeout(800);
  const status = await opts.textContent('#backupStatus');
  ok('OneTab import', /Imported 1 backup/.test(status), status);
  await opts.screenshot({ path: `${OUT}/10-backups.png`, fullPage: true });

  // Restore the imported backup
  const before = (await sw.evaluate(async () => (await chrome.tabs.query({})).length));
  await opts.click('.point:has(.src) >> text=Open all');
  await opts.waitForTimeout(2500);
  const restored = await sw.evaluate(async () => (await chrome.tabs.query({})).filter((t) => /Imported|n=9[12]/.test(t.title + t.url)).map((t) => ({ url: t.url, discarded: t.discarded, status: t.status })));
  ok('restore opened the tabs', restored.length === 2, JSON.stringify(restored));
  ok('restored tabs beyond the first open asleep', restored.some((t) => t.discarded), '');

  // Sleeping is remembered, so waking a site often can keep it awake later
  const learnRes = await sw.evaluate(async () => {
    const [t] = await chrome.tabs.query({ title: 'Page 1' });
    const s = await chrome.storage.session.get('slept');
    return { id: t.id, slept: s.slept };
  });
  ok('slept tabs recorded', learnRes.slept && Object.keys(learnRes.slept).length > 0, '');
} catch (e) {
  results.push('ERROR ' + (e.stack || e));
} finally {
  console.log(results.join('\n'));
  await ctx.close();
  server.close();
  fs.rmSync(userDir, { recursive: true, force: true });
  if (results.some((r) => !r.startsWith('PASS'))) process.exitCode = 1;
}
