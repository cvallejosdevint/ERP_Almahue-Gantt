/**
 * Informe 23/11 - Playwright integral (mes 2026-10, API real).
 */
import { chromium } from 'playwright-core';
import { join } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { dismissModals as dismissModalsShared, loginInforme } from './informe-login-helper.mjs';

const OUT = 'E:/source/repos/Almahue/docs/requerimientos/informe-acuerdos-2026-11-23';
const BASE = 'http://localhost:5174';
const PERIODO = '2026-10';

async function confirmPeriodo(page) {
  await dismissModalsShared(page, PERIODO);
}

/** SearchableSelect: placeholder va en boton listbox, no en input. */
async function pickSearchableBtn(page, buttonName, query) {
  const btn = page.getByRole('button', { name: buttonName }).first();
  await btn.waitFor({ state: 'visible', timeout: 20_000 });
  await btn.click();
  const filter = page.getByPlaceholder(/Escribe para filtrar/i);
  if (await filter.isVisible({ timeout: 4000 }).catch(() => false)) {
    await filter.fill(query);
  } else {
    await page.keyboard.type(query, { delay: 30 });
  }
  await page.waitForTimeout(500);
  const opt = page.getByRole('option').first();
  if (await opt.isVisible({ timeout: 8000 }).catch(() => false)) await opt.click();
}

async function pickClienteEmitir(page, query = 'IMPORT') {
  await pickSearchableBtn(page, 'Buscar cliente…', query);
}

async function login(page) {
  await loginInforme(page, { periodo: PERIODO, base: BASE });
  await confirmPeriodo(page);
  await page.getByRole('button', { name: 'Más tarde', exact: true }).click().catch(() => {});
}

const results = {};

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe',
});
const page = await browser.newPage({ viewport: { width: 1536, height: 960 } });
page.setDefaultTimeout(35_000);

try {
  await login(page);

  await page.goto(`${BASE}/comercial/guias-despacho`, { waitUntil: 'domcontentloaded' });
  await confirmPeriodo(page);
  await page.waitForTimeout(400);
  const emitText = await page.locator('tbody').innerText();
  results.P02_seed_v01 = /GD-INFORME-V-01/.test(emitText);
  results.P02_seed_nv = /GD-INFORME-NV-01/.test(emitText);
  results.P05_seed_acept = /GD-INFORME-ACEPT-01/.test(emitText);
  const rowVenta = page.getByRole('row').filter({ hasText: 'GD-INFORME-V-01' });
  const facturarVenta = rowVenta.getByRole('button', { name: /^Facturar$/i });
  results.P02_facturar_habilitado = await facturarVenta.isEnabled().catch(() => false);
  await page.screenshot({ path: join(OUT, 'pw-2026-10-emitidas.png'), fullPage: true });

  const rowNv = page.getByRole('row').filter({ hasText: 'GD-INFORME-NV-01' });
  const facturarNv = rowNv.getByRole('button', { name: /Facturar/i }).first();
  results.P04_facturar_btn_label = (
    (await facturarNv.getAttribute('aria-label').catch(() => ''))
    || (await facturarNv.innerText().catch(() => ''))
  ).trim();
  results.P04_facturar_deshabilitado_nv = await facturarNv.isDisabled().catch(() => false);

  if (results.P02_facturar_habilitado) {
    await confirmPeriodo(page);
    await facturarVenta.click({ force: false });
    await page.waitForURL(/origen=guia|emitir/, { timeout: 15_000 });
    results.P02_wizard_url = page.url();
    await page.screenshot({ path: join(OUT, 'pw-p02-wizard-guia.png'), fullPage: true });
    await page.getByRole('button', { name: /cancelar|volver/i }).first().click({ timeout: 8000 }).catch(() => page.keyboard.press('Escape'));
    await page.waitForTimeout(400);
  }

  await page.goto(`${BASE}/comercial/guias-despacho`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /recibidas/i }).click();
  await page.waitForTimeout(1200);
  const recText = await page.locator('tbody').innerText().catch(() => '');
  results.P03_recibidas_filas = (recText.match(/\n/g) || []).length + (recText ? 1 : 0);
  results.P03_sin_403 = !(await page.getByText(/error de servidor|403/i).isVisible().catch(() => false));
  await page.screenshot({ path: join(OUT, 'pw-2026-10-recibidas.png'), fullPage: true });

  try {
    await page.goto(`${BASE}/comercial/emitir?tipo=GUIA`, { waitUntil: 'domcontentloaded' });
    await confirmPeriodo(page);
    await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => {});
    await pickClienteEmitir(page, 'IMPORT');
    await page.getByRole('button', { name: /^siguiente$/i }).click();
    await pickSearchableBtn(page, 'Buscar…', 'CEREZA');
    const precio = page.locator('[aria-label="Precio unitario"]').first();
    await precio.click();
    await precio.press('Control+a');
    await precio.pressSequentially('1', { delay: 40 });
    await precio.blur();
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: /^siguiente$/i }).click();
    await page.getByLabel('Tipo de traslado').waitFor({ state: 'visible', timeout: 12_000 });
    results.P04_tipo_traslado = await page.getByText('Tipo de traslado').isVisible();
    await page.screenshot({ path: join(OUT, 'pw-p04-guia-paso3.png'), fullPage: true });
  } catch (e) {
    results.P04_tipo_traslado = false;
    results.P04_error = String(e?.message || e).slice(0, 200);
    await page.screenshot({ path: join(OUT, 'pw-p04-guia-paso3.png'), fullPage: true }).catch(() => {});
  }

  // P-06: modal sync libro compras (mes sesion)
  await page.goto(`${BASE}/compras/libro`, { waitUntil: 'domcontentloaded' });
  await confirmPeriodo(page);
  const syncBtn = page.getByRole('button', { name: /sincronizar|traer de gosocket/i }).first();
  if (await syncBtn.isVisible({ timeout: 10_000 }).catch(() => false)) {
    await syncBtn.click();
    await page.waitForTimeout(600);
    const desde = page.locator('input').filter({ has: page.locator('xpath=..//label[contains(.,"Desde")]') }).first();
    const inputs = page.locator('input[type="date"], input[type="text"]').filter({ hasText: /2026/ });
    const modalText = await page.locator('.fixed.inset-0').last().innerText().catch(() => '');
    results.P06_modal = /desde|hasta|sincronizar/i.test(modalText);
    const desdeVal = await page.getByLabel(/desde/i).inputValue().catch(() => '');
    const hastaVal = await page.getByLabel(/hasta/i).inputValue().catch(() => '');
    results.P06_desde = desdeVal;
    results.P06_hasta = hastaVal;
    await page.screenshot({ path: join(OUT, 'pw-p06-sync-modal.png'), fullPage: true });
    await page.getByRole('button', { name: /cancelar/i }).first().click().catch(() => {});
  }

  // P-14: stock en selector OV
  await page.goto(`${BASE}/comercial/ordenes-venta/nueva`, { waitUntil: 'domcontentloaded' });
  await confirmPeriodo(page);
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12_000 }).catch(() => {});
  const cliBtn = page.getByRole('button', { name: 'Buscar cliente…' });
  if (await cliBtn.isVisible({ timeout: 8000 }).catch(() => false)) {
    await pickSearchableBtn(page, 'Buscar cliente…', 'Pacific');
    await page.getByRole('button', { name: /^siguiente$/i }).click({ timeout: 8000 });
  }
  try {
    const btnArt = page.getByRole('button', { name: 'Buscar…' }).first();
    await btnArt.waitFor({ state: 'visible', timeout: 10_000 });
    await btnArt.click();
    await page.getByPlaceholder(/Escribe para filtrar/i).fill('CEREZA');
    await page.waitForTimeout(500);
    const opt = page.getByRole('option').first();
    const optText = await opt.innerText().catch(() => '');
    await opt.click();
    results.P14_stock_en_opcion = /stock\s+\d/i.test(optText);
  } catch (e) {
    results.P14_stock_en_opcion = false;
    results.P14_error = String(e?.message || e).slice(0, 120);
  }
  await page.screenshot({ path: join(OUT, 'pw-p14-ov-stock-selector.png'), fullPage: true }).catch(() => {});

  // P-20: columna tipo traslado en emitidas
  await page.goto(`${BASE}/comercial/guias-despacho`, { waitUntil: 'domcontentloaded' });
  await confirmPeriodo(page);
  const headerText = await page.locator('thead').innerText();
  results.P20_columna_tipo = /tipo de traslado/i.test(headerText);
  await page.screenshot({ path: join(OUT, 'pw-p20-p02-libro-guias.png'), fullPage: true });
} catch (e) {
  results.error = String(e?.message || e);
  await page.screenshot({ path: join(OUT, 'pw-error.png'), fullPage: true }).catch(() => {});
  process.exitCode = 1;
} finally {
  await writeFile(join(OUT, 'playwright-results-2026-10.json'), JSON.stringify(results, null, 2));
  await writeFile(join(OUT, 'playwright-results-p04-p06.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close({ timeout: 8000 }).catch(() => {});
}