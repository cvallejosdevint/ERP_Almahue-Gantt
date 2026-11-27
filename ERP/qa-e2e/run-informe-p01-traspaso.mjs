/**
 * Informe 23/11 - P-01 traspaso UI (sin POST real).
 */
import { chromium } from 'playwright-core';
import { join } from 'node:path';
import { writeFile } from 'node:fs/promises';

const OUT = 'E:/source/repos/Almahue/docs/requerimientos/informe-acuerdos-2026-11-23';
const BASE = 'http://localhost:5174';
const PERIODO = '2026-10';

async function dismissModals(page) {
  const confirm = page.getByRole('button', { name: new RegExp(`Confirmar ${PERIODO}`, 'i') });
  if (await confirm.isVisible().catch(() => false)) await confirm.click();
  await page.getByRole('button', { name: /Más tarde|Mas tarde/i }).click().catch(() => {});
}

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"]').first().fill('admin@almahue.local');
  await page.locator('input[type="password"]').first().fill('Admin123!');
  await page.getByRole('button', { name: 'Entrar con clave', exact: true }).click();
  await page.waitForURL((u) => !/\/login/.test(u.pathname), { timeout: 45_000 });
  await dismissModals(page);
  await page.evaluate((ym) => {
    localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({ codigo: ym, nombre: 'Octubre', abierto: true }));
    localStorage.setItem('almahue-erp-demo-mode', 'false');
  }, PERIODO);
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
  await page.goto(`${BASE}/catalogos/centros-costo`, { waitUntil: 'domcontentloaded' });
  await dismissModals(page);
  const traspasar = page.getByRole('button', { name: /traspasar otra empresa/i });
  results.P01_boton_visible = await traspasar.isVisible().catch(() => false);
  if (results.P01_boton_visible) {
    await traspasar.click();
    await page.waitForTimeout(500);
    const modalText = await page.locator('[role="dialog"], .fixed.inset-0').last().innerText().catch(() => '');
    results.P01_copy_sin_sync = /sin sync/i.test(modalText);
    await page.getByRole('button', { name: 'Siguiente', exact: true }).nth(1).click();
    await page.waitForTimeout(400);
    results.P01_paso2_destino = await page.getByText(/empresa destino/i).isVisible().catch(() => false);
    const go = page.getByRole('button', { name: /^traspasar$/i });
    results.P01_traspasar_disabled_sin_destino = !(await go.isEnabled().catch(() => true));
    await page.screenshot({ path: join(OUT, 'evidencia-p01-traspaso-paso2.png'), fullPage: true });
    await page.getByRole('button', { name: /cancelar/i }).first().click();
  }
} catch (e) {
  results.error = String(e?.message || e);
  process.exitCode = 1;
} finally {
  await writeFile(join(OUT, 'playwright-results-p01.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
}