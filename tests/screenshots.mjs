// Screenshot regression: capture widths x states, pixel-compare to baselines.
// Baselines: tests/screenshots/baseline/*.png (regenerate: npm run test:screenshots:update)
// Actuals: tests/screenshots/actual/ (CI artifact). Needs Chrome (CHROME_PATH).
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import assert from 'node:assert';
const update = process.argv.includes('--update');
const WIDTHS = [320, 390, 768, 1024, 1440];
const TOLERANCE = 0.015;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.startsWith('/konic-salon-system/')) p = p.slice('/konic-salon-system'.length);
  if (p === '/') p = '/index.html';
  try { const b = await readFile(join(process.cwd(), p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b); }
  catch { const b = await readFile('404.html'); res.writeHead(404, { 'content-type': 'text/html' }); res.end(b); }
});
await new Promise(r => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}/konic-salon-system/`;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--force-device-scale-factor=1', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.emulateTimezone('Asia/Kolkata');
// Deterministic: freeze clock (open-now text), kill motion/smooth-scroll, hide loader.
await page.evaluateOnNewDocument(() => {
  const fixed = new Date('2026-12-19T10:00:00+05:30').getTime();
  const RealDate = Date;
  class FrozenDate extends RealDate { constructor(...a){ super(...(a.length?a:[fixed])); } static now(){ return fixed; } }
  window.Date = FrozenDate;
  const st = document.createElement('style');
  st.textContent = '*{scroll-behavior:auto!important;animation:none!important;transition:none!important}#loader{display:none!important}.reveal{opacity:1!important;transform:none!important}';
  document.addEventListener('DOMContentLoaded', () => document.head.append(st));
});
const wait = ms => new Promise(r => setTimeout(r, ms));
async function settle() {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo({top:y,behavior:'instant'}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
    scrollTo({top:0,behavior:'instant'});
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
    document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));
    const l = document.getElementById('loader'); if (l) l.style.display = 'none';
  });
  await page.waitForFunction(() => [...document.images].every(i => i.complete), { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}
const shots = WIDTHS.map(w => ({ name: `home-${w}`, width: w, state: async () => {} }));
shots.push({ name: 'menu-390', width: 390, state: async () => { await page.click('#menuBtn'); await wait(200); } });
shots.push({ name: 'lightbox-390', width: 390, state: async () => { await page.evaluate(() => document.querySelector('.gallery button').scrollIntoView({behavior:'instant',block:'center'})); await page.click('.gallery button'); await wait(300); } });
shots.push({ name: 'form-error-390', width: 390, state: async () => { await page.evaluate(() => document.querySelector('#bookForm').scrollIntoView({behavior:'instant',block:'center'})); await page.click('#bookForm button[type=submit]'); await wait(200); } });
shots.push({ name: 'services-1440', width: 1440, state: async () => { await page.evaluate(() => document.getElementById('services').scrollIntoView({behavior:'instant',block:'start'})); await wait(200); } });
await mkdir('tests/screenshots/baseline', { recursive: true });
await mkdir('tests/screenshots/actual', { recursive: true });
async function diffRatio(aBuf, bBuf) {
  return page.evaluate(async (a, b) => {
    const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const [ia, ib] = await Promise.all([load('data:image/png;base64,' + a), load('data:image/png;base64,' + b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return 1;
    const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, c.width, c.height).data;
    x.clearRect(0, 0, c.width, c.height); x.drawImage(ib, 0, 0);
    const db = x.getImageData(0, 0, c.width, c.height).data;
    let diff = 0;
    for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) > 16 || Math.abs(da[i + 1] - db[i + 1]) > 16 || Math.abs(da[i + 2] - db[i + 2]) > 16) diff++;
    return diff / (c.width * c.height);
  }, aBuf.toString('base64'), bBuf.toString('base64'));
}
let missing = 0; const failures = [];
for (const shot of shots) {
  await page.setViewport({ width: shot.width, height: 900 });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await settle(); await shot.state();
  const png = Buffer.from(await page.screenshot({ type: 'png' }));
  await writeFile(`tests/screenshots/actual/${shot.name}.png`, png);
  const baselinePath = `tests/screenshots/baseline/${shot.name}.png`;
  if (update) { await writeFile(baselinePath, png); console.log('baseline updated', shot.name); continue; }
  if (!existsSync(baselinePath)) { missing++; console.log('MISSING baseline', shot.name); continue; }
  const ratio = await diffRatio(await readFile(baselinePath), png);
  console.log('screenshot', shot.name, 'diff', (ratio * 100).toFixed(3) + '%');
  if (ratio > TOLERANCE) failures.push(`${shot.name}: ${(ratio * 100).toFixed(2)}% differ`);
}
await browser.close(); server.close();
assert.deepEqual(failures, [], `screenshot regressions: ${failures.join(', ')}`);
assert.equal(missing, 0, `${missing} screenshot baselines missing - run update and commit`);
console.log(update ? 'SCREENSHOT BASELINES UPDATED' : 'SCREENSHOT REGRESSION PASS');
