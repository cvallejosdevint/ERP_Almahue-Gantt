import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '../../docs/sesiones/temporadas-catalogo-2026-11-17');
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
  await page.screenshot({
    path: path.join(OUT, name),
    clip: { x: 0, y: 0, width: 1536, height: 960 },
  });
  console.log('saved', name);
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
await page.waitForTimeout(600);
if (page.url().includes('/login')) {
  await page.locator('input[type="email"]').fill('admin@almahue.local');
  await page.locator('input[type="password"]').fill('Admin123!');
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 30000 });
}
await dismissPeriodo(page);

await page.goto(`${BASE}/contratistas/ingreso-diario`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
await dismissPeriodo(page);
const nuevo = page.getByRole('button', { name: /Nuevo ingreso/i });
console.log('nuevo visible', await nuevo.isVisible().catch(() => false), 'url', page.url());
await nuevo.click();
await page.waitForTimeout(1500);
console.log('page text sample', (await page.locator('body').innerText()).slice(0, 400));
const hasPopup = await page.locator('[aria-haspopup="listbox"]').count();
const combobox = await page.locator('[role="combobox"]').count();
const buttonsAll = await page.locator('button').count();
console.log({ hasPopup, combobox, buttonsAll });
const temporadaField = page.locator('div').filter({ has: page.getByText('Temporada', { exact: true }) }).filter({ has: page.getByRole('button') }).last();
const combo = page.locator('[aria-haspopup="listbox"]').filter({ hasText: '26/27' }).first();
await combo.click();
await page.waitForTimeout(600);
const opt = page.getByRole('option', { name: /26\/27/ }).first();
await opt.waitFor({ timeout: 8000 });
const list = page.locator('[role="listbox"]').first();
const boxSel = await page.evaluate(() => {
  const listEl = document.querySelector('[role="listbox"]');
  const btn = [...document.querySelectorAll('button[aria-expanded="true"]')][0];
  const r1 = listEl?.getBoundingClientRect();
  const r2 = btn?.getBoundingClientRect();
  return {
    list: r1 ? { x: r1.x, y: r1.y, w: r1.width, h: r1.height } : null,
    btn: r2 ? { x: r2.x, y: r2.y, w: r2.width, h: r2.height } : null,
  };
});
fs.writeFileSync(path.join(OUT, 'boxes-ingreso.json'), JSON.stringify(boxSel, null, 2));
const pin = boxSel.btn
  ? {
      x: ((boxSel.btn.x + boxSel.btn.w / 2) / 1536) * 100,
      y: ((boxSel.btn.y + boxSel.btn.h / 2) / 960) * 100,
    }
  : { x: 70, y: 48 };
fs.writeFileSync(path.join(OUT, 'pins-ingreso.json'), JSON.stringify(pin, null, 2));
void temporadaField;
await shot(page, 'despues-ingreso-diario.png');

await page.keyboard.press('Escape');
await page.goto(`${BASE}/contratistas/traspaso`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await dismissPeriodo(page);
const h1 = page.locator('h1').first();
const rTras = await h1.boundingBox();
fs.writeFileSync(path.join(OUT, 'pins-traspaso.json'), JSON.stringify({
  x: rTras ? ((rTras.x + rTras.width / 2) / 1536) * 100 : 40,
  y: rTras ? ((rTras.y + rTras.height / 2) / 960) * 100 : 22,
}, null, 2));
await shot(page, 'despues-traspaso.png');

await browser.close();
