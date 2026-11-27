/**
 * Capturas viewport 1536x960 para recorrido ola 2 (notas #12-15, #42).
 * No guardar, contabilizar ni aprobar.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(
  __dirname,
  '../../docs/requerimientos/ajustes-sala-2026-11-18/recorrido-testing/evidencia',
);
const META = path.join(OUT, 'ola-2-pins.json');

const VW = { width: 1536, height: 960 };

fs.mkdirSync(OUT, { recursive: true });

const pins = [];

async function shot(page, name) {
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  const st = fs.statSync(file);
  return { file, w: VW.width, h: VW.height, bytes: st.size };
}

async function rectPct(page, selector) {
  const box = await page.locator(selector).first().boundingBox().catch(() => null);
  if (!box) return null;
  return {
    x: ((box.x + box.width / 2) / VW.width) * 100,
    y: ((box.y + box.height / 2) / VW.height) * 100,
    label: selector,
  };
}

async function dismissSessionOverlay(page) {
  const continuar = page.getByRole('button', { name: /Continuar trabajando|Continuar|Aceptar/i });
  if (await continuar.isVisible({ timeout: 1500 }).catch(() => false)) {
    await continuar.click({ force: true }).catch(() => {});
    await page.waitForTimeout(300);
  }
}

async function dismissPeriodo(page) {
  await dismissSessionOverlay(page);
  for (let i = 0; i < 3; i++) {
    const title = page.getByText(/Seleccionar periodo contable/i);
    if (!(await title.isVisible({ timeout: 1200 }).catch(() => false))) break;
    const fila = page.locator('button, tr, [role="button"]').filter({ hasText: /2026-09|2026-08|septiembre/i }).first();
    if (await fila.isVisible().catch(() => false)) await fila.click({ force: true }).catch(() => {});
    const ok = page.getByRole('button', { name: /Confirmar|Aplicar|Continuar|Entrar/i }).first();
    if (await ok.isVisible({ timeout: 800 }).catch(() => false)) await ok.click({ force: true }).catch(() => {});
    const later = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
    if (await later.isVisible({ timeout: 800 }).catch(() => false)) await later.click({ force: true }).catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(300);
  }
}

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('almahue-erp-demo-mode', 'false');
    localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
    const ym = '2026-09';
    localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({
      temporada: '2026',
      mesContable: '09',
      mesRemuneracion: '09',
      codigo: ym,
    }));
    for (const uid of ['U-1', 'U-3', 'U-6', 'U-7', 'U-15', 'U-2', 'U-4', 'U-8', 'U-9', 'U-10']) {
      localStorage.setItem(`almahue-erp-periodo-prompted:${uid}`, '1');
    }
    localStorage.setItem('almahue-erp-periodo-prompted', '1');
  });
  await page.locator('input[type="email"]').first().fill('lherrera@almahue.cl');
  await page.locator('input[type="password"]').first().fill('demo123');
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 30000 });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  await dismissPeriodo(page);
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
  });
  const page = await browser.newPage({ viewport: VW });
  try {
    await login(page);

    await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: 'domcontentloaded' });
    await dismissPeriodo(page);
    await page.waitForTimeout(800);
    await shot(page, 'ola2-01-lista-notas-cobro');
    pins.push({ step: 'lista', img: 'ola2-01-lista-notas-cobro.png', id: '14' });

    await dismissPeriodo(page);
    await page.getByRole('button', { name: /Nota de gasto directo/i }).click({ timeout: 12000, force: true });
    await page.getByRole('heading', { name: /Nueva nota de gasto directo/i }).waitFor({ timeout: 12000 });
    await page.waitForTimeout(500);
    const info = await shot(page, 'ola2-02-gasto-directo-form');
    const pinProv = await rectPct(page, 'label:has-text("Proveedor")');
    const pinGlosa = await rectPct(page, 'label:has-text("Glosa"), label:has-text("Observacion"), label:has-text("Observación")');
    pins.push({
      step: 'gasto-directo',
      img: 'ola2-02-gasto-directo-form.png',
      ids: ['12', '17'],
      pins: [pinProv, pinGlosa].filter(Boolean),
      shot: info,
    });

    const moneda = page.locator('label').filter({ hasText: /^Moneda$/i }).first();
    if (await moneda.count()) {
      const combo = moneda.locator('xpath=following::select[1] | following::button[1]').first();
      if (await combo.isVisible().catch(() => false)) await combo.click({ timeout: 3000 }).catch(() => {});
    }

    const tc = page.getByText(/tipo de cambio|TC|T\.C\./i).first();
    if (await tc.isVisible({ timeout: 2000 }).catch(() => false)) {
      await tc.scrollIntoViewIfNeeded().catch(() => {});
    }
    const pinMonedaLinea = await rectPct(
      page,
      'label:has-text("Moneda"), th:has-text("Moneda"), [data-testid*="moneda"]',
    );
    const pinTc = await rectPct(page, 'input[name*="tipoCambio"], label:has-text("Tipo de cambio")');
    await shot(page, 'ola2-03-gasto-directo-moneda-tc');
    pins.push({
      step: 'moneda-tc',
      img: 'ola2-03-gasto-directo-moneda-tc.png',
      ids: ['13'],
      pins: [pinMonedaLinea, pinTc].filter(Boolean),
    });

    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(400);
    const cerrar = page.getByRole('button', { name: /Cancelar|Cerrar/i }).first();
    if (await cerrar.isVisible({ timeout: 1500 }).catch(() => false)) await cerrar.click({ force: true }).catch(() => {});

    await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: 'domcontentloaded' });
    await dismissPeriodo(page);
    try {
      await page.getByRole('button', { name: /Nota de embarcador/i }).click({ timeout: 10000, force: true });
      await page.getByText(/Nueva nota de embarcador/i).first().waitFor({ timeout: 15000 });
      await page.waitForTimeout(600);
      await dismissPeriodo(page);
      await shot(page, 'ola2-04-embarcador-totalizado');
      const pinTotal = await rectPct(page, 'label:has-text("Totalizado")');
      pins.push({
        step: 'embarcador',
        img: 'ola2-04-embarcador-totalizado.png',
        ids: ['15', '42'],
        pins: [pinTotal].filter(Boolean),
      });
      await page.keyboard.press('Escape').catch(() => {});
    } catch (e) {
      console.warn('embarcador:', e.message);
      await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: 'domcontentloaded' });
      await dismissPeriodo(page);
    }
    await page.goto(`${BASE}/compras/aprobaciones`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(600);
    await shot(page, 'ola2-05-bandeja-aprobaciones');
    pins.push({ step: 'bandeja', img: 'ola2-05-bandeja-aprobaciones.png', ids: ['14', '19'] });

    fs.writeFileSync(META, JSON.stringify({ ts: new Date().toISOString(), viewport: VW, pins }, null, 2));
    console.log('Capturas en', OUT);
    console.log('Meta pins:', META);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});