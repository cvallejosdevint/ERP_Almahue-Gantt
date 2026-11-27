import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '../../docs/sesiones/temporadas-catalogo-2026-11-17');
fs.mkdirSync(OUT, { recursive: true });

const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = 'http://localhost:5174';

async function dismissPeriodo(page) {
  for (const name of [/Confirmar \d{4}-\d{2}/, /Más tarde/i]) {
    const btn = page.getByRole('button', { name });
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      await page.waitForTimeout(400);
    }
  }
}

async function shot(page, name) {
  await page.setViewportSize({ width: 1536, height: 960 });
  const dest = path.join(OUT, name);
  await page.screenshot({ path: dest, clip: { x: 0, y: 0, width: 1536, height: 960 } });
  console.log('saved', dest);
}

async function rect(page, locator) {
  const h = await locator.elementHandle();
  if (!h) return null;
  return page.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, h);
}

const browser = await chromium.launch({
  executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
  channel: fs.existsSync(CHROME) ? undefined : 'chrome',
  headless: true,
});
const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  localStorage.setItem('almahue-erp-demo-mode', 'false');
});
const page = await ctx.newPage();
page.setDefaultTimeout(20000);
page.setDefaultNavigationTimeout(20000);

await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
if (page.url().includes('/login')) {
  await page.locator('input[type="email"]').fill('admin@almahue.local');
  await page.locator('input[type="password"]').fill('Admin123!');
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 30000 });
}
await page.waitForTimeout(800);
await dismissPeriodo(page);

await page.goto(`${BASE}/catalogos/temporadas`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
await dismissPeriodo(page);
await page.getByText('26/27').first().waitFor({ timeout: 15000 });
const rowExp = page.locator('tbody tr').filter({ hasText: '26/27' }).first();
const rowAgr = page.locator('tbody tr').filter({ hasText: '26/27-AGR' }).first();
const boxesTemp = [await rect(page, rowExp), await rect(page, rowAgr)].filter(Boolean);
fs.writeFileSync(path.join(OUT, 'boxes-temporadas.json'), JSON.stringify(boxesTemp, null, 2));
await shot(page, 'despues-temporadas.png');

await page.goto(`${BASE}/contratistas/ingreso-diario`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await dismissPeriodo(page);
await page.getByRole('button', { name: /Nuevo ingreso/i }).click();
await page.waitForTimeout(900);
const tempSelect = page.locator('select').filter({ has: page.locator('option', { hasText: '26/27' }) }).first();
await tempSelect.waitFor({ timeout: 10000 });
await tempSelect.evaluate((el) => {
  el.size = Math.min(el.options.length, 8);
  el.style.height = 'auto';
});
await page.waitForTimeout(300);
const boxSel = await rect(page, tempSelect);
fs.writeFileSync(path.join(OUT, 'boxes-ingreso.json'), JSON.stringify(boxSel, null, 2));
const pinIngreso = await page.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return {
    x: ((r.x + r.width / 2) / 1536) * 100,
    y: ((r.y + r.height / 2) / 960) * 100,
  };
}, await tempSelect.elementHandle());
fs.writeFileSync(path.join(OUT, 'pins-ingreso.json'), JSON.stringify(pinIngreso, null, 2));
await shot(page, 'despues-ingreso-diario.png');

await page.keyboard.press('Escape');
await page.goto(`${BASE}/contratistas/traspaso`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await dismissPeriodo(page);
const pinTraspaso = { x: 50, y: 28 };
const h1 = page.locator('h1, h2').first();
const rTras = await rect(page, h1);
if (rTras) {
  pinTraspaso.x = ((rTras.x + rTras.w / 2) / 1536) * 100;
  pinTraspaso.y = ((rTras.y + rTras.h / 2) / 960) * 100;
}
fs.writeFileSync(path.join(OUT, 'pins-traspaso.json'), JSON.stringify({ pin: pinTraspaso, box: rTras }, null, 2));
await shot(page, 'despues-traspaso.png');

const pinTemp = await page.evaluate(() => ({ x: 0, y: 0 }));
await page.goto(`${BASE}/catalogos/temporadas`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const pinRows = [];
for (const loc of [page.locator('tbody tr').filter({ hasText: '26/27' }).first(), page.locator('tbody tr').filter({ hasText: '26/27-AGR' }).first()]) {
  const h = await loc.elementHandle();
  if (!h) continue;
  pinRows.push(await page.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      x: ((r.x + r.width / 2) / 1536) * 100,
      y: ((r.y + r.height / 2) / 960) * 100,
    };
  }, h));
}
fs.writeFileSync(path.join(OUT, 'pins-temporadas.json'), JSON.stringify(pinRows, null, 2));
void pinTemp;

await browser.close();
