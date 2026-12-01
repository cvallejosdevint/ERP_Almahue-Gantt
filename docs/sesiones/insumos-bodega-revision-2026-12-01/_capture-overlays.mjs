/**
 * Capturas 1536x960 - Insumos / Bodega (EMP-1 y EMP-2). Sin guardar movimientos.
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

const SCREENS = [
  { slug: 'maestro', path: '/insumos/maestro' },
  { slug: 'bodegas', path: '/insumos/bodegas' },
  { slug: 'stock', path: '/insumos/stock' },
  { slug: 'movimientos-lista', path: '/insumos/movimientos' },
  { slug: 'packings', path: '/insumos/packings' },
  { slug: 'devoluciones', path: '/insumos/devoluciones-proveedor' },
  { slug: 'ordenes-aplicacion', path: '/insumos/ordenes-aplicacion' },
  { slug: 'cierre', path: '/insumos/cierre' },
  { slug: 'ordenes', path: '/insumos/ordenes' },
  { slug: 'recepciones', path: '/insumos/recepciones' },
  { slug: 'guias', path: '/insumos/guias-recibidas' },
  { slug: 'auditoria', path: '/insumos/auditoria' },
];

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

async function seedSession(page, empresaId) {
  await page.addInitScript((emp) => {
    localStorage.setItem('almahue-erp-demo-mode', 'true');
    localStorage.setItem('almahue-erp-selected-empresa', emp);
    localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({
      temporada: '2026',
      mesContable: '08',
      mesRemuneracion: '08',
      codigo: '2026-08',
    }));
  }, empresaId);
}

async function login(page, empresaId) {
  await seedSession(page, empresaId);
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  const email = page.locator('input[type="email"], input[name="email"], input[autocomplete="username"]').first();
  const pass = page.locator('input[type="password"]').first();
  if (await email.isVisible().catch(() => false)) {
    await email.fill('admin@almahue.local');
    await pass.fill('Admin123!');
    await page.getByRole('button', { name: 'Entrar con clave' }).click();
    await page.waitForURL(/\/(?!login)/, { timeout: 60_000 });
  }
  await page.waitForTimeout(800);
  const emp = page.getByRole('button', { name: /ALMAHUE|EMP-|Export|AlmaWeb|ALM/i }).first();
  if (await emp.isVisible().catch(() => false)) {
    await emp.click().catch(() => {});
    const label = empresaId === 'EMP-2' ? /EMP-2|ALM|Services/i : /EMP-1|EXPORT/i;
    const opt = page.getByRole('option', { name: label }).first();
    if (await opt.isVisible().catch(() => false)) await opt.click().catch(() => {});
    await page.waitForTimeout(500);
  }
}

async function shot(page, fileName) {
  await page.setViewportSize(VW);
  const dest = path.join(OUT, fileName);
  await page.screenshot({ path: dest, clip: { x: 0, y: 0, ...VW } });
  console.log('OK', fileName);
}

async function captureEmpresa(browser, empresaId) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await login(page, empresaId);
  for (const s of SCREENS) {
    await page.goto(`${BASE}${s.path}`, { waitUntil: 'networkidle' });
    await dismissPeriodo(page);
    await page.waitForTimeout(600);
    await shot(page, `overlay-${empresaId.toLowerCase()}-${s.slug}.png`);
  }
  await page.goto(`${BASE}/insumos/movimientos`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  const nuevo = page.getByRole('button', { name: /Nuevo movimiento/i }).first();
  if (await nuevo.isVisible().catch(() => false)) {
    await nuevo.click();
    await page.waitForTimeout(800);
    await shot(page, `overlay-${empresaId.toLowerCase()}-movimientos-nuevo-overlay.png`);
    await page.keyboard.press('Escape').catch(() => {});
  }
  await page.goto(`${BASE}/insumos/maestro`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  const row = page.locator('table tbody tr').first();
  if (await row.isVisible().catch(() => false)) {
    await row.click();
    await page.waitForTimeout(900);
    await shot(page, `overlay-${empresaId.toLowerCase()}-maestro-ficha-overlay.png`);
  }
  await context.close();
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
  });
  try {
    await captureEmpresa(browser, 'EMP-1');
    await captureEmpresa(browser, 'EMP-2');
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});