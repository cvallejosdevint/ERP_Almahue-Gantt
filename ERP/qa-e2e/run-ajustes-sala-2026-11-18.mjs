/**
 * Corrida P-01..P-28 ajustes sala 18/11. Playwright, viewport completo.
 * No emite DTE, no paga, no cierra mes, no migrate, no PIN, no contabiliza.
 * No guarda documentos solo para foto.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const API = 'http://localhost:3001/api/v1';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(__dirname, '../../docs/requerimientos/ajustes-sala-2026-11-18/evidencia');
const OPS = 'demo123';

fs.mkdirSync(OUT, { recursive: true });

const notes = [];
function log(id, msg) {
  const line = `[${id}] ${msg}`;
  notes.push(line);
  console.log(line);
}

async function section(id, fn) {
  try {
    await fn();
  } catch (e) {
    log(id, `EXCEPCION ${e?.message || e}`);
  }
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

async function bodyText(page, n = 3500) {
  return (await page.locator('body').innerText().catch(() => '')).slice(0, n);
}

async function expandSidebar(page) {
  const groups = page.locator('nav button, aside button');
  const n = await groups.count();
  for (let i = 0; i < n; i++) {
    const label = (await groups.nth(i).innerText().catch(() => '')).trim();
    if (/Contabilidad|Compras|Ventas|Tesorer|Insumos|Parametriz|Contratistas|Administr|Activo|Reporter|Configur|Operaciones/i.test(label)) {
      await groups.nth(i).click().catch(() => {});
    }
  }
}

async function hrefs(page) {
  await expandSidebar(page);
  return page.locator('nav a[href], aside a[href]').evaluateAll((els) =>
    [...new Set(els.map((e) => e.getAttribute('href')).filter(Boolean))],
  );
}

async function periodoModalVisible(page, ms = 2500) {
  const title = page.getByText(/Seleccionar periodo contable/i).first();
  return title.isVisible({ timeout: ms }).catch(() => false);
}

async function dismissPeriodoMasTarde(page) {
  if (!(await periodoModalVisible(page, 2000))) return false;
  const later = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
  if (await later.isVisible().catch(() => false)) {
    await later.click().catch(() => {});
    return true;
  }
  return false;
}

async function confirmPeriodoIfOpen(page) {
  if (!(await periodoModalVisible(page, 2000))) return 'no-modal';
  const later = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
  if (await later.isVisible().catch(() => false)) {
    await later.click();
    return 'mas-tarde';
  }
  return 'modal-sin-boton';
}

async function logoutUi(page) {
  const btn = page.getByRole('button', { name: /Cerrar sesión/i }).first();
  if (await btn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(500);
  }
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
}

async function loginRaw(page, email, { clearStorage = true } = {}) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  if (clearStorage) {
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('almahue-erp-demo-mode', 'false');
    }).catch(() => {});
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  } else {
    await page.evaluate(() => {
      if (localStorage.getItem('almahue-erp-demo-mode') == null) {
        localStorage.setItem('almahue-erp-demo-mode', 'false');
      }
    }).catch(() => {});
  }
  const emailBox = page.locator('input[type="email"], input[name="email"]').first();
  if (!(await emailBox.isVisible({ timeout: 8000 }).catch(() => false))) {
    await logoutUi(page);
  }
  await emailBox.waitFor({ state: 'visible', timeout: 15000 });
  await emailBox.fill(email, { force: true });
  await page.locator('input[type="password"]').first().fill(OPS, { force: true });
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 25000 });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  const demoBtn = page.getByRole('button', { name: /^Modo demo$/i });
  if (await demoBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
    await demoBtn.click().catch(() => {});
    await page.getByRole('button', { name: /^Modo real$/i }).waitFor({ timeout: 8000 }).catch(() => {});
  }
}

async function readFlags(page) {
  return page.evaluate(() => ({
    prompted: localStorage.getItem('almahue-erp-periodo-prompted'),
    demo: localStorage.getItem('almahue-erp-demo-mode'),
    hasSession: Boolean(localStorage.getItem('erp.session')),
  }));
}

async function gotoPath(page, p) {
  await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded' });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  await confirmPeriodoIfOpen(page);
  await page.waitForTimeout(400);
}

async function clickIf(page, nameRe) {
  await confirmPeriodoIfOpen(page);
  const overlay = page.locator('div.fixed.inset-0');
  if (await overlay.isVisible().catch(() => false)) {
    await page.keyboard.press('Escape').catch(() => {});
    await confirmPeriodoIfOpen(page);
  }
  const btn = page.getByRole('button', { name: nameRe }).first();
  if (await btn.isVisible({ timeout: 2500 }).catch(() => false)) {
    await btn.click({ force: true });
    await page.waitForTimeout(400);
    return true;
  }
  return false;
}

async function main() {
  let browser;
  const h = await health();
  log('env', JSON.stringify(h));
  if (h.api?.db !== 'ok' || h.front?.status !== 200) {
    fs.writeFileSync(path.join(OUT, 'observaciones.json'), JSON.stringify({ blocked: true, h, notes }, null, 2));
    console.error('BLOQUEO DE AMBIENTE');
    process.exit(2);
  }

  browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
  });

  const findings = {};

  // --- P-01 contextos distintos ---
  const ctxFran = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const ctxMari = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const fran = await ctxFran.newPage();
  const mari = await ctxMari.newPage();

  await loginRaw(fran, 'pmendez@almahuexport.cl');
  const franModal1 = await periodoModalVisible(fran, 8000);
  const franFlags1 = await readFlags(fran);
  log('P-01', `Paula/Fran analog login1 modal=${franModal1} flags=${JSON.stringify(franFlags1)}`);
  await shot(fran, 'p01-fran-login1');
  await confirmPeriodoIfOpen(fran);

  await loginRaw(mari, 'nbravo@almahuexport.cl');
  const mariModal1 = await periodoModalVisible(mari, 8000);
  const mariFlags1 = await readFlags(mari);
  log('P-01', `Natalia/Mari analog login1 modal=${mariModal1} flags=${JSON.stringify(mariFlags1)}`);
  await shot(mari, 'p01-mari-login1');
  const mariConfirm = await confirmPeriodoIfOpen(mari);
  log('P-01', `Mari pulso ${mariConfirm}`);
  const mariFlagsAfter = await readFlags(mari);
  log('P-01', `Mari flags post modal ${JSON.stringify(mariFlagsAfter)}`);

  await logoutUi(mari);
  await loginRaw(mari, 'nbravo@almahuexport.cl', { clearStorage: false });
  const mariModal2 = await periodoModalVisible(mari, 8000);
  const mariFlags2 = await readFlags(mari);
  log('P-01', `Mari login2 (sin limpiar storage) modal=${mariModal2} flags=${JSON.stringify(mariFlags2)}`);
  await shot(mari, 'p01-mari-login2');
  await confirmPeriodoIfOpen(mari);

  findings.p01 = { franModal1, mariModal1, mariModal2, franFlags1, mariFlags1, mariFlagsAfter, mariFlags2 };

  // --- P-02 menu Paula ---
  await confirmPeriodoIfOpen(fran);
  const franHrefs = await hrefs(fran);
  log('P-02', `hrefs Paula: ${franHrefs.join(', ')}`);
  const veParam = franHrefs.some((h) => /catalogos\/contratista|contratistas\/parametrizacion/i.test(h));
  findings.p02 = { veParam, franHrefs };
  await shot(fran, 'p02-menu-paula');

  // --- P-03 ingreso diario ---
  await gotoPath(fran, '/contratistas/ingreso-diario');
  await clickIf(fran, /Nuevo ingreso|Nuevo/i);
  await fran.waitForTimeout(600);
  const t03 = await bodyText(fran);
  const combo2026 = /2026(?!\/)/.test(t03) || (await fran.locator('select, [role="listbox"], button').filter({ hasText: /^2026$/ }).count()) > 0;
  const bloqueoTemp = /No hay temporadas|Cargue el corte/i.test(t03);
  log('P-03', `bloqueoTemp=${bloqueoTemp} texto2026suelto=${combo2026} url=${fran.url()}`);
  await shot(fran, 'p03-ingreso');
  findings.p03 = { bloqueoTemp, combo2026, snippet: t03.slice(0, 800) };

  // --- P-04 segundo alta sin F5 ---
  const vals1 = await fran.evaluate(() => {
    const inputs = [...document.querySelectorAll('input, select, textarea')].slice(0, 20);
    return inputs.map((el) => ({ n: el.name || el.id || el.getAttribute('placeholder') || el.tagName, v: el.value }));
  }).catch(() => []);
  await fran.keyboard.press('Escape').catch(() => {});
  await clickIf(fran, /Nuevo ingreso|Nuevo/i);
  await fran.waitForTimeout(500);
  const vals2 = await fran.evaluate(() => {
    const inputs = [...document.querySelectorAll('input, select, textarea')].slice(0, 20);
    return inputs.map((el) => ({ n: el.name || el.id || el.getAttribute('placeholder') || el.tagName, v: el.value }));
  }).catch(() => []);
  log('P-04', `alta1=${JSON.stringify(vals1)} alta2=${JSON.stringify(vals2)}`);
  await shot(fran, 'p04-segundo-alta');
  findings.p04 = { vals1, vals2 };

  // --- P-05 bandeja ---
  await gotoPath(fran, '/contratistas/aprobaciones');
  const t05 = await bodyText(fran, 2000);
  log('P-05', `aprobaciones url=${fran.url()} ${t05.slice(0, 400)}`);
  await shot(fran, 'p05-bandeja-ctr');
  findings.p05 = { url: fran.url(), snippet: t05.slice(0, 600) };

  // --- P-06 auditoria ---
  await gotoPath(fran, '/contratistas/auditoria');
  const t06 = await bodyText(fran, 2000);
  const diceReversa = /Reversa|REVERSAR/i.test(t06);
  const diceModificada = /modificada/i.test(t06);
  log('P-06', `reversa=${diceReversa} modificada=${diceModificada}`);
  await shot(fran, 'p06-auditoria');
  findings.p06 = { diceReversa, diceModificada, snippet: t06.slice(0, 600) };

  // --- P-07 / P-08 / P-09 proformas ---
  await gotoPath(fran, '/contratistas/proformas');
  const tProf = await bodyText(fran, 1500);
  log('P-07', `proformas ${fran.url()} ${tProf.slice(0, 300)}`);
  await shot(fran, 'p07-proformas');
  const irDoc = fran.getByRole('button', { name: /Ir al documento/i }).or(fran.getByRole('link', { name: /Ir al documento/i }));
  const irCount = await irDoc.count();
  const todos = fran.getByText(/^Todos$/i);
  const todosChecked = await fran.locator('button, label').filter({ hasText: /^Todos$/i }).first().getAttribute('aria-pressed').catch(() => null);
  log('P-08', `Ir al documento count=${irCount} todosAria=${todosChecked}`);
  const reloj = fran.locator('button').filter({ hasText: /trazab|historial|reloj/i });
  log('P-09', `reloj/trazab visible=${await reloj.first().isVisible().catch(() => false)}`);
  findings.p070809 = { tProf: tProf.slice(0, 500), irCount, todosChecked };

  // --- P-10 / P-11 / P-25 traspaso ---
  await gotoPath(fran, '/contratistas/traspaso');
  const t10 = await bodyText(fran, 2500);
  log('P-10', `traspaso ${t10.slice(0, 500)}`);
  await shot(fran, 'p10-traspaso');
  const pideReaperturaModulo = /solicitar reapertura de m[oó]dulo|reabrir m[oó]dulo/i.test(t10);
  const haySolicitudProforma = /reversa|proforma/i.test(t10);
  findings.p10 = { pideReaperturaModulo, haySolicitudProforma, snippet: t10.slice(0, 800) };

  const ctxBodega = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const hugo = await ctxBodega.newPage();
  await loginRaw(hugo, 'hsaez@almahuexport.cl');
  await confirmPeriodoIfOpen(hugo);
  const hugoHrefs = await hrefs(hugo);
  log('P-10', `Hugo hrefs ${hugoHrefs.join(', ')}`);
  const cierreHref = hugoHrefs.find((h) => /cierre/i.test(h)) || '/insumos/cierre';
  await gotoPath(hugo, cierreHref);
  const tBodega = await bodyText(hugo, 2000);
  log('P-10', `cierre bodega url=${hugo.url()} ${tBodega.slice(0, 400)}`);
  await shot(hugo, 'p10-cierre-bodega');
  findings.p10b = { url: hugo.url(), hrefs: hugoHrefs, snippet: tBodega.slice(0, 600) };

  // --- P-12 OC / venta / tesoreria ---
  const ctxElena = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const elena = await ctxElena.newPage();
  await loginRaw(elena, 'erojas@almahuexport.cl');
  await confirmPeriodoIfOpen(elena);
  await gotoPath(elena, '/compras/ordenes/nueva');
  const tOc = await bodyText(elena, 2000);
  const avisoCierre = /cerrado|periodo contable/i.test(tOc);
  const gris = await elena.locator('form, main').first().evaluate((el) => {
    const st = getComputedStyle(el);
    return { pointer: st.pointerEvents, opacity: st.opacity };
  }).catch(() => ({}));
  log('P-12', `OC nueva avisoCierre=${avisoCierre} gris=${JSON.stringify(gris)}`);
  await shot(elena, 'p12-oc-nueva');

  const ctxVal = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const val = await ctxVal.newPage();
  await loginRaw(val, 'vdiaz@almahuexport.cl');
  await confirmPeriodoIfOpen(val);
  await gotoPath(val, '/comercial/ordenes-venta/nueva');
  const tOv = await bodyText(val, 2500);
  log('P-16', `OV nueva ${tOv.slice(0, 500)}`);
  await shot(val, 'p16-ov-paso1');
  const exportacionPaso1 = /Exportaci[oó]n/i.test(tOv);
  const comexPaso1 = /Datos COMEX|Aduana|bultos/i.test(tOv);
  findings.p16 = { exportacionPaso1, comexPaso1, snippet: tOv.slice(0, 800) };

  // avanzar a paso 3 sin guardar ni emitir
  for (let s = 0; s < 3; s++) {
    const next = val.getByRole('button', { name: /Siguiente|Continuar/i }).first();
    if (await next.isVisible().catch(() => false)) await next.click().catch(() => {});
    await val.waitForTimeout(400);
  }
  const tOv3 = await bodyText(val, 2000);
  const comexPaso3 = /Datos COMEX|COMEX|Aduana/i.test(tOv3);
  log('P-27', `OV avanzado comex=${comexPaso3} url=${val.url()} emitir=${/Emitir DTE/i.test(tOv3)}`);
  await shot(val, 'p27-ov-avanzado');
  findings.p27 = { comexPaso3, snippet: tOv3.slice(0, 600) };

  const ctxTeso = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const irene = await ctxTeso.newPage();
  await loginRaw(irene, 'isoto@almahuexport.cl');
  await confirmPeriodoIfOpen(irene);
  const ireneHrefs = await hrefs(irene);
  const cartola = ireneHrefs.find((h) => /cartola|tesoreria/i.test(h)) || '/tesoreria/cartolas';
  await gotoPath(irene, cartola);
  const tTeso = await bodyText(irene, 1500);
  log('P-12', `tesoreria url=${irene.url()} ${tTeso.slice(0, 300)}`);
  await shot(irene, 'p12-tesoreria');
  findings.p12 = { avisoCierre, gris, tOc: tOc.slice(0, 400), tesoreria: tTeso.slice(0, 400), ovAviso: /cerrado/i.test(tOv) };

  // --- P-14 campana ---
  await gotoPath(mari, '/');
  const campana = mari.locator('button').filter({ hasText: /notif|campana/i }).or(mari.locator('[aria-label*="otific"]'));
  await campana.first().click().catch(() => {});
  const tCamp = await bodyText(mari, 1500);
  log('P-14', `campana reapertura=${/reapertura|ya puedes cerrar/i.test(tCamp)}`);
  await shot(mari, 'p14-campana');
  findings.p14 = { snippet: tCamp.slice(0, 500) };

  // --- P-15 idle hooks ---
  const idleHooks = await fran.evaluate(() => {
    const session = localStorage.getItem('erp.session');
    let expHint = null;
    try {
      const parsed = JSON.parse(session || '{}');
      expHint = parsed.expiresAt || parsed.exp || Object.keys(parsed);
    } catch {
      expHint = 'parse-fail';
    }
    return { expHint, prompted: localStorage.getItem('almahue-erp-periodo-prompted') };
  });
  log('P-15', `session keys/hint ${JSON.stringify(idleHooks)} (no se espera 20 min)`);
  findings.p15 = idleHooks;

  await section('P-17', async () => {
  // --- P-17 / P-18 / P-19 / P-20 / P-28 notas cobro ---
  await gotoPath(elena, '/compras/notas-cobro');
  await clickIf(elena, /Nueva|Gasto directo|Crear/i);
  await elena.waitForTimeout(500);
  // tabs
  await elena.getByRole('button', { name: /Gasto directo/i }).click().catch(() => {});
  await elena.waitForTimeout(400);
  const tGd = await bodyText(elena, 2500);
  log('P-17', `labels Beneficiario=${/Beneficiario/i.test(tGd)} Proveedor=${/Proveedor/i.test(tGd)} Observacion=${/Observaci[oó]n/i.test(tGd)} Glosa=${/Glosa/i.test(tGd)} Cantidad=${/Cantidad/i.test(tGd)}`);
  await shot(elena, 'p17-gasto-directo');
  findings.p17 = {
    beneficiario: /Beneficiario/i.test(tGd),
    proveedor: /\bProveedor\b/i.test(tGd),
    observacion: /Observaci[oó]n/i.test(tGd),
    glosa: /Glosa/i.test(tGd),
    cantidad: /Cantidad/i.test(tGd),
    descripcion: /Descripci[oó]n/i.test(tGd),
    snippet: tGd.slice(0, 800),
  };

  const monedaLinea = await elena.locator('table select, tbody select').count();
  log('P-18', `selects en tabla (moneda linea?) count=${monedaLinea} TC=${/tipo de cambio|TC/i.test(tGd)}`);
  findings.p18 = { monedaLinea, tc: /tipo de cambio|T\/C|TC /i.test(tGd) };

  const btnContab = elena.getByRole('button', { name: /Contabilizar/i });
  const nContab = await btnContab.count();
  const bandejaNota = /bandeja|pendiente de aprobaci[oó]n/i.test(tGd);
  log('P-19', `botones Contabilizar=${nContab} bandejaTexto=${bandejaNota}`);
  findings.p19 = { nContab, bandejaNota };
  findings.p28 = { nContab };

  await elena.getByRole('button', { name: /Embarcador/i }).click().catch(() => {});
  await elena.waitForTimeout(400);
  const tEmb = await bodyText(elena, 2000);
  log('P-20', `imputacion fija=${/l[ií]nea de imputaci[oó]n|debe los proveedores|haber quien/i.test(tEmb)}`);
  await shot(elena, 'p20-embarcador');
  findings.p20 = { snippet: tEmb.slice(0, 700), lineaFija: /imputaci[oó]n fija|haber quien pag/i.test(tEmb) };
  });

  await section('P-21', async () => {
  await gotoPath(mari, '/compras/aprobaciones');
  const t21 = await bodyText(mari, 2000);
  const todosOc = await mari.locator('button, label').filter({ hasText: /^Todos$/i }).count();
  log('P-21', `bandeja OC ${mari.url()} Todos controls=${todosOc} ${t21.slice(0, 300)}`);
  await shot(mari, 'p21-aprobaciones-oc');
  const openDetalle = mari.getByRole('button', { name: /Ver|Detalle|Abrir/i }).first();
  if (await openDetalle.isVisible().catch(() => false)) await openDetalle.click().catch(() => {});
  await mari.waitForTimeout(400);
  const t23 = await bodyText(mari, 2000);
  log('P-23', `cuenta=${/Cuenta/.test(t23)} cc=${/Centro de costo/i.test(t23)} elem=${/Elemento de costo/i.test(t23)} qty=${/Cantidad/i.test(t23)}`);
  await shot(mari, 'p23-detalle-oc');
  findings.p21 = { snippet: t21.slice(0, 500), todosOc };
  findings.p23 = {
    cuenta: /Cuenta/.test(t23),
    cc: /Centro de costo/i.test(t23),
    elem: /Elemento de costo/i.test(t23),
    cantidad: /Cantidad/i.test(t23),
  };
  });

  await section('P-22', async () => {
  // --- P-22 aviso fecha OC ---
  await gotoPath(elena, '/compras/ordenes/nueva');
  const t22 = await bodyText(elena, 2000);
  log('P-22', `aviso bajo fecha=${/mes cerrado|fuera del mes|periodo/i.test(t22)}`);
  await shot(elena, 'p22-oc-aviso');
  findings.p22 = { snippet: t22.slice(0, 600) };
  });

  await section('P-24', async () => {
  await gotoPath(mari, '/catalogos/plan-cuentas');
  const t24 = await bodyText(mari, 2000);
  log('P-24', `subcuenta=${/subcuenta/i.test(t24)} agregar subcuentas=${/agregar subcuentas/i.test(t24)} url=${mari.url()}`);
  await shot(mari, 'p24-plan-cuentas');
  findings.p24 = { subcuenta: /subcuenta/i.test(t24), snippet: t24.slice(0, 600) };
  });

  // idle listeners via CDP-ish: evaluate performance of registered events not available; note absence from page scripts
  findings.p11 = { pideReaperturaModulo, haySolicitudProforma };

  fs.writeFileSync(path.join(OUT, 'observaciones.json'), JSON.stringify({ h, findings, notes }, null, 2), 'utf8');
  console.log('OK wrote', path.join(OUT, 'observaciones.json'));
  if (browser) await browser.close();
}

main().catch(async (e) => {
  console.error(e);
  try {
    fs.writeFileSync(
      path.join(OUT, 'observaciones.json'),
      JSON.stringify({ error: String(e?.stack || e), notes }, null, 2),
      'utf8',
    );
  } catch { /* ignore */ }
  process.exit(1);
});
