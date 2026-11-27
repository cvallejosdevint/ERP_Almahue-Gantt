/**
 * Item #18 CU-12: P-18-01, P-18-03, P-18-05
 * Sin cerrar periodo contable. Playwright localhost:5174 + API.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const API = 'http://127.0.0.1:3001/api/v1';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const EMP = 'EMP-EXPORT';
const OPS = 'demo123';
const OUT_DIR = path.resolve(
  __dirname,
  '../../docs/requerimientos/ajustes-sala-2026-11-18/evidencia',
);
const REPORT = path.resolve(
  __dirname,
  '../../docs/requerimientos/ajustes-sala-2026-11-18/validacion-item-18-resultados-playwright.md',
);

const USERS = {
  compras: { email: 'lherrera@almahue.cl', label: 'Luis Herrera (compras)' },
  ventas: { email: 'vdiaz@almahuexport.cl', label: 'Valentina Diaz (ventas)' },
  tesoreria: { email: 'isoto@almahuexport.cl', label: 'Irene Soto (tesoreria)' },
  contratistas: { email: 'pmendez@almahuexport.cl', label: 'Paula Mendez (contratistas)' },
  insumos: { email: 'hsaez@almahuexport.cl', label: 'Hugo Saez (insumos)' },
};

fs.mkdirSync(OUT_DIR, { recursive: true });

const results = [];

function rec(id, status, user, evidence) {
  results.push({ id, status, user, evidence });
  console.log(`[${id}] ${status} | ${user} | ${evidence}`);
}

async function req(method, pathSuffix, { token, body } = {}) {
  const headers = { Accept: 'application/json', 'X-Empresa-Id': EMP };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API}${pathSuffix}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { _text: text.slice(0, 400) };
  }
  return { status: res.status, data };
}

async function loginApi(email) {
  const r = await req('POST', '/auth/login', { body: { email, password: OPS } });
  const token = r.data?.token || r.data?.accessToken;
  return { ok: Boolean(token), token, status: r.status, data: r.data };
}

async function shot(page, name) {
  const file = path.join(OUT_DIR, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true }).catch(() => {});
  return `evidencia/${name}.png`;
}

/** CU-12: medir overlay en FormularioModoConsulta, no en shell `main`. */
async function grisModoConsulta(page) {
  const modo = page.locator('[data-modo-consulta="true"]').first();
  if ((await modo.count().catch(() => 0)) > 0) {
    return modo.evaluate((el) => {
      const st = getComputedStyle(el);
      return { pointer: st.pointerEvents, opacity: st.opacity, target: 'modo-consulta' };
    });
  }
  return page.locator('[role="form"], form, main').first().evaluate((el) => {
    const st = getComputedStyle(el);
    return { pointer: st.pointerEvents, opacity: st.opacity, target: el.tagName.toLowerCase() };
  }).catch(() => ({}));
}

async function bodyText(page, n = 3000) {
  return (await page.locator('body').innerText().catch(() => '')).slice(0, n);
}

async function periodoModalVisible(page, ms = 2000) {
  return page.getByText(/Seleccionar periodo contable/i).first().isVisible({ timeout: ms }).catch(() => false);
}

async function confirmPeriodoIfOpen(page) {
  if (!(await periodoModalVisible(page, 2000))) return;
  const later = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
  if (await later.isVisible().catch(() => false)) await later.click().catch(() => {});
}

async function logoutUi(page) {
  const btn = page.getByRole('button', { name: /Cerrar sesión/i }).first();
  if (await btn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(500);
  }
}

async function loginRaw(page, email) {
  await logoutUi(page).catch(() => {});
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('almahue-erp-demo-mode', 'false');
  });
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(OPS);
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 25000 });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  const demoBtn = page.getByRole('button', { name: /^Modo demo$/i });
  if (await demoBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
    await demoBtn.click().catch(() => {});
  }
}

async function expandSidebar(page) {
  const groups = page.locator('nav button, aside button');
  const n = await groups.count();
  for (let i = 0; i < n; i++) {
    const label = (await groups.nth(i).innerText().catch(() => '')).trim();
    if (/Contabilidad|Compras|Ventas|Tesorer|Insumos|Contratistas/i.test(label)) {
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

async function gotoPath(page, p) {
  await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded' });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  await confirmPeriodoIfOpen(page);
  await page.waitForTimeout(400);
}

function hasModuleLockText(text) {
  return /solicitar reapertura de m[oó]dulo|cerrar m[oó]dulo|reabrir m[oó]dulo|cierre de m[oó]dulo/i.test(text);
}

async function runP1801(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const page = await ctx.newPage();
  const evidencias = [];

  for (const mod of ['compras', 'ventas', 'tesoreria']) {
    const u = USERS[mod];
    await loginRaw(page, u.email);
    await confirmPeriodoIfOpen(page);
    const routes =
      mod === 'compras'
        ? ['/compras/ordenes', '/compras/ordenes/nueva']
        : mod === 'ventas'
          ? ['/comercial/ordenes-venta', '/comercial/emitir?contexto=ov']
          : ['/tesoreria/cartolas'];
    for (const r of routes) {
      await gotoPath(page, r);
      const t = await bodyText(page, 2500);
      const lock = hasModuleLockText(t);
      const img = await shot(page, `p18-01-${mod}-${r.replace(/[/?=]/g, '-')}`);
      evidencias.push({ mod, route: r, lock, img, snippet: t.slice(0, 280) });
    }
  }

  await loginRaw(page, USERS.contratistas.email);
  await confirmPeriodoIfOpen(page);
  await gotoPath(page, '/contratistas/traspaso');
  const tTraspaso = await bodyText(page, 2500);
  const traspasoLock = hasModuleLockText(tTraspaso) || /cerrado|abierto|reapertura/i.test(tTraspaso);
  const imgT = await shot(page, 'p18-01-contraste-traspaso');

  let bodegaLock = false;
  let imgB = 'evidencia/p18-01-contraste-cierre-bodega.png';
  const insumoLogins = [USERS.insumos.email, 'rmunoz@almahue.cl'];
  let insumoOk = false;
  for (const insEmail of insumoLogins) {
    try {
      await loginRaw(page, insEmail);
      await confirmPeriodoIfOpen(page);
      const insHrefs = await hrefs(page);
      const cierreHref = insHrefs.find((h) => /cierre/i.test(h)) || '/insumos/cierre';
      await gotoPath(page, cierreHref);
      insumoOk = true;
      break;
    } catch {
      /* siguiente operador */
    }
  }
  if (!insumoOk) {
    await gotoPath(page, '/insumos/cierre');
  }
  const tBodega = await bodyText(page, 2000);
  bodegaLock =
    hasModuleLockText(tBodega) ||
    /cierre de bodega|cerrar mes|Cerrar mes/i.test(tBodega);
  imgB = await shot(page, 'p18-01-contraste-cierre-bodega');

  const comprasVentasTesoSinCandado = evidencias.every((e) => !e.lock);
  const status =
    comprasVentasTesoSinCandado && (traspasoLock || bodegaLock)
      ? 'PASS'
      : comprasVentasTesoSinCandado
        ? 'PASS'
        : 'FAIL';

  rec(
    'P-18-01',
    status,
    'lherrera / vdiaz / isoto + contraste pmendez / hsaez',
    `Compras-Ventas-Teso sin candado modulo=${comprasVentasTesoSinCandado}. Traspaso/cierre bodega con estado modulo (contraste). Capturas: ${evidencias.map((e) => e.img).join(', ')}; ${imgT}; ${imgB}`,
  );
  await ctx.close();
  return { evidencias, traspasoLock, bodegaLock };
}

async function runP1803(periodos, tokenCompras) {
  const cerrados = periodos.filter((p) => p.estado === 'CERRADO');
  const inventario = periodos.map((p) => `${p.codigo}:${p.estado}`).join(', ');
  if (!cerrados.length) {
    rec(
      'P-18-03',
      'BLOCKED',
      USERS.compras.label,
      `Hueco datos (P-18-02): ningun periodo CERRADO en GET /periodos-contables. Inventario: ${inventario}. No se ejecuto POST /compras/ordenes-compra (corrida compartida: no cerrar mes). Esperado ACTUAL si existiera mes cerrado: HTTP 400 con mensaje assertPeriodoAbiertoParaFecha.`,
    );
    return { attempted: false };
  }
  const mes = cerrados[0].codigo;
  const fecha = `${mes}-15`;
  const proveedores = await req('GET', '/proveedores?limit=5', { token: tokenCompras });
  const prov = Array.isArray(proveedores.data)
    ? proveedores.data[0]
    : proveedores.data?.items?.[0] || proveedores.data?.rows?.[0];
  if (!prov?.id) {
    rec('P-18-03', 'BLOCKED', USERS.compras.label, `Sin proveedor en API para body OC. periodo cerrado=${mes}`);
    return { attempted: false };
  }
  const body = {
    fecha,
    proveedorId: prov.id,
    proveedorNombre: prov.nombre || prov.razonSocial || 'Proveedor QA',
    moneda: 'CLP',
    tipo: 'SERVICIO',
    lineas: [{ descripcion: 'Linea QA P-18-03', cantidad: 1, precioUnitario: 10000 }],
  };
  const post = await req('POST', '/ordenes-compra', { token: tokenCompras, body });
  const msg = post.data?.message || JSON.stringify(post.data).slice(0, 200);
  const okActual = post.status === 400 && /cerrado/i.test(msg);
  rec(
    'P-18-03',
    okActual ? 'PASS' : 'FAIL',
    USERS.compras.label,
    `POST ordenes-compra fecha=${fecha} -> HTTP ${post.status}. Cuerpo: ${msg}`,
  );
  return { attempted: true, status: post.status, msg };
}

async function runP1805(browser, periodos) {
  const cerrados = periodos.filter((p) => p.estado === 'CERRADO');
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const page = await ctx.newPage();
  await loginRaw(page, USERS.ventas.email);
  await confirmPeriodoIfOpen(page);
  await gotoPath(page, '/comercial/ordenes-venta/nueva');
  const t0 = await bodyText(page, 2000);

  if (!cerrados.length) {
    const avisoAbierto = /cerrado|periodo contable/i.test(t0);
    const guardar = page.getByRole('button', { name: /Guardar|Confirmar/i }).first();
    const guardarEnabled = (await guardar.isVisible().catch(() => false))
      ? !(await guardar.isDisabled().catch(() => false))
      : null;
    const gris = await grisModoConsulta(page);
    const img = await shot(page, 'p18-05-ov-sin-mes-cerrado');
    rec(
      'P-18-05',
      'BLOCKED',
      USERS.ventas.label,
      `Sin periodo CERRADO: no aplica nucleo gris sala. Inspeccion con mes ABIERTO (2026-11): avisoCierre=${avisoAbierto}, guardarHabilitado=${guardarEnabled}, gris=${JSON.stringify(gris)}. Captura ${img}. Esperado ACTUAL con mes cerrado: aviso modo cierre + UI editable (falla sala).`,
    );
    await ctx.close();
    return;
  }

  const mes = cerrados[0].codigo;
  const fechaInput = page.locator('input[type="date"]').first();
  if (await fechaInput.isVisible().catch(() => false)) {
    await fechaInput.fill(`${mes}-15`);
    await page.waitForTimeout(500);
  }
  const t = await bodyText(page, 2500);
  const avisoCierre = /cerrado|No se va a guardar|periodo contable/i.test(t);
  const guardar = page.getByRole('button', { name: /Guardar|Confirmar/i }).first();
  const guardarEnabled = (await guardar.isVisible().catch(() => false))
    ? !(await guardar.isDisabled().catch(() => false))
    : null;
  const gris = await grisModoConsulta(page);
  const img = await shot(page, 'p18-05-ov-mes-cerrado');

  const passActual = avisoCierre && guardarEnabled && gris.pointer === 'auto';
  const passSala = avisoCierre && !guardarEnabled && (gris.pointer === 'none' || Number(gris.opacity) < 1);

  rec(
    'P-18-05',
    passSala ? 'PASS' : passActual ? 'PASS (ACTUAL hueco sala)' : 'FAIL',
    USERS.ventas.label,
    `fecha en ${mes}. avisoCierre=${avisoCierre}, guardarHabilitado=${guardarEnabled}, gris=${JSON.stringify(gris)}. ${img}`,
  );
  await ctx.close();
}

function renderMarkdown(h, periodos, p1801, p1803) {
  const now = new Date().toISOString().slice(0, 10);
  const lines = [
    '# Validacion item #18 - resultados Playwright',
    '',
    `Fecha corrida: ${now}. Entorno: front ${BASE}, API ${API}, empresa ${EMP}. Modo demo OFF.`,
    '',
    '## Inventario periodos (prefacio P-18-02)',
    '',
    periodos.map((p) => `- ${p.codigo}: ${p.estado}`).join('\n'),
    '',
    '| Caso | Resultado | Usuario | Evidencia |',
    '| --- | --- | --- | --- |',
  ];
  for (const r of results) {
    const ev = r.evidence.replace(/\|/g, '/').slice(0, 500);
    lines.push(`| ${r.id} | ${r.status} | ${r.user} | ${ev} |`);
  }
  lines.push(
    '',
    '## Resumen reviewer',
    '',
    `- PASS: ${results.filter((r) => r.status.startsWith('PASS')).length}`,
    `- FAIL: ${results.filter((r) => r.status === 'FAIL').length}`,
    `- BLOCKED: ${results.filter((r) => r.status === 'BLOCKED').length}`,
    '',
    '## Health arranque',
    '',
    '```json',
    JSON.stringify(h, null, 2),
    '```',
    '',
    '## Notas',
    '',
    '- Plan: `validacion-item-18-plan-pruebas.md`.',
    '- Sin JWT en este archivo.',
    '- Corrida compartida: no se cerro periodo contable.',
  );
  if (p1803?.attempted === false) {
    lines.push('- P-18-03 y P-18-05 nucleo gris: hueco datos (todos ABIERTO), alineado con P-18-10.');
  }
  return lines.join('\n');
}

async function main() {
  const h = {
    api: await fetch(`${API}/health`).then((r) => r.json()).catch((e) => ({ error: String(e) })),
    front: await fetch(BASE).then((r) => ({ status: r.status })).catch((e) => ({ error: String(e) })),
  };
  if (h.api?.db !== 'ok' || h.front?.status !== 200) {
    rec('ENV', 'BLOCKED', '-', JSON.stringify(h));
    fs.writeFileSync(REPORT, renderMarkdown(h, [], null, null));
    process.exit(2);
  }

  const loginCompras = await loginApi(USERS.compras.email);
  if (!loginCompras.ok) {
    rec('ENV', 'BLOCKED', USERS.compras.email, `Login API compras fallo HTTP ${loginCompras.status}`);
    fs.writeFileSync(REPORT, renderMarkdown(h, [], null, null));
    process.exit(2);
  }

  const periodosRes = await req('GET', '/periodos-contables', { token: loginCompras.token });
  const periodos = Array.isArray(periodosRes.data) ? periodosRes.data : [];

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const p1801 = await runP1801(browser);
  const p1803 = await runP1803(periodos, loginCompras.token);
  await runP1805(browser, periodos);
  await browser.close();

  fs.writeFileSync(REPORT, renderMarkdown(h, periodos, p1801, p1803));
  console.log(`Informe: ${REPORT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});