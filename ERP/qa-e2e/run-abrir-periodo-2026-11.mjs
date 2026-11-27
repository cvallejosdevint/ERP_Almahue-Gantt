import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(__dirname, '../../docs/qa/resultados');
const PERIODO = '2026-11';
const OPS = 'demo123';

async function shot(page, name) {
  const dest = path.join(OUT, `_periodo-${name}.png`);
  await page.screenshot({ path: dest, fullPage: true }).catch(() => {});
  console.log('shot', dest);
}

async function pickPeriodo(page) {
  const title = page.getByRole('heading', { name: /Seleccionar periodo contable/i });
  if (!(await title.isVisible({ timeout: 2500 }).catch(() => false))) {
    console.log('no setup modal');
    return;
  }
  console.log('setup modal visible');
  const anioSel = page.locator('select').first();
  if (await anioSel.count()) await anioSel.selectOption('2026').catch(() => {});
  const mesBtns = page.getByRole('button').filter({ hasText: /Noviembre|11/ });
  if (await mesBtns.count()) await mesBtns.first().click().catch(() => {});
  const hint = await page.locator('body').innerText();
  console.log('hint slice', hint.slice(0, 400).replace(/\s+/g, ' '));
  if (/Aún no existe|Aun no existe/i.test(hint)) {
    await page.getByRole('button', { name: /Más tarde|Mas tarde/i }).click();
  } else {
    const c = page.getByRole('button', { name: /Confirmar 2026-11/ });
    if (await c.isVisible().catch(() => false)) await c.click();
    else await page.getByRole('button', { name: /Más tarde|Mas tarde/i }).click();
  }
  await page.waitForTimeout(500);
}

async function login(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email, { force: true });
  await page.locator('input[type="password"]').first().fill(OPS, { force: true });
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 25000 });
  await pickPeriodo(page);
}

async function abrir(page, tag) {
  await page.goto(`${BASE}/contabilidad/periodos`);
  await pickPeriodo(page);
  await page.waitForTimeout(800);
  await shot(page, `${tag}-lista`);
  const body0 = await page.locator('body').innerText();
  console.log('lista', body0.slice(0, 500).replace(/\s+/g, ' '));
  if (!body0.includes(PERIODO)) {
    await page.getByRole('button', { name: /Nuevo periodo/i }).click({ force: true });
    await page.waitForTimeout(800);
    await shot(page, `${tag}-modal`);
    const ph = page.getByPlaceholder('2026-07');
    if (await ph.isVisible().catch(() => false)) await ph.fill(PERIODO);
    else await page.locator('.fixed input').first().fill(PERIODO);
    await page.getByRole('button', { name: /^Crear$/ }).click({ force: true });
    await page.waitForTimeout(1500);
  }
  const row = page.locator('tr, [role="row"]').filter({ hasText: PERIODO }).first();
  const usar = row.getByRole('button', { name: /^Usar$/ });
  if (await usar.isVisible().catch(() => false)) {
    await usar.click();
    await page.waitForTimeout(800);
  }
  await shot(page, `${tag}-usar`);
  console.log('header', await page.locator('body').innerText().then((t) => t.slice(0, 400).replace(/\s+/g, ' ')));
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
    headless: true,
  });
  for (const [email, tag] of [
    ['cvidal@almahuexport.cl', 'export'],
    ['phenriquez@almservices.cl', 'services'],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
    const page = await ctx.newPage();
    try {
      await login(page, email);
      await abrir(page, tag);
    } catch (e) {
      console.log('FAIL', tag, e.message);
      await shot(page, `${tag}-fail`);
    }
    await ctx.close();
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
