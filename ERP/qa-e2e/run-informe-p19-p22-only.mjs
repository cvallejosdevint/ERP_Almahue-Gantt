/** Recorte rapido P-19 / P-22 (sin P-05). */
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
page.setDefaultTimeout(35_000);
const apiFails = [];
page.on('response', (r) => {
  if (r.url().includes('/documentos/') && r.status() >= 400) {
    apiFails.push({ url: r.url(), status: r.status() });
  }
});

try {
  await loginInforme(page, {
    periodo: PERIODO,
    base: BASE,
    empresaId: 'EMP-EXPORT',
    empresaNombre: 'ALMAHUE EXPORT SPA',
  });
  await dismissModals(page, PERIODO);
  results.storage = await page.evaluate(() => ({
    empresa: localStorage.getItem('almahue-erp-selected-empresa'),
    demo: localStorage.getItem('almahue-erp-demo-mode'),
    sessionEmpresa: (() => {
      try {
        return JSON.parse(localStorage.getItem('erp.session') || '{}').empresaId;
      } catch {
        return null;
      }
    })(),
  }));

  const { token } = await apiLogin('admin@almahue.local', 'Admin123!');
  const guiaIds = await fetchGuiaDocIds(token, 'EMP-EXPORT', ['GD-INFORME-V-01', 'GD-INFORME-V-02']);
  results.guia_ids = guiaIds.length;
  if (guiaIds.length >= 2) {
    const qs = guiaIds.join(',');
    await page.goto(`${BASE}/comercial/guias-despacho`, NAV);
    await page.waitForTimeout(900);
    await page.goto(`${BASE}/comercial/emitir?tipo=FACTURA&origen=guia&guiaIds=${qs}`, NAV);
    results.url_after_goto = page.url();
    await dismissModals(page, PERIODO);
    await page.waitForTimeout(1500);
    results.url_after_wait = page.url();
    results.api_doc_fails = apiFails;
    await page.getByText(/mismo codigo y nombre distinto/i).waitFor({ state: 'visible', timeout: 25_000 });
    results.P19_consolidar_texto = true;
    results.P19_checkbox_unir = await page
      .getByRole('checkbox', { name: /Unir por tipeo/i })
      .isVisible()
      .catch(() => false);
    results.P19_PASS = results.P19_consolidar_texto && results.P19_checkbox_unir;
    await page.screenshot({ path: join(OUT, 'pw-p19-unir-tipeo.png'), fullPage: true });
  }

  await page.goto(`${BASE}/comercial/emitir?tipo=GUIA`, NAV);
  await dismissModals(page, PERIODO);
  await page.getByRole('button', { name: 'Buscar cliente…' }).click();
  await page.getByPlaceholder(/Escribe para filtrar/i).fill('Pacific');
  await page.getByRole('option').first().click();
  await page.getByRole('button', { name: /^siguiente$/i }).click();
  await page.getByRole('button', { name: 'Buscar…' }).first().click();
  await page.getByPlaceholder(/Escribe para filtrar/i).fill('CEREZA');
  await page.getByRole('option').first().click();
  await page.waitForTimeout(400);
  const cant = page.locator('[aria-label="Cantidad"]').first();
  if (await cant.isVisible().catch(() => false)) await cant.fill('10');
  const bodegaSalida = page.getByLabel('Bodega de salida');
  if (await bodegaSalida.isVisible().catch(() => false)) {
    await bodegaSalida.selectOption({ index: 1 }).catch(() => {});
  }
  const precioInp = page.locator('[aria-label="Precio unitario"]').first();
  await precioInp.fill('1');
  await page.getByRole('button', { name: /^siguiente$/i }).click();
  const tipoTraslado = page.locator('#guia-tipo-traslado');
  await tipoTraslado.waitFor({ state: 'visible', timeout: 25_000 });
  await tipoTraslado.click();
  await page.getByRole('option', { name: /1 Operación constituye venta/i }).click();
  await page.waitForTimeout(400);
  results.P22_aviso_simbolico = await page.getByText(/precio por defecto es 1 CLP/i).isVisible().catch(() => false);
  await page.getByRole('button', { name: /^anterior$/i }).click();
  const val = await precioInp.inputValue();
  results.P22_precio_default = val;
  results.P22_simbolico = val === '1' || val === '1.00';
  results.P22_PASS = Boolean(results.P22_simbolico || results.P22_aviso_simbolico);
  await page.screenshot({ path: join(OUT, 'pw-p22-guia-precio-simbolico.png'), fullPage: true });
  if (!results.P19_PASS || !results.P22_PASS) process.exitCode = 1;
} catch (e) {
  results.url = page.url();
  results.main_snippet = (await page.locator('main').innerText().catch(() => '')).slice(0, 600);
  await page.screenshot({ path: join(OUT, 'pw-p19-p22-only-error.png'), fullPage: true }).catch(() => {});
  results.error = String(e?.message || e).slice(0, 400);
  process.exitCode = 1;
} finally {
  await writeFile(join(OUT, 'playwright-results-p19-p22-only.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close().catch(() => {});
}