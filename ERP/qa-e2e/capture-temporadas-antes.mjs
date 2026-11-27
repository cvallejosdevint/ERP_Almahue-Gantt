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
await page.waitForTimeout(1500);
await dismissPeriodo(page);
await shot(page, 'antes-temporadas.png');

await page.goto(`${BASE}/contratistas/ingreso-diario`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await dismissPeriodo(page);
const nuevo = page.getByRole('button', { name: /Nuevo ingreso/i }).first();
if (await nuevo.isVisible().catch(() => false)) {
  await nuevo.click();
  await page.waitForTimeout(800);
}
await shot(page, 'antes-ingreso-diario.png');

await browser.close();
