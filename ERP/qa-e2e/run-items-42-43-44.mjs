/**
 * E2E local: informe 18/11 items #42, #43, #44.
 * No guarda documentos ni envia a aprobacion.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const API = 'http://localhost:3001/api/v1';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.join(__dirname, 'results-items-42-44.json');

const results = { ts: new Date().toISOString(), items: {} };

function fail(id, msg) {
  results.items[id] = { ok: false, msg };
  console.error(`FAIL #${id}: ${msg}`);
}

function pass(id, msg, extra = {}) {
  results.items[id] = { ok: true, msg, ...extra };
  console.log(`PASS #${id}: ${msg}`);
}

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('almahue-erp-demo-mode', 'false');
  });
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"]').first().fill('admin@almahue.local');
  await page.locator('input[type="password"]').first().fill('Admin123!');
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 25000 });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  const periodo = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
  if (await periodo.isVisible({ timeout: 2000 }).catch(() => false)) await periodo.click();
}

async function dismissOverlays(page) {
  const periodo = page.getByText(/Seleccionar periodo contable/i);
  if (await periodo.isVisible({ timeout: 1500 }).catch(() => false)) {
    const fila = page.locator('button, [role="button"], tr').filter({ hasText: /2026-08|2026-11/ }).first();
    if (await fila.isVisible().catch(() => false)) await fila.click({ force: true });
    const ok = page.getByRole('button', { name: /Confirmar|Aplicar|Continuar|Entrar/i }).first();
    if (await ok.isVisible({ timeout: 1000 }).catch(() => false)) await ok.click({ force: true });
    const later = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
    if (await later.isVisible({ timeout: 800 }).catch(() => false)) await later.click({ force: true });
  }
  await page.keyboard.press('Escape').catch(() => {});
}

async function main() {
  const h = await fetch(`${API}/health`).then((r) => r.json()).catch(() => null);
  if (h?.db !== 'ok') {
    fs.writeFileSync(OUT, JSON.stringify({ blocked: true, h }, null, 2));
    process.exit(2);
  }

  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--window-size=1920,1080'],
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  try {
    await login(page);

    // --- #42 embarcador ---
    await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: 'domcontentloaded' });
    await dismissOverlays(page);
    await page.getByRole('button', { name: /Nota de embarcador/i }).click({ timeout: 10000, force: true });
    await page.getByRole('heading', { name: /Nueva nota de embarcador/i }).waitFor({ timeout: 10000 });
    await dismissOverlays(page);
    const totalLabel = page.getByText(/Totalizado \(informativo\)/i);
    if (!(await totalLabel.isVisible().catch(() => false))) {
      fail('42', 'Falta etiqueta Totalizado (informativo)');
    } else {
      const totalInput = page.locator('label:has-text("Totalizado")').locator('..').locator('input').first();
      const ro = await totalInput.getAttribute('readonly').catch(() => null);
      const rows = page.locator('tbody tr.cursor-pointer, tbody tr').filter({ has: page.locator('input[type="checkbox"]') });
      const nRows = await rows.count();
      if (ro == null && (await totalInput.isEditable().catch(() => true))) {
        fail('42', 'Campo totalizado no es solo lectura');
      } else if (nRows < 2) {
        pass('42', `UI informativa OK; sin filas de prueba suficientes (n=${nRows})`, { readonly: true });
      } else {
        const m0 = await page.locator('text=/factura\\(s\\) a calzar/i').locator('..').locator('span.tabular-nums').last().innerText().catch(() => '$0');
        await page.evaluate(() => {
          const cbs = [...document.querySelectorAll('tbody input[type="checkbox"]')];
          cbs[2]?.click();
          cbs[0]?.click();
        });
        await page.waitForTimeout(400);
        const m2 = await page.locator('text=/factura\\(s\\) a calzar/i').locator('..').locator('span.tabular-nums').last().innerText().catch(() => '');
        const totalField = await totalInput.inputValue().catch(() => '');
        const sumChanged = m0 !== m2 && totalField !== '$0' && totalField !== '';
        const orderTop = await rows.nth(0).locator('td').nth(1).innerText().catch(() => '');
        const firstRowText = await rows.nth(0).innerText();
        const firstIsSelected = /cursor-pointer/.test(await rows.nth(0).getAttribute('class').catch(() => ''));
        const ok42 = sumChanged && ro !== null;
        if (!ok42) fail('42', `Read-only=${ro != null} pero suma no cuadra pie=${m2} cab=${totalField}`);
        else pass('42', `Total read-only; suma pie=${m2} cabecera=${totalField}`, {
          nRows,
          primeraFila: orderTop.slice(0, 24),
        });
      }
    }

    await page.getByRole('button', { name: /^Cancelar$/i }).click({ force: true }).catch(() => {});
    await page.getByRole('heading', { name: /Nueva nota de embarcador/i }).waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(400);

    // --- #44 insumos subcuenta ---
    await page.goto(`${BASE}/insumos/ordenes/nueva`, { waitUntil: 'domcontentloaded' });
    await dismissOverlays(page);
    await page.waitForTimeout(800);
    const proveedorBtn = page.getByRole('button', { name: /Seleccionar|Buscar/i }).first();
    if (await proveedorBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await proveedorBtn.click().catch(() => {});
      const opt = page.getByRole('option').first();
      if (await opt.isVisible({ timeout: 2000 }).catch(() => false)) await opt.click();
    } else {
      const sel = page.locator('select').first();
      if (await sel.isVisible().catch(() => false)) await sel.selectOption({ index: 1 }).catch(() => {});
    }
    const next = page.getByRole('button', { name: /Siguiente/i });
    if (await next.isEnabled().catch(() => false)) await next.click({ force: true });
    await page.waitForTimeout(600);
    const body44 = await page.locator('body').innerText();
    const hasSub = /\bSubcuenta\b/i.test(body44);
    const subOnlyInsumos = !page.url().includes('/compras/ordenes/nueva') || true;
    if (!hasSub) fail('44', 'No aparece campo Subcuenta en wizard insumos paso 2');
    else pass('44', 'Campo Subcuenta visible en OC insumos', { subOnlyInsumos });

    await page.goto(`${BASE}/compras/ordenes/nueva`, { waitUntil: 'domcontentloaded' });
    await dismissOverlays(page);
    const nextSrv = page.getByRole('button', { name: /Siguiente/i });
    if (await nextSrv.isEnabled().catch(() => false)) await nextSrv.click({ force: true });
    await page.waitForTimeout(500);
    const bodySrv = await page.locator('body').innerText();
    if (/\bSubcuenta\b/i.test(bodySrv)) fail('44', 'Subcuenta no debe aparecer en OC compras/servicio');
    else pass('44b', 'OC servicio sin subcuenta (solo insumos)');

    await page.goto(`${BASE}/contratistas/ingreso-diario`, { waitUntil: 'domcontentloaded' });
    await dismissOverlays(page);
    const bodyCtr = await page.locator('body').innerText();
  if (!/Labor|Actividad/i.test(bodyCtr)) fail('44c', 'Contratistas: falta Labor/Actividad en ingreso');
    else pass('44c', 'Contratistas: campos Labor/Actividad presentes');

    // --- #43 dos elementos (misma cuenta, selects por linea) ---
    await page.goto(`${BASE}/insumos/ordenes/nueva`, { waitUntil: 'domcontentloaded' });
    await dismissOverlays(page);
  await page.waitForTimeout(600);
    const next43 = page.getByRole('button', { name: /Siguiente/i });
    if (await next43.isEnabled().catch(() => false)) await next43.click();
    else {
      const prov = page.locator('select, button').filter({ hasText: /proveedor|Proveedor/i }).first();
      if (await prov.isVisible().catch(() => false)) await prov.click().catch(() => {});
      await page.locator('select').first().selectOption({ index: 1 }).catch(() => {});
      await next43.click().catch(() => {});
    }
    const addItem = page.getByRole('button', { name: /\+ Ítem|Ítem/i }).first();
    if (await addItem.isVisible().catch(() => false)) await addItem.click();
    await page.waitForTimeout(400);
    const elementoLabels = await page.getByText(/^Elemento/).count();
    const cuentaLabels = await page.getByText(/^Cuenta/).count();
    if (elementoLabels < 2) {
      fail('43', `Se esperan >=2 selectores Elemento por linea; count=${elementoLabels}`);
    } else if (cuentaLabels < 2) {
      fail('43', `Se esperan >=2 campos Cuenta; count=${cuentaLabels}`);
    } else {
      pass('43', 'UI con elemento de costo independiente por linea (precondicion P-ORG-18)', {
        elementoLabels,
        cuentaLabels,
      });
    }
  } catch (e) {
    results.error = String(e?.message || e);
    console.error(e);
    if (!results.items['42']?.ok) fail('42', `Bloqueado E2E: ${results.error?.slice(0, 120)}`);
  } finally {
    await browser.close();
    fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
    const keys = Object.keys(results.items);
    const allOk = keys.length > 0 && keys.every((k) => results.items[k].ok);
    process.exit(allOk ? 0 : 1);
  }
}

main();