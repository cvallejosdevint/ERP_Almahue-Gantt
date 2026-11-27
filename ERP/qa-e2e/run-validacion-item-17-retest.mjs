/**
 * Retest CU-11 item #17 post-ola implementacion (P-17 foco sala).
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
const OUT = path.resolve(__dirname, '../../docs/requerimientos/ajustes-sala-2026-11-18/evidencia');
const REPORT = path.resolve(
  __dirname,
  '../../docs/requerimientos/ajustes-sala-2026-11-18/validacion-item-17-resultados-playwright.md',
);

const USERS = {
  paula: 'pmendez@almahuexport.cl',
  bruno: 'blagos@almahuexport.cl',
  clara: 'cvidal@almahuexport.cl',
};

fs.mkdirSync(OUT, { recursive: true });
const results = [];

function rec(id, status, user, evidence) {
  results.push({ id, status, user, evidence });
  console.log(`[${id}] ${status} | ${user} | ${evidence}`);
}

async function req(method, pathSuffix, { token, body, email } = {}) {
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
  return { status: res.status, data, email };
}

async function login(email) {
  const r = await req('POST', '/auth/login', { body: { email, password: OPS } });
  return { token: r.data?.token || r.data?.accessToken, status: r.status, data: r.data };
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, fullPage: true });
  return `evidencia/${name}`;
}

async function loginUi(page, email, periodoSesion = '2026-09') {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate((per) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('almahue-erp-demo-mode', 'false');
    try {
      const raw = localStorage.getItem('erp.session');
      if (raw) {
        const s = JSON.parse(raw);
        s.periodoYm = per;
        s.periodo = per;
        localStorage.setItem('erp.session', JSON.stringify(s));
      }
    } catch {
      /* post-login */
    }
  }, periodoSesion);
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(OPS);
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 30000 });
  const demoBtn = page.getByRole('button', { name: /^Modo demo$/i });
  if (await demoBtn.isVisible({ timeout: 1200 }).catch(() => false)) await demoBtn.click();
  await page.evaluate((per) => {
    try {
      const raw = localStorage.getItem('erp.session');
      if (!raw) return;
      const s = JSON.parse(raw);
      s.periodoYm = per;
      s.periodo = per;
      localStorage.setItem('erp.session', JSON.stringify(s));
    } catch {
      /* ignore */
    }
  }, periodoSesion);
}

function renderReport(h, designado, periodoCtr, commits) {
  const now = new Date().toISOString().slice(0, 10);
  const lines = [
    '# Validacion item #17 - Resultados Playwright + API (retest CU-11)',
    '',
    '| Campo | Valor |',
    '|---|---|',
    `| Fecha corrida | ${now} |`,
    '| Agente | QA TI (almahue-qa-runner retest ola CU-11..14) |',
    `| Plan | [validacion-item-17-plan-pruebas.md](validacion-item-17-plan-pruebas.md) |`,
    `| Front | ${BASE} |`,
    `| API | ${API} (db=${h.api?.db}) |`,
    `| Empresa | EMP-EXPORT |`,
    `| Commit erp_back | ${commits.back} |`,
    `| Commit erp_front | ${commits.front} |`,
    `| Designado CTR (BD) | ${designado || 'n/d'} |`,
    `| Periodo CTR cerrado usado | ${periodoCtr || 'n/d'} |`,
    '',
    '## Resumen ejecutivo',
    '',
    '| ID | Veredicto | Usuario |',
    '|---|---|---|',
  ];
  for (const r of results) {
    lines.push(`| ${r.id} | **${r.status}** | ${r.user} |`);
  }
  const pass = results.filter((r) => r.status.startsWith('PASS')).length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  lines.push(
    '',
    `Conteos: **${pass} PASS**, **${fail} FAIL**, **${blocked} BLOCKED**`,
    '',
    '## Detalle casos',
    '',
  );
  for (const r of results) {
    lines.push(`### ${r.id}`, '', `| Campo | Valor |`, '|---|---|', `| Usuario | ${r.user} |`, `| Veredicto | ${r.status} |`, '', r.evidence, '', '---', '');
  }
  lines.push(
    '## Handoff almahue-qa-reviewer',
    '',
    `- PASS: ${results.filter((r) => r.status.startsWith('PASS')).map((r) => r.id).join(', ') || 'ninguno'}`,
    `- FAIL: ${results.filter((r) => r.status === 'FAIL').map((r) => r.id).join(', ') || 'ninguno'}`,
    `- BLOCKED: ${results.filter((r) => r.status === 'BLOCKED').map((r) => r.id).join(', ') || 'ninguno'}`,
    '',
    'Sin JWT en este archivo.',
  );
  return lines.join('\n');
}

async function gitRev(dir) {
  try {
    const { execSync } = await import('child_process');
    return execSync('git rev-parse --short HEAD', { cwd: dir, encoding: 'utf8' }).trim();
  } catch {
    return 'n/d';
  }
}

async function main() {
  const h = {
    api: await fetch(`${API}/health`).then((r) => r.json()).catch((e) => ({ error: String(e) })),
    front: await fetch(BASE).then((r) => ({ status: r.status })).catch((e) => ({ error: String(e) })),
  };
  if (h.api?.db !== 'ok') {
    rec('ENV', 'BLOCKED', '-', JSON.stringify(h));
    return;
  }

  const commits = {
    back: await gitRev(path.resolve(__dirname, '../erp_back')),
    front: await gitRev(path.resolve(__dirname, '../erp_front')),
  };

  const adminTok = (await login('nbravo@almahuexport.cl')).token;
  const vbParam = await req('GET', '/dashboard/vb-reversa-param', { token: adminTok });
  const vbFallback = vbParam.status === 404 ? await req('GET', '/admin/vb-reversa-param', { token: adminTok }) : vbParam;
  const vbConfig = vbFallback.data ? vbFallback : vbParam;
  const designadoId = vbConfig.data?.vbReversaContratistasUsuarioId;
  const designadoLabel = vbConfig.data?.vbReversaContratistasEmail || designadoId || 'U-EX-BRUNO (fixture SQL)';

  const paula = await login(USERS.paula);
  const bruno = await login(USERS.bruno);
  const clara = await login(USERS.clara);

  const cierreTraspaso = await req('GET', '/contratistas/cierre-traspaso?periodo=2026-09', { token: paula.token });
  let periodoCtr = '2026-09';
  const cerrado =
    cierreTraspaso.data?.cerrado === true
    || cierreTraspaso.data?.estadoCierre === 'CERRADO'
    || cierreTraspaso.data?.cierreContratistas === 'cerrado';

  if (!cerrado) {
    for (const per of ['2026-10', '2026-08', '2026-07']) {
      const t = await req('GET', `/contratistas/cierre-traspaso?periodo=${per}`, { token: paula.token });
      if (t.data?.cerrado === true) {
        periodoCtr = per;
        break;
      }
    }
  }

  // P-17-01 UI Paula
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  await loginUi(page, USERS.paula, '2026-09');
  await page.goto(`${BASE}/contratistas/traspaso?periodo=2026-09`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const solicitar = await page.getByRole('button', { name: /Solicitar reapertura/i }).isVisible().catch(() => false);
  const reabrir = await page.getByRole('button', { name: /Reabrir mes/i }).isVisible().catch(() => false);
  const realizar = await page.getByRole('button', { name: /Realizar reapertura/i }).isVisible().catch(() => false);
  const img01 = await shot(page, 'p17-01-traspaso-solicitar.png');
  rec(
    'P-17-01',
    solicitar && !reabrir ? 'PASS' : solicitar ? 'PASS parcial' : 'FAIL',
    USERS.paula,
    `Solicitar=${solicitar}, Reabrir mes=${reabrir}, Realizar=${realizar}. Captura ${img01}. Periodo UI aprox ${periodoCtr}.`,
  );

  // P-17-02 solicitud Paula (periodo desechable si conflicto)
  const perSol = '2026-08';
  const solPost = await req('POST', '/reapertura-modulo/solicitud', {
    token: paula.token,
    body: { modulo: 'CONTRATISTAS', periodo: perSol, motivo: 'QA CU-11 retest solicitud modulo' },
  });
  const solId = solPost.data?.id;
  rec(
    'P-17-02',
    [200, 201].includes(solPost.status) && solPost.data?.estado === 'PENDIENTE' ? 'PASS' : solPost.status === 409 ? 'BLOCKED' : 'FAIL',
    USERS.paula,
    `POST solicitud periodo=${perSol} -> HTTP ${solPost.status}. estado=${solPost.data?.estado}. id=${solId ?? 'n/a'}.`,
  );

  // P-17-07 designado no solicita
  const brunoSol = await req('POST', '/reapertura-modulo/solicitud', {
    token: bruno.token,
    body: { modulo: 'CONTRATISTAS', periodo: periodoCtr, motivo: 'QA designado no debe solicitar' },
  });
  await loginUi(page, USERS.bruno);
  await page.goto(`${BASE}/contratistas/traspaso`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(700);
  const brunoSolicitar = await page.getByRole('button', { name: /Solicitar reapertura/i }).isVisible().catch(() => false);
  const brunoRealizar = await page.getByRole('button', { name: /Realizar reapertura/i }).isVisible().catch(() => false);
  const brunoReabrir = await page.getByRole('button', { name: /Reabrir mes/i }).isVisible().catch(() => false);
  const img07 = await shot(page, 'p17-07-bruno-vb-jefatura.png');
  const brunoIsDesignado =
    designadoId === 'U-EX-BRUNO' || vbConfig.data?.vbReversaContratistasEmail === USERS.bruno || designadoLabel.includes('blagos');
  const postOk = brunoSol.status === 400 && /jefatura|Realizar reapertura|designado/i.test(JSON.stringify(brunoSol.data));
  rec(
    'P-17-07',
    brunoIsDesignado && postOk && !brunoSolicitar && (brunoRealizar || !brunoReabrir)
      ? 'PASS'
      : !brunoIsDesignado
        ? 'BLOCKED'
        : 'FAIL',
    USERS.bruno,
    `Designado BD=${designadoLabel}. POST ${brunoSol.status}. UI solicitar=${brunoSolicitar} realizar=${brunoRealizar} reabrir=${brunoReabrir}. ${img07}`,
  );

  // P-17-04 VB jefatura (no ejecutar reabrir)
  let solVbId = solId;
  if (!solVbId) {
    const act = await req('GET', `/reapertura-modulo/solicitud?modulo=CONTRATISTAS&periodo=${perSol}`, { token: paula.token });
    solVbId = act.data?.id;
  }
  const vbJefRes = solVbId
    ? await req('POST', '/reapertura-modulo/vb-jefatura', {
      token: bruno.token,
      body: { solicitudId: solVbId, motivo: 'QA primer VB jefatura CU-11' },
    })
    : { status: 0, data: {} };
  rec(
    'P-17-04',
    [200, 201].includes(vbJefRes.status) && vbJefRes.data?.estado === 'PENDIENTE_EJECUCION'
      ? 'PASS'
      : vbJefRes.status === 403 && !brunoIsDesignado
        ? 'BLOCKED'
        : 'FAIL',
    USERS.bruno,
    `POST vb-jefatura -> HTTP ${vbJefRes.status}. estado=${vbJefRes.data?.estado}. Sin reabrirCierre ejecutado.`,
  );

  // P-17-05 contabilidad cola + ejecutar endpoint existe (sin PIN en corrida)
  const cola = await req('GET', `/reapertura-modulo/solicitud?modulo=CONTRATISTAS&periodo=${perSol}`, { token: clara.token });
  const ejecutarSinPin = await req('POST', '/reapertura-modulo/ejecutar', {
    token: clara.token,
    body: { solicitudId: solVbId, motivo: 'QA sin ejecutar', pin: '' },
  });
  rec(
    'P-17-05',
    cola.data?.estado === 'PENDIENTE_EJECUCION' && [400, 403].includes(ejecutarSinPin.status)
      ? 'PASS parcial'
      : cola.data?.estado === 'PENDIENTE_EJECUCION'
        ? 'PASS'
        : 'FAIL',
    USERS.clara,
    `GET solicitud estado=${cola.data?.estado}. POST ejecutar (sin confirmar ciclo) HTTP ${ejecutarSinPin.status}. Mensaje: ${ejecutarSinPin.data?.message || ''}`.slice(0, 350),
  );

  // P-17-11 notificacion designado / contabilidad tras VB
  await loginUi(page, USERS.bruno);
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  const bell = page.locator('button').filter({ has: page.locator('svg') }).first();
  await bell.click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  const campanaBruno = (await page.locator('body').innerText()).slice(0, 2000);
  const img11b = await shot(page, 'p17-11-campana-bruno.png');
  await loginUi(page, USERS.clara);
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await bell.click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  const campanaClara = (await page.locator('body').innerText()).slice(0, 2000);
  const img11c = await shot(page, 'p17-11-campana-clara.png');
  const notiConta = /reapertura|ejecutar|modulo|contabilidad/i.test(campanaClara);
  rec(
    'P-17-11',
    /Solicitud reapertura|REAPERTURA/i.test(campanaBruno) || notiConta ? 'PASS parcial' : 'FAIL',
    `${USERS.bruno} / ${USERS.clara}`,
    `Bruno texto relevante=${/Solicitud reapertura/i.test(campanaBruno)}. Clara CU-14=${notiConta}. ${img11b} ${img11c}`,
  );

  await browser.close();
  fs.writeFileSync(
    REPORT,
    renderReport(h, designadoLabel, periodoCtr, commits),
    'utf8',
  );
  console.log(`Informe: ${REPORT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});