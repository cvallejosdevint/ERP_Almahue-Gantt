/**
 * Informe 23/11 - Playwright P-04, P-06, P-20 (parcial), P-22 (parcial)
 * Sin emitir DTE. Capturas en esta carpeta.
 */
import { chromium } from 'playwright-core';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';

async function dismissModals(page) {
  const later = page.getByRole('button', { name: 'Más tarde', exact: true });
  if (await later.isVisible().catch(() => false)) await later.click();
  const periodoBtn = page.getByRole('button', { name: /continuar|confirmar|aceptar/i });
  const periodoTitle = page.getByText(/periodo contable|seleccionar periodo/i);
  if (await periodoTitle.isVisible().catch(() => false)) {
    const opt = page.getByRole('button', { name: /2026-10/ }).or(page.getByText('2026-10'));
    if (await opt.first().isVisible().catch(() => false)) await opt.first().click();
    else if (await periodoBtn.first().isVisible().catch(() => false)) await periodoBtn.first().click();
  }
}

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.locator('input[type="email"], input[name="email"]').first().fill('admin@almahue.local');
  await page.locator('input[type="password"]').first().fill('Admin123!');
  await page.getByRole('button', { name: /ingresar|entrar|iniciar/i }).click();
  await page.waitForURL((u) => !u.pathname.includes('login'), { timeout: 30_000 });
  await dismissModals(page);
  await page.waitForTimeout(500);
}

const results = {};

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    || 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe',
});
const page = await browser.newPage();
await page.setViewportSize({ width: 1536, height: 960 });
page.setDefaultTimeout(25_000);

try {
  await login(page);

  // P-20 Libro guias - columna Tipo de traslado
  await page.goto(`${BASE}/comercial/guias-despacho`, { waitUntil: 'networkidle' });
  await dismissModals(page);
  const colTipo = page.getByRole('columnheader', { name: /tipo de traslado/i });
  results.P20_columna = await colTipo.isVisible().catch(() => false);
  await page.screenshot({ path: join(OUT, 'pw-p20-libro-guias-columna.png'), fullPage: true });

  // P-06 Sync compras modal (admin: rango puede ser editable)
  await page.goto(`${BASE}/compras/libro`, { waitUntil: 'networkidle' });
  await dismissModals(page);
  const syncBtn = page.getByRole('button', { name: /sincronizar/i }).first();
  results.P06_boton_sync = await syncBtn.isVisible().catch(() => false);
  if (results.P06_boton_sync) {
    await syncBtn.click();
    await page.waitForTimeout(400);
    const desde = page.locator('input').filter({ has: page.locator('xpath=..//label[contains(.,"Desde")]') }).first();
    const modal = page.getByRole('dialog').or(page.locator('[role="dialog"]'));
    const inputs = modal.locator('input[type="date"], input[type="text"]');
    const n = await inputs.count();
    let desdeVal = '';
    let hastaVal = '';
    if (n >= 2) {
      desdeVal = await inputs.nth(0).inputValue();
      hastaVal = await inputs.nth(1).inputValue();
      results.P06_desde = desdeVal;
      results.P06_hasta = hastaVal;
      results.P06_readonly_desde = await inputs.nth(0).getAttribute('readonly');
    }
    const cerrar = page.getByRole('button', { name: /cancelar|cerrar/i }).first();
    if (await cerrar.isVisible().catch(() => false)) await cerrar.click();
    else await page.keyboard.press('Escape');
    await page.screenshot({ path: join(OUT, 'pw-p06-sync-modal.png'), fullPage: true });
  }

  // P-04 / P-22 wizard GUIA
  await page.goto(`${BASE}/comercial/emitir?tipo=GUIA`, { waitUntil: 'networkidle' });
  await dismissModals(page);
  // Cliente
  const clienteCombo = page.getByRole('combobox').first().or(page.getByPlaceholder(/buscar cliente|cliente/i));
  if (await clienteCombo.first().isVisible().catch(() => false)) {
    await clienteCombo.first().click();
    await page.getByRole('option').first().click({ timeout: 10_000 }).catch(async () => {
      await page.keyboard.type('demo');
      await page.waitForTimeout(600);
      await page.getByRole('option').first().click();
    });
  } else {
    const buscar = page.getByPlaceholder(/buscar/i).first();
    if (await buscar.isVisible().catch(() => false)) {
      await buscar.fill('CLIENTE');
      await page.waitForTimeout(500);
      await page.getByRole('option').first().click().catch(() => {});
    }
  }
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.waitForTimeout(400);
  // Paso 2: al menos una linea
  const buscarArt = page.getByPlaceholder(/buscar/i).last();
  if (await buscarArt.isVisible().catch(() => false)) {
    await buscarArt.click();
    await page.keyboard.type('CEREZA');
    await page.waitForTimeout(800);
    await page.getByRole('option').first().click().catch(() => {});
  }
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.waitForTimeout(600);
  const labelTipo = page.getByText('Tipo de traslado', { exact: false });
  results.P04_tipo_traslado_visible = await labelTipo.isVisible().catch(() => false);
  const selectTipo = page.locator('select').filter({ has: page.locator('option') }).first();
  if (await selectTipo.isVisible().catch(() => false)) {
    results.P04_default = await selectTipo.inputValue();
    const opts = await selectTipo.locator('option').allTextContents();
    results.P04_opciones = opts.slice(0, 6);
  }
  const copySimbolico = page.getByText(/precio por defecto es 1|simbolico/i);
  results.P22_copy_simbolico = await copySimbolico.isVisible().catch(() => false);
  await page.screenshot({ path: join(OUT, 'pw-p04-p22-guia-paso3.png'), fullPage: true });
  await page.getByRole('button', { name: /cancelar|volver|anterior/i }).first().click().catch(() => page.keyboard.press('Escape'));

  console.log(JSON.stringify(results, null, 2));
} catch (e) {
  console.error('ERROR', e);
  await page.screenshot({ path: join(OUT, 'pw-error.png'), fullPage: true });
  process.exitCode = 1;
} finally {
  await browser.close();
}