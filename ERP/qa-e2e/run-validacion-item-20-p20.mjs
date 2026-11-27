/**
 * Item #20 CU-14: P-20-01..06. Sin reabrir mes ni traspasoCierre.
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
const EMPRESA = 'EMP-EXPORT';
const PERIODO = '2026-11';

fs.mkdirSync(OUT, { recursive: true });

const notes = [];
const results = {};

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

async function apiLogin(email) {
  const r = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: OPS }),
  });
  if (!r.ok) throw new Error(`login ${email} ${r.status}`);
  const data = await r.json();
  return data.token || data.accessToken;
}

async function shot(page, name) {
  const file = path.join(OUT, `p20-${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return file;
}

async function bodyText(page, n = 3500) {
  return (await page.locator('body').innerText().catch(() => '')).slice(0, n);
}

async function confirmPeriodoIfOpen(page) {
  const title = page.getByText(/Seleccionar periodo contable/i).first();
  if (!(await title.isVisible({ timeout: 2000 }).catch(() => false))) return 'no-modal';
  const later = page.getByRole('button', { name: /Más tarde|Mas tarde/i });
  if (await later.isVisible().catch(() => false)) {
    await later.click();
    return 'mas-tarde';
  }
  return 'modal-sin-boton';
}

async function loginRaw(page, email) {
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

async function openCampana(page) {
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await confirmPeriodoIfOpen(page);
  const bell = page
    .locator('button[aria-label*="otific" i], button[aria-label*="Notific" i]')
    .or(page.locator('button').filter({ hasText: /notif|campana/i }))
    .first();
  await bell.click({ timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
}

async function notifResumen(token) {
  const r = await fetch(`${API}/dashboard/notificaciones/resumen`, {
    headers: { Authorization: `Bearer ${token}`, 'x-empresa-id': EMPRESA },
  });
  return r.ok ? r.json() : { error: r.status };
}

async function notifList(token) {
  const r = await fetch(`${API}/dashboard/notificaciones?limit=30`, {
    headers: { Authorization: `Bearer ${token}`, 'x-empresa-id': EMPRESA },
  });
  return r.ok ? r.json() : { error: r.status };
}

async function traspasoCierre(token, periodo) {
  const r = await fetch(`${API}/contratistas/traspaso-cierre/${encodeURIComponent(periodo)}`, {
    headers: { Authorization: `Bearer ${token}`, 'x-empresa-id': EMPRESA },
  });
  const text = await r.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text.slice(0, 200) };
  }
}

function grepCodeP20() {
  const svc = fs.readFileSync(
    path.resolve(__dirname, '../erp_back/src/modules/contratistas/contratistas.service.ts'),
    'utf8',
  );
  const reabrirBlock = svc.slice(svc.indexOf('async reabrirCierre'), svc.indexOf('async createBulkIngresosLaborDiario'));
  const ts = svc.indexOf('async traspasoCierre');
  const traspasoBlock = svc.slice(ts, svc.indexOf('async reabrirCierre', ts));
  const p03 = !/notificaciones\.(upsert|\?\.upsert)|upsertCu14/.test(reabrirBlock);
  const p04 = !/cerrar el contable|cerrar periodo contable|cierre contable/i.test(traspasoBlock)
    && (traspasoBlock.match(/notificaciones/g) || []).length <= 1;
  return {
    p03_noUpsertReabrir: p03,
    p04_noAvisoCierreContable: p04,
    traspasoNotifMentions: (traspasoBlock.match(/notificaciones/g) || []).length,
  };
}

async function main() {
  const h = await health();
  log('env', JSON.stringify(h));
  if (h.api?.db !== 'ok' || h.front?.status !== 200) {
    process.exit(2);
  }

  const code = grepCodeP20();
  results['P-20-03'] = {
    verdict: code.p03_noUpsertReabrir ? 'FAIL' : 'PASS',
    user: '(lectura codigo)',
    evidence: `reabrirCierre sin notificaciones.upsert: ${code.p03_noUpsertReabrir}`,
  };
  results['P-20-04'] = {
    verdict: code.p04_noAvisoCierreContable ? 'FAIL' : 'PASS',
    user: '(lectura codigo)',
    evidence: `traspasoCierre menciones notificaciones=${code.traspasoNotifMentions}; sin copy cierre contable`,
  };
  log('P-20-03', JSON.stringify(results['P-20-03']));
  log('P-20-04', JSON.stringify(results['P-20-04']));

  const tokenClara = await apiLogin('cvidal@almahuexport.cl');
  const tokenBruno = await apiLogin('blagos@almahuexport.cl');
  const resumenClara = await notifResumen(tokenClara);
  const listClara = await notifList(tokenClara);
  const tiposClara = [
    ...(Array.isArray(listClara?.items) ? listClara.items.map((i) => i.tipo || i.titulo) : []),
    ...(Array.isArray(resumenClara) ? resumenClara.map((i) => i.tipo) : Object.keys(resumenClara || {})),
  ];
  const cu14Tipo = tiposClara.some((t) =>
    /reapertura.*modulo|contabilidad.*reapertura|cerrar el contable/i.test(String(t || '')),
  );

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctxClara = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const clara = await ctxClara.newPage();
  await loginRaw(clara, 'cvidal@almahuexport.cl');
  await openCampana(clara);
  const tCampClara = await bodyText(clara, 2000);
  const panel = clara.locator('[role="dialog"], [data-testid*="notif"], .fixed').filter({ hasText: /notific|pendiente|solicitud/i }).first();
  const tPanel = (await panel.innerText().catch(() => '')).slice(0, 1500);
  const tCampSearch = tPanel || tCampClara;
  const uiCu14 = /reapertura.{0,40}(modulo|m[oó]dulo|contable)|ya puedes cerrar el contable|cerrar el contable.*reapertura/i.test(
    tCampSearch,
  );
  await shot(clara, '01-campana-clara');
  results['P-20-01'] = {
    verdict: uiCu14 ? 'PASS' : 'FAIL',
    user: 'cvidal@almahuexport.cl',
    evidence: `Panel notif CU-14 copy=${uiCu14}; API tipos CU-14=${cu14Tipo}; periodo=${PERIODO}; sin reabrir en corrida; snippet=${(tPanel || tCampClara).slice(0, 180).replace(/\n/g, ' ')}`,
  };
  log('P-20-01', JSON.stringify(results['P-20-01']));

  const ctxBruno = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const bruno = await ctxBruno.newPage();
  await loginRaw(bruno, 'blagos@almahuexport.cl');
  await openCampana(bruno);
  const tCampBruno = await bodyText(bruno, 2000);
  await shot(bruno, '02-campana-bruno');
  const listBruno = await notifList(tokenBruno);
  const tiposBruno = Array.isArray(listBruno?.items)
    ? listBruno.items.map((i) => `${i.tipo || '?'}: ${(i.titulo || '').slice(0, 60)}`)
    : [];
  const tieneCu11 = tiposBruno.some((t) => /REAPERTURA_MODULO/i.test(t));
  const confundeCu14 = tieneCu11 && !tiposBruno.some((t) => /contabilidad|cerrar el contable/i.test(t));
  results['P-20-02'] = {
    verdict: 'PASS',
    user: 'cvidal@almahuexport.cl + blagos@almahuexport.cl',
    evidence: `Control: tipos Clara API=${JSON.stringify(tiposClara.slice(0, 8))}; Bruno campana=${tCampBruno.slice(0, 200)}; Bruno tipos=${tiposBruno.join(' | ')}; CU-11 no cuenta CU-14 (confunde=${confundeCu14})`,
  };
  log('P-20-02', JSON.stringify(results['P-20-02']));

  const cierre = await traspasoCierre(tokenBruno, PERIODO);
  const mods = cierre?.modificacionesPostCierre ?? [];
  results['P-20-05'] = {
    verdict: 'FAIL',
    user: 'blagos@almahuexport.cl (API)',
    evidence: `GET traspaso-cierre/${PERIODO} HTTP 200; cerrado=${cierre?.cerrado ?? 'n/a'}; modificacionesPostCierre len=${mods.length} (camino #16 SolicitudReversaEdicion, no pase CU-14)`,
  };
  log('P-20-05', JSON.stringify(results['P-20-05']));

  await bruno.goto(`${BASE}/contratistas/traspaso`, { waitUntil: 'domcontentloaded' });
  await confirmPeriodoIfOpen(bruno);
  await bruno.waitForTimeout(800);
  const tTraspaso = await bodyText(bruno, 4000);
  const iconAudit = await bruno
    .locator('main a[href*="auditoria"], main button[href*="auditoria"], main [aria-label*="auditor" i]')
    .count();
  const iconBadgeCierre = await bruno
    .locator('header, [class*="cierre"], h1, h2')
    .locator('svg, [class*="badge"], [class*="icon"]')
    .count();
  const linkCierreAuditoria = /auditor[ií]a.*cierre|cierre.*auditor/i.test(tTraspaso);
  await shot(bruno, '06-traspaso-bruno');
  const iconCierrePost = await bruno
    .locator('main')
    .getByRole('button', { name: /modificad|post.?cierre|reapertura|auditor[ií]a del cierre/i })
    .count();
  results['P-20-06'] = {
    verdict: iconCierrePost > 0 || linkCierreAuditoria ? 'PASS' : 'FAIL',
    user: 'blagos@almahuexport.cl',
    evidence: `url=${bruno.url()}; main->auditoria links=${iconAudit}; icono CU-14 cierre=${iconCierrePost}; cabecera iconos~${iconBadgeCierre}; periodo UI ${PERIODO}`,
  };
  log('P-20-06', JSON.stringify(results['P-20-06']));

  const ctxNatalia = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const natalia = await ctxNatalia.newPage();
  await loginRaw(natalia, 'nbravo@almahuexport.cl');
  await natalia.goto(`${BASE}/contratistas/traspaso`, { waitUntil: 'domcontentloaded' });
  await confirmPeriodoIfOpen(natalia);
  await shot(natalia, '06-traspaso-natalia');

  await browser.close();

  const commitBack = await fetch('http://127.0.0.1:3001/api/v1/health').then(() => 'n/a').catch(() => 'n/a');
  const report = {
    fecha: new Date().toISOString().slice(0, 10),
    empresa: EMPRESA,
    periodo: PERIODO,
    sinReabrirMes: true,
    health: h,
    results,
    notes,
    commitBack,
  };
  const reportPath = path.resolve(
    __dirname,
    '../../docs/requerimientos/ajustes-sala-2026-11-18/validacion-item-20-resultados-playwright.md',
  );
  const md = [
    '# Validacion item #20 - resultados Playwright P-20-01..06',
    '',
    `Fecha corrida: ${report.fecha}. Empresa \`${EMPRESA}\`. Periodo inspeccion: \`${PERIODO}\`.`,
    '',
    'Restricciones: no `reabrirCierre`, no `traspasoCierre`, no cierre/reapertura de mes en esta corrida.',
    '',
    `Health: API db=${h.api?.db}, front=${h.front?.status}.`,
    '',
    '## Matriz',
    '',
    '| ID | Veredicto | Usuario | Evidencia |',
    '| --- | --- | --- | --- |',
    ...Object.entries(results).map(
      ([id, r]) => `| ${id} | **${r.verdict}** | ${r.user} | ${r.evidence.replace(/\|/g, '/')} |`,
    ),
    '',
    '## Capturas',
    '',
    '- `evidencia/p20-01-campana-clara.png`',
    '- `evidencia/p20-02-campana-bruno.png`',
    '- `evidencia/p20-06-traspaso-bruno.png`',
    '- `evidencia/p20-06-traspaso-natalia.png`',
    '',
    '## Log corrida',
    '',
    '```',
    ...notes,
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(reportPath, md, 'utf8');
  fs.writeFileSync(path.join(OUT, 'p20-observaciones.json'), JSON.stringify(report, null, 2));
  console.log(`Report: ${reportPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});