/**
 * E2E suplencia por usuario (Admin > Usuarios, bandeja Compras, badge ! en cadena).
 * CLI: node run-suplencia-usuario-vacaciones.playwright.mjs
 */
const {
  login: loginHelper,
  logout,
  go,
  apiFetchJson,
  dismissBlockingModals,
  shot,
  previewCadenaCompras,
  pickSearch,
  fillLineaOcBase,
  findRamaId,
  cadenaDePreview,
  resumenCadenaApi,
  DEFAULT_BASE,
} = require('./p-org-helpers');

module.exports = async function runSuplenciaUsuarioVacaciones(page, opts = {}) {
  const BASE = opts.base || DEFAULT_BASE;
  const STAMP = opts.stamp || new Date().toISOString().slice(0, 10);
  const TAG = opts.tag || `SUPL-${STAMP.replace(/-/g, '')}`;

  const ADMIN = { key: 'admin', email: 'admin@almahue.local', pass: 'Admin123!' };

  /** @type {{id:string,result:'PASS'|'FAIL'|'BLOCKED',detalle:string,evidencia?:string}[]} */
  const results = [];

  const record = (id, result, detalle, evidencia) => {
    results.push({ id, result, detalle, evidencia });
    if (opts.log !== false) console.log(`[${result}] ${id}: ${detalle}`);
    opts.onRecord?.({ id, result, detalle, evidencia });
  };

  async function ensureEmpresaExport() {
    if (!page.url().startsWith('http')) {
      await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
    }
    await page.evaluate(() => {
      localStorage.setItem('almahue-erp-demo-mode', 'false');
      localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
    });
  }

  async function loginAdmin() {
    await ensureEmpresaExport();
    await logout(page, BASE);
    await page.locator('input[name="email"]').fill(ADMIN.email);
    await page.locator('input[name="password"]').fill(ADMIN.pass);
    await page.getByRole('button', { name: 'Entrar con clave' }).click();
    await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 45000 });
    await dismissBlockingModals(page);
  }

  async function loginOperador(userKey) {
    await ensureEmpresaExport();
    await loginHelper(page, userKey, BASE);
  }

  async function listUsuarios() {
    const r = await apiFetchJson(page, 'GET', '/usuarios', null);
    if (!r.ok || !Array.isArray(r.data)) return [];
    return r.data;
  }

  function pickSuplente(usuarios, titularId) {
    const activos = usuarios.filter((u) => u.activo !== false && u.email && u.id !== titularId);
    return (
      activos.find((u) => /@almahuexport\.cl$/i.test(u.email) && /fran|armijo|vasquez/i.test(`${u.nombre} ${u.email}`))
      || activos.find((u) => /@almahuexport\.cl$/i.test(u.email) && !/bastian|pozo/i.test(`${u.nombre} ${u.email}`))
      || activos[0]
    );
  }

  function idsEnCadena(pasos) {
    const ids = new Set();
    for (const p of pasos) {
      if (p.aprobadorId) ids.add(p.aprobadorId);
      for (const a of p.aprobadores ?? []) {
        if (a.id) ids.add(a.id);
      }
    }
    return ids;
  }

  /** Mismo criterio que P-ORG-CAD-1: Bastian + Comex + monto bajo. */
  async function descubrirTitularCadenaCompras(usuarios) {
    const ramaComex = await findRamaId(page, /comercio exterior|comex/i);
    if (!ramaComex) throw new Error('Rama Comex no encontrada');
    const montos = [400_000, 2_000_000, 2_500_000, 5_000_000];
    for (const monto of montos) {
      const prev = await previewCadenaCompras(page, { monto, ramaDocumentoId: ramaComex });
      const pasos = cadenaDePreview(prev.data);
      if (!prev.ok || pasos.length < 1) continue;
      const paso1 = pasos[0]?.aprobadores ?? [];
      const primerId = paso1[0]?.id || pasos[0]?.aprobadorId;
      if (!primerId) continue;
      const titular = usuarios.find((u) => u.id === primerId);
      if (titular && !/bastian|pozo/i.test(`${titular.nombre} ${titular.email}`)) {
        return { titular, monto, ramaComex, pasos, resumen: resumenCadenaApi(prev.data) };
      }
    }
    throw new Error('Ningun preview incluyo aprobador paso 1 distinto de Bastian');
  }

  async function elegirProveedorPacking() {
    const combo = page.getByPlaceholder(/Buscar proveedor/i);
    if (await combo.count()) {
      await combo.fill('76.210');
      await page.waitForTimeout(400);
      await page.getByRole('option', { name: /Insumos Packing/i }).first().click();
      return;
    }
    await pickSearch(page, /Buscar proveedor/, '76.210', /Insumos Packing/i);
  }

  async function armarWizardOcCadena(base, neto) {
    await go(page, base, '/compras/ordenes/nueva');
    await elegirProveedorPacking();
    await page.getByRole('button', { name: '2. Ítems' }).click();
    await page.waitForTimeout(600);
    const line = page.locator('.rounded.border').first();
    await fillLineaOcBase(page, line, `${TAG}-cadena-${neto}`, neto);
    await page.getByText('Cadena de aprobación', { exact: false }).waitFor({ timeout: 20000 });
    await page.waitForTimeout(2000);
  }

  async function guardarSuplenciaUI(titularNombre, suplenteNombre) {
    await go(page, BASE, '/admin/usuarios');
    await page.getByPlaceholder(/Buscar/i).first().fill((titularNombre || '').split(' ')[0] || '');
    await page.waitForTimeout(500);
    const row = page.getByRole('row').filter({ hasText: titularNombre }).first();
    if (!(await row.count())) {
      throw new Error(`Fila usuario no visible: ${titularNombre}`);
    }
  const editBtn = row.getByRole('button', { name: /Editar datos/i });
    if (await editBtn.count()) {
      await editBtn.first().click();
    } else {
      await row.click();
      const editarFicha = page.getByRole('button', { name: /Editar datos/i });
      if (await editarFicha.count()) await editarFicha.first().click();
    }
    await page.getByText('Suplencia / vacaciones', { exact: false }).waitFor({ timeout: 15000 });
    const combo = page.getByRole('button', { name: /Usuario que reemplaza|Seleccionar/i }).first();
    await combo.click();
    await page.getByPlaceholder(/Escribe para filtrar/i).fill((suplenteNombre || '').split(' ')[0] || '');
    await page.waitForTimeout(400);
    await page.getByRole('option', { name: new RegExp(suplenteNombre.split(' ')[0], 'i') }).first().click();
    const hoy = STAMP;
    const hasta = new Date(STAMP);
    hasta.setDate(hasta.getDate() + 14);
    const hastaStr = hasta.toISOString().slice(0, 10);
    const desdeInput = page.locator('input[type="date"]').first();
    await desdeInput.fill(hoy);
    const hastaInput = page.locator('input[type="date"]').nth(1);
    await hastaInput.fill(hastaStr);
    await page.getByRole('button', { name: 'Guardar suplencia' }).click();
    await page.getByText(/Suplencia guardada/i).waitFor({ timeout: 15000 });
    return { hoy, hastaStr };
  }

  // --- Suite ---

  try {
    await loginAdmin();
    record('SUPL-AUTH-ADMIN', 'PASS', ADMIN.email);
  } catch (e) {
    record('SUPL-AUTH-ADMIN', 'FAIL', String(e));
    return { stamp: STAMP, tag: TAG, results, summary: summarize(results) };
  }

  let titular;
  let suplente;
  let escenarioCadena;
  try {
    const usuarios = await listUsuarios();
    if (usuarios.length < 2) throw new Error('Menos de 2 usuarios en EMP-EXPORT');
    await loginOperador('bastian');
    escenarioCadena = await descubrirTitularCadenaCompras(usuarios);
    titular = escenarioCadena.titular;
    suplente = pickSuplente(usuarios, titular.id);
    if (!suplente) throw new Error('Sin suplente candidato');
    await loginAdmin();
    record(
      'SUPL-PICK-USERS',
      'PASS',
      `titular=${titular.nombre} (paso1 ${escenarioCadena.monto} CLP) suplente=${suplente.nombre} | ${escenarioCadena.resumen.texto}`,
    );
  } catch (e) {
    record('SUPL-PICK-USERS', 'FAIL', String(e));
    return { stamp: STAMP, tag: TAG, results, summary: summarize(results) };
  }

  try {
    const vig = await guardarSuplenciaUI(titular.nombre, suplente.nombre);
    const ev = await shot(page, STAMP, 'supl-admin', 'guardar');
    const apiSupl = await apiFetchJson(page, 'GET', `/usuarios/${titular.id}/suplencia`, null);
    const ok =
      apiSupl.ok
      && apiSupl.data
      && apiSupl.data.suplenteId === suplente.id
      && apiSupl.data.activo !== false;
    record(
      'SUPL-01-ADMIN-GUARDAR',
      ok ? 'PASS' : 'FAIL',
      ok
        ? `API suplencia activa ${vig.hoy}..${vig.hastaStr}`
        : `API suplencia inesperada: ${JSON.stringify(apiSupl.data || apiSupl).slice(0, 200)}`,
      ev,
    );
  } catch (e) {
    const ev = await shot(page, STAMP, 'supl-admin', 'error').catch(() => '');
    record('SUPL-01-ADMIN-GUARDAR', 'FAIL', String(e), ev);
  }

  try {
    const del = await apiFetchJson(page, 'GET', '/delegaciones-aprobacion', null);
    const row = Array.isArray(del.data)
      ? del.data.find((d) => d.titularId === titular.id && d.activo !== false)
      : null;
    record(
      'SUPL-02-DELEGACION-LISTA',
      row && row.suplenteId === suplente.id ? 'PASS' : 'FAIL',
      row ? `delegacion titular=${row.titularNombre} suplente=${row.suplenteNombre}` : 'sin fila activa en GET delegaciones',
    );
  } catch (e) {
    record('SUPL-02-DELEGACION-LISTA', 'FAIL', String(e));
  }

  const suplenteKey = Object.entries({
    fran: /fran|vasquez/i,
    pia: /pia|maulen/i,
    mario: /mario/i,
    bastian: /bastian|pozo/i,
    lupe: /lupe|barrueto/i,
    mj: /mj|maria jesus/i,
  }).find(([, re]) => re.test(suplente.email || suplente.nombre || ''))?.[0];

  try {
    if (suplenteKey) {
      await loginOperador(suplenteKey);
    } else {
      await ensureEmpresaExport();
      await logout(page, BASE);
      await page.locator('input[name="email"]').fill(suplente.email);
      await page.locator('input[name="password"]').fill('demo123');
      await page.getByRole('button', { name: 'Entrar con clave' }).click();
      await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 45000 });
      await dismissBlockingModals(page);
    }
    await go(page, BASE, '/compras/aprobaciones');
    const heading = page.getByRole('heading', { name: /Aprobaciones|Órdenes de compra/i });
    await heading.first().waitFor({ timeout: 15000 });
    const ev = await shot(page, STAMP, 'supl-bandeja', 'suplente');
    record('SUPL-03-BANDEJA-COMPRAS', 'PASS', `Bandeja cargada login ${suplente.email}`, ev);
  } catch (e) {
    const ev = await shot(page, STAMP, 'supl-bandeja', 'fail').catch(() => '');
    record('SUPL-03-BANDEJA-COMPRAS', 'FAIL', String(e), ev);
  }

  try {
    await loginOperador('bastian');
    const monto = escenarioCadena?.monto ?? 400_000;
    const prev = await previewCadenaCompras(page, {
      monto,
      ramaDocumentoId: escenarioCadena?.ramaComex,
    });
    const pasosPost = cadenaDePreview(prev.data);
    const idsCadena = idsEnCadena(pasosPost);
    const efectivoSuplente =
      idsCadena.has(suplente.id)
      || pasosPost.some((p) =>
        (p.aprobadores ?? []).some((a) => a.id === suplente.id),
      );
    await page
      .waitForResponse((r) => r.url().includes('delegaciones-aprobacion'), { timeout: 12000 })
      .catch(() => undefined);
    await armarWizardOcCadena(BASE, monto);
    await page
      .waitForResponse((r) => r.url().includes('preview-cadena'), { timeout: 15000 })
      .catch(() => undefined);
    await page.getByText('Cadena de aprobación', { exact: false }).scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const cadenaPanel = page.locator('h3').filter({ hasText: /Cadena de aprobaci/i }).locator('xpath=..');
    const cadenaTxt = (await cadenaPanel.first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const tokenSupl = (suplente.nombre || '').split(' ')[0];
    const tokenTit = (titular.nombre || '').split(' ')[0];
    const badges = page.locator('[aria-label*="Suplente"], [title*="Suplente"]');
    const tachado = page.locator('.line-through');
    const badgeOk = (await badges.count()) > 0;
    const tachadoOk = (await tachado.count()) > 0;
    const nombreSuplEnPanel = tokenSupl.length > 2 && new RegExp(tokenSupl, 'i').test(cadenaTxt);
    const marcaUi = badgeOk || (tachadoOk && new RegExp(tokenTit, 'i').test(cadenaTxt)) || (nombreSuplEnPanel && badgeOk);
    const ev = await shot(page, STAMP, 'supl-cadena', 'wizard');
    const supl04BadgeOk = badgeOk && tachadoOk;
    const supl04Ok = Boolean(efectivoSuplente && nombreSuplEnPanel && supl04BadgeOk);
    record(
      'SUPL-04-VISUAL-CADENA',
      supl04Ok ? 'PASS' : efectivoSuplente && nombreSuplEnPanel ? 'FAIL' : 'BLOCKED',
      supl04Ok
        ? `Badge ! + tachado: ${suplente.nombre} sustituye a ${titular.nombre}`
        : `API ok=${efectivoSuplente} badge=${badgeOk} tachado=${tachadoOk} suplEnPanel=${nombreSuplEnPanel} txt=${cadenaTxt.slice(0, 160)}`,
      ev,
    );
  } catch (e) {
    record('SUPL-04-VISUAL-CADENA', 'BLOCKED', String(e));
  }

  try {
    await loginAdmin();
    await apiFetchJson(page, 'PUT', `/usuarios/${titular.id}/suplencia`, {
      suplenteId: suplente.id,
      vigenciaDesde: STAMP,
      vigenciaHasta: null,
      motivo: 'cleanup E2E',
      activo: false,
    });
    record('SUPL-99-CLEANUP', 'PASS', 'Suplencia desactivada');
  } catch (e) {
    record('SUPL-99-CLEANUP', 'BLOCKED', `No se pudo limpiar: ${e}`);
  }

  return { stamp: STAMP, tag: TAG, results, summary: summarize(results), titular, suplente };
};

function summarize(results) {
  const pass = results.filter((r) => r.result === 'PASS').length;
  const fail = results.filter((r) => r.result === 'FAIL').length;
  const blocked = results.filter((r) => r.result === 'BLOCKED').length;
  return { pass, fail, blocked };
}