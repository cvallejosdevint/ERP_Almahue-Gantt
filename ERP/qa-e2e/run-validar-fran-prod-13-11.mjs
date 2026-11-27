/**
 * Validacion en prod (sin fix, sin SQL write) de los 3 problemas AFRAN 13/11.
 * URL: http://45.7.229.46/almahue-erp/
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://45.7.229.46/almahue-erp';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(__dirname, '../../docs/qa/resultados');
const ADMIN_EMAIL = 'admin@almahue.local';
const ADMIN_PASS = 'Admin123!';
const FRAN_EMAIL = 'fca.vasquez@almahuexport.cl';
const FRAN_PASS = 'demo123';

function rec(id, result, evidence) {
  console.log(`[${result}] ${id}: ${String(evidence).slice(0, 400)}`);
  return { id, result, evidence: String(evidence).slice(0, 500) };
}

const rows = [];

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, `_prod-fran-${name}.png`), fullPage: false }).catch(() => {});
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  }).catch(() => {});
  await page.evaluate(() => localStorage.setItem('almahue-erp-demo-mode', 'false'));
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email, { force: true });
  await page.locator('input[type="password"]').first().fill(password, { force: true });
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 25000 });
  const masTarde = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
  if (await masTarde.isVisible({ timeout: 2000 }).catch(() => false)) await masTarde.click();
  const demo = page.getByRole('button', { name: /^Modo demo$/i });
  if (await demo.isVisible({ timeout: 2000 }).catch(() => false)) {
    await demo.click();
    await page.getByRole('button', { name: /^Modo real$/i }).waitFor({ timeout: 8000 }).catch(() => {});
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
    headless: true,
  });

  // --- Login Fran ---
  {
    const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(20000);
    try {
      await login(page, FRAN_EMAIL, FRAN_PASS);
      rows.push(rec('fran-login', 'PASS', page.url()));
      await shot(page, 'fran-home');
      const menu = await page.locator('body').innerText();
      rows.push(rec(
        'fran-menu-insumos',
        /Insumos|aplicación|aplicacion/i.test(menu) ? 'PASS' : 'FAIL',
        menu.slice(0, 280).replace(/\s+/g, ' '),
      ));
      await page.goto(`${BASE}/insumos/ordenes-aplicacion`);
      await page.waitForTimeout(1200);
      const oa = await page.locator('body').innerText();
      const oaDenied = /403|sin permiso|no tienes|no autorizado|Cargando sesión/i.test(oa) && oa.length < 800;
      const oaOk = /orden de aplicación|órdenes de aplicación|Nueva|hectárea/i.test(oa);
      rows.push(rec(
        'fran-oa',
        oaOk && !/sin permiso/i.test(oa) ? 'PASS' : oaDenied ? 'FAIL' : 'BLOCKED',
        page.url() + ' ' + oa.slice(0, 220).replace(/\s+/g, ' '),
      ));
      await shot(page, 'fran-oa');

      await page.goto(`${BASE}/contratistas/proformas`);
      await page.waitForTimeout(1500);
      const pf = await page.locator('body').innerText();
      rows.push(rec('fran-proformas-list', /PF-0000|proforma/i.test(pf) ? 'PASS' : 'BLOCKED', pf.slice(0, 200).replace(/\s+/g, ' ')));
      await shot(page, 'fran-proformas');
      const rowPf = page.locator('tr, [role="row"]').filter({ hasText: /PF-0000/ }).first();
      if (await rowPf.isVisible().catch(() => false)) {
        await rowPf.click();
        await page.waitForTimeout(800);
      }
      const sol = page.getByRole('button', { name: /Solicitar modificación|Solicitan modificación/i });
      if (await sol.isVisible({ timeout: 4000 }).catch(() => false)) {
        await sol.click();
        await page.waitForTimeout(800);
        const body = await page.locator('body').innerText();
        const toast = (await page.locator('[data-sonner-toast]').allTextContents().catch(() => [])).join(' ');
        const blob = body + ' ' + toast;
        if (/periodo.*cerrado|está cerrado|esta cerrado/i.test(blob)) {
          rows.push(rec('fran-modif-periodo-cerrado', 'FAIL', 'Sigue bloqueando solicitud de modificacion: ' + blob.match(/[^\n]{0,80}cerrado[^\n]{0,80}/i)?.[0]));
        } else {
          rows.push(rec('fran-modif-periodo-cerrado', 'PASS', 'No aparece el aviso de periodo cerrado al solicitar. ' + blob.slice(0, 180)));
        }
        await shot(page, 'fran-modif');
      } else {
        rows.push(rec('fran-modif-periodo-cerrado', 'BLOCKED', 'No hay boton Solicitar modificacion. ' + (await page.locator('body').innerText()).slice(0, 180)));
        await shot(page, 'fran-modif-nobtn');
      }
    } catch (e) {
      rows.push(rec('fran-login', 'BLOCKED', e.message));
      await shot(page, 'fran-login-fail');
    }
    await ctx.close();
  }

  // --- Admin: mismo flujo de modificacion (el 13/11 MJ vio el mismo error) ---
  {
    const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(20000);
    try {
      await login(page, ADMIN_EMAIL, ADMIN_PASS);
      rows.push(rec('admin-login', 'PASS', page.url()));
      await page.goto(`${BASE}/admin/usuarios`);
      await page.waitForTimeout(1000);
      const search = page.getByPlaceholder(/Buscar/i);
      if (await search.isVisible().catch(() => false)) await search.fill('Francisca');
      await page.waitForTimeout(600);
      const users = await page.locator('body').innerText();
      rows.push(rec(
        'admin-ficha-fran',
        /Francisca|FVASQUEZ|fca.vasquez/i.test(users) ? 'PASS' : 'BLOCKED',
        users.slice(0, 200).replace(/\s+/g, ' '),
      ));
      await shot(page, 'admin-usuarios-fran');

      await page.goto(`${BASE}/contratistas/proformas`);
      await page.waitForTimeout(1500);
      await shot(page, 'admin-proformas');
      const rowPf = page.locator('tr, [role="row"]').filter({ hasText: /PF-00004|PF-00003|PF-00001/ }).first();
      if (await rowPf.isVisible().catch(() => false)) {
        await rowPf.click();
        await page.waitForTimeout(900);
      }
      const sol = page.getByRole('button', { name: /Solicitar modificación|Solicitan modificación/i });
      if (await sol.isVisible({ timeout: 5000 }).catch(() => false)) {
        await sol.click();
        await page.waitForTimeout(1000);
        const blob = (await page.locator('body').innerText()) + ' ' + (await page.locator('[data-sonner-toast]').allTextContents().catch(() => [])).join(' ');
        if (/periodo.*cerrado|está cerrado|esta cerrado/i.test(blob)) {
          rows.push(rec('admin-modif-periodo-cerrado', 'FAIL', blob.match(/[^\n]{0,100}cerrado[^\n]{0,80}/i)?.[0] || blob.slice(0, 200)));
        } else {
          rows.push(rec('admin-modif-periodo-cerrado', 'PASS', blob.slice(0, 200)));
        }
        await shot(page, 'admin-modif');
      } else {
        rows.push(rec('admin-modif-periodo-cerrado', 'BLOCKED', 'Sin boton. ' + (await page.locator('body').innerText()).slice(0, 180)));
        await shot(page, 'admin-modif-nobtn');
      }

      await page.goto(`${BASE}/insumos/ordenes-aplicacion`);
      await page.waitForTimeout(1200);
      const oa = await page.locator('body').innerText();
      rows.push(rec('admin-oa', /aplicación|aplicacion|Nueva/i.test(oa) ? 'PASS' : 'BLOCKED', oa.slice(0, 180).replace(/\s+/g, ' ')));
      await shot(page, 'admin-oa');
    } catch (e) {
      rows.push(rec('admin-SESSION', 'BLOCKED', e.message));
    }
    await ctx.close();
  }

  await browser.close();

  const md = `# Validacion prod AFRAN / 13-11 (sin fix)

**Fecha:** 2026-11-18. **Host:** http://45.7.229.46/almahue-erp/
**Cuenta reunion:** AFRAN = Francisca Vasquez (\`fca.vasquez@almahuexport.cl\`, username FVASQUEZ).
**No se parcheo codigo ni se inserto en BD.**

${['| ID | Resultado | Evidencia |', '|---|---|---|', ...rows.map((r) => `| ${r.id} | ${r.result} | ${r.evidence.replace(/\|/g, '/')} |`)].join('\n')}

## Lectura contra la sala 13/11

1. Solicitar modificacion de proforma con periodo contratista cerrado ([12:19] [12:57] [14:05]).
2. Entrar a orden de aplicacion con la cuenta de Fran ([23:25]).
3. Tras cambiar rol, el permiso no aplica hasta cerrar sesion ([16:26] [19:13]) - JWT; no se revalida en caliente.
`;
  fs.writeFileSync(path.join(OUT, '2026-11-18-validacion-prod-afran-13-11.md'), md, 'utf8');
  console.log('wrote', rows.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
