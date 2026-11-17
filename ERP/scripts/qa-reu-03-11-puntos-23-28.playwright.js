/**
 * Demo Playwright: puntos 23–26 (y nota 28) de la grilla Reu 03/11.
 * No cubre #27 (solo validación por transcripción / código).
 *
 * Uso:
 *   node -e "require('playwright-core').chromium.launch({headless:true,channel:'chrome'}).then(async b=>{const p=await b.newPage();const r=await require('./scripts/qa-reu-03-11-puntos-23-28.playwright.js')(p);console.log(JSON.stringify(r,null,2));await b.close()})"
 * desde ERP/ con cwd que vea .qa-tmp/node_modules o NODE_PATH.
 */
module.exports = async (page) => {
  page.setDefaultTimeout(25000);
  const FRONT = 'http://localhost:5174';
  const results = [];
  const push = (id, ok, detail) => results.push({ id, ok, detail });

  const dismissPeriodo = async () => {
    const later = page.getByRole('button', { name: /Más tarde/i });
    if (await later.isVisible({ timeout: 2500 }).catch(() => false)) {
      await later.click();
      await page.waitForTimeout(400);
      return;
    }
    const conf = page.getByRole('button', { name: /Confirmar 20/i });
    if (await conf.isVisible({ timeout: 1500 }).catch(() => false)) {
      await conf.click().catch(() => {});
      await page.waitForTimeout(400);
    }
  };

  const login = async () => {
    await page.goto(`${FRONT}/login`);
    await page.evaluate(() => {
      localStorage.setItem('almahue-erp-demo-mode', 'false');
      localStorage.setItem('almahue-erp-periodo-prompted', '1');
      localStorage.setItem(
        'almahue-erp-periodo-contable',
        JSON.stringify({
          temporada: '2026',
          mesContable: '10',
          mesRemuneracion: '10',
          codigo: '2026-10',
        }),
      );
    });
    await page.locator('input[type="email"]').waitFor({ state: 'visible', timeout: 20000 });
    await page.locator('input[type="email"]').fill('admin@almahue.local');
    await page.locator('input[type="password"]').fill('Admin123!');
    await page.getByRole('button', { name: 'Entrar con clave' }).click();
    await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 30000 });
    await dismissPeriodo();
    // Refuerza modo real + octubre (cerrado en la demo del usuario)
    await page.evaluate(() => {
      localStorage.setItem('almahue-erp-demo-mode', 'false');
      localStorage.setItem(
        'almahue-erp-periodo-contable',
        JSON.stringify({
          temporada: '2026',
          mesContable: '10',
          mesRemuneracion: '10',
          codigo: '2026-10',
        }),
      );
    });
    await page.reload();
    await page.waitForTimeout(800);
    await dismissPeriodo();
  };

  await login();

  // ── #23 Traspaso: no reabrir periodo; correcciones por reversa ─────────────
  await page.goto(`${FRONT}/contratistas/traspaso`);
  await page.waitForTimeout(1200);
  await dismissPeriodo();
  const body23 = ((await page.locator('body').innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
  const hasReabrirBtn = await page.getByRole('button', { name: /^(Reabrir|Abrir periodo|Abrir mes|Reabrir periodo)/i }).count();
  const mencionaReversa = /Solicitar reversa|Seleccionar proforma a reversar|dos vistos buenos|VºBº|reversa/i.test(body23);
  const periodoCerradoUi = /Periodo contable:\s*Cerrado|periodo contable .* cerrado|Cerrado/i.test(body23);
  const noReabrirEnCerrado = hasReabrirBtn === 0;
  push(
    23,
    noReabrirEnCerrado && (mencionaReversa || periodoCerradoUi || /Centralizado|Centralizar/i.test(body23)),
    hasReabrirBtn > 0
      ? 'FAIL: aparece botón de reabrir periodo'
      : `sin reabrir · reversaHint=${mencionaReversa} · cerradoUi=${periodoCerradoUi}`,
  );
  await page.screenshot({ path: 'qa-results/pw-23-traspaso-no-reabrir.png', fullPage: true }).catch(() => {});

  // ── #25 Proformas: filtro mes exacto ───────────────────────────────────────
  await page.goto(`${FRONT}/contratistas/proformas`);
  await page.waitForTimeout(1500);
  await dismissPeriodo();
  // Asegura vista de un mes (no "Todos")
  const todosBtn = page.getByRole('button', { name: /^Todos$/i });
  if (await todosBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    const pressed = await todosBtn.getAttribute('aria-pressed').catch(() => null);
    const cls = (await todosBtn.getAttribute('class').catch(() => '')) || '';
    if (pressed === 'true' || /secondary|bg-\[var\(--color-primary\)\]|pressed/i.test(cls)) {
      // Si está en Todos, click para salir o elegir mes del banner
      await page.getByRole('button', { name: /2026-\d{2}|Octubre|Noviembre|periodo/i }).first().click().catch(() => {});
    }
  }
  await page.waitForTimeout(600);
  const periodoBadge = ((await page.locator('header, [class*="PageHeader"], body').first().innerText().catch(() => '')) || '');
  const ymMatch = periodoBadge.match(/20\d{2}-(0[1-9]|1[0-2])/);
  const ym = ymMatch ? ymMatch[0] : null;
  const periodoCells = page.locator('table tbody tr td').filter({ hasText: /^\d{4}-\d{2}$/ });
  const nPeriodo = await periodoCells.count().catch(() => 0);
  let allMatch = true;
  const samples = [];
  for (let i = 0; i < Math.min(nPeriodo, 12); i += 1) {
    const t = ((await periodoCells.nth(i).innerText()) || '').trim();
    samples.push(t);
    if (ym && t && t !== ym && !t.includes(ym)) allMatch = false;
  }
  push(
    25,
    Boolean(ym) && (nPeriodo === 0 || allMatch),
    ym
      ? `Periodo UI ${ym} · celdas=${samples.join(',') || '(vacío)'} · exacto=${allMatch}`
      : 'No se pudo leer YYYY-MM del banner',
  );
  await page.screenshot({ path: 'qa-results/pw-25-proformas-mes-exacto.png', fullPage: true }).catch(() => {});

  // ── #24 Wizard reversa: periodo cerrado → motivo, sin clave directa ────────
  const rowDef = page.locator('table tbody tr').filter({ hasText: /DEFINITIVA|FACTURADA|ENVIADA/i }).first();
  let abrioReversa = false;
  if (await rowDef.isVisible({ timeout: 3000 }).catch(() => false)) {
    const byTitle = page.getByRole('button', { name: /Solicitar reversa|Continuar reversa|Ejecutar reversa/i }).first();
    // title en RowActions = label
    const inRow = rowDef.locator('button[title*="reversa" i], button[aria-label*="reversa" i]');
    if (await inRow.first().isVisible({ timeout: 1500 }).catch(() => false)) {
      await inRow.first().click();
      abrioReversa = true;
    } else if (await byTitle.isVisible({ timeout: 1500 }).catch(() => false)) {
      await byTitle.click();
      abrioReversa = true;
    }
  }
  await page.waitForTimeout(800);
  const motivoVisible = await page.getByText(/Motivo de la solicitud/i).isVisible({ timeout: 2500 }).catch(() => false);
  // Input de clave (no el texto del protocolo que menciona "clave" / PIN)
  const claveInput = page.locator('input[type="password"]').filter({ has: page.locator('xpath=ancestor::*[contains(., "Clave de reversa")]') });
  const claveField = await page.locator('label, div').filter({ hasText: /^Clave de reversa/i }).locator('input[type="password"]').count().catch(() => 0);
  const claveVisible = claveField > 0
    || await page.getByLabel(/Clave de reversa/i).isVisible({ timeout: 400 }).catch(() => false);
  const solicitaAuth = await page.getByRole('button', { name: /Solicitar autorizacion/i }).isVisible({ timeout: 800 }).catch(() => false);
  const dobleVb = await page.getByText(/1º VºBº|2º VºBº|doble V/i).first().isVisible({ timeout: 800 }).catch(() => false);
  const casoCerradoOk = motivoVisible && !claveVisible && solicitaAuth && dobleVb;
  push(
    24,
    abrioReversa && casoCerradoOk,
    !abrioReversa
      ? 'No se abrió modal de reversa'
      : casoCerradoOk
        ? 'OK cerrado: motivo + Solicitar autorizacion + doble VºBº, sin input de clave'
        : `motivo=${motivoVisible} claveInput=${claveVisible} authBtn=${solicitaAuth} dobleVb=${dobleVb}`,
  );
  await page.screenshot({ path: 'qa-results/pw-24-wizard-reversa.png', fullPage: true }).catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
  await page.getByRole('button', { name: /Cancelar|Cerrar/i }).first().click().catch(() => {});

  // ── #26 Libro compras: Contabilizar solo con OC/proforma ───────────────────
  if (page.url().includes('/login')) await login();
  const API = 'http://localhost:3001/api/v1';
  const apiLogin = await page.request.post(`${API}/auth/login`, {
    data: { email: 'admin@almahue.local', password: 'Admin123!' },
  });
  const apiBody = await apiLogin.json();
  const token = apiBody.token || apiBody.accessToken;
  const empresaId = apiBody.user?.empresaId || 'EMP-EXPORT';
  const apiHeaders = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'x-empresa-id': empresaId,
  };
  const regsRes = await page.request.get(`${API}/registros-compra`, { headers: apiHeaders });
  const regsJson = await regsRes.json();
  const lista = Array.isArray(regsJson) ? regsJson : [];
  // Preferir facturas del mes de sesión (2026-10) para que el filtro de periodo no las oculte.
  const enMes = (r) => String(r.fecha || '').startsWith('2026-10');
  const candidatasSin = lista.filter((r) =>
    r
    && enMes(r)
    && r.estado !== 'CONTABILIZADA'
    && r.estado !== 'ANULADO'
    && !r.ocId
    && !(r.ocNumero || '').trim()
    && !r.proformaId
    && !(r.proformaNumero || '').trim(),
  );
  const candidatasCon = lista.filter((r) =>
    r
    && enMes(r)
    && r.estado !== 'CONTABILIZADA'
    && r.estado !== 'ANULADO'
    && Boolean(r.ocId || (r.ocNumero || '').trim() || r.proformaId || (r.proformaNumero || '').trim()),
  );
  const sinAsocApi = candidatasSin[0] || lista.find((r) =>
    r && r.estado !== 'CONTABILIZADA' && r.estado !== 'ANULADO'
    && !r.ocId && !(r.ocNumero || '').trim() && !r.proformaId && !(r.proformaNumero || '').trim());
  const conAsocApi = candidatasCon[0] || lista.find((r) =>
    r && r.estado !== 'CONTABILIZADA' && r.estado !== 'ANULADO'
    && Boolean(r.ocId || (r.ocNumero || '').trim() || r.proformaId || (r.proformaNumero || '').trim()));

  const ensureLogged = async () => {
    if (page.url().includes('/login')) await login();
  };

  const rowHasContabilizar = async (factura, { expectAsoc }) => {
    await ensureLogged();
    await page.goto(`${FRONT}/compras/registro`);
    await page.waitForTimeout(1200);
    await dismissPeriodo();
    await ensureLogged();
    // Pestaña Todos (incluye pendientes y aceptados)
    const tabTodos = page.getByRole('button', { name: /^Todos\b/i }).or(page.getByRole('tab', { name: /^Todos\b/i }));
    if (await tabTodos.first().isVisible({ timeout: 2000 }).catch(() => false)) {
      await tabTodos.first().click().catch(() => {});
      await page.waitForTimeout(400);
    }
    const buscador = page.getByPlaceholder(/Buscar/i).first();
    if (await buscador.isVisible({ timeout: 2000 }).catch(() => false)) {
      await buscador.fill(String(factura));
      const aplicar = page.getByRole('button', { name: /Aplicar filtros/i });
      if (await aplicar.isVisible({ timeout: 800 }).catch(() => false)) await aplicar.click().catch(() => {});
      await page.waitForTimeout(900);
    }
    // Preferir la factura (no NC) cuando el folio se repite
    let row = page.locator('table tbody tr').filter({ hasText: String(factura) });
    if (expectAsoc) {
      row = row.filter({ hasNotText: /Sin asociar/i });
    } else {
      row = row.filter({ hasText: /Sin asociar/i });
    }
    const target = row.first();
    const n = await row.count().catch(() => 0);
    if (!(await target.isVisible({ timeout: 5000 }).catch(() => false))) {
      // fallback: primera fila con el folio
      const fallback = page.locator('table tbody tr').filter({ hasText: String(factura) }).first();
      if (!(await fallback.isVisible({ timeout: 2000 }).catch(() => false))) {
        return { found: false, hasContab: false, n, url: page.url() };
      }
      const hasContabFb = (await fallback.locator('button[title*="Contabilizar" i]').count()) > 0;
      return {
        found: true,
        hasContab: hasContabFb,
        n,
        text: ((await fallback.innerText()) || '').replace(/\s+/g, ' ').slice(0, 200),
        via: 'fallback',
      };
    }
    const hasContab = (await target.locator('button[title*="Contabilizar" i]').count()) > 0
      || (await target.getByRole('button', { name: /Contabilizar/i }).count()) > 0;
    return {
      found: true,
      hasContab,
      n,
      text: ((await target.innerText()) || '').replace(/\s+/g, ' ').slice(0, 200),
    };
  };

  let sinOk = false;
  let conOk = false;
  let detail26 = '';
  if (!sinAsocApi || !conAsocApi) {
    detail26 = `API sin par usable: sinAsoc=${Boolean(sinAsocApi)} conAsoc=${Boolean(conAsocApi)} total=${lista.length}`;
  } else {
    const sinUi = await rowHasContabilizar(sinAsocApi.factura, { expectAsoc: false });
    await page.screenshot({ path: 'qa-results/pw-26-sin-asoc.png', fullPage: true }).catch(() => {});
    const conUi = await rowHasContabilizar(conAsocApi.factura, { expectAsoc: true });
    await page.screenshot({ path: 'qa-results/pw-26-con-asoc.png', fullPage: true }).catch(() => {});
    sinOk = sinUi.found && sinUi.hasContab === false;
    conOk = conUi.found && conUi.hasContab === true;
    detail26 = [
      `sinAsoc factura=${sinAsocApi.factura} fecha=${sinAsocApi.fecha} found=${sinUi.found} n=${sinUi.n} contabilizar=${sinUi.hasContab} (esp. false)`,
      `conAsoc factura=${conAsocApi.factura} oc/pf=${conAsocApi.ocNumero || conAsocApi.proformaNumero || conAsocApi.ocId} found=${conUi.found} n=${conUi.n} contabilizar=${conUi.hasContab} (esp. true)`,
    ].join(' · ');
  }
  push(26, sinOk && conOk, detail26 || 'sin detalle');
  await page.screenshot({ path: 'qa-results/pw-26-libro-compras.png', fullPage: true }).catch(() => {});

  // ── #28 (parcial): Libro de guías ──────────────────────────────────────────
  if (page.url().includes('/login')) await login();
  await page.goto(`${FRONT}/insumos/guias-recibidas`);
  await page.waitForTimeout(1500);
  await dismissPeriodo();
  if (page.url().includes('/login')) {
    await login();
    await page.goto(`${FRONT}/insumos/guias-recibidas`);
    await page.waitForTimeout(1200);
  }
  const guiasTxt = ((await page.locator('body').innerText().catch(() => '')) || '');
  const mencionaRecepcion = /Recepcionar|Asociar|Libro de guías|guía|Guia/i.test(guiasTxt)
    && !/Iniciar sesión/i.test(guiasTxt);
  push(
    28,
    mencionaRecepcion,
    mencionaRecepcion
      ? 'UI Libro de guías OK. Nota: reunión 03/11 [01:20:51] dice tipar/elegir del maestro (no calce ciego por código XML)'
      : 'No se cargó Libro de guías',
  );
  await page.screenshot({ path: 'qa-results/pw-28-guias.png', fullPage: true }).catch(() => {});

  push(
    27,
    null,
    'SKIP demo UI: validado por transcripción [21:32]-[21:47] y código ultimaGuia (ver informe)',
  );

  return {
    ok: results.filter((r) => r.id !== 27).every((r) => r.ok),
    results,
  };
};
