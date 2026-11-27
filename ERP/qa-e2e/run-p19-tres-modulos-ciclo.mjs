/**
 * Punto 19/20: cierre + reapertura + re-cierre + solicitud activa
 * en Contratistas, Insumos y Activo fijo. Notificaciones a Clara (contabilidad).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API = 'http://127.0.0.1:3001/api/v1';
const BASE = 'http://localhost:5174';
const EMP = 'EMP-EXPORT';
const OPS = 'demo123';
const PIN = '4821';
const PERIODO = '2026-11';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(__dirname, '../../docs/requerimientos/ajustes-sala-2026-11-18/evidencia');
const DOC = path.resolve(
  __dirname,
  '../../docs/requerimientos/ajustes-sala-2026-11-18/validacion-item-19-ciclo-tres-modulos-2026-11-25.md',
);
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
  const token = r.data?.token || r.data?.accessToken;
  if (!token) throw new Error(`login ${email} HTTP ${r.status} ${JSON.stringify(r.data).slice(0, 180)}`);
  return token;
}

async function me(token) {
  const r = await req('GET', '/auth/me', { token });
  return r.data;
}

function briefNotif(list) {
  const arr = Array.isArray(list) ? list : list?.items || [];
  return arr.slice(0, 12).map((n) => ({
    id: n.id,
    titulo: n.titulo || n.title,
    tipo: n.tipo || n.kind,
    leida: n.leida ?? n.read,
    createdAt: n.createdAt || n.fecha,
  }));
}

async function notifs(token) {
  const r = await req('GET', '/dashboard/notificaciones', { token });
  return { status: r.status, items: briefNotif(r.data) };
}

async function cicloModulo({
  nombre,
  moduloApi,
  closerTok,
  closerLabel,
  jefeTok,
  jefeLabel,
  solicTok,
  solicLabel,
  contaTok,
  closeFn,
  getFn,
  auditPath,
}) {
  const res = { nombre, moduloApi };
  const st0 = await getFn(closerTok);
  res.getInicial = { status: st0.status, cerrado: st0.data?.cerrado, id: st0.data?.id || st0.data?.cierreId, extra: st0.data?.message };
  log(nombre, `estado inicial cerrado=${res.getInicial.cerrado} HTTP ${st0.status}`);

  if (!st0.data?.cerrado) {
    const cl = await closeFn(closerTok, `QA P19 primer cierre ${nombre} ${PERIODO}`);
    res.primerCierre = { status: cl.status, data: summarizeClose(cl.data) };
    log(nombre, `primer cierre HTTP ${cl.status} ${JSON.stringify(res.primerCierre.data).slice(0, 220)}`);
  } else {
    res.primerCierre = { status: 200, data: { reused: true } };
    log(nombre, 'ya estaba cerrado; se reutiliza');
  }

  const n1 = await notifs(contaTok);
  res.notifTrasPrimerCierre = n1.items.filter((x) => /cierre|reapert|modulo|traspaso|bodega|depreci/i.test(`${x.titulo} ${x.tipo}`));
  log(nombre, `notifs Clara post-cierre relevantes=${res.notifTrasPrimerCierre.length}`);

  await limpiarSolicitud(moduloApi, contaTok);

  const sol1 = await req('POST', '/reapertura-modulo/solicitud', {
    token: solicTok,
    body: { modulo: moduloApi, periodo: PERIODO, motivo: `QA P19 solicitud 1 ${nombre} ${PERIODO}` },
  });
  res.solicitud1 = { status: sol1.status, id: sol1.data?.id, estado: sol1.data?.estado, msg: sol1.data?.message };
  log(nombre, `${solicLabel} solicitud1 HTTP ${sol1.status} id=${res.solicitud1.id} estado=${res.solicitud1.estado} ${res.solicitud1.msg || ''}`);

  const nSol = await notifs(jefeTok);
  res.notifJefeTrasSolicitud = nSol.items.slice(0, 5);
  const nContaSol = await notifs(contaTok);
  res.notifClaraTrasSolicitud = nContaSol.items.slice(0, 5);

  if (res.solicitud1.id && res.solicitud1.estado === 'PENDIENTE') {
    const vb = await req('POST', '/reapertura-modulo/vb-jefatura', {
      token: jefeTok,
      body: { solicitudId: res.solicitud1.id, motivo: `QA P19 VB jefatura ${nombre}` },
    });
    res.vb1 = { status: vb.status, estado: vb.data?.estado, msg: vb.data?.message };
    log(nombre, `${jefeLabel} VB HTTP ${vb.status} estado=${res.vb1.estado} ${res.vb1.msg || ''}`);
  }

  const nVb = await notifs(contaTok);
  res.notifClaraTrasVb = nVb.items.slice(0, 8);

  const estadoPreEx = res.vb1?.estado || res.solicitud1.estado;
  if (res.solicitud1.id && (estadoPreEx === 'PENDIENTE_EJECUCION' || estadoPreEx === 'VB_JEFATURA')) {
    const ex = await req('POST', '/reapertura-modulo/ejecutar', {
      token: contaTok,
      body: { solicitudId: res.solicitud1.id, motivo: `QA P19 ejecutar ${nombre}`, pin: PIN },
    });
    res.ejecutar1 = { status: ex.status, estado: ex.data?.estado, msg: ex.data?.message };
    log(nombre, `Clara ejecutar HTTP ${ex.status} estado=${res.ejecutar1.estado} ${res.ejecutar1.msg || ''}`);
  }

  const stOpen = await getFn(closerTok);
  res.trasReabrir = { cerrado: stOpen.data?.cerrado, id: stOpen.data?.id || stOpen.data?.cierreId };

  const cl2 = await closeFn(closerTok, `QA P19 segundo cierre ${nombre} ${PERIODO}`);
  res.segundoCierre = { status: cl2.status, data: summarizeClose(cl2.data) };
  log(nombre, `segundo cierre HTTP ${cl2.status} ${JSON.stringify(res.segundoCierre.data).slice(0, 220)}`);

  const n2 = await notifs(contaTok);
  res.notifTrasSegundoCierre = n2.items.slice(0, 8);

  const sol2 = await req('POST', '/reapertura-modulo/solicitud', {
    token: solicTok,
    body: { modulo: moduloApi, periodo: PERIODO, motivo: `QA P19 solicitud activa dejar pendiente ${nombre}` },
  });
  res.solicitudActiva = { status: sol2.status, id: sol2.data?.id, estado: sol2.data?.estado, msg: sol2.data?.message };
  log(nombre, `${solicLabel} solicitud activa HTTP ${sol2.status} id=${res.solicitudActiva.id} estado=${res.solicitudActiva.estado}`);

  const aud = await req('GET', auditPath, { token: contaTok });
  const rows = Array.isArray(aud.data) ? aud.data : aud.data?.items || [];
  res.auditoria = {
    status: aud.status,
    n: rows.length,
    sample: rows.slice(0, 6).map((a) => ({
      accion: a.accion || a.action,
      entidad: a.entidad,
      entidadId: a.entidadId,
      usuario: a.usuarioNombre || a.userNombre,
      at: a.createdAt,
    })),
  };
  log(nombre, `auditoria HTTP ${aud.status} filas=${res.auditoria.n}`);
  return res;
}

function summarizeClose(d) {
  if (!d || typeof d !== 'object') return d;
  return {
    id: d.id || d.cierreId,
    cerrado: d.cerrado,
    periodo: d.periodo || d.periodoYm,
    monto: d.montoTotal ?? d.total,
    asiento: d.asientoNumero || d.numeroAsiento,
    message: d.message,
  };
}

async function limpiarSolicitud(modulo, token) {
  const g = await req('GET', `/reapertura-modulo/solicitud?modulo=${modulo}&periodo=${PERIODO}`, { token });
  if (g.data?.id && ['PENDIENTE', 'VB_JEFATURA', 'PENDIENTE_EJECUCION'].includes(g.data.estado)) {
    const rej = await req('POST', '/reapertura-modulo/rechazar', {
      token,
      body: { solicitudId: g.data.id, motivo: 'QA P19 cleanup solicitud previa' },
    });
    log('CLEANUP', `${modulo} rechazo ${g.data.id} HTTP ${rej.status}`);
  }
}

async function cerrarOverlays(page) {
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Escape').catch(() => {});
    const later = page.getByRole('button', { name: /Más tarde|Cerrar|Cancelar/i }).first();
    if (await later.isVisible().catch(() => false)) await later.click().catch(() => {});
    await page.waitForTimeout(250);
  }
}

async function loginUi(page, email, password = OPS) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.setItem('almahue-erp-demo-mode', 'false'));
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 45000 });
  await cerrarOverlays(page);
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, fullPage: true });
  return `evidencia/${name}`;
}

async function main() {
  const health = await fetch(`${API}/health`).then((r) => r.json()).catch(() => null);
  if (health?.db !== 'ok') {
    log('ENV', 'BLOCKED API');
    process.exit(2);
  }

  const tok = {
    admin: await login('admin@almahue.local', 'Admin123!'),
    paula: await login('pmendez@almahuexport.cl'),
    bruno: await login('blagos@almahuexport.cl'),
    clara: await login('cvidal@almahuexport.cl'),
    hugo: await login('hsaez@almahuexport.cl'),
    natalia: await login('nbravo@almahuexport.cl'),
  };
  const ids = {};
  for (const [k, t] of Object.entries(tok)) ids[k] = (await me(t)).id;
  log('USERS', JSON.stringify(ids));

  const vbPut = await req('PUT', '/vb-reversa-param', {
    token: tok.admin,
    body: {
      vbReversaContratistasUsuarioId: ids.bruno,
      vbReversaContabilidadUsuarioId: ids.clara,
      vbReaperturaInsumosUsuarioId: ids.hugo,
      vbReaperturaActivoFijoUsuarioId: ids.natalia,
    },
  });
  log('SETUP', `VB param HTTP ${vbPut.status} CTR=Bruno INS=Hugo AF=Natalia CONTA=Clara`);

  const resultados = {};

  resultados.contratistas = await cicloModulo({
    nombre: 'CTR',
    moduloApi: 'CONTRATISTAS',
    closerTok: tok.bruno,
    closerLabel: 'Bruno',
    jefeTok: tok.bruno,
    jefeLabel: 'Bruno',
    solicTok: tok.paula,
    solicLabel: 'Paula',
    contaTok: tok.clara,
    closeFn: (token, glosa) => req('POST', '/contratistas/traspaso-cierre', { token, body: { periodo: PERIODO, glosa } }),
    getFn: (token) => req('GET', `/contratistas/traspaso-cierre/${PERIODO}`, { token }),
    auditPath: '/contratistas/auditoria',
  });

  resultados.insumos = await cicloModulo({
    nombre: 'INS',
    moduloApi: 'INSUMOS',
    closerTok: tok.hugo,
    closerLabel: 'Hugo',
    jefeTok: tok.hugo,
    jefeLabel: 'Hugo',
    solicTok: tok.paula,
    solicLabel: 'Paula',
    contaTok: tok.clara,
    closeFn: (token, glosa) => req('POST', '/insumos/cierre-bodega', { token, body: { periodo: PERIODO, glosa } }),
    getFn: (token) => req('GET', `/insumos/cierre-bodega?periodo=${PERIODO}`, { token }),
    auditPath: '/insumos/auditoria',
  });

  resultados.activoFijo = await cicloModulo({
    nombre: 'AF',
    moduloApi: 'ACTIVO_FIJO',
    closerTok: tok.admin,
    closerLabel: 'Admin',
    jefeTok: tok.natalia,
    jefeLabel: 'Natalia',
    solicTok: tok.paula,
    solicLabel: 'Paula',
    contaTok: tok.clara,
    closeFn: (token, _glosa) => req('POST', '/activo-fijo/traspaso', { token, body: { periodoYm: PERIODO } }),
    getFn: (token) => req('GET', `/activo-fijo/traspaso?periodoYm=${PERIODO}`, { token }),
    auditPath: '/activo-fijo/auditoria',
  });

  const audConta = await req('GET', '/contabilidad/auditoria', { token: tok.clara });
  const contaRows = Array.isArray(audConta.data) ? audConta.data : audConta.data?.items || [];
  resultados.auditoriaContabilidad = {
    status: audConta.status,
    n: contaRows.length,
    sample: contaRows.slice(0, 10).map((a) => ({
      accion: a.accion,
      entidad: a.entidad,
      usuario: a.usuarioNombre,
      at: a.createdAt,
    })),
  };

  const campanaClara = await notifs(tok.clara);
  resultados.campanaClaraFinal = campanaClara;

  const imgs = {};
  try {
    const browser = await chromium.launch({ executablePath: CHROME, headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
    const page = await ctx.newPage();
    await loginUi(page, 'cvidal@almahuexport.cl');
    await page.evaluate((per) => {
      try {
        const raw = localStorage.getItem('erp.session');
        if (!raw) return;
        const s = JSON.parse(raw);
        s.periodoYm = per;
        localStorage.setItem('erp.session', JSON.stringify(s));
      } catch { /* ignore */ }
    }, PERIODO);
    await page.getByRole('button', { name: /^9$|^\d+$/ }).first().click().catch(() => {});
    await page.waitForTimeout(800);
    imgs.campanaClara = await shot(page, 'p19-campana-clara-contabilidad.png');
    await page.goto(`${BASE}/contratistas/traspaso`, { waitUntil: 'domcontentloaded' });
    await cerrarOverlays(page);
    await page.waitForTimeout(1500);
    imgs.ctr = await shot(page, 'p19-contratistas-cierre.png');
    await page.goto(`${BASE}/contratistas/auditoria`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    imgs.ctrAud = await shot(page, 'p19-contratistas-auditoria.png');
    await page.goto(`${BASE}/insumos/cierre`, { waitUntil: 'domcontentloaded' });
    await cerrarOverlays(page);
    await page.waitForTimeout(1500);
    imgs.ins = await shot(page, 'p19-insumos-cierre.png');
    await page.goto(`${BASE}/insumos/auditoria`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    imgs.insAud = await shot(page, 'p19-insumos-auditoria.png');
    await page.goto(`${BASE}/activo-fijo/traspaso`, { waitUntil: 'domcontentloaded' });
    await cerrarOverlays(page);
    await page.waitForTimeout(1500);
    imgs.af = await shot(page, 'p19-activo-fijo-cierre.png');
    await page.goto(`${BASE}/contabilidad/auditoria`, { waitUntil: 'domcontentloaded' }).catch(() =>
      page.goto(`${BASE}/contabilidad/asientos`, { waitUntil: 'domcontentloaded' }),
    );
    await page.waitForTimeout(1200);
    imgs.conta = await shot(page, 'p19-contabilidad-auditoria.png');
    await browser.close();
  } catch (e) {
    log('UI', `Playwright: ${e.message}`);
  }

  const md = [
    '# Item 19/20 - ciclo tres modulos (cierre, reapertura, re-cierre, solicitud activa)',
    '',
    `Fecha: ${new Date().toISOString().slice(0, 19)}`,
    `Empresa EMP-EXPORT · Periodo **${PERIODO}**`,
    '',
    'Usuarios: Paula solicita · Bruno jefatura CTR · Hugo jefatura Insumos · Natalia jefatura AF · Clara contabilidad (notificaciones).',
    '',
    '## Resultado por modulo',
    '',
    '```json',
    JSON.stringify(resultados, null, 2),
    '```',
    '',
    '## Cronologia',
    '',
    '| # | Paso | Detalle |',
    '|---|---|---|',
    ...trail.map((t, i) => `| ${i + 1} | ${t.step} | ${String(t.detail).replace(/\|/g, '/')} |`),
    '',
    '## Capturas',
    '',
    ...Object.entries(imgs).map(([k, v]) => `- ${k}: ${v}`),
    '',
    'No incluye JWT.',
    '',
  ].join('\n');
  fs.writeFileSync(DOC, md, 'utf8');
  console.log('\nInforme', DOC);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
