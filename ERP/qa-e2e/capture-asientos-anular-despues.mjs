import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '../../docs/sesiones/asientos-anular-sin-reverso-2026-11-18');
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
page.setDefaultTimeout(15000);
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

await page.goto(`${BASE}/contabilidad/asientos`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
await dismissPeriodo(page);

await page.keyboard.press('Escape');
const todos = page.getByRole('checkbox', { name: /^Todos$/i });
if (await todos.isVisible().catch(() => false)) {
  await todos.check();
  await page.waitForTimeout(1500);
}

console.log('anular in page', await page.getByRole('button', { name: /^Anular$/ }).count());
console.log('rows', await page.locator('tbody tr').count());

const rowBtns = page.getByRole('button', { name: /^Anular$/ });
if (await rowBtns.count()) {
  await rowBtns.first().click();
} else {
  const n = await page.locator('tbody tr').count();
  let opened = false;
  for (let i = 0; i < Math.min(n, 12); i++) {
    await page.locator('tbody tr').nth(i).click();
    await page.waitForTimeout(700);
    const det = page.getByRole('button', { name: /^Anular$/ });
    if (await det.isVisible().catch(() => false)) {
      await det.click();
      opened = true;
      break;
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  if (!opened) console.log('no Anular in first rows');
}

await page.getByRole('heading', { name: /Anular comprobante/i }).waitFor({ timeout: 8000 });
const motivo = page.locator('textarea').first();
if (await motivo.isVisible().catch(() => false)) {
  await motivo.fill('cuenta mal imputada, duplicado, periodo incorrecto');
}
await page.waitForTimeout(400);

const box = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('div')];
  const dlg = nodes.find((el) => {
    const t = el.textContent || '';
    const r = el.getBoundingClientRect();
    return t.includes('Anular comprobante') && t.includes('No se crea') && r.width > 280 && r.width < 900 && r.height > 150;
  });
  const r = dlg?.getBoundingClientRect();
  return r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null;
});
fs.writeFileSync(path.join(OUT, 'boxes-anular.json'), JSON.stringify(box, null, 2));
fs.writeFileSync(path.join(OUT, 'pins-anular.json'), JSON.stringify(
  box
    ? { x: ((box.x + box.w / 2) / 1536) * 100, y: ((box.y + box.h / 2) / 960) * 100 }
    : { x: 50, y: 48 },
  null,
  2,
));
await shot(page, 'despues-asientos-anular.png');
await browser.close();
