import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(__dirname, '../../docs/qa/resultados');
const OPS = 'demo123';
const PERIODO = '2026-11';

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, `_docs-${name}.png`), fullPage: true }).catch(() => {});
}

async function ensureSesionPeriodo(page) {
  const chip = page.getByTitle(/Periodo contable de trabajo/i);
  const txt = await chip.innerText().catch(() => '');
  console.log('chip', txt.replace(/\s+/g, ' '));
  if (txt.includes(PERIODO)) return;
  await chip.click();
  const pop = page.locator('div').filter({ hasText: 'Periodo de trabajo' }).filter({ hasText: /Aplicar/ }).last();
  await pop.waitFor({ state: 'visible', timeout: 5000 });
  await pop.locator('select').nth(0).selectOption('2026');
  await pop.locator('select').nth(1).selectOption('11');
  await pop.getByRole('button', { name: /Aplicar 2026-11/ }).click();
  await page.waitForTimeout(800);
  console.log('chip after', (await chip.innerText().catch(() => '')).replace(/\s+/g, ' '));
}

async function login(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.evaluate(() => localStorage.setItem('almahue-erp-demo-mode', 'false'));
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email, { force: true });
  await page.locator('input[type="password"]').first().fill(OPS, { force: true });
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 25000 });
  const masTarde = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
  if (await masTarde.isVisible({ timeout: 1500 }).catch(() => false)) await masTarde.click();
  const demo = page.getByRole('button', { name: /^Modo demo$/i });
  if (await demo.isVisible({ timeout: 2000 }).catch(() => false)) {
    await demo.click();
    await page.getByRole('button', { name: /^Modo real$/i }).waitFor({ timeout: 8000 });
  }
  await ensureSesionPeriodo(page);
}

async function pickSearchable(page, labelRe, query) {
  const toggle = page.locator('button[aria-haspopup="listbox"]').filter({ hasText: labelRe }).first();
  if (await toggle.isVisible({ timeout: 5000 }).catch(() => false)) {
    await toggle.click({ force: true });
  } else {
    await page.locator('button[aria-haspopup="listbox"]').first().click({ force: true });
  }
  const box = page.locator('[role="listbox"] input, [role="dialog"] input, .fixed input').last();
  if (await box.count()) await box.fill(query);
  await page.waitForTimeout(400);
  const opt = page.locator('[role="listbox"] [role="option"], [role="option"]').first();
  if (await opt.count()) await opt.click().catch(() => {});
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
    headless: true,
  });

  {
    const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
    const page = await ctx.newPage();
    await login(page, 'erojas@almahuexport.cl');
    await page.goto(`${BASE}/compras/ordenes/nueva`);
    await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(600);
    await pickSearchable(page, /Buscar proveedor/i, 'Insumos');
    await page.getByRole('button', { name: /Siguiente|Agregar línea|Agregar item/i }).first().click().catch(() => {});
    await pickSearchable(page, /Artículo|Insumo|Producto/i, 'Cereza');
    const qty = page.locator('input[type="number"]').first();
    if (await qty.count()) await qty.fill('2');
    const guardar = page.getByRole('button', { name: /Guardar|Enviar a aprobación/i }).last();
    const enabled = await guardar.isEnabled().catch(() => false);
    if (enabled) await guardar.click();
    await page.waitForTimeout(1500);
    await shot(page, 'oc');
    console.log('OC', page.url(), 'guardarEnabled=', enabled, (await page.locator('body').innerText()).slice(0, 350).replace(/\s+/g, ' '));
    await ctx.close();
  }

  {
    const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
    const page = await ctx.newPage();
    await login(page, 'vdiaz@almahuexport.cl');
    await page.goto(`${BASE}/comercial/ordenes-venta/nueva`);
    await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(600);
    const ind = page.getByLabel(/Indicador de venta/i);
    if (await ind.count()) await ind.selectOption({ label: /EXPORT/i }).catch(() => {});
    await pickSearchable(page, /Buscar cliente/i, 'Pacific');
    await page.getByRole('button', { name: 'Siguiente' }).click().catch(() => {});
    await pickSearchable(page, /Artículo/i, 'Cereza');
    const nums = page.locator('input[type="number"]');
    if (await nums.count()) await nums.first().fill('1');
    await page.getByRole('button', { name: 'Siguiente' }).click().catch(() => {});
    const hab = page.getByRole('button', { name: /Rellenar valores habituales/i });
    if (await hab.isVisible({ timeout: 4000 }).catch(() => false)) await hab.click();
    const guardar = page.getByRole('button', { name: /^Guardar$/ });
    const enabled = await guardar.isEnabled().catch(() => false);
    if (enabled) await guardar.click();
    await page.waitForTimeout(1500);
    await shot(page, 'ov');
    console.log('OV', page.url(), 'guardarEnabled=', enabled, (await page.locator('body').innerText()).slice(0, 350).replace(/\s+/g, ' '));
    await ctx.close();
  }

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
