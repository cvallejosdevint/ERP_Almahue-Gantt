import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const BASE = process.env.ERP_BASE_URL || 'http://localhost:5174';
export const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
export const VW = { width: 1536, height: 960 };
export const DEFAULT_PASS = 'demo123';

export function outDir() {
  return path.resolve(__dirname, '../../docs/requerimientos/ajustes-sala-2026-11-18/recorrido-testing/evidencia');
}

/** @param {import('playwright-core').Page} page */
export async function prepStorage(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('almahue-erp-demo-mode', 'false');
    localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
    localStorage.setItem(
      'almahue-erp-periodo-contable',
      JSON.stringify({
        temporada: '2026',
        mesContable: '09',
        mesRemuneracion: '09',
        codigo: '2026-09',
      }),
    );
    for (let i = 0; i < 20; i++) {
      localStorage.setItem(`almahue-erp-periodo-prompted:U-${i}`, '1');
    }
    localStorage.setItem('almahue-erp-periodo-prompted', '1');
  });
}

/** @param {import('playwright-core').Page} page */
export async function dismissSessionOverlay(page) {
  const continuar = page.getByRole('button', { name: /Continuar trabajando|Continuar|Aceptar/i });
  if (await continuar.isVisible({ timeout: 1500 }).catch(() => false)) {
    await continuar.click({ force: true }).catch(() => {});
    await page.waitForTimeout(300);
  }
}

/** @param {import('playwright-core').Page} page */
export async function dismissPeriodo(page) {
  await dismissSessionOverlay(page);
  for (let i = 0; i < 3; i++) {
    const title = page.getByText(/Seleccionar periodo contable/i);
    if (!(await title.isVisible({ timeout: 1000 }).catch(() => false))) break;
    const later = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
    if (await later.isVisible({ timeout: 800 }).catch(() => false)) await later.click({ force: true }).catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(250);
  }
}

/** @param {import('playwright-core').Page} page */
export async function loginEmail(page, email, pass = DEFAULT_PASS, { fresh = true } = {}) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    try {
      localStorage.removeItem('erp.session');
    } catch {
      /* ignore */
    }
  });
  if (fresh) {
    await page.evaluate(() => {
      localStorage.setItem('almahue-erp-demo-mode', 'false');
      localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
      localStorage.setItem(
        'almahue-erp-periodo-contable',
        JSON.stringify({
          temporada: '2026',
          mesContable: '09',
          mesRemuneracion: '09',
          codigo: '2026-09',
        }),
      );
      for (let i = 0; i < 20; i++) {
        localStorage.setItem(`almahue-erp-periodo-prompted:U-${i}`, '1');
      }
      localStorage.setItem('almahue-erp-periodo-prompted', '1');
    });
  }
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"]').first().waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(pass);
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  const ok = await page
    .waitForURL((u) => !String(u).includes('/login'), { timeout: 35000, waitUntil: 'domcontentloaded' })
    .then(() => true)
  .catch(() => false);
  if (!ok) {
    const err = await page.locator('body').innerText().catch(() => '');
    throw new Error(`Login fallo para ${email}: ${err.slice(0, 120)}`);
  }
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  await dismissPeriodo(page);
}

/** @param {import('playwright-core').Page} page */
export async function gotoPath(page, p) {
  await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded' });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  await dismissPeriodo(page);
  await page.waitForTimeout(450);
}

/** @param {import('playwright-core').Page} page */
export async function shot(page, dir, name) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  return `${name}.png`;
}

/** @param {import('playwright-core').Page} page */
export async function rectPct(page, selector) {
  const box = await page.locator(selector).first().boundingBox().catch(() => null);
  if (!box) return null;
  return {
    x: Number((((box.x + box.width / 2) / VW.width) * 100).toFixed(2)),
    y: Number((((box.y + box.height / 2) / VW.height) * 100).toFixed(2)),
  };
}

/** @param {import('playwright-core').Page} page */
export async function clickIf(page, nameRe) {
  await dismissPeriodo(page);
  const btn = page.getByRole('button', { name: nameRe }).first();
  if (await btn.isVisible({ timeout: 2500 }).catch(() => false)) {
    await btn.click({ force: true });
    await page.waitForTimeout(400);
    return true;
  }
  return false;
}