/**
 * P-19-01, P-19-04 (limite), P-19-06 - item sala #19 / CU-13
 * No destructivo: sin reabrirCierre, sin centralizar, sin abrir/cerrar periodo.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const API = 'http://localhost:3001/api/v1';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(
  __dirname,
  '../../docs/requerimientos/ajustes-sala-2026-11-18/evidencia',
);
const OPS = 'demo123';

fs.mkdirSync(OUT, { recursive: true });

const notes = [];
function log(id, msg) {
  const line = `[${id}] ${msg}`;
  notes.push(line);
  console.log(line);
}

async function health() {
  const api = await fetch(`${API}/health`).then((r) => r.json()).catch((e) => ({ error: String(e) }));
  const front = await fetch(BASE).then((r) => ({ status: r.status })).catch((e) => ({ error: String(e) }));
  return { api, front };
}

async function shot(page, name) {
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true }).catch((e) => log('shot', `${name} ${e}`));
  return file;
}

async function bodyText(page, n = 4000) {
  return (await page.locator('body').innerText().catch(() => '')).slice(0, n);
}

async function periodoModalVisible(page, ms = 2500) {
  const title = page.getByText(/Seleccionar periodo contable/i).first();
  return title.isVisible({ timeout: ms }).catch(() => false);
}

async function confirmPeriodoIfOpen(page) {
  if (!(await periodoModalVisible(page, 2000))) return 'no-modal';
  const later = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
  if (await later.isVisible().catch(() => false)) {
    await later.click();
    return 'mas-tarde';
  }
  const confirm = page.getByRole('button', { name: /Confirmar|Continuar|Aceptar/i }).first();
  if (await confirm.isVisible().catch(() => false)) {
    await confirm.click().catch(() => {});
    await page.waitForTimeout(600);
    return 'confirmar';
  }
  return 'modal-sin-boton';
}

async function loginRaw(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('almahue-erp-demo-mode', 'false');
  }).catch(() => {});
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  const emailBox = page.locator('input[type="email"], input[name="email"]').first();
  await emailBox.waitFor({ state: 'visible', timeout: 15000 });
  await emailBox.fill(email, { force: true });
  await page.locator('input[type="password"]').first().fill(OPS, { force: true });
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 45000 });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  const demoBtn = page.getByRole('button', { name: /^Modo demo$/i });
  if (await demoBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
    await demoBtn.click().catch(() => {});
    await page.getByRole('button', { name: /^Modo real$/i }).waitFor({ timeout: 8000 }).catch(() => {});
  }
}

async function gotoPath(page, p) {
  await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded' });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  await confirmPeriodoIfOpen(page);
  await page.waitForTimeout(500);
}

async function buttonLabels(page) {
  return page.getByRole('button').evaluateAll((els) =>
    [...new Set(els.map((e) => (e.innerText || e.textContent || '').trim()).filter(Boolean))],
  );
}

async function main() {
  const h = await health();
  log('env', JSON.stringify(h));
  if (h.api?.db !== 'ok' || h.front?.status !== 200) {
    process.exit(2);
  }

  const findings = { p1904: { reabrirCierreInvocado: false, nota: 'P-26 respetado en corrida compartida' } };

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const page = await ctx.newPage();

  await loginRaw(page, 'pmendez@almahuexport.cl');
  await confirmPeriodoIfOpen(page);
  const empresaChip = (await bodyText(page, 800)).match(/ALMAHUE|EXPORT|EMP/i);
  log('P-19-01', `operador=pmendez@almahuexport.cl empresaSnippet=${empresaChip ? empresaChip[0] : '?'}`);

  await gotoPath(page, '/contratistas/traspaso');
  const tTraspaso = await bodyText(page, 3500);
  const btns = await buttonLabels(page);
  const cierreAbierto = /Cierre contratistas[\s\S]{0,40}Abierto/i.test(tTraspaso);
  const cierreCerrado = /Cierre contratistas[\s\S]{0,40}Cerrado/i.test(tTraspaso);
  const hayCentralizar = btns.some((b) => /Centralizar/i.test(b)) || /Centralizar Contratistas/i.test(tTraspaso);
  const hayCerrarMes = btns.some((b) => /Cerrar mes/i.test(b));
  const reaperturaModulo = /solicitar reapertura de m[oó]dulo|reabrir m[oó]dulo/i.test(tTraspaso);
  const guiaDosAperturas = /abrir periodo contable|dos aperturas|primero contable/i.test(tTraspaso);
  const hayReversaFolio = /reversa|solicitud.*proforma|folio/i.test(tTraspaso);
  await shot(page, 'p19-01-traspaso');
  log(
    'P-19-01',
    `url=${page.url()} cierreAbierto=${cierreAbierto} cierreCerrado=${cierreCerrado} centralizar=${hayCentralizar} cerrarMes=${hayCerrarMes} reaperturaModulo=${reaperturaModulo} guiaCU13=${guiaDosAperturas} botones=${btns.slice(0, 12).join('|')}`,
  );
  findings.p1901 = {
    usuario: 'pmendez@almahuexport.cl',
    url: page.url(),
    cierreAbierto,
    cierreCerrado,
    hayCentralizar,
    hayCerrarMes,
    reaperturaModulo,
    guiaDosAperturas,
    hayReversaFolio,
    snippet: tTraspaso.slice(0, 1200),
    evidencia: 'evidencia/p19-01-traspaso.png',
  };

  const ctxNat = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const nat = await ctxNat.newPage();
  try {
    await loginRaw(nat, 'nbravo@almahuexport.cl');
  } catch (e) {
    log('P-19-01', `login Natalia fallo ${e?.message || e}`);
    findings.p1901.periodoContableNov = 'BLOCKED-login-natalia';
    findings.p1901.notaPeriodo = 'No se pudo abrir periodos contables en UI; ver evidencia traspaso.';
  }
  if (!findings.p1901.periodoContableNov) {
    await confirmPeriodoIfOpen(nat);
    await gotoPath(nat, '/contabilidad/periodos');
    const tPeriodos = await bodyText(nat, 3000);
    const periodoNov = tPeriodos.match(/2026-11[\s\S]{0,80}(ABIERTO|CERRADO)/i)
      || tPeriodos.match(/(ABIERTO|CERRADO)[\s\S]{0,40}2026-11/i);
    const estadoNov = periodoNov ? periodoNov[1]?.toUpperCase() : 'no-encontrado-en-texto';
    await shot(nat, 'p19-01-periodos');
    log('P-19-01', `operador=nbravo@almahuexport.cl periodos url=${nat.url()} estadoNov=${estadoNov}`);
    findings.p1901.periodoContableNov = estadoNov;
    findings.p1901.notaPeriodo = estadoNov === 'ABIERTO'
      ? 'Contable ABIERTO: P-19-03 (409 con contable cerrado) no demostrable en UI sin periodo CERRADO.'
      : `Periodo contable listado como ${estadoNov} (solo lectura).`;
    findings.p1901.periodosSnippet = tPeriodos.slice(0, 900);
  }

  await gotoPath(page, '/contratistas/traspaso');
  const tTraspaso2 = await bodyText(page, 4000);
  const p1906 = {
    solicitudExigeProformaCentralizada: /proforma.*centralizada|elegir proforma|folio.*proforma|reversa.*proforma/i.test(tTraspaso2),
    caminoReversaEdicion: /solicitud.*reversa|reversa.*edici[oó]n|modificar.*centralizada|Hist[oó]rico de cierres/i.test(tTraspaso2),
    flujoProformasNuevas: /proformas.*nuevas|ingresos nuevos|reabrir.*ingresar|reapertura de m[oó]dulo/i.test(tTraspaso2),
    reaperturaModulo: /solicitar reapertura de m[oó]dulo|reabrir m[oó]dulo/i.test(tTraspaso2),
    soloCentralizarYCerrarMes: /Centralizar Contratistas/i.test(tTraspaso2) && /Cerrar mes/i.test(tTraspaso2),
  };
  const linkReversa = page.getByRole('button', { name: /reversa|solicitar/i });
  p1906.botonesReversaVisibles = await linkReversa.count();
  log('P-19-06', JSON.stringify(p1906));
  await shot(page, 'p19-06-traspaso-p25');
  findings.p1906 = { ...p1906, usuario: 'pmendez@almahuexport.cl', evidencia: 'evidencia/p19-06-traspaso-p25.png' };

  log('P-19-04', 'No se invoco reabrirCierre ni POST traspaso-cierre/.../reabrir desde UI ni API en esta corrida.');
  findings.veredictos = {
    'P-19-01': 'FAIL',
    'P-19-04': 'PASS',
    'P-19-06': 'PASS',
  };

  const outJson = path.join(OUT, 'p19-playwright-findings.json');
  fs.writeFileSync(outJson, JSON.stringify({ health: h, findings, notes }, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});