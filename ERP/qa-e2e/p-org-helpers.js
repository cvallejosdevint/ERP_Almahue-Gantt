/**
 * Helpers compartidos suite P-ORG (Playwright).
 */
const path = require('node:path');
const fs = require('node:fs');

const DEFAULT_BASE = process.env.ERP_BASE_URL || 'http://localhost:5174';
const API_BASE = process.env.ERP_API_URL || 'http://localhost:3001/api/v1';
const PASS = 'demo123';
const PIN = '4821';

const USERS = {
  mj: { email: 'mjesus.rodriguez@almahuexport.cl', pass: PASS, label: 'MJ administrador operativo' },
  fran: { email: 'fca.vasquez@almahuexport.cl', pass: PASS, label: 'Fran conta' },
  bastian: { email: 'bpozo@almahuexport.cl', pass: PASS, label: 'Bastian emisor' },
  pia: { email: 'pmaulen@almahuexport.cl', pass: PASS, label: 'Pia Comex' },
  mario: { email: 'mario.ubillo@almahuexport.cl', pass: PASS, label: 'Mario GAF OR' },
  lupe: { email: 'gbarrueto@almahuexport.cl', pass: PASS, label: 'Guadalupe GAF OR' },
  jt: { email: 'blagos@almahuexport.cl', pass: PASS, label: 'JT abastecimiento' },
  sigrid: { email: 'scespedes@almahuexport.cl', pass: PASS, label: 'Sigrid compras' },
  martin: { email: 'mclaro@almahuexport.cl', pass: PASS, label: 'Martin gerencia comercial' },
  gg: { email: 'nvillela@almahuexport.cl', pass: PASS, label: 'Nicolas GG' },
};

function evidenciaDir(stamp) {
  const dir = path.join(__dirname, '..', '..', 'docs', 'qa', 'resultados', 'evidencia');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

async function dismissBlockingModals(page) {
  const conf = page.getByRole('button', { name: /Confirmar 20\d{2}-\d{2}/ });
  if (await conf.isVisible().catch(() => false)) await conf.click();
  const continuar = page.getByRole('button', { name: /Continuar trabajando|Continuar|Aceptar/i });
  if (await continuar.count()) {
    await continuar.first().click({ timeout: 2000 }).catch(() => {});
  }
  await page.keyboard.press('Escape').catch(() => {});
}

async function logout(page, base) {
  await page.context().clearCookies();
  await page.evaluate(() => {
    try {
      localStorage.removeItem('erp.session');
    } catch {
      /* fuera de origen */
    }
  }).catch(() => {});
  await page.goto(`${base}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[name="email"]').waitFor({ state: 'visible', timeout: 20000 });
}

async function login(page, userKey, base = DEFAULT_BASE) {
  const u = USERS[userKey];
  if (!u) throw new Error(`Usuario desconocido: ${userKey}`);
  await logout(page, base);
  await page.locator('input[name="email"]').fill(u.email);
  await page.locator('input[name="password"]').fill(u.pass);
  await page.getByRole('button', { name: 'Entrar con clave' }).click();
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 45000 });
  await page.waitForTimeout(600);
  if (page.url().includes('/login')) {
    throw new Error(`Login fallo ${u.email}`);
  }
  await dismissBlockingModals(page);
}

async function go(page, base, path) {
  await page.goto(`${base}${path}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await dismissBlockingModals(page);
}

async function pickSearch(page, triggerNameRe, filter, optionRe) {
  await page.getByRole('button', { name: triggerNameRe }).click();
  await page.getByPlaceholder(/Escribe para filtrar/i).fill(filter);
  await page.waitForTimeout(400);
  await page.getByRole('option', { name: optionRe }).first().click();
}

async function shot(page, stamp, caso, suffix) {
  const dir = evidenciaDir(stamp);
  const file = path.join(dir, `${stamp}-e2e-p-org-${caso}-${suffix}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return path.basename(file);
}

async function readCadenaPreview(page) {
  const panel = page.locator('h3').filter({ hasText: /Cadena de aprobaci/i }).locator('xpath=..');
  if (!(await panel.count())) return '';
  return (await panel.first().innerText()).replace(/\s+/g, ' ');
}

async function apiFetchJson(page, method, urlPath, body) {
  return page.evaluate(
    async ({ method, urlPath, body, apiBase }) => {
      const raw = localStorage.getItem('erp.session') || localStorage.getItem('almahue-erp-session');
      if (!raw) return { ok: false, status: 0, error: 'sin sesion' };
      let token = '';
      let empresaId = 'EMP-EXPORT';
      try {
        const j = JSON.parse(raw);
        token = j.token || j.accessToken || '';
        empresaId = j.empresaId || j.empresa?.id || empresaId;
      } catch {
        token = raw;
      }
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-empresa-id': empresaId,
      };
      const r = await fetch(`${apiBase}${urlPath}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await r.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
      return { ok: r.ok, status: r.status, data };
    },
    { method, urlPath, body, apiBase: API_BASE },
  );
}

async function listRamas(page) {
  const api = await apiFetchJson(page, 'GET', '/ramas-jerarquicas', null);
  return Array.isArray(api.data) ? api.data : [];
}

async function findRamaId(page, matcher) {
  const ramas = await listRamas(page);
  const hit = ramas.find((r) => matcher.test(String(r.nombre || r.codigo || '')));
  return hit?.id || '';
}

function cadenaDePreview(data) {
  if (!data) return [];
  const root = data.cadena ? data : data.data;
  return Array.isArray(root?.cadena) ? root.cadena : [];
}

function resumenCadenaApi(data) {
  const pasos = cadenaDePreview(data);
  const nombres = [];
  for (const p of pasos) {
    for (const a of p.aprobadores ?? []) {
      if (a.nombre) nombres.push(a.nombre);
    }
  }
  return { pasos: pasos.length, nombres, texto: nombres.join(' > ') };
}

async function previewCadenaCompras(page, { monto, ramaDocumentoId, solicitanteUsuarioId }) {
  return apiFetchJson(page, 'POST', '/ordenes-compra/preview-cadena', {
    monto,
    moneda: 'CLP',
    tipo: 'SERVICIO',
    ramaDocumentoId: ramaDocumentoId || undefined,
    solicitanteUsuarioId: solicitanteUsuarioId || undefined,
  });
}

async function previewCadenaContratistas(page, { monto, ramaDocumentoId, solicitanteUsuarioId }) {
  return apiFetchJson(page, 'POST', '/proformas-contratista/preview-cadena', {
    monto,
    moneda: 'CLP',
    ramaDocumentoId: ramaDocumentoId || undefined,
    solicitanteUsuarioId: solicitanteUsuarioId || undefined,
  });
}

async function fillLineaOcBase(page, line, glosa, neto) {
  await line.getByRole('textbox').first().fill(glosa);
  const cuentaBtn = line.getByRole('button', { name: /Seleccionar|5-1|6-1/ }).first();
  if ((await cuentaBtn.textContent())?.includes('Seleccionar')) {
    await cuentaBtn.click();
    await page.getByPlaceholder(/Escribe para filtrar/i).fill('mano de obra');
    await page.getByRole('option', { name: /Gasto mano de obra/i }).first().click();
  }
  const ccBtn = line.getByRole('button', { name: /^Seleccionar|PACK/ }).filter({ hasNotText: 'ASESORIA' }).first();
  if ((await ccBtn.textContent())?.includes('Seleccionar')) {
    await ccBtn.click();
    await page.getByPlaceholder(/Escribe para filtrar/i).fill('PACK');
    await page.getByRole('option', { name: /PACK/i }).first().click();
  }
  const elBtn = line.locator('button').filter({ hasText: /Seleccionar|Elemento/i }).last();
  if ((await elBtn.textContent())?.includes('Seleccionar')) {
    await elBtn.click();
    await page.getByRole('option').first().click();
  }
  await line.getByRole('spinbutton').fill('1');
  await line.getByRole('textbox').nth(1).fill(String(neto));
}

async function enviarOcComex(page, base, { glosa, neto }) {
  await go(page, base, '/compras/ordenes/nueva');
  await pickSearch(page, /Buscar proveedor/, '76.210', /Insumos Packing/i);
  await pickSearch(page, /Seleccione area|Comercio|area del gasto/i, 'comercio', /comercio exterior/i);
  await page.getByRole('button', { name: '2. Ítems' }).click();
  await page.waitForTimeout(600);
  const line = page.locator('.rounded.border').first();
  await fillLineaOcBase(page, line, glosa, neto);
  const ta = page.getByPlaceholder(/Explique el uso/i);
  if (await ta.isVisible().catch(() => false)) {
    await ta.fill('Uso QA E2E cadena compras');
    await page.getByRole('button', { name: /Enviar solicitud|Confirmar/i }).last().click().catch(() => {});
    await page.waitForTimeout(800);
  }
  await page.getByRole('button', { name: 'Enviar a aprobación' }).click();
  await page.waitForTimeout(9000);
  const main = (await page.locator('main, [role="main"]').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  return main.match(/OC-20\d{2}-\d{4}/)?.[0] || '';
}

async function aprobarOcFolio(page, base, folio, pin = PIN) {
  await go(page, base, '/compras/aprobaciones?estado=PENDIENTE');
  const search = page.getByPlaceholder(/Buscar OC/i);
  if (await search.count()) await search.fill(folio);
  await page.waitForTimeout(1200);
  const row = page.locator('table tbody tr').filter({ hasText: folio }).first();
  if (!(await row.count())) return false;
  const t = await row.innerText();
  if (!/PENDIENTE/i.test(t)) return false;
  await row.getByRole('button', { name: 'Aprobar' }).click();
  await page.locator('input[maxlength="4"]').first().fill(pin);
  await page.getByRole('button', { name: 'Aprobar', exact: true }).last().click();
  await page.waitForTimeout(4000);
  return true;
}

async function buscarOrdenCompra(page, folio) {
  const api = await apiFetchJson(page, 'GET', '/ordenes-compra', null);
  const list = Array.isArray(api.data) ? api.data : [];
  return list.find((o) => o.numero === folio) || null;
}

async function contarFirmasAprobacionOc(page, folio) {
  const api = await apiFetchJson(page, 'GET', '/aprobaciones-oc', null);
  const list = Array.isArray(api.data) ? api.data : [];
  return list.filter(
    (x) =>
      (x.ocNumero === folio || x.numero === folio)
      && /APROB/i.test(String(x.estado || '')),
  ).length;
}

async function avanzarCadenaHastaAprobado(page, base, folio, ordenAprobadores) {
  let firmas = 0;
  for (const key of ordenAprobadores) {
    const oc = await buscarOrdenCompra(page, folio);
    if (oc?.estado === 'APROBADO') break;
    await login(page, key, base);
    if (await aprobarOcFolio(page, base, folio)) firmas += 1;
  }
  const final = await buscarOrdenCompra(page, folio);
  return { firmas, estado: final?.estado || '(desconocido)' };
}

async function abrirCargoOrganigramaPorNombre(page, base, nombreRe) {
  await go(page, base, '/admin/organigrama');
  const det = page.getByRole('button', { name: 'Detalle' });
  if (await det.count()) await det.click();
  await page.waitForTimeout(500);
  const target = page.getByText(nombreRe).first();
  await target.scrollIntoViewIfNeeded();
  await target.click();
  await page.waitForTimeout(800);
}

module.exports = {
  DEFAULT_BASE,
  API_BASE,
  PASS,
  PIN,
  USERS,
  evidenciaDir,
  dismissBlockingModals,
  logout,
  login,
  go,
  pickSearch,
  shot,
  readCadenaPreview,
  apiFetchJson,
  listRamas,
  findRamaId,
  cadenaDePreview,
  resumenCadenaApi,
  previewCadenaCompras,
  previewCadenaContratistas,
  cadenaDePreview,
  fillLineaOcBase,
  enviarOcComex,
  aprobarOcFolio,
  buscarOrdenCompra,
  contarFirmasAprobacionOc,
  avanzarCadenaHastaAprobado,
  abrirCargoOrganigramaPorNombre,
};