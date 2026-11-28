/**
 * Informe 23/11 - Playwright E2E P-10 (stock negativo).
 * Bloque P-24 en este script es solo exploratorio (usuario sin organigrama = bug sin_grupo).
 * P-24 pase real: Fran u otro emisor con cargo en #16, sin menu Aprobaciones, con Estado de OC.
 * Periodo 2026-10, modo real, sin emitir DTE ni pagar.
 */
import { chromium } from 'playwright-core';
import { join } from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';
import { dismissModals as dismissShared, loginInforme } from './informe-login-helper.mjs';

const OUT = 'E:/source/repos/Almahue/docs/requerimientos/informe-acuerdos-2026-11-23';
const BASE = 'http://localhost:5174';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const PERIODO = '2026-10';
const PW = 'demo123';

const seedPath = join(OUT, 'informe-p10-seed.json');
const seedDisk = JSON.parse(await readFile(seedPath, 'utf8').catch(() => '{}'));
const SEED_META = {
  p10User: 'bmolina@almservices.cl',
  p10Empresa: 'ALM SERVICES',
  p10BodegaCod: 'BOD-NEG-INF',
  p10BodegaId: seedDisk.bodegaId || '',
  p10InsumoCod: 'QA-P10-INS',
  p24User: seedDisk.p24User || 'qa-p24-sin-grupo@almahuexport.cl',
  p24Empresa: 'ALMAHUE EXPORT',
  p24RealUser: 'fca.vasquez@almahuexport.cl',
};

const results = { meta: SEED_META, periodo: PERIODO };

async function login(page, email) {
  const password =
    email.includes('bmolina') || email.includes('almahuexport.cl') ? PW : 'Admin123!';
  await loginInforme(page, {
    email,
    password,
    periodo: PERIODO,
    base: BASE,
    empresaId: email.includes('bmolina') ? 'EMP-SERVICES' : 'EMP-EXPORT',
    empresaNombre: email.includes('bmolina') ? 'ALM SERVICES' : 'ALMAHUE EXPORT SPA',
  });
  await dismissShared(page, PERIODO);
}

async function pickCombo(page, triggerRe, query) {
  const trigger = page.locator('button[aria-haspopup="listbox"]').filter({ hasText: triggerRe }).first();
  if (await trigger.isVisible({ timeout: 5000 }).catch(() => false)) await trigger.click();
  else {
    const any = page.locator('button[aria-haspopup="listbox"]').first();
    if (!(await any.isVisible({ timeout: 3000 }).catch(() => false))) return false;
    await any.click();
  }
  const filter = page.getByPlaceholder(/Escribe para filtrar/i);
  if (await filter.isVisible({ timeout: 3000 }).catch(() => false)) {
    await filter.fill(query);
    await page.waitForTimeout(400);
  }
  const opt = page.getByRole('option', { name: new RegExp(query, 'i') }).first();
  if (await opt.isVisible({ timeout: 4000 }).catch(() => false)) {
    await opt.click();
    return true;
  }
  return false;
}

async function pickSearchableLabel(page, labelText, filterText, optionRe) {
  const wrap = page.locator(`div:has(> label:has-text("${labelText}"))`).first();
  await wrap.getByRole('button').click({ timeout: 12_000 });
  const filter = page.getByPlaceholder(/Escribe para filtrar/i);
  await filter.waitFor({ state: 'visible', timeout: 8000 });
  await filter.fill(filterText);
  await page.waitForTimeout(500);
  await page.getByRole('option', { name: optionRe }).first().click({ timeout: 15_000 });
}

async function runP10(page) {
  await login(page, SEED_META.p10User);
  await page.goto(`${BASE}/insumos/movimientos`, { waitUntil: 'domcontentloaded' });
  await dismissShared(page, PERIODO);
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Nuevo movimiento/i }).click();
  await page.getByText('Artículo y montos').waitFor({ timeout: 12_000 });
  await pickSearchableLabel(page, 'Tipo', 'trasl', /Traslado entre bodegas/i);
  await page.locator('div:has(> label:has-text("Fecha"))').first().locator('input').fill('2026-10-15');
  await pickSearchableLabel(page, 'Bodega origen', 'BOD-NEG', new RegExp(SEED_META.p10BodegaCod, 'i'));
  await pickSearchableLabel(page, 'Bodega destino', 'BOD-DEST', /BOD-DEST-P10/i);
  await pickSearchableLabel(page, 'Artículo', 'QA-P10', new RegExp(SEED_META.p10InsumoCod, 'i'));
  await page.locator('div:has(> label:has-text("Cantidad")) input').fill('3');
  await page.locator('div:has(> label:has-text("Precio unitario")) input').fill('1000');
  await page.getByRole('button', { name: /^Crear$/i }).click();
  await page.waitForTimeout(2000);
  const body = await page.locator('body').innerText();
  results.P10_movimiento_guardado =
    /confirmado|TRASLADO|QA-P10-INS/i.test(body)
    && !/Stock insuficiente|devolucion a proveedor exige/i.test(body);
  await page.screenshot({ path: join(OUT, 'pw-p10-movimiento.png'), fullPage: true });
  const stockUrl = SEED_META.p10BodegaId
    ? `${BASE}/insumos/stock?bodega=${SEED_META.p10BodegaId}`
    : `${BASE}/insumos/stock`;
  await page.goto(stockUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const stockText = await page.locator('main').innerText().catch(() => '');
  results.P10_saldo_negativo_ui =
    (/-\s*3|−\s*3|-3/.test(stockText))
    && stockText.includes('QA-P10-INS');
  await page.screenshot({ path: join(OUT, 'pw-p10-stock-negativo.png'), fullPage: true });
}

async function runP24(page) {
  await login(page, SEED_META.p24User);
  await page.goto(`${BASE}/compras/ordenes/nueva`, { waitUntil: 'domcontentloaded' });
  await dismissShared(page, PERIODO);
  await page.waitForTimeout(1500);
  await page.getByRole('heading', { name: /Nueva orden de compra/i }).waitFor({ timeout: 20_000 });
  await pickCombo(page, /proveedor|Buscar proveedor/i, 'Naranjos');
  const fecha = page.locator('input[type="date"]').first();
  if (await fecha.count()) await fecha.fill('2026-10-20');
  await page.getByRole('button', { name: /^Siguiente$/i }).click().catch(() => {});
  await page.waitForTimeout(500);
  await page.getByPlaceholder(/Glosa del ítem|Glosa/i).first().fill('Servicio QA P24 borrador');
  await page.locator('input[type="number"]').nth(0).fill('2').catch(() => {});
  await page.locator('input[type="number"]').nth(1).fill('25000').catch(() => {});
  await page.getByText(/Cadena de aprobación/i).scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(1200);
  results.P24_aviso_sin_grupo_ui = await page
    .getByText(/no pertenece a un grupo de aprobaci[oó]n Compras/i)
    .isVisible({ timeout: 8_000 })
    .catch(() => false);
  const borrador = page.getByRole('button', { name: /Guardar borrador/i });
  results.P24_borrador_habilitado = await borrador.isEnabled().catch(() => false);
  if (results.P24_borrador_habilitado) {
    await borrador.click();
    await page.waitForTimeout(2500);
    const t = await page.locator('body').innerText();
    results.P24_borrador_ok = /OC-|BORRADOR|guardado|borrador/i.test(t);
  }
  const enviar = page.getByRole('button', { name: /Enviar a aprobación/i });
  results.P24_enviar_deshabilitado = !(await enviar.isEnabled().catch(() => false));
  const warn = await page.locator('body').innerText();
  results.P24_enviar_sin_grupo =
    results.P24_aviso_sin_grupo_ui || /no pertenece a un grupo|grupo de aprobación/i.test(warn);
  await page.screenshot({ path: join(OUT, 'pw-p24-oc-sin-grupo.png'), fullPage: true });
}

/** P-24 pase sala: emisor con organigrama (Fran u equivalente). */
async function runP24Real(page) {
  await login(page, SEED_META.p24RealUser);
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await dismissShared(page, PERIODO);
  const navText = await page.locator('nav, aside, [data-testid="sidebar"]').first().innerText().catch(() => '');
  results.P24_real_sin_menu_aprobaciones =
    /Compras/i.test(navText) && !/Aprobaciones/i.test(navText);
  results.P24_real_menu_estado_oc = /Estado de ordenes de compra|Estado de OC|reporte-oc-pendientes/i.test(navText)
    || await page.getByRole('link', { name: /Estado de ordenes/i }).isVisible().catch(() => false);
  await page.goto(`${BASE}/compras/ordenes/nueva`, { waitUntil: 'domcontentloaded' });
  await dismissShared(page, PERIODO);
  await page.getByRole('heading', { name: /Nueva orden de compra/i }).waitFor({ timeout: 20_000 });
  await pickCombo(page, /proveedor|Buscar proveedor/i, 'Naranjos');
  await page.locator('input[type="date"]').first().fill('2026-10-20').catch(() => {});
  await page.getByRole('button', { name: /^Siguiente$/i }).click().catch(() => {});
  await page.waitForTimeout(500);
  await page.getByPlaceholder(/Glosa del ítem|Glosa/i).first().fill('OC QA P24 emisor organigrama');
  await page.locator('input[type="number"]').nth(0).fill('1').catch(() => {});
  await page.locator('input[type="number"]').nth(1).fill('150000').catch(() => {});
  await page.getByText(/Cadena de aprobación/i).scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(1000);
  const body = await page.locator('body').innerText();
  results.P24_real_sin_grupo = !/no pertenece a un grupo de aprobaci[oó]n/i.test(body);
  const enviar = page.getByRole('button', { name: /Enviar a aprobación/i });
  results.P24_real_enviar_habilitado = await enviar.isEnabled().catch(() => false);
  await page.screenshot({ path: join(OUT, 'pw-p24-fran-emisor.png'), fullPage: true });
  results.P24_real_user = SEED_META.p24RealUser;
}

const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const page = await browser.newPage({ viewport: { width: 1536, height: 960 } });
page.setDefaultTimeout(40_000);

try {
  try {
    await runP10(page);
    results.P10_PASS = Boolean(results.P10_movimiento_guardado && results.P10_saldo_negativo_ui);
  } catch (e) {
    results.P10_error = String(e?.message || e);
    await page.screenshot({ path: join(OUT, 'pw-p10-error.png'), fullPage: true }).catch(() => {});
  }
  const page24 = await browser.newPage({ viewport: { width: 1536, height: 960 } });
  page24.setDefaultTimeout(40_000);
  try {
    await runP24(page24);
    results.P24_sin_grupo_exploratorio = Boolean(
      results.P24_aviso_sin_grupo_ui && results.P24_enviar_deshabilitado,
    );
    results.P24_borrador_parcial = Boolean(results.P24_borrador_ok);
  } catch (e) {
    results.P24_error = String(e?.message || e);
    await page24.screenshot({ path: join(OUT, 'pw-p24-error.png'), fullPage: true }).catch(() => {});
  } finally {
    await page24.close().catch(() => {});
  }
  const page24Real = await browser.newPage({ viewport: { width: 1536, height: 960 } });
  page24Real.setDefaultTimeout(40_000);
  try {
    await runP24Real(page24Real);
    results.P24_PASS = Boolean(
      results.P24_real_sin_grupo
      && results.P24_real_enviar_habilitado
      && results.P24_real_sin_menu_aprobaciones,
    );
  } catch (e) {
    results.P24_real_error = String(e?.message || e);
    await page24Real.screenshot({ path: join(OUT, 'pw-p24-real-error.png'), fullPage: true }).catch(() => {});
  } finally {
    await page24Real.close().catch(() => {});
  }
  if (!results.P10_PASS || !results.P24_PASS) process.exitCode = 1;
} catch (e) {
  results.error = String(e?.message || e);
  await page.screenshot({ path: join(OUT, 'pw-p10-p24-error.png'), fullPage: true }).catch(() => {});
  process.exitCode = 1;
} finally {
  const outPath = join(OUT, 'playwright-results-p10-p24-2026-10.json');
  await writeFile(outPath, JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
}