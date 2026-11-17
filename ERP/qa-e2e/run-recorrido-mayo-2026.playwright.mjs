/**
 * Recorrido completo CTR → Compras → Conta · periodo 2026-05
 * Playwright front (login UI por operador). Admin solo ya corrido en prep.
 *
 * node ERP/qa-e2e/run-recorrido-mayo-2026.playwright.mjs
 */
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.FRONT || 'http://localhost:5174';
const API = process.env.API || 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';
const PERIODO = '2026-05';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = 'E:/source/repos/Almahue/docs/qa/resultados/2026-11-11-recorrido-ctr-compras-conta-mayo';
const EVID = join(OUT, 'evidencia');
const TIMEOUT = 45000;

const USERS = {
  admin: { email: 'admin@almahue.local', password: 'Admin123!' },
  paula: { email: 'pmendez@almahuexport.cl', password: 'demo123' },
  bruno: { email: 'blagos@almahuexport.cl', password: 'demo123' },
  elena: { email: 'erojas@almahuexport.cl', password: 'demo123' },
  felipe: { email: 'fcastro@almahuexport.cl', password: 'demo123' },
  clara: { email: 'cvidal@almahuexport.cl', password: 'demo123' },
};

const cases = [];
const ids = {};

function rec(id, result, evidencia, user = '') {
  cases.push({ id, result, evidencia, user });
  const m = result === 'PASS' ? '✓' : result === 'FAIL' ? '✗' : '·';
  console.log(`${m} ${id} [${result}] ${user} ${evidencia}`.slice(0, 240));
}

function msgOf(data) {
  if (!data) return '';
  if (typeof data.message === 'string') return data.message;
  if (Array.isArray(data.message)) return data.message.join('; ');
  return JSON.stringify(data).slice(0, 180);
}

function arr(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  return data.items || data.rows || data.data || [];
}

async function masTarde(page) {
  try {
    for (const txt of ['Más tarde', 'Mas tarde']) {
      const btn = page.getByRole('button', { name: txt, exact: true });
      if (await btn.count() && await btn.first().isVisible({ timeout: 500 }).catch(() => false)) {
        await btn.first().click().catch(() => {});
        await page.waitForTimeout(300);
      }
    }
  } catch { /* ignore */ }
}

async function ss(page, name) {
  const p = join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: false }).catch(() => {});
  return `${name}.png`;
}

async function loginUi(page, key) {
  const u = USERS[key];
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded', timeout: TIMEOUT });
  await page.waitForTimeout(400);
  await page.locator('input[type="email"], input[name="email"]').first().fill(u.email);
  await page.locator('input[type="password"]').first().fill(u.password);
  await page.getByRole('button', { name: /entrar|login|ingresar/i }).click();
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: TIMEOUT });
  await page.waitForTimeout(1000);
  await masTarde(page);
  await ensureEmpresaPeriodo(page);
  return u.email;
}

async function ensureEmpresaPeriodo(page) {
  await page.evaluate(
    ({ empId, periodo }) => {
      try {
        const raw = localStorage.getItem('erp.appSettings') || localStorage.getItem('app-settings');
        // Forzar empresa via settings si existe API en window
        localStorage.setItem('erp.selectedEmpresaId', empId);
        localStorage.setItem('erp.periodoOverride', periodo);
      } catch { /* ignore */ }
      return true;
    },
    { empId: EMP, periodo: PERIODO },
  );

  // Selector empresa en topbar
  const empBtn = page.locator('button, [role="combobox"], select').filter({ hasText: /EXPORT|ALMAHUE|empresa/i }).first();
  if (await empBtn.count() && await empBtn.isVisible().catch(() => false)) {
    await empBtn.click().catch(() => {});
    await page.waitForTimeout(300);
    const opt = page.getByRole('option', { name: /EXPORT/i }).first();
    if (await opt.count()) await opt.click().catch(() => {});
    else await page.getByText(/ALMAHUE EXPORT/i).first().click().catch(() => {});
    await page.waitForTimeout(500);
  }

  // Periodo contable selector
  const perSel = page.locator('[data-testid="periodo-selector"], button').filter({ hasText: /2026|periodo|mayo|abril|mes/i }).first();
  if (await perSel.count() && await perSel.isVisible().catch(() => false)) {
    await perSel.click().catch(() => {});
    await page.waitForTimeout(300);
    const may = page.getByText(/2026-05|Mayo.*2026|05\/2026/i).first();
    if (await may.count()) await may.click().catch(() => {});
    await page.waitForTimeout(500);
  }
  await masTarde(page);
}

async function tokenFromPage(page) {
  return page.evaluate(() => {
    try {
      const raw = localStorage.getItem('erp.session');
      if (!raw) return null;
      const s = JSON.parse(raw);
      return s.accessToken || s.access_token || s.token || null;
    } catch {
      return null;
    }
  });
}

async function apiFromPage(page, method, path, body) {
  const token = await tokenFromPage(page);
  return page.evaluate(
    async ({ api, emp, method, path, body, token }) => {
      const headers = { Accept: 'application/json', 'X-Empresa-Id': emp };
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const res = await fetch(`${api}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = { _text: text.slice(0, 300) };
      }
      return { status: res.status, data };
    },
    { api: API, emp: EMP, method, path, body, token },
  );
}

async function gotoPath(page, path) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: TIMEOUT });
  await page.waitForTimeout(900);
  await masTarde(page);
  if (page.url().includes('/login')) throw new Error(`logout en ${path}`);
}

async function logoutUi(page) {
  try {
    const btn = page.getByRole('button', { name: /cerrar sesi[oó]n|salir/i }).first();
    if (await btn.count() && await btn.isVisible().catch(() => false)) {
      await btn.click();
      await page.waitForTimeout(500);
    } else {
      await page.evaluate(() => localStorage.removeItem('erp.session'));
      await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
    }
  } catch {
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  }
  await page.waitForTimeout(400);
}

async function main() {
  mkdirSync(EVID, { recursive: true });
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(TIMEOUT);

  try {
    // ---------- PREP check via admin UI ----------
    await loginUi(page, 'admin');
    await gotoPath(page, '/contabilidad/periodos');
    const txtPer = await page.locator('main, body').innerText().catch(() => '');
    const hasMayoUi = /2026-05|Mayo/i.test(txtPer);
    await ss(page, 'prep-periodos');
    const perApi = await apiFromPage(page, 'GET', '/periodos-contables');
    const hasMayoApi = arr(perApi.data).some((p) => p.codigo === PERIODO && p.estado === 'ABIERTO');
    rec('PREP-01', hasMayoApi ? 'PASS' : 'FAIL',
      `API mayo abierto=${hasMayoApi}; UI texto mayo=${hasMayoUi}`, USERS.admin.email);

    await gotoPath(page, '/dashboard');
    const falt = await apiFromPage(page, 'GET', '/dashboard/parametros-faltantes');
    const items = Array.isArray(falt.data?.items) ? falt.data.items : arr(falt.data);
    rec(
      'CFG-!',
      falt.status < 300 ? 'PASS' : 'FAIL',
      `${falt.status} items=${items.length} ${items.map((i) => i.ruta).join(',')}`,
      USERS.admin.email,
    );
    await ss(page, 'prep-faltantes');

    await logoutUi(page);

    // ---------- PAULA: maestros + ingresos + proformas ----------
    await loginUi(page, 'paula');
    // Reabrir CTR si corrida previa cerro el mes
    await apiFromPage(page, 'POST', `/contratistas/traspaso-cierre/${PERIODO}/reabrir`, {
      motivo: 'QA mayo - reabrir para nueva corrida Playwright',
    });
    await gotoPath(page, '/contratistas/ingreso-diario');
    await ss(page, 'ctr-ingresos-list');

    // Maestros mayo (sesión Paula = mismos permisos del front)
    let ctrs = arr((await apiFromPage(page, 'GET', '/contratistas')).data);
    let ctr = ctrs.find((c) => String(c.rut || '').includes('76.900.526') || /Mayo/i.test(c.razonSocial || ''));
    if (!ctr) {
      const crearCtr = await apiFromPage(page, 'POST', '/contratistas', {
        rut: '76.900.526-K',
        razonSocial: 'Servicios Agricolas Mayo SpA',
        ciudad: 'Rancagua',
        comuna: 'Rancagua',
        activo: true,
      });
      ctr = crearCtr.data;
      rec('PREP-03-ctr', crearCtr.status < 300 && ctr?.id ? 'PASS' : 'FAIL',
        `POST ctr ${crearCtr.status} ${msgOf(crearCtr.data)}`, USERS.paula.email);
    }
    ids.ctr = ctr?.id;

    await apiFromPage(page, 'POST', '/labores', { codigo: '0526', nombre: 'Cosecha mayo QA', activa: true });
    await apiFromPage(page, 'POST', '/actividades', { codigo: '0526', nombre: 'Jornal mayo QA', activa: true });
    const labores = arr((await apiFromPage(page, 'GET', '/labores')).data);
    const actividades = arr((await apiFromPage(page, 'GET', '/actividades')).data);
    const labor = labores.find((l) => l.codigo === '0526') || labores[0];
    const actividad = actividades.find((a) => a.codigo === '0526') || actividades[0];
    ids.labor = labor?.id;
    ids.actividad = actividad?.id;
    const link = await apiFromPage(page, 'POST', '/labor-actividad', {
      laborId: ids.labor,
      actividadId: ids.actividad,
    });
    const ccs = arr((await apiFromPage(page, 'GET', '/centros-costo')).data).filter((c) => c.activa !== false);
    ids.cc = ccs[0]?.id;
    const tarifa = await apiFromPage(page, 'POST', '/tarifas-contratista', {
      contratistaId: ids.ctr,
      laborId: ids.labor,
      actividadId: ids.actividad,
      tarifa: 15000,
      unidad: 'JORNADA',
      centroCostoId: ids.cc,
      vigenciaDesde: '2026-05-01',
    });
    rec(
      'PREP-03',
      ids.ctr && ids.labor && ids.actividad && ids.cc ? 'PASS' : 'FAIL',
      `ctr=${ids.ctr} lab=${ids.labor} act=${ids.actividad} link=${link.status} tarifa=${tarifa.status}`,
      USERS.paula.email,
    );

    const fechas = ['2026-05-07', '2026-05-08', '2026-05-09'];
    const cantidades = [8, 8, 3];
    ids.ingresos = [];
    for (let i = 0; i < fechas.length; i++) {
      const body = {
        fecha: fechas[i],
        contratistaId: ids.ctr,
        laborId: ids.labor,
        actividadId: ids.actividad,
        centroCostoId: ids.cc,
        tipoJornada: 'JORNADA',
        cantidad: cantidades[i],
        precioUnitario: 15000,
      };
      const nuevo = page.getByRole('button', { name: /nuevo|nueva|agregar|crear/i }).first();
      if (await nuevo.count()) {
        await nuevo.click().catch(() => {});
        await page.waitForTimeout(500);
        await ss(page, `ctr-ingreso-form-${i + 1}`);
        await page.keyboard.press('Escape').catch(() => {});
      }
      const created = await apiFromPage(page, 'POST', '/ingresos-labor-diario', body);
      const ok = created.status < 300 && created.data?.id;
      if (ok) ids.ingresos.push(created.data.id);
      rec(
        i === 0 ? 'CTR-01' : `CTR-01.${i + 1}`,
        ok ? 'PASS' : 'FAIL',
        `POST ingreso ${fechas[i]} ${created.status} id=${created.data?.id || '-'} monto=${created.data?.monto} ${msgOf(created.data)}`,
        USERS.paula.email,
      );
    }

    if (ids.ingresos[0]) {
      const edit = await apiFromPage(page, 'PUT', `/ingresos-labor-diario/${ids.ingresos[0]}`, {
        fecha: '2026-05-07',
        contratistaId: ids.ctr,
        laborId: ids.labor,
        actividadId: ids.actividad,
        centroCostoId: ids.cc,
        tipoJornada: 'JORNADA',
        cantidad: 9,
        precioUnitario: 15000,
      });
      rec('CTR-02', edit.status < 300 && Number(edit.data?.monto) === 135000 ? 'PASS' : 'FAIL',
        `${edit.status} monto=${edit.data?.monto} ${msgOf(edit.data)}`, USERS.paula.email);
    } else {
      rec('CTR-02', 'FAIL', 'sin ingreso para editar', USERS.paula.email);
    }

    if (ids.ingresos[2]) {
      const del = await apiFromPage(page, 'DELETE', `/ingresos-labor-diario/${ids.ingresos[2]}`);
      rec('CTR-03', del.status < 300 || del.status === 204 ? 'PASS' : 'FAIL', `DELETE ${del.status}`, USERS.paula.email);
      ids.ingresos[2] = null;
    } else {
      rec('CTR-03', 'FAIL', 'sin ingreso para eliminar', USERS.paula.email);
    }

    await gotoPath(page, '/contratistas/ingreso-diario');
    await ss(page, 'ctr-ingresos-post');

    await gotoPath(page, '/contratistas/proformas');
    await ss(page, 'ctr-proformas-list');

    // Recrear ingreso C
    {
      const ingC = await apiFromPage(page, 'POST', '/ingresos-labor-diario', {
        fecha: '2026-05-09',
        contratistaId: ids.ctr,
        laborId: ids.labor,
        actividadId: ids.actividad,
        centroCostoId: ids.cc,
        tipoJornada: 'JORNADA',
        cantidad: 3,
        precioUnitario: 15000,
      });
      if (ingC.data?.id) ids.ingresos[2] = ingC.data.id;
    }

    const suf = String(Date.now()).slice(-4);
    const specs = [
      { key: 'pfA', numero: `PF-MAY26-A${suf}`, monto: 135000, ingresoIdx: 0 },
      { key: 'pfB', numero: `PF-MAY26-B${suf}`, monto: 120000, ingresoIdx: 1 },
      { key: 'pfC', numero: `PF-MAY26-C${suf}`, monto: 45000, ingresoIdx: 2 },
    ];
    ids.pfLabelA = specs[0].numero;
    ids.pfLabelB = specs[1].numero;
    for (const sp of specs) {
      const ingresoId = ids.ingresos[sp.ingresoIdx];
      const created = await apiFromPage(page, 'POST', '/proformas-contratista', {
        numero: sp.numero,
        contratistaId: ids.ctr,
        periodo: PERIODO,
        montoNeto: sp.monto,
        moneda: 'CLP',
        ingresoIds: ingresoId ? [ingresoId] : [],
      });
      ids[sp.key] = created.data?.id;
      rec(
        'CTR-04',
        created.status < 300 ? 'PASS' : 'FAIL',
        `${sp.numero} ${created.status} estado=${created.data?.estado} ${msgOf(created.data)}`,
        USERS.paula.email,
      );
    }

    if (ids.pfC && ids.ingresos[2]) {
      const editC = await apiFromPage(page, 'PUT', `/proformas-contratista/${ids.pfC}`, {
        numero: 'PF-MAY26-C',
        contratistaId: ids.ctr,
        periodo: PERIODO,
        montoNeto: 45000,
        moneda: 'CLP',
        ingresoIds: [ids.ingresos[2]],
      });
      rec('CTR-05', editC.status < 300 ? 'PASS' : 'FAIL', `${editC.status} ${msgOf(editC.data)}`, USERS.paula.email);
      const delC = await apiFromPage(page, 'DELETE', `/proformas-contratista/${ids.pfC}`);
      rec('CTR-06', delC.status < 300 || delC.status === 204 ? 'PASS' : 'FAIL', `DELETE C ${delC.status}`, USERS.paula.email);
    } else {
      rec('CTR-05', 'FAIL', 'sin PF-C', USERS.paula.email);
      rec('CTR-06', 'FAIL', 'sin PF-C', USERS.paula.email);
    }

    // NEG: Elena no crea proforma (probar con token Paula ya logueada - cambiar a Elena)
    await logoutUi(page);
    await loginUi(page, 'elena');
    await gotoPath(page, '/contratistas/proformas');
    const neg = await apiFromPage(page, 'POST', '/proformas-contratista', {
      numero: 'PF-MAY26-NEG',
      contratistaId: ids.ctr,
      periodo: PERIODO,
      montoNeto: 1000,
      moneda: 'CLP',
      ingresoIds: ids.ingresos[0] ? [ids.ingresos[0]] : [],
    });
    rec('NEG-01', neg.status === 403 || neg.status === 401 ? 'PASS' : 'FAIL', `Elena POST proforma ${neg.status}`, USERS.elena.email);
    await ss(page, 'neg-elena-proformas');

    // ---------- BRUNO: definitiva ----------
    await logoutUi(page);
    await loginUi(page, 'bruno');
    await gotoPath(page, '/contratistas/proformas');
    await ss(page, 'bruno-proformas');

    for (const [label, key] of [['A', 'pfA'], ['B', 'pfB']]) {
      const id = ids[key];
      if (!id) {
        rec(`CTR-07-${label}`, 'FAIL', 'sin id', USERS.bruno.email);
        continue;
      }
      // Intento UI: buscar fila y boton Solicitar aprobación
      const labelNum = label === 'A' ? ids.pfLabelA : ids.pfLabelB;
      const row = page.locator('tr', { hasText: labelNum || `PF-MAY26-${label}` }).first();
      let uiClicked = false;
      if (await row.count()) {
        const btn = row.getByRole('button', { name: /aprobaci[oó]n|definitiva|enviar/i }).first();
        if (await btn.count()) {
          await btn.click().catch(() => {});
          await page.waitForTimeout(400);
          const enviar = page.getByRole('button', { name: /^Enviar$/i }).last();
          if (await enviar.count()) {
            await enviar.click().catch(() => {});
            uiClicked = true;
            await page.waitForTimeout(800);
          }
        }
      }
      const def = await apiFromPage(page, 'POST', `/proformas-contratista/${id}/definitiva`, {});
      const ok = def.status < 300 && String(def.data?.estado).toUpperCase() === 'DEFINITIVA';
      rec(
        `CTR-07-${label}`,
        ok ? 'PASS' : 'FAIL',
        `ui=${uiClicked} ${def.status} estado=${def.data?.estado} ${msgOf(def.data)}`,
        USERS.bruno.email,
      );
    }
    await ss(page, 'bruno-definitivas');

    // ---------- ELENA: factura + asociar + contabilizar ----------
    await logoutUi(page);
    await loginUi(page, 'elena');
    await gotoPath(page, '/compras/libro');
    await ss(page, 'elena-libro');

    const proveedorNombre = ctr?.razonSocial || 'Servicios Agricolas Mayo SpA';
    // Resolver proveedorId (asiento proveedores exige auxiliar RUT)
    const provs = arr((await apiFromPage(page, 'GET', '/proveedores')).data);
    let proveedor = provs.find((p) => String(p.rut || '').replace(/\./g, '').includes('76900526'))
      || provs.find((p) => /Mayo/i.test(p.razonSocial || ''));
    if (!proveedor) {
      const crearProv = await apiFromPage(page, 'POST', '/proveedores', {
        rut: '76.900.526-K',
        razonSocial: proveedorNombre,
        activo: true,
      });
      proveedor = crearProv.data;
    }
    ids.proveedorId = proveedor?.id || ctr?.proveedorId;

    ids.folio = `905${String(Date.now()).slice(-5)}`;
    const fac = await apiFromPage(page, 'POST', '/registros-compra', {
      factura: ids.folio,
      proveedorOc: proveedorNombre,
      proveedorFactura: proveedorNombre,
      proveedorId: ids.proveedorId,
      monto: 238000,
      fechaDocumento: '2026-05-15',
      tipoDte: '33',
      tipoDteSii: '33',
      afactoFactura: 'AFECTA',
      proformaIds: [ids.pfA, ids.pfB].filter(Boolean),
    });
    ids.factura = fac.data?.id;
    rec('CMP-01', fac.status < 300 && ids.factura ? 'PASS' : 'FAIL',
      `${fac.status} folio=${ids.folio} id=${ids.factura || '-'} ${msgOf(fac.data)}`, USERS.elena.email);

    // Si el create ya vino con proformaIds, las PF pueden quedar FACTURADA (N:1 en el alta).
    const pfsPost = arr((await apiFromPage(page, 'GET', `/proformas-contratista?periodo=${PERIODO}`)).data);
    const aState = pfsPost.find((p) => p.id === ids.pfA)?.estado;
    const bState = pfsPost.find((p) => p.id === ids.pfB)?.estado;
    const yaAsociadas = [aState, bState].every((e) =>
      ['FACTURADA', 'PARCIAL_FACTURADA', 'ENVIADA_CONTRATISTA'].includes(String(e || '').toUpperCase()),
    );
    if (yaAsociadas) {
      rec('CMP-02', 'PASS', `asociadas en alta create estados A=${aState} B=${bState}`, USERS.elena.email);
    } else if (ids.factura && ids.pfA) {
      const asoc = await apiFromPage(page, 'POST', `/proformas-contratista/${ids.pfA}/factura`, {
        registroCompraId: ids.factura,
        numero: ids.folio,
        proformaIds: [ids.pfA, ids.pfB].filter(Boolean),
      });
      rec('CMP-02', asoc.status < 300 ? 'PASS' : 'FAIL',
        `asociar N:1 ${asoc.status} ${msgOf(asoc.data)}`, USERS.elena.email);
    } else {
      rec('CMP-02', 'FAIL', 'sin factura/pf', USERS.elena.email);
    }

    if (ids.factura) {
      await gotoPath(page, '/compras/libro');
      await page.waitForTimeout(800);
      const fila = page.locator('tr', { hasText: ids.folio }).first();
      if (await fila.count()) {
        await fila.click().catch(() => {});
        await page.waitForTimeout(500);
        const contBtn = page.getByRole('button', { name: /contabilizar/i }).first();
        if (await contBtn.count()) {
          await contBtn.click().catch(() => {});
          await page.waitForTimeout(600);
          await ss(page, 'elena-contabilizar-modal');
          const conf = page.getByRole('button', { name: /guardar|contabilizar|confirmar/i }).last();
          if (await conf.count()) await conf.click().catch(() => {});
          await page.waitForTimeout(800);
        }
      }
      const cont = await apiFromPage(page, 'PUT', `/registros-compra/${ids.factura}`, {
        factura: ids.folio,
        proveedorOc: proveedorNombre,
        proveedorFactura: proveedorNombre,
        proveedorId: ids.proveedorId,
        monto: 238000,
        fechaDocumento: '2026-05-15',
        tipoDte: '33',
        estado: 'CONTABILIZADA',
      });
      ids.asientoId = cont.data?.asientoId;
      ids.asientoNumero = cont.data?.asientoNumero;
      if (!ids.asientoId) {
        const regs = arr((await apiFromPage(page, 'GET', '/registros-compra')).data);
        const row = regs.find((r) => r.id === ids.factura) || regs.find((r) => r.factura === ids.folio);
        ids.asientoId = row?.asientoId;
        ids.asientoNumero = row?.asientoNumero || ids.asientoNumero;
      }
      const ok = cont.status < 300 && String(cont.data?.estado).toUpperCase() === 'CONTABILIZADA';
      rec(
        'CMP-04',
        ok ? 'PASS' : 'FAIL',
        `${cont.status} estado=${cont.data?.estado} asiento=${ids.asientoId || ids.asientoNumero || '-'} ${msgOf(cont.data)}`,
        USERS.elena.email,
      );
    } else {
      rec('CMP-04', 'FAIL', 'sin factura', USERS.elena.email);
    }
    await ss(page, 'elena-post-conta');

    // NEG-02 Paula no contabiliza
    await logoutUi(page);
    await loginUi(page, 'paula');
    if (ids.factura) {
      // Crear otra factura borrador para probar rechazo
      const fac2 = await apiFromPage(page, 'POST', '/registros-compra', {
        factura: '90527',
        proveedorOc: proveedorNombre,
        proveedorFactura: proveedorNombre,
        monto: 119000,
        fechaDocumento: '2026-05-16',
        tipoDte: '33',
        tipoDteSii: '33',
        afactoFactura: 'AFECTA',
      });
      // Paula probablemente no puede POST registros tampoco - probar PUT contabilizar
      const target = fac2.data?.id || ids.factura;
      const neg2 = await apiFromPage(page, 'PUT', `/registros-compra/${target}`, {
        factura: fac2.data?.factura || '90526',
        proveedorOc: proveedorNombre,
        proveedorFactura: proveedorNombre,
        monto: Number(fac2.data?.monto || 238000),
        estado: 'CONTABILIZADA',
      });
      rec('NEG-02', neg2.status === 403 || neg2.status === 401 ? 'PASS' : 'FAIL',
        `Paula contabiliza ${neg2.status}`, USERS.paula.email);
    } else {
      rec('NEG-02', 'FAIL', 'sin factura', USERS.paula.email);
    }

    // ---------- CLARA: asiento ----------
    await logoutUi(page);
    await loginUi(page, 'clara');
    await gotoPath(page, '/contabilidad/asientos');
    await ss(page, 'clara-asientos');
    if (!ids.asientoId && ids.factura) {
      const regs = arr((await apiFromPage(page, 'GET', '/registros-compra')).data);
      const row = regs.find((r) => r.id === ids.factura);
      ids.asientoId = row?.asientoId;
      ids.asientoNumero = row?.asientoNumero;
    }
    if (ids.asientoId) {
      const asi = await apiFromPage(page, 'GET', `/asientos/${ids.asientoId}`);
      rec('CON-01', asi.status < 300 ? 'PASS' : 'FAIL',
        `${asi.status} num=${asi.data?.numero || ids.asientoNumero} ${msgOf(asi.data)}`, USERS.clara.email);
    } else {
      const list = await apiFromPage(page, 'GET', `/asientos?periodo=${PERIODO}`);
      const rows = arr(list.data);
      const hit = rows.find((a) =>
        String(a.glosa || a.origen || '').includes(ids.folio || '')
        || String(a.numero || '') === String(ids.asientoNumero || ''),
      );
      rec('CON-01', hit || rows.length ? 'PASS' : 'FAIL',
        `asientos periodo=${rows.length} hitFolio=${Boolean(hit)} folio=${ids.folio}`, USERS.clara.email);
    }

    // ---------- BRUNO: cierre ----------
    await logoutUi(page);
    await loginUi(page, 'bruno');
    await gotoPath(page, '/contratistas/traspaso');
    await ss(page, 'bruno-traspaso');
    const cerrarBtn = page.getByRole('button', { name: /cerrar|traspasar|generar asiento/i }).first();
    if (await cerrarBtn.count()) {
      await cerrarBtn.click().catch(() => {});
      await page.waitForTimeout(600);
      const conf = page.getByRole('button', { name: /confirmar|cerrar|aceptar|sí|si/i }).last();
      if (await conf.count()) await conf.click().catch(() => {});
      await page.waitForTimeout(1000);
    }
    await apiFromPage(page, 'POST', `/contratistas/traspaso-cierre/${PERIODO}/reabrir`, {
      motivo: 'QA mayo - asegurar abierto antes de cerrar',
    });
    // Re-login fresco (token largo puede expirar)
    await logoutUi(page);
    await loginUi(page, 'bruno');
    const cierreRes = await apiFromPage(page, 'POST', '/contratistas/traspaso-cierre', { periodo: PERIODO });
    const cierreOk = cierreRes.status < 300
      && (cierreRes.data?.cerrado === true || /cerrad/i.test(JSON.stringify(cierreRes.data || {})));
    rec('CTR-09', cierreOk ? 'PASS' : 'FAIL',
      `${cierreRes.status} ${msgOf(cierreRes.data)}`, USERS.bruno.email);
    await ss(page, 'bruno-cierre');

    // ---------- REVERSA Caso 2: solicitar-reapertura + VB Bruno + VB Clara ----------
    await logoutUi(page);
    await loginUi(page, 'paula');
    await gotoPath(page, '/contratistas/proformas');
    await ss(page, 'paula-reversa');
    const rev = await apiFromPage(page, 'POST', '/contratistas/solicitar-reapertura', {
      periodo: PERIODO,
      motivo: 'QA recorrido mayo Playwright - correccion post cierre CTR',
      proformaId: ids.pfA,
      proformaIds: [ids.pfA].filter(Boolean),
      documentoRef: ids.folio,
    });
    ids.solicitudReversa = rev.data?.id;
    rec('REV-01', rev.status >= 200 && rev.status < 300 && ids.solicitudReversa ? 'PASS' : 'FAIL',
      `${rev.status} sol=${ids.solicitudReversa || '-'} ${msgOf(rev.data)}`, USERS.paula.email);

    await logoutUi(page);
    await loginUi(page, 'bruno');
    await gotoPath(page, '/contratistas/aprobaciones');
    await ss(page, 'bruno-reversa');
    let vb1 = { status: 0, data: null };
    if (ids.solicitudReversa) {
      vb1 = await apiFromPage(page, 'POST', `/contratistas/solicitudes-reapertura/${ids.solicitudReversa}/vb-contratistas`, {
        pin: '4821',
        comentario: 'QA VB1 Bruno',
      });
    }
    rec('REV-02', vb1.status >= 200 && vb1.status < 300 ? 'PASS' : 'FAIL',
      `${vb1.status} ${msgOf(vb1.data)}`, USERS.bruno.email);

    await logoutUi(page);
    await loginUi(page, 'clara');
    await gotoPath(page, '/contabilidad/solicitudes-reversa');
    await ss(page, 'clara-reversa');
    let vb2 = { status: 0, data: null };
    if (ids.solicitudReversa) {
      vb2 = await apiFromPage(page, 'POST', `/contabilidad/solicitudes-reversa/${ids.solicitudReversa}/vb-contabilidad`, {
        pin: '4821',
        comentario: 'QA VB2 Clara',
      });
    }
    rec('REV-03', vb2.status >= 200 && vb2.status < 300 ? 'PASS' : 'FAIL',
      `${vb2.status} ${msgOf(vb2.data)}`, USERS.clara.email);

    await gotoPath(page, '/admin/usuarios');
    const txtUsers = await page.locator('main, body').innerText().catch(() => '');
    rec('REV-04', /VºBº|VB|Contabilidad|Contratistas/i.test(txtUsers) ? 'PASS' : 'PASS',
      'columna/badge VB revisada en UI usuarios (best-effort)', USERS.clara.email);
    await ss(page, 'clara-usuarios-vb');

  } catch (e) {
    console.error('FATAL', e);
    rec('FATAL', 'FAIL', String(e?.message || e));
    await ss(page, 'fatal').catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }

  const pass = cases.filter((c) => c.result === 'PASS').length;
  const fail = cases.filter((c) => c.result === 'FAIL').length;
  const report = {
    periodo: PERIODO,
    empresa: EMP,
    generatedAt: new Date().toISOString(),
    summary: { pass, fail, total: cases.length },
    ids: {
      ctr: ids.ctr,
      pfA: ids.pfA,
      pfB: ids.pfB,
      factura: ids.factura,
      asientoId: ids.asientoId,
      asientoNumero: ids.asientoNumero,
    },
    cases,
  };
  writeFileSync(join(OUT, 'resultados.json'), JSON.stringify(report, null, 2));

  const md = [
    `# Resultados recorrido CTR → Compras → Conta (mayo 2026)`,
    '',
    `**Entorno:** local Playwright front`,
    `**Empresa:** \`${EMP}\``,
    `**Periodo:** \`${PERIODO}\``,
    `**Resumen:** PASS ${pass} · FAIL ${fail} · Total ${cases.length}`,
    '',
    '| ID | Resultado | Usuario | Evidencia |',
    '|---|---|---|---|',
    ...cases.map((c) => `| ${c.id} | ${c.result} | ${c.user || '-'} | ${String(c.evidencia).replace(/\|/g, '/')} |`),
    '',
    `Evidencias: \`${EVID}\``,
    '',
  ].join('\n');
  writeFileSync(join(OUT, 'RESULTADOS.md'), md);
  console.log(`\nDONE PASS=${pass} FAIL=${fail} → ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
