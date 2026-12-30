// Takes the README screenshots in a real browser: docs/screenshots/*.png
// Needs Chrome for Testing or Chromium (see CONTRIBUTING.md, "npm run e2e"). Run: npm run screenshots
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const EXT = path.resolve(import.meta.dirname, '../extension');
const OUT = path.resolve(import.meta.dirname, '../docs/screenshots');
fs.mkdirSync(OUT, { recursive: true });
const exe = process.env.CHROME_PATH || chromium.executablePath();

// Local pages with everyday titles. Some hold extra memory so the numbers look like real use.
const PAGES = [
  ['Inbox (3) – Mail', 20],
  ['Pull request #482: Fix login redirect – Code review', 60],
  ['Sprint board – Team tracker', 40],
  ['API reference – Docs', 30],
  ['Trip ideas – Notes', 10],
  ['Q1 budget – Spreadsheet', 50],
  ['How V8 garbage collection works – Blog', 25],
  ['Design review – Whiteboard', 80],
  ['Flight search – Travel', 35],
  ['Recipe: lentil soup', 5],
  ['Weekly report draft – Docs', 15],
];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  res.setHeader('content-type', 'text/html; charset=utf-8');
  if (u.pathname === '/watch') {
    res.end(`<!doctype html><title>Long video – Videos</title>
      <body style="margin:0;background:#0f0f10;font-family:system-ui;color:#eee">
      <div style="padding:14px 24px;font-weight:700;font-size:18px">Videos</div>
      <div style="margin:0 24px;height:520px;border-radius:12px;background:linear-gradient(135deg,#2a2f3a,#14161b);display:grid;place-items:center;font-size:64px;color:#555">▶</div>
      <div style="padding:16px 24px;font-size:20px;font-weight:600">3-hour lofi mix for focus</div>
      <div style="padding:0 24px;color:#aaa">Up next · 24 more videos</div>
      <script>window.big=[];for(let i=0;i<40;i++)window.big.push(new Array(1e6).fill(i+.5))</script></body>`);
    return;
  }
  const i = Number(u.searchParams.get('i') || 0);
  const [title, mb] = PAGES[i] || ['Page', 5];
  res.end(`<!doctype html><title>${title}</title><body style="font-family:system-ui;padding:40px;color:#222">
    <h1 style="font-size:28px">${title.split(' – ')[0]}</h1><p style="color:#666;max-width:640px;line-height:1.6">${'Lorem ipsum dolor sit amet. '.repeat(20)}</p>
    <script>window.big=[];for(let i=0;i<${Math.round(mb / 8)};i++)window.big.push(new Array(1e6).fill(i+.5))</script></body>`);
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tm-shots-'));

const ctx = await chromium.launchPersistentContext(userDir, {
  executablePath: exe,
  headless: false,
  deviceScaleFactor: 2,
  args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, '--headless=new'],
  viewport: { width: 1280, height: 800 },
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let [sw] = ctx.serviceWorkers();
  if (!sw) sw = await ctx.waitForEvent('serviceworker');
  const id = sw.url().split('/')[2];

  for (const p of ctx.pages()) if (p.url() === 'about:blank') await p.close();
  for (let i = 0; i < PAGES.length; i++) await (await ctx.newPage()).goto(`${base}/page?i=${i}`);
  const video = await ctx.newPage();
  await video.goto(`${base}/watch`);
  await wait(1500);

  const onb = ctx.pages().find((p) => p.url().includes('onboarding'));
  await onb.bringToFront();
  await onb.setViewportSize({ width: 480, height: 800 });
  await onb.reload();
  await wait(1500);
  await onb.screenshot({ path: `${OUT}/setup-1-hello.png` });
  await onb.click('text=Let’s go');
  await wait(300);
  await onb.screenshot({ path: `${OUT}/setup-2-question.png` });
  await onb.click('[data-screen="goal"] [data-next]');
  await wait(200);
  await onb.click('#awakeNext');
  await wait(200);
  await onb.screenshot({ path: `${OUT}/setup-3-heavy.png` });
  // The heavy-tab card and a one-line message, on the video page.
  const videoNow = ctx.pages().find((p) => p.url().includes('/watch'));
  await videoNow.bringToFront();
  const vid = await sw.evaluate(async () => (await chrome.tabs.query({ url: '*://*/watch*' }))[0].id);
  await sw.evaluate(async (tabId) => {
    await chrome.tabs.sendMessage(tabId, { type: 'card', bytes: 4.1 * 1024 ** 3 });
    await chrome.tabs.sendMessage(tabId, { type: 'toast', text: 'Slept “Q1 budget – Spreadsheet” to stay under 12 GB.', undoId: 'x' });
  }, vid);
  await wait(600);
  await videoNow.screenshot({ path: `${OUT}/heavy-tab-card.png` });

  await onb.bringToFront();
  // Pretend three days passed, so the open tabs count as unused, then put the clock back.
  await sw.evaluate(() => {
    self.realNow = Date.now.bind(Date);
    Date.now = () => self.realNow() + 3 * 24 * 3600 * 1000;
  });
  await onb.click('[data-screen="heavy"] [data-next]');
  await wait(2500);
  await onb.screenshot({ path: `${OUT}/setup-4-ready.png` });
  await onb.click('#sleepNow');
  await wait(2000);
  await sw.evaluate(async () => {
    Date.now = self.realNow;
    const { log, backups } = await chrome.storage.local.get(['log', 'backups']);
    const now = Date.now();
    for (const e of log || []) if (e.ts > now) e.ts = now - 60_000;
    const future = (backups || []).filter((b) => b.ts > now);
    await chrome.storage.local.remove(future.map((b) => 'backup:' + b.ts));
    await chrome.storage.local.set({ log, backups: (backups || []).filter((b) => b.ts <= now) });
  });
  await onb.evaluate(() => chrome.runtime.sendMessage({ type: 'backupNow' }));

  // Popup after "Sleep them now".
  const popup = await ctx.newPage();
  await popup.setViewportSize({ width: 340, height: 430 });
  await popup.goto(`chrome-extension://${id}/popup/popup.html`);
  await wait(1200);
  await popup.screenshot({ path: `${OUT}/popup.png` });

  const opts = await ctx.newPage();
  await opts.setViewportSize({ width: 900, height: 760 });
  await opts.goto(`chrome-extension://${id}/options/options.html`);
  await opts.evaluate(() => chrome.runtime.sendMessage({ type: 'saveSettings', patch: { awakeSites: ['localhost', 'mail.example.com', 'chat.example.com'] } }));
  await opts.reload();
  await wait(800);
  await opts.screenshot({ path: `${OUT}/settings.png` });
  await opts.goto(`chrome-extension://${id}/options/options.html#backups`);
  await wait(800);
  await opts.click('.point >> text=Show tabs');
  await wait(500);
  await opts.screenshot({ path: `${OUT}/backups.png` });
  console.log('Saved screenshots to docs/screenshots/');
} finally {
  await ctx.close();
  server.close();
  fs.rmSync(userDir, { recursive: true, force: true });
}
