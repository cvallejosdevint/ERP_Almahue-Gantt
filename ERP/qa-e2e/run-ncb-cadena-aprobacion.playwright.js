/**
 * Suite NCB cadena (Playwright · recibe `page`).
 * MCP: plugin-playwright → browser_run_code_unsafe con filename
 *   ERP/qa-e2e/run-ncb-cadena-aprobacion.mcp.playwright.js
 * CLI: node run-ncb-cadena-aprobacion.playwright.mjs
 */
module.exports = async function runNcbCadenaAprobacion(page, opts = {}) {
  const BASE = opts.base || process.env.ERP_BASE_URL || 'http://localhost:5174';
  const USE_DEMO = opts.demo === true || process.env.DEMO === '1';
  const NAV_WAIT = USE_DEMO ? 'networkidle' : 'domcontentloaded';
  const PIN = '4821';
  const STAMP = opts.stamp || new Date().toISOString().slice(0, 10);

  const USERS = {
    luis: { email: 'lherrera@almahue.cl', pass: 'demo123', label: 'Luis Herrera (GRP-1)' },
    jorge: { email: 'jsanchez@almahue.cl', pass: 'demo123', label: 'Jorge Sanchez (GRP-2)' },
    maria: { email: 'mgonzalez@almahue.cl', pass: 'demo123', label: 'Maria Gonzalez' },
    claudia: { email: 'cvargas@almahue.cl', pass: 'demo123', label: 'Claudia Vargas' },
    admin: { email: 'admin@almahue.local', pass: 'Admin123!', label: 'Admin Almahue' },
  };

  const PREVIEW_MONTOS = [
    750_000,
    999_999,
    1_000_000,
    1_500_000,
    2_000_000,
    2_000_001,
    4_500_000,
    5_000_000,
    5_500_000,
    6_500_000,
  ];

  const FLUJOS = [
    { id: 'NCB-F01', solicitante: 'luis', monto: 1_000_000, expectChain: [/Jorge/i], firmaOrden: ['jorge'] },
    { id: 'NCB-F02', solicitante: 'luis', monto: 2_000_000, expectChain: [/Jorge/i], firmaOrden: ['jorge'] },
    { id: 'NCB-F03', solicitante: 'luis', monto: 5_000_000, expectChain: [/Jorge/i, /Claudia/i], firmaOrden: ['jorge', 'claudia'] },
    { id: 'NCB-F04', solicitante: 'jorge', monto: 2_500_000, expectChain: [/Jorge/i, /Admin/i], firmaOrden: ['jorge', 'admin'] },
  ];

  /** @type {{id:string,result:'PASS'|'FAIL'|'BLOCKED',detalle:string}[]} */
  const results = [];

  const record = (id, result, detalle) => {
    results.push({ id, result, detalle });
    if (opts.log !== false) console.log(`[${result}] ${id}: ${detalle}`);
    opts.onRecord?.({ id, result, detalle });
  };

  async function ensureSessionPrefs() {
    await page.evaluate((demo) => {
      localStorage.setItem('almahue-erp-demo-mode', demo ? 'true' : 'false');
      localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
    }, USE_DEMO);
  }

  async function dismissBlockingModals() {
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(150);
    }
    const continuar = page.getByRole('button', { name: /Continuar trabajando|Continuar|Aceptar/i });
    if (await continuar.count()) {
      await continuar.first().click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(300);
    }
  }

  async function logout() {
    await ensureSessionPrefs();
    await page.evaluate(() => localStorage.removeItem('erp.session'));
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
    await page.locator('input[name="email"]').waitFor({ timeout: 15000 });
  }

  async function login(userKey) {
    const u = USERS[userKey];
    await logout();
    await ensureSessionPrefs();
    await page.locator('input[name="email"]').fill(u.email);
    await page.locator('input[name="password"]').fill(u.pass);
    await page.getByRole('button', { name: 'Entrar con clave' }).click();
    await page.waitForTimeout(1500);
    if (page.url().includes('/login')) {
      const hint = await page.locator('body').innerText();
      throw new Error(`Login fallo ${u.email} (${hint.slice(0, 80)})`);
    }
    await dismissBlockingModals();
  }

  async function preflightAuth() {
    const ok = {};
    for (const key of Object.keys(USERS)) {
      try {
        await login(key);
        ok[key] = true;
        record(`AUTH-${key}`, 'PASS', USERS[key].email);
      } catch (e) {
        ok[key] = false;
        record(`AUTH-${key}`, 'FAIL', String(e));
      }
    }
    return ok;
  }

  async function ensurePinPerfil(userKey) {
    const u = USERS[userKey];
    await page.goto(`${BASE}/perfil`, { waitUntil: NAV_WAIT });
    const pinSection = page.getByText('PIN de aprobación', { exact: false });
    if (!(await pinSection.count())) {
      record(`PIN-${userKey}`, 'BLOCKED', `${u.label} sin seccion PIN (rol sin aprobarConPin)`);
      return;
    }
    const inputs = page.locator('input[type="password"]');
    const n = await inputs.count();
    if (n < 1) return;
    await inputs.nth(0).fill(PIN);
    if (n > 1) await inputs.nth(1).fill(PIN);
    const clave = page.getByLabel(/clave actual|contraseña actual/i);
    if (await clave.count()) await clave.fill(u.pass);
    const btn = page.getByRole('button', { name: /Guardar PIN|Registrar PIN/i });
    if (await btn.count()) {
      await btn.click();
      await page.waitForTimeout(800);
    }
    record(`PIN-${userKey}`, 'PASS', `PIN ${PIN} vía Mi Perfil`);
  }

  async function readCadenaText() {
    const panel = page.locator('h3:has-text("Cadena de aprobacion"), h3:has-text("Cadena de aprobación")').first();
    if (!(await panel.count())) return '';
    const box = panel.locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
    return (await box.innerText()).replace(/\s+/g, ' ');
  }

  async function previewMonto(monto) {
    await page.getByPlaceholder('Ej. GD-2026-0046').fill(`PREVIEW-${monto}`);
    const precio = page.locator('label').filter({ hasText: 'Precio' }).first().locator('xpath=following::input[1]');
    await precio.fill(String(monto));
    await page.waitForTimeout(900);
    return readCadenaText();
  }

  async function abrirModalGastoDirecto() {
    await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: NAV_WAIT });
    await page.getByRole('button', { name: /Nota de gasto directo/i }).click();
    await page.getByRole('heading', { name: /Nueva nota de gasto directo/i }).waitFor({ timeout: 10000 });
  }

  async function elegirProveedor() {
    const trigger = page.getByRole('button', { name: /Buscar en el maestro de proveedores/i }).first();
    await trigger.waitFor({ state: 'visible', timeout: 15000 });
    await trigger.click();
    await page.getByPlaceholder('Escribe para filtrar…').waitFor({ timeout: 8000 });
    const opt = page.getByRole('option').first();
    await opt.waitFor({ timeout: 8000 });
    await opt.click();
    await page.waitForTimeout(400);
  }

  async function elegirCuenta() {
    const field = page.locator('label').filter({ hasText: 'Cuenta' }).first();
    const trigger = field.locator('xpath=following::button[1]');
    await trigger.waitFor({ state: 'visible', timeout: 15000 });
    const label = (await trigger.innerText()).trim();
    if (/^Seleccionar cuenta/i.test(label)) {
      await trigger.click();
      await page.getByRole('option').first().waitFor({ timeout: 8000 });
      await page.getByRole('option').first().click();
      await page.waitForTimeout(300);
    }
  }

  async function crearNotaDirecta(codigo, monto) {
    await abrirModalGastoDirecto();
    await page.getByPlaceholder('Ej. GD-2026-0046').fill(codigo);
    await elegirProveedor();
    await elegirCuenta();
    const precio = page.locator('label').filter({ hasText: 'Precio' }).first().locator('xpath=following::input[1]');
    await precio.fill(String(monto));
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Guardar borrador' }).click();
    await page.getByText(codigo, { exact: false }).first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(400);
  }

  async function enviarNotaEnLista(codigo) {
    if (!page.url().includes('/compras/notas-cobro')) {
      await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: NAV_WAIT });
    }
    const row = page.locator('tr').filter({ hasText: codigo }).first();
    await row.waitFor({ timeout: 10000 });
    await row.getByLabel(/Enviar a aprobacion/i).click();
    await page.waitForTimeout(1500);
  }

  async function aprobarNotaEnLista(codigo) {
    await dismissBlockingModals();
    if (!page.url().includes('/compras/notas-cobro')) {
      await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: NAV_WAIT });
    }
    await dismissBlockingModals();
    const row = page.locator('tr').filter({ hasText: codigo }).first();
    await row.getByLabel('Aprobar con PIN').click();
    await page.waitForTimeout(400);
    await page.locator('input[type="password"]').first().fill(PIN);
    await page.getByRole('button', { name: 'Aprobar y contabilizar' }).click();
    await page.getByRole('button', { name: 'Aprobar y contabilizar' }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(600);
  }

  async function estadoNota(codigo) {
    await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: NAV_WAIT });
    const row = page.locator('tr').filter({ hasText: codigo }).first();
    await row.waitFor({ timeout: 15000 });
    return (await row.innerText()).replace(/\s+/g, ' ');
  }

  async function abrirModalEmbarcador() {
    await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: NAV_WAIT });
    await page.getByRole('button', { name: /Nota de embarcador/i }).click();
    await page.getByRole('heading', { name: /Nueva nota de embarcador/i }).waitFor({ timeout: 10000 });
  }

  async function buscarEnBandeja(codigo) {
    await page.goto(`${BASE}/compras/aprobaciones`, { waitUntil: NAV_WAIT });
    await page.reload({ waitUntil: NAV_WAIT });
    await dismissBlockingModals();
    const periodoTodos = page.getByLabel('Todos', { exact: true });
    if (await periodoTodos.count()) {
      if (!(await periodoTodos.isChecked())) {
        await periodoTodos.check();
        await page.waitForTimeout(400);
      }
    }
    await page.getByText(/Aprobaciones Compras|Cargando/i).first().waitFor({ timeout: 15000 });
    const search = page.getByPlaceholder('Buscar OC, proveedor, solicitante o jefe…');
    if (await search.count()) {
      await search.fill(codigo);
      await page.waitForTimeout(1200);
    }
  }

  function locatorFilaBandeja(codigo) {
    return page.locator('tr').filter({ hasText: codigo }).first();
  }

  async function rechazarNotaEnBandeja(codigo, motivo) {
    await buscarEnBandeja(codigo);
    const row = locatorFilaBandeja(codigo);
    await row.waitFor({ timeout: 20000 });
    await row.getByLabel('Rechazar').click({ timeout: 8000 }).catch(async () => {
      await row.click();
      await page.getByRole('button', { name: 'Rechazar' }).first().click();
    });
    await page.getByRole('heading', { name: /Rechazar nota de cobro/i }).waitFor({ timeout: 10000 });
    await page.getByPlaceholder(/rechaza esta OC/i).fill(motivo);
    const decisionModal = page
      .getByRole('heading', { name: /Rechazar nota de cobro/i })
      .locator('xpath=ancestor::div[contains(@class,"fixed")][1]');
    const pinNumeric = decisionModal.locator('input[inputmode="numeric"]');
    if (await pinNumeric.count()) {
      await pinNumeric.first().fill(PIN);
    }
    await decisionModal.getByRole('button', { name: 'Rechazar', exact: true }).click();
    await page.waitForTimeout(1800);
  }

  async function abrirBandejaDetalle(codigo) {
    await buscarEnBandeja(codigo);
    const row = locatorFilaBandeja(codigo);
    await row.waitFor({ timeout: 20000 });
    await row.click();
    await page.getByRole('heading', { name: /Aprobación ·/ }).waitFor({ timeout: 10000 });
    await page.waitForTimeout(500);
  }

  async function readBandejaModalText() {
    const head = page.getByRole('heading', { name: /Aprobación ·/ }).first();
    const box = head.locator('xpath=ancestor::div[contains(@class,"fixed")][1]');
    return (await box.innerText()).replace(/\s+/g, ' ');
  }

  const matchersOk = (text, patterns) => patterns.every((rx) => rx.test(text));

  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await ensureSessionPrefs();
  await page.reload({ waitUntil: 'domcontentloaded' });
  const toggle = page.getByRole('button', { name: /Modo demo|Modo real/i });
  if (await toggle.count()) {
    const t = await toggle.innerText();
    const wantDemo = USE_DEMO;
    const onDemo = /Modo demo/i.test(t);
    if (wantDemo && !onDemo) await toggle.click();
    if (!wantDemo && onDemo) await toggle.click();
    await page.waitForTimeout(400);
  }

  record('PRE', 'PASS', `Base ${BASE} demo=${USE_DEMO} · ${USE_DEMO ? 'mock' : 'API+BD'} · Playwright`);

  const authOk = await preflightAuth();
  const operadoresOk = authOk.luis && authOk.maria && authOk.jorge && authOk.claudia;
  if (!operadoresOk) {
    record('PRE-SEED', 'BLOCKED', 'Faltan usuarios en BD. npm run seed:ncb-cadena-qa en erp_back.');
  }

  for (const key of ['maria', 'jorge', 'claudia', 'admin']) {
    if (!authOk[key]) continue;
    try {
      await login(key);
      await ensurePinPerfil(key);
    } catch (e) {
      record(`PIN-${key}`, 'FAIL', String(e));
    }
  }

  const solicitantePreview = authOk.luis ? 'luis' : authOk.admin ? 'admin' : null;
  if (!solicitantePreview) {
    record('NCB-PREVIEW', 'BLOCKED', 'Sin Luis ni Admin para preview');
  } else {
    await login(solicitantePreview);
    await abrirModalGastoDirecto();
    await elegirProveedor();
    await elegirCuenta();
    for (const m of PREVIEW_MONTOS) {
      const id = `NCB-P-${m}`;
      try {
        const txt = await previewMonto(m);
        const ok =
          txt.length > 20
          && !/sin grupo|no pertenece a un grupo/i.test(txt)
          && /PASO|Paso|Jorge|María|Claudia|Admin/i.test(txt);
        record(id, ok ? 'PASS' : 'FAIL', txt.slice(0, 220) || '(vacío)');
      } catch (e) {
        record(id, 'FAIL', String(e));
      }
    }
  }

  if (!operadoresOk) {
    record('NCB-FLUJOS', 'BLOCKED', 'Flujos omitidos (sembrar operadores).');
    record('NCB-R01', 'BLOCKED', 'Sin operadores.');
    record('NCB-BAND-00', 'BLOCKED', 'Sin operadores.');
    record('NCB-BAND-01', 'BLOCKED', 'Sin operadores.');
    record('NCB-EMB-01', 'BLOCKED', 'Sin operadores.');
  } else {
    // Extensión (rechazo, bandeja, embarcador) antes de los flujos multi-paso
    const codRech = `QA-NCB-RECH-${STAMP}`;
    try {
      await login('luis');
      await crearNotaDirecta(codRech, 1_000_000);
      await enviarNotaEnLista(codRech);
      await login('jorge');
      await rechazarNotaEnBandeja(codRech, 'Motivo QA rechazo bandeja Compras');
      await login('luis');
      const txtRech = await estadoNota(codRech);
      record('NCB-R01', /Borrador/i.test(txtRech) ? 'PASS' : 'FAIL', txtRech.slice(0, 140));
    } catch (e) {
      record('NCB-R01', 'FAIL', String(e));
    }

    const codBand = `QA-NCB-BAND-${STAMP}`;
    try {
      await login('luis');
      await crearNotaDirecta(codBand, 1_500_000);
      await enviarNotaEnLista(codBand);
      await login('admin');
      await buscarEnBandeja(codBand);
      const filaBand = locatorFilaBandeja(codBand);
      const enBandeja = await filaBand.isVisible().catch(() => false);
      record(
        'NCB-BAND-00',
        enBandeja ? 'PASS' : 'FAIL',
        enBandeja ? 'Fila visible en /compras/aprobaciones (admin)' : 'No aparece en bandeja',
      );
    } catch (e) {
      record('NCB-BAND-00', 'FAIL', String(e));
    }

    try {
      await login('jorge');
      await abrirBandejaDetalle(codBand);
      const bandTxt = await readBandejaModalText();
      const bandCadena =
        /Aprobación/i.test(bandTxt) && /Jorge/i.test(bandTxt) && /gasto directo|nota de cobro/i.test(bandTxt);
      record('NCB-BAND-01', bandCadena ? 'PASS' : 'FAIL', bandTxt.slice(0, 260));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    } catch (e) {
      record('NCB-BAND-01', 'FAIL', String(e));
    }

    try {
      await login('luis');
      await abrirModalEmbarcador();
      await page.getByPlaceholder(/NCB-|GD-/i).first().fill(`QA-EMB-${STAMP}`);
      await elegirProveedor();
      await page.waitForTimeout(700);
      const embModal = page
        .getByRole('heading', { name: /Nueva nota de embarcador/i })
        .locator('xpath=ancestor::div[contains(@class,"fixed")][1]');
      const factRow = embModal.locator('div.max-h-56 table tbody tr').first();
      if (await factRow.count()) {
        await factRow.locator('input[type="checkbox"]').click({ force: true });
        await page.waitForTimeout(800);
      }
      const embCad = await readCadenaText();
      const embOk = embCad.length > 20 && !/sin grupo|Ingrese lineas o facturas/i.test(embCad);
      record(
        'NCB-EMB-01',
        embOk ? 'PASS' : 'FAIL',
        embCad.slice(0, 220) || (await factRow.count() ? '(cadena vacía)' : 'Sin facturas elegibles'),
      );
      await page.keyboard.press('Escape');
    } catch (e) {
      record('NCB-EMB-01', 'FAIL', String(e));
    }

    let seq = 0;
    for (const flujo of FLUJOS) {
      const codigo = `QA-NCB-${STAMP}-${++seq}-${flujo.monto}`;
      try {
        await login(flujo.solicitante);
        await crearNotaDirecta(codigo, flujo.monto);
        await enviarNotaEnLista(codigo);

        await page.goto(`${BASE}/compras/notas-cobro`, { waitUntil: NAV_WAIT });
        const rowDet = page.locator('tr').filter({ hasText: codigo }).first();
        await rowDet.getByRole('button', { name: 'Ver detalle' }).click();
        await page.waitForTimeout(800);
        const cadenaDet = await readCadenaText();
        record(`${flujo.id}-CADENA`, matchersOk(cadenaDet, flujo.expectChain) ? 'PASS' : 'FAIL', cadenaDet.slice(0, 240));
        await page.keyboard.press('Escape');
        await page.waitForTimeout(400);

        for (const firmante of flujo.firmaOrden) {
          await login(firmante);
          await aprobarNotaEnLista(codigo);
        }

        const txt = await estadoNota(codigo);
        record(flujo.id, /CONTABILIZADA|Contabilizada/i.test(txt) ? 'PASS' : 'FAIL', `Estado lista: ${txt.slice(0, 120)}`);
      } catch (e) {
        record(flujo.id, 'FAIL', String(e));
      }
    }
  }

  const pass = results.filter((x) => x.result === 'PASS').length;
  const fail = results.filter((x) => x.result === 'FAIL').length;
  const blocked = results.filter((x) => x.result === 'BLOCKED').length;

  return {
    stamp: STAMP,
    base: BASE,
    useDemo: USE_DEMO,
    runner: 'playwright',
    results,
    summary: { pass, fail, blocked },
  };
};