/**
 * Inventario Contabilidad 2026-12-01. Viewport 1536x960. Sin Contabilizar/Guardar/Pagar.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = 'http://localhost:5174';
const VW = { width: 1536, height: 960 };
const manifest = { boxes: {}, pins: {} };

async function dismissPeriodo(page) {
  for (const name of [/Confirmar \d{4}-\d{2}/, /Más tarde/i, /Mas tarde/i]) {
    const btn = page.getByRole('button', { name });
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      await page.waitForTimeout(400);
    }
  }
  await page.keyboard.press('Escape').catch(() => {});
}

async function rect(page, locator) {
  const h = await locator.first().elementHandle().catch(() => null);
  if (!h) return null;
  return page.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, h);
}

async function shot(page, slug, fileName, boxLocators = []) {
  await page.setViewportSize(VW);
  const dest = path.join(OUT, fileName);
  await page.screenshot({ path: dest, clip: { x: 0, y: 0, ...VW } });
  const boxes = [];
  for (const loc of boxLocators) {
    const b = await rect(page, loc);
    if (b) boxes.push(b);
  }
  manifest.boxes[slug] = boxes;
  console.log('OK', fileName);
  return dest;
}

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  const email = page.locator('input[type="email"], input[name="email"]').first();
  if (await email.isVisible().catch(() => false)) {
    await email.fill('admin@almahue.local');
    await page.locator('input[type="password"]').first().fill('Admin123!');
    await page.getByRole('button', { name: /Ingresar|Entrar/i }).click();
    await page.waitForURL(/^(?!.*login)/, { timeout: 20000 });
  }
  await dismissPeriodo(page);
}

const screens = [
  { slug: 'plan-cuentas', path: '/catalogos/plan-cuentas', file: 'despues-plan-cuentas.png' },
  { slug: 'asientos-lista', path: '/contabilidad/asientos', file: 'despues-asientos-lista.png' },
  { slug: 'periodos', path: '/contabilidad/periodos', file: 'despues-periodos.png' },
  { slug: 'auditoria', path: '/contabilidad/auditoria', file: 'despues-auditoria.png' },
  { slug: 'presupuestos', path: '/presupuestos', file: 'despues-presupuestos.png' },
  { slug: 'libro-diario', path: '/contabilidad/libro-diario', file: 'despues-libro-diario.png' },
  { slug: 'mayor', path: '/contabilidad/mayor', file: 'despues-mayor.png' },
  { slug: 'balance', path: '/contabilidad/balance-8-columnas', file: 'despues-balance-8-columnas.png' },
  { slug: 'eeff-resultado', path: '/contabilidad/estado-resultados', file: 'despues-estado-resultados.png' },
  { slug: 'eeff-situacion', path: '/contabilidad/situacion-financiera', file: 'despues-situacion-financiera.png' },
  { slug: 'reversas', path: '/contabilidad/reversas', file: 'despues-reversas.png' },
  { slug: 'centralizacion', path: '/contratistas/traspaso', file: 'despues-centralizacion-traspaso.png' },
];

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: VW });
const page = await context.newPage();

try {
  await login(page);
  for (const s of screens) {
    await page.goto(`${BASE}${s.path}`, { waitUntil: 'networkidle' });
    await dismissPeriodo(page);
    await page.waitForTimeout(600);
    const table = page.locator('table, [role="table"]').first();
    const header = page.locator('main h1').first();
    await shot(page, s.slug, s.file, [table, header]);
  }

  // Plan cuentas: detalle cuenta (click primera fila imputable o primera fila)
  await page.goto(`${BASE}/catalogos/plan-cuentas`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  const planRow = page.locator('tbody tr').first();
  if (await planRow.isVisible().catch(() => false)) {
    await planRow.click();
    await page.waitForTimeout(800);
    const modal = page.locator('[role="dialog"]').first();
    await shot(page, 'plan-cuentas-detalle', 'despues-plan-cuentas-detalle.png', [modal]);
  }

  // Asientos: comprobante completo
  await page.goto(`${BASE}/contabilidad/asientos`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  await page.waitForTimeout(800);
  const asientoRow = page.locator('tbody tr').first();
  if (await asientoRow.isVisible().catch(() => false)) {
    await asientoRow.click();
    await page.waitForTimeout(1000);
    const compModal = page.locator('[role="dialog"]').first();
    const lineasTable = page.locator('[role="dialog"] table, [role="dialog"] [role="table"]').first();
    await shot(page, 'asientos-comprobante', 'despues-asientos-comprobante.png', [compModal, lineasTable]);
    await page.keyboard.press('Escape');
  }

  // Mayor: filtro cuenta con movimientos compra si hay select
  await page.goto(`${BASE}/contabilidad/mayor`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  const mayorTable = page.locator('table, [role="table"]').first();
  const toolbar = page.locator('main').getByText(/Todos los periodos|Desde:/).first();
  await shot(page, 'mayor-toolbar', 'despues-mayor-filtros.png', [mayorTable, toolbar]);

  fs.writeFileSync(path.join(OUT, 'boxes.json'), JSON.stringify(manifest, null, 2));
} finally {
  await browser.close();
}