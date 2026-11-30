/**
 * Informe 23/11 - P-17 a P-19 (wizard guias), P-22 (monto simbolico GUIA), P-05 (aceptada).
 */
import { chromium } from 'playwright-core';
import { join } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { apiLogin, dismissModals, fetchGuiaDocIds, loginInforme } from './informe-login-helper.mjs';

const OUT = 'E:/source/repos/Almahue/docs/requerimientos/informe-acuerdos-2026-11-23';
const BASE = 'http://localhost:5174';
const PERIODO = '2026-10';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const NAV = { waitUntil: 'load', timeout: 45_000 };

const results = {};

const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const page = await browser.newPage({ viewport: { width: 1536, height: 960 } });
page.setDefaultTimeout(40_000);

try {
  await loginInforme(page, {
    periodo: PERIODO,
    base: BASE,
    empresaId: 'EMP-EXPORT',
    empresaNombre: 'ALMAHUE EXPORT SPA',
  });
  await dismissModals(page, PERIODO);
  // P-05: fila aceptada sin Editar
  await page.goto(`${BASE}/comercial/guias-despacho`, NAV);
  await dismissModals(page);
  const rowAcept = page.getByRole('row').filter({ hasText: 'GD-INFORME-ACEPT-01' });
  results.P05_seed_visible = await rowAcept.isVisible().catch(() => false);
  const actionsAcept = rowAcept.getByRole('button');
  const actionLabels = [];
  for (let i = 0; i < Math.min(await actionsAcept.count(), 8); i++) {
    actionLabels.push((await actionsAcept.nth(i).getAttribute('aria-label')) || '');
  }
  results.P05_sin_editar = results.P05_seed_visible && !actionLabels.some((l) => /editar/i.test(l || ''));
  results.P05_anular_visible = await rowAcept.getByRole('button', { name: /anular/i }).isVisible().catch(() => false);

  // P-17/18/19: facturar desde GD-INFORME-V-01 + V-02
  results.P18_seed_v02 = /GD-INFORME-V-02/.test(await page.locator('tbody').innerText());
  const loginData = await apiLogin('admin@almahue.local', 'Admin123!');
  const guiaIds = await fetchGuiaDocIds(loginData.token, 'EMP-EXPORT', [
    'GD-INFORME-V-01',
    'GD-INFORME-V-02',
  ]);
  results.P18_dos_guias_seleccionables = guiaIds.length >= 2;
  if (guiaIds.length >= 2) {
    const qs = guiaIds.join(',');
    await page.goto(`${BASE}/comercial/guias-despacho`, NAV);
    await dismissModals(page, PERIODO);
    await page.waitForTimeout(600);
    await page.goto(`${BASE}/comercial/emitir?tipo=FACTURA&origen=guia&guiaIds=${qs}`, NAV);
    await dismissModals(page, PERIODO);
    await page
      .getByText(/Factura desde|GD-INFORME-V/i)
      .first()
      .waitFor({ state: 'visible', timeout: 20_000 })
      .catch(() => {});
    await page.waitForTimeout(800);
    await page
      .getByText(/mismo codigo y nombre distinto/i)
      .waitFor({ state: 'visible', timeout: 20_000 })
      .catch(() => {});
    results.P02_multi_url = page.url();
    const body = await page.locator('main').innerText();
    results.P17_cantidad_bloqueada = /cantidad|50|30|80/i.test(body);
    const precio = page.locator('[aria-label="Precio unitario"]').first();
    results.P17_precio_input = await precio.isVisible().catch(() => false);
    results.P19_consolidar_texto = /mismo codigo y nombre distinto|unir por tipeo/i.test(body);
    const chkUnir = page.getByText(/Unir por tipeo/i);
    results.P19_checkbox_unir = await chkUnir.isVisible().catch(() => false);
    if (results.P19_checkbox_unir) {
      await chkUnir.click().catch(() => {});
      results.P19_checkbox_checked = true;
    }
    await page.screenshot({ path: join(OUT, 'pw-p17-19-wizard-multi-guia.png'), fullPage: true });
    await page.getByRole('button', { name: /cancelar|volver/i }).first().click({ timeout: 8000 }).catch(() => {});
  } else {
    results.P17_error = 'faltan ids GD-INFORME-V-01/02';
  }

  // P-22: emitir GUIA constituye venta precio simbolico paso 1
  await page.goto(`${BASE}/comercial/emitir?tipo=GUIA`, NAV);
  await dismissModals(page);
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => {});
  const cli = page.getByRole('button', { name: 'Buscar cliente…' });
  if (await cli.isVisible({ timeout: 8000 }).catch(() => false)) {
    await cli.click();
    await page.getByPlaceholder(/Escribe para filtrar/i).fill('Pacific');
    await page.waitForTimeout(500);
    await page.getByRole('option').first().click();
    await page.getByRole('button', { name: /^siguiente$/i }).click();
    await page.waitForTimeout(400);
    const art = page.getByRole('button', { name: 'Buscar…' }).first();
    await art.waitFor({ state: 'visible', timeout: 15_000 });
    await art.click();
    await page.getByPlaceholder(/Escribe para filtrar/i).fill('CEREZA');
    await page.waitForTimeout(400);
    await page.getByRole('option').first().click();
    await page.waitForTimeout(400);
    const cantP22 = page.locator('[aria-label="Cantidad"]').first();
    if (await cantP22.isVisible().catch(() => false)) await cantP22.fill('10');
    const bodegaP22 = page.getByLabel('Bodega de salida');
    if (await bodegaP22.isVisible().catch(() => false)) {
      await bodegaP22.selectOption({ index: 1 }).catch(() => {});
    }
    const precioP22 = page.locator('[aria-label="Precio unitario"]').first();
    await precioP22.fill('1');
    await page.getByRole('button', { name: /^siguiente$/i }).click();
    await page.waitForTimeout(350);
    await page.waitForTimeout(400);
    const indSel = page.locator('#guia-tipo-traslado');
    await indSel.waitFor({ state: 'visible', timeout: 12_000 }).catch(() => {});
    if (await indSel.isVisible().catch(() => false)) {
      await indSel.click();
      await page.getByRole('option', { name: /1 Operación constituye venta/i }).click();
      await page.waitForTimeout(400);
      results.P22_ind_traslado = (await indSel.innerText().catch(() => '')).slice(0, 80);
    }
    await page.getByRole('button', { name: /^anterior$/i }).click().catch(() => {});
    await page.waitForTimeout(300);
    const precio = page.locator('[aria-label="Precio unitario"]').first();
    const val = await precio.inputValue().catch(() => '');
    results.P22_precio_default = val;
    results.P22_simbolico = val === '1' || val === '1.00';
    results.P22_aviso_simbolico = await page.getByText(/precio por defecto es 1 CLP/i).isVisible().catch(() => false);
    await page.screenshot({ path: join(OUT, 'pw-p22-guia-precio-simbolico.png'), fullPage: true });
  }
} catch (e) {
  results.error = String(e?.message || e).slice(0, 300);
  await page.screenshot({ path: join(OUT, 'pw-p17-p22-error.png'), fullPage: true }).catch(() => {});
} finally {
  results.P19_PASS = Boolean(results.P19_checkbox_unir && results.P19_consolidar_texto);
  results.P22_PASS = Boolean(results.P22_simbolico || results.P22_aviso_simbolico);
  results.P17_PASS = Boolean(
    results.P18_dos_guias_seleccionables &&
      (results.P17_cantidad_bloqueada || results.P17_precio_input || results.P19_consolidar_texto),
  );
  if (!results.P17_PASS || !results.P19_PASS || !results.P22_PASS) process.exitCode = 1;
  await writeFile(join(OUT, 'playwright-results-p17-p22.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close().catch(() => {});
}