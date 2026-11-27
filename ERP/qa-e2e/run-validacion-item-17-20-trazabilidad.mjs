/**
 * Corrida integrada #17-#20 desde FRONT (Playwright) tras rebuild API.
 * Deja rastro en auditoria contratistas + informe con URLs directas.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const API = 'http://127.0.0.1:3001/api/v1';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const EMP = 'EMP-EXPORT';
const OPS = 'demo123';
const PIN = '4821';
const PERIODO = '2026-09';

const OUT = path.resolve(__dirname, '../../docs/requerimientos/ajustes-sala-2026-11-18/evidencia');
const DOC = path.resolve(
  __dirname,
  '../../docs/requerimientos/ajustes-sala-2026-11-18/validacion-trazabilidad-reapertura-2026-11-25.md',
);

const USERS = {
  paula: 'pmendez@almahuexport.cl',
  bruno: 'blagos@almahuexport.cl',
  clara: 'cvidal@almahuexport.cl',
  adminLocal: { email: 'admin@almahue.local', password: 'Admin123!' },
};

fs.mkdirSync(OUT, { recursive: true });

const trail = [];
function log(step, detail) {
  trail.push({ step, detail, at: new Date().toISOString() });
  console.log(`[${step}] ${detail}`);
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
    data = { _text: text.slice(0, 500) };
  }
  return { status: res.status, data };
}

async function login(email, password = OPS) {
  const r = await req('POST', '/auth/login', { body: { email, password } });
  return r.data?.token || r.data?.accessToken;
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, fullPage: true });
  return `evidencia/${name}`;
}

async function cerrarOverlays(page) {
  for (let i = 0; i < 4; i++) {
    const overlay = page.locator('.fixed.inset-0');
    if (!(await overlay.isVisible().catch(() => false))) break;
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const cerrar = page.getByRole('button', { name: /Cerrar|Cancelar|Omitir|Continuar|Aceptar/i }).first();
    if (await cerrar.isVisible().catch(() => false)) {
      await cerrar.click().catch(() => {});
      await page.waitForTimeout(400);
    }
  }
}

async function loginUi(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('almahue-erp-demo-mode', 'false');
  });
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(OPS);
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 45000 });
  const demoBtn = page.getByRole('button', { name: /^Modo demo$/i });
  if (await demoBtn.isVisible({ timeout: 1500 }).catch(() => false)) await demoBtn.click();
  await cerrarOverlays(page);
}

function renderDoc(cierreId, linkRows) {
  const lines = [
    '# Trazabilidad reapertura CU-11 / CU-14 (corrida front)',
    '',
    `Fecha: ${new Date().toISOString().slice(0, 19)} (local)`,
    'Build API: dist tras `npm run build` en erp_back. Front: Vite :5174 (dev, HMR con fixes UI).',
    `Empresa: ${EMP} · Periodo modulo / solicitud: **${PERIODO}**`,
    '',
    '## Enlaces para revisar en el ERP',
    '',
    '| Paso | URL |',
    '|---|---|',
    ...linkRows.map((l) => `| ${l.label} | ${l.url} |`),
    '',
    '## Rutas auditoria (submodulo Contratistas)',
    '',
    `- Listado: ${BASE}/contratistas/auditoria`,
    cierreId
      ? `- Cierre filtrado: ${BASE}/contratistas/auditoria?entidad=PERIODO&entidadId=${cierreId}`
      : '- Cierre filtrado: (sin cierreId capturado)',
    '',
    '## Cronologia corrida',
    '',
    '| # | Paso | Detalle |',
    '|---|---|---|',
  ];
  trail.forEach((t, i) => {
    lines.push(`| ${i + 1} | ${t.step} | ${t.detail.replace(/\|/g, '/')} |`);
  });
  lines.push(
    '',
    '## Capturas',
    '',
    ...linkRows.filter((l) => l.img).map((l) => `- **${l.label}:** ${l.img}`),
    '',
    '## Scripts relacionados',
    '',
    '- `ERP/qa-e2e/run-validacion-item-17-retest.mjs`',
    '- `ERP/qa-e2e/run-validacion-item-18-playwright.mjs`',
    '',
    'No incluye JWT.',
  );
  return lines.join('\n');
}

async function main() {
  const health = await fetch(`${API}/health`).then((r) => r.json()).catch(() => null);
  if (health?.db !== 'ok') {
    log('ENV', 'BLOCKED: API sin db=ok');
    process.exit(2);
  }
  log('ENV', `API db=ok · front ${BASE}`);

  const adminTok = await login(USERS.adminLocal.email, USERS.adminLocal.password);
  const claraMe = await req('GET', '/auth/me', { token: await login(USERS.clara) });
  const claraId = claraMe.data?.id || claraMe.data?.sub;
  if (claraId) {
    const vbPut = await req('PUT', '/vb-reversa-param', {
      token: adminTok,
      body: { vbReversaContabilidadUsuarioId: claraId },
    });
    log('SETUP', `Clara como 2º VB contabilidad HTTP ${vbPut.status}`);
  }

  let solActivas = await req(
    'GET',
    `/reapertura-modulo/solicitud?modulo=CONTRATISTAS&periodo=${PERIODO}`,
    { token: adminTok },
  );
  if (
    solActivas.data?.id &&
    ['PENDIENTE', 'VB_JEFATURA'].includes(solActivas.data?.estado)
  ) {
    const rej = await req('POST', '/reapertura-modulo/rechazar', {
      token: adminTok,
      body: { solicitudId: solActivas.data.id, motivo: 'QA corrida trazabilidad cleanup' },
    });
    log('CLEANUP', `Solicitud ${solActivas.data.id} rechazada HTTP ${rej.status}`);
    solActivas = await req(
      'GET',
      `/reapertura-modulo/solicitud?modulo=CONTRATISTAS&periodo=${PERIODO}`,
      { token: adminTok },
    );
  }

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();

  let cierreId = null;

  // --- Cadena CU-11 por API (misma BD que verá el front) ---
  let solId = solActivas.data?.id ?? null;
  let estadoSol = solActivas.data?.estado ?? null;

  if (!solId) {
    const paulaTok = await login(USERS.paula);
    const postSol = await req('POST', '/reapertura-modulo/solicitud', {
      token: paulaTok,
      body: {
        modulo: 'CONTRATISTAS',
        periodo: PERIODO,
        motivo: 'QA trazabilidad cadena CU-11',
      },
    });
    solId = postSol.data?.id;
    estadoSol = postSol.data?.estado;
    log('CU-11', `Paula solicitud HTTP ${postSol.status} id=${solId ?? 'n/a'}`);
  } else {
    log('CU-11', `Reusa solicitud activa ${solId} estado=${estadoSol}`);
  }

  const brunoTok = await login(USERS.bruno);
  if (solId && estadoSol === 'PENDIENTE') {
    const vb = await req('POST', '/reapertura-modulo/vb-jefatura', {
      token: brunoTok,
      body: { solicitudId: solId, motivo: 'QA VB jefatura trazabilidad' },
    });
    estadoSol = vb.data?.estado ?? estadoSol;
    log('CU-11', `Bruno vb-jefatura HTTP ${vb.status} estado=${estadoSol ?? 'n/a'}`);
  }

  const claraTok = await login(USERS.clara);
  let ex = { status: 0, data: null };
  if (solId && (estadoSol === 'PENDIENTE_EJECUCION' || estadoSol === 'VB_JEFATURA')) {
    ex = await req('POST', '/reapertura-modulo/ejecutar', {
      token: claraTok,
      body: { solicitudId: solId, motivo: 'QA ejecutar trazabilidad', pin: PIN },
    });
    log('CU-11/CU-14', `Clara ejecutar HTTP ${ex.status} estado=${ex.data?.estado ?? ex.data?.message ?? 'n/a'}`);
  } else if (estadoSol === 'EJECUTADA') {
    log('CU-11/CU-14', 'Solicitud ya EJECUTADA; UI/auditoria con ciclo existente');
  }

  const uiUser = estadoSol === 'EJECUTADA' ? USERS.clara : USERS.paula;
  // --- UI: mismas pantallas que revisará el cliente ---
  await loginUi(page, uiUser);
  await page.evaluate((per) => {
    try {
      const raw = localStorage.getItem('erp.session');
      if (!raw) return;
      const s = JSON.parse(raw);
      s.periodoYm = per;
      s.periodo = per;
      localStorage.setItem('erp.session', JSON.stringify(s));
    } catch { /* ignore */ }
  }, PERIODO);
  await page.goto(`${BASE}/contratistas/traspaso?periodo=${PERIODO}`, { waitUntil: 'networkidle' }).catch(() =>
    page.goto(`${BASE}/contratistas/traspaso?periodo=${PERIODO}`, { waitUntil: 'domcontentloaded' }),
  );
  await page.waitForTimeout(2500);
  await cerrarOverlays(page);
  const img01 = await shot(page, 'traz-01-traspaso-post-ejecutar.png');
  await page.getByText(/Ciclo reapertura/i).first().waitFor({ timeout: 12_000 }).catch(() => {});
  const btnSolicitar = await page.getByRole('button', { name: /Solicitar reapertura/i }).isVisible().catch(() => false);
  const cicloVis = await page.getByText(/Ciclo reapertura/i).first().isVisible().catch(() => false);
  log('UI', `Traspaso: solicitar visible=${btnSolicitar}, icono ciclo=${cicloVis}. ${img01}`);

  await loginUi(page, USERS.clara);
  await page.goto(`${BASE}/contratistas/traspaso?periodo=${PERIODO}`, { waitUntil: 'domcontentloaded' });
  await cerrarOverlays(page);
  const img04 = await shot(page, 'traz-04-clara-traspaso.png');

  const cierre = await req('GET', `/contratistas/traspaso-cierre/${PERIODO}`, { token: claraTok });
  cierreId = cierre.data?.id || cierre.data?.cierreId || null;
  const eventos = cierre.data?.eventosCicloReapertura?.length ?? 0;
  log('CU-14', `cierreId=${cierreId} · eventosCicloReapertura=${eventos} · moduloCerrado=${cierre.data?.cerrado}`);

  const auditUrl = cierreId
    ? `${BASE}/contratistas/auditoria?entidad=PERIODO&entidadId=${cierreId}`
    : `${BASE}/contratistas/auditoria`;
  await page.goto(auditUrl, { waitUntil: 'networkidle' }).catch(() =>
    page.goto(auditUrl, { waitUntil: 'domcontentloaded' }),
  );
  await page.waitForTimeout(2500);
  const auditText = await page.locator('main, [role="main"], body').first().innerText().catch(() => '');
  const veReabrir = /REABRIR|reabrir|Reapertura|reapertura|ciclo/i.test(auditText);
  const img05 = await shot(page, 'traz-05-auditoria-cierre.png');
  log('AUDITORIA', `URL ${auditUrl} · menciona reapertura=${veReabrir}`);

  await page.goto(`${BASE}/contratistas/traspaso?periodo=${PERIODO}`, { waitUntil: 'domcontentloaded' });
  const cicloLink = page.getByRole('link', { name: /Ciclo reapertura/i });
  if (await cicloLink.isVisible().catch(() => false)) {
    await cicloLink.click();
    await page.waitForTimeout(1200);
    const img06 = await shot(page, 'traz-06-auditoria-desde-icono.png');
    log('CU-14', `Icono ciclo > auditoria OK. ${img06}`);
  }

  await browser.close();

  const linkRows = [
    {
      label: 'Traspaso contratistas',
      url: `${BASE}/contratistas/traspaso?periodo=${PERIODO}`,
      img: img01,
    },
    { label: 'Auditoria cierre (query)', url: auditUrl, img: img05 },
    { label: 'Periodos contables', url: `${BASE}/contabilidad/periodos-contables` },
    {
      label: 'Insumos auditoria',
      url: `${BASE}/insumos/auditoria`,
    },
  ];

  fs.writeFileSync(DOC, renderDoc(cierreId, linkRows), 'utf8');
  console.log(`\nInforme trazabilidad: ${DOC}`);

  if (process.env.SKIP_TRAZ_SUB === '1') {
    log('SUBSCRIPT', 'omitido SKIP_TRAZ_SUB=1');
    return;
  }
  const scripts = [
    'run-validacion-item-17-retest.mjs',
    'run-validacion-item-18-playwright.mjs',
  ];
  for (const s of scripts) {
    log('SUBSCRIPT', s);
    await new Promise((resolve, reject) => {
      const p = spawn(process.execPath, [path.join(__dirname, s)], {
        stdio: 'inherit',
        env: process.env,
      });
      p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${s} exit ${code}`))));
    }).catch((e) => log('SUBSCRIPT_FAIL', String(e)));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});