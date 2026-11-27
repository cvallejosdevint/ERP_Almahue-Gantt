/**
 * CU-13 real sobre 2026-08 (periodo desechable).
 * Genera movimientos en Contratistas, Insumos y Activo fijo, cierra los 3,
 * cierra contabilidad, reabre ciclo por modulo, mueve de nuevo y re-cierra.
 * No toca el cierre contable de 2026-11.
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
const PERIODO = '2026-08';
const FECHA = '2026-08-12';
const FECHA2 = '2026-08-20';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(__dirname, '../../docs/requerimientos/ajustes-sala-2026-11-18/evidencia');
const DOC = path.resolve(
  __dirname,
  '../../docs/requerimientos/ajustes-sala-2026-11-18/validacion-cu13-tres-modulos-2026-08.md',
);
fs.mkdirSync(OUT, { recursive: true });

const trail = [];
function log(step, detail) {
  trail.push({ step, detail, at: new Date().toISOString() });
  console.log(`[${step}] ${detail}`);
}
function arr(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  return data.items || data.rows || data.data || [];
}
function msg(data) {
  if (!data) return '';
  if (typeof data.message === 'string') return data.message;
  if (Array.isArray(data.message)) return data.message.join('; ');
  return JSON.stringify(data).slice(0, 220);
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
  if (!token) throw new Error(`login ${email} HTTP ${r.status} ${msg(r.data)}`);
  return token;
}

function briefNotif(list) {
  const a = Array.isArray(list) ? list : list?.items || [];
  return a.slice(0, 12).map((n) => ({
    id: n.id,
    titulo: n.titulo || n.title,
    tipo: n.tipo || n.kind,
    leida: n.leida ?? n.read,
  }));
}

async function notifs(token) {
  const r = await req('GET', '/dashboard/notificaciones', { token });
  return { status: r.status, items: briefNotif(r.data) };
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
    lineas: Array.isArray(d.lineas) ? d.lineas.length : undefined,
  };
}

async function limpiarSolicitud(modulo, token, tokenAlt) {
  const g = await req('GET', `/reapertura-modulo/solicitud?modulo=${modulo}&periodo=${PERIODO}`, { token });
  if (g.data?.id && ['PENDIENTE', 'VB_JEFATURA', 'PENDIENTE_EJECUCION'].includes(g.data.estado)) {
    let rej = await req('POST', '/reapertura-modulo/rechazar', {
      token,
      body: { solicitudId: g.data.id, motivo: 'QA CU13 cleanup solicitud previa' },
    });
    if (rej.status >= 400 && tokenAlt) {
      rej = await req('POST', '/reapertura-modulo/rechazar', {
        token: tokenAlt,
        body: { solicitudId: g.data.id, motivo: 'QA CU13 cleanup solicitud previa' },
      });
    }
    log('CLEANUP', `${modulo} rechazo ${g.data.id} HTTP ${rej.status} ${msg(rej.data)}`);
  }
}

function pickCuenta(cuentas, pred) {
  return cuentas.find(pred) || cuentas.find((c) => c.nivel >= 4 && !c.noImputable) || cuentas[cuentas.length - 1];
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
    elena: await login('erojas@almahuexport.cl'),
  };
  const ids = {};
  for (const [k, t] of Object.entries(tok)) {
    const me = (await req('GET', '/auth/me', { token: t })).data;
    ids[k] = me.id;
  }
  log('USERS', Object.keys(ids).join(','));

  const vbPut = await req('PUT', '/vb-reversa-param', {
    token: tok.admin,
    body: {
      vbReversaContratistasUsuarioId: ids.bruno,
      vbReversaContabilidadUsuarioId: ids.clara,
      vbReaperturaInsumosUsuarioId: ids.hugo,
      vbReaperturaActivoFijoUsuarioId: ids.natalia,
    },
  });
  log('SETUP', `VB HTTP ${vbPut.status}`);

  const periodos = arr((await req('GET', '/periodos-contables', { token: tok.clara })).data);
  const per = periodos.find((p) => p.codigo === PERIODO);
  if (!per?.id) throw new Error('No existe periodo 2026-08');
  if (per.codigo === '2026-11') throw new Error('Abort: no usar 2026-11');
  log('PERIODO', `${per.id} ${per.codigo} ${per.estado}`);

  const ctx = { periodoId: per.id, seed: {} };

  if (per.estado === 'CERRADO') {
    await abrirContaYModuloSiCerrado(tok, per.id, 'CONTRATISTAS', tok.bruno);
  }

  await asegurarCuentasInsumos(tok);
  await sembrarMovimientos(tok, ctx, { ronda: 1 });

  const closeFns = {
    CTR: (token, glosa) => req('POST', '/contratistas/traspaso-cierre', { token, body: { periodo: PERIODO, glosa } }),
    INS: (token, glosa) => req('POST', '/insumos/cierre-bodega', { token, body: { periodo: PERIODO, glosa } }),
    AF: (token) => req('POST', '/activo-fijo/traspaso', { token, body: { periodoYm: PERIODO } }),
  };
  const getFns = {
    CTR: (token) => req('GET', `/contratistas/traspaso-cierre/${PERIODO}`, { token }),
    INS: (token) => req('GET', `/insumos/cierre-bodega?periodo=${PERIODO}`, { token }),
    AF: (token) => req('GET', `/activo-fijo/traspaso?periodoYm=${PERIODO}`, { token }),
  };

  const resultados = { periodo: { id: per.id, codigo: PERIODO, estadoInicial: per.estado }, seed: ctx.seed };

  for (const [nombre, closer, closerTok] of [
    ['CTR', closeFns.CTR, tok.bruno],
    ['INS', closeFns.INS, tok.hugo],
    ['AF', closeFns.AF, tok.admin],
  ]) {
    const st = await getFns[nombre](closerTok);
    log(nombre, `pre-cierre cerrado=${st.data?.cerrado} HTTP ${st.status} ${msg(st.data)}`);
    if (!st.data?.cerrado) {
      const cl = await closer(closerTok, `QA CU13 primer cierre ${nombre} ${PERIODO}`);
      resultados[`cierre1_${nombre}`] = { status: cl.status, data: summarizeClose(cl.data), msg: msg(cl.data) };
      log(nombre, `cierre1 HTTP ${cl.status} ${JSON.stringify(resultados[`cierre1_${nombre}`]).slice(0, 240)}`);
    } else {
      resultados[`cierre1_${nombre}`] = { reused: true };
    }
  }

  const stCtr = await getFns.CTR(tok.bruno);
  const stIns = await getFns.INS(tok.hugo);
  const stAf = await getFns.AF(tok.admin);
  const listos = Boolean(stCtr.data?.cerrado) && Boolean(stIns.data?.cerrado) && Boolean(stAf.data?.cerrado);
  if (!listos) {
    log('CONTA', `NO se cierra 2026-08: CTR=${stCtr.data?.cerrado} INS=${stIns.data?.cerrado} AF=${stAf.data?.cerrado}`);
  } else {
    const cierraConta1 = await req('POST', `/periodos-contables/${per.id}/cerrar`, { token: tok.clara });
    resultados.cerrarConta1 = { status: cierraConta1.status, estado: cierraConta1.data?.estado, msg: msg(cierraConta1.data) };
    log('CONTA', `cerrar1 HTTP ${cierraConta1.status} ${resultados.cerrarConta1.estado} ${resultados.cerrarConta1.msg}`);
  }

  const ciclos = [
    {
      nombre: 'CTR',
      moduloApi: 'CONTRATISTAS',
      closerTok: tok.bruno,
      jefeTok: tok.bruno,
      jefeLabel: 'Bruno',
      closeFn: closeFns.CTR,
      getFn: getFns.CTR,
      extra: () => sembrarCtr(tok, ctx, { ronda: 2 }),
    },
    {
      nombre: 'INS',
      moduloApi: 'INSUMOS',
      closerTok: tok.hugo,
      jefeTok: tok.hugo,
      jefeLabel: 'Hugo',
      closeFn: closeFns.INS,
      getFn: getFns.INS,
      extra: () => sembrarInsumos(tok, ctx, { ronda: 2 }),
    },
    {
      nombre: 'AF',
      moduloApi: 'ACTIVO_FIJO',
      closerTok: tok.admin,
      jefeTok: tok.natalia,
      jefeLabel: 'Natalia',
      closeFn: closeFns.AF,
      getFn: getFns.AF,
      extra: () => sembrarAfExtra(tok, ctx),
    },
  ];

  const stAf2 = await getFns.AF(tok.admin);
  if (!stAf2.data?.cerrado) {
    log('CU13', 'Se omite el ciclo CU-13 hasta cerrar Activo fijo con depreciacion real');
  } else {
    for (const c of ciclos) {
      if (c.nombre === 'AF' && arr(stAf2.data?.eventosCicloReapertura).length) {
        log('AF', 'CU-13 ya ejecutado en este periodo; no se repite');
        continue;
      }
      if (c.nombre === 'INS' && arr(stIns.data?.eventosCicloReapertura).length) {
        log('INS', 'CU-13 ya ejecutado en este periodo; no se repite');
        continue;
      }
      resultados[c.nombre] = await cicloCu13({ ...c, tok, periodoId: per.id, ctx });
    }
  }

  resultados.campanaClara = await notifs(tok.clara);
  const audC = await req('GET', '/contabilidad/auditoria', { token: tok.clara });
  const rowsC = arr(audC.data);
  resultados.auditoriaContabilidad = {
    status: audC.status,
    n: rowsC.length,
    sample: rowsC.slice(0, 8).map((a) => ({ accion: a.accion, entidad: a.entidad, at: a.createdAt })),
  };

  const imgs = await capturas();
  const md = [
    '# CU-13 - ciclo real tres modulos (periodo 2026-08)',
    '',
    `Fecha: ${new Date().toISOString().slice(0, 19)}`,
    'Empresa EMP-EXPORT. Contabilidad de **2026-11 no se cerro**.',
    '',
    'Movimientos reales en Contratistas (ingresos + proforma), Insumos (entrada + salida aplicacion) y Activo fijo (alta con depreciacion).',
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
  ].join('\n');
  fs.writeFileSync(DOC, md, 'utf8');
  console.log('\nInforme', DOC);
}

async function abrirContaYModuloSiCerrado(tok, periodoId, moduloApi, jefeTok) {
  const g = await req('GET', `/reapertura-modulo/solicitud?modulo=${moduloApi}&periodo=${PERIODO}`, { token: tok.clara });
  let sid = g.data?.id;
  let estado = g.data?.estado;
  if (!sid || !['PENDIENTE', 'PENDIENTE_EJECUCION', 'VB_JEFATURA'].includes(estado)) {
    const sol = await req('POST', '/reapertura-modulo/solicitud', {
      token: tok.paula,
      body: { modulo: moduloApi, periodo: PERIODO, motivo: `QA CU13 abrir ${moduloApi} para sembrar ${PERIODO}` },
    });
    sid = sol.data?.id;
    estado = sol.data?.estado;
    log('SETUP', `solicitud abrir ${moduloApi} HTTP ${sol.status} ${estado} ${msg(sol.data)}`);
  }
  if (sid && estado === 'PENDIENTE') {
    const vb = await req('POST', '/reapertura-modulo/vb-jefatura', {
      token: jefeTok,
      body: { solicitudId: sid, motivo: 'QA CU13 VB para sembrar' },
    });
    estado = vb.data?.estado;
    log('SETUP', `VB abrir HTTP ${vb.status} ${estado}`);
  }
  if (sid) {
    const reab = await req('POST', `/periodos-contables/${periodoId}/reabrir-ciclo-modulo`, {
      token: tok.clara,
      body: { solicitudReaperturaModuloId: sid, motivo: 'QA CU13 reabrir 2026-08 para movimientos', pin: PIN },
    });
    log('SETUP', `reabrir-ciclo HTTP ${reab.status} ${reab.data?.estado} ${msg(reab.data)}`);
    const ex = await req('POST', '/reapertura-modulo/ejecutar', {
      token: tok.clara,
      body: { solicitudId: sid, motivo: 'QA CU13 ejecutar sembrar', pin: PIN },
    });
    log('SETUP', `ejecutar abrir HTTP ${ex.status} ${ex.data?.estado} ${msg(ex.data)}`);
  }
}

async function asegurarCuentasInsumos(tok) {
  const cuentas = arr((await req('GET', '/cuentas', { token: tok.clara })).data);
  const imp = cuentas.filter((c) => c.nivel >= 4 && c.noImputable !== true && c.activa !== false);
  const debe = pickCuenta(imp, (c) => /existenc|invent/i.test(c.nombre) || String(c.codigo).startsWith('1-1'));
  const haber = pickCuenta(imp, (c) => /factura.*recib|proveed/i.test(c.nombre) || String(c.codigo).startsWith('2'));
  const gasto = pickCuenta(imp, (c) => String(c.codigo).startsWith('5') || String(c.codigo).startsWith('6') || /gasto/i.test(c.nombre));
  const filas = [
    { tipo: 'ENTRADA_PROVEEDOR', cuentaDebeId: debe.id, cuentaHaberId: haber.id },
    { tipo: 'SALIDA_APLICACION', cuentaDebeId: gasto.id, cuentaHaberId: debe.id },
  ];
  const put = await req('PUT', '/insumos/cierre-bodega/cuentas', { token: tok.hugo, body: { filas } });
  log('INS', `cuentas cierre HTTP ${put.status} ${msg(put.data)}`);
}

async function cicloCu13({ nombre, moduloApi, closerTok, jefeTok, jefeLabel, closeFn, getFn, extra, tok, periodoId }) {
  const res = { nombre, moduloApi };
  const st = await getFn(closerTok);
  if (!st.data?.cerrado) {
    log(nombre, 'modulo no cerrado: se omite CU-13 hasta lograr cierre real');
    res.omitido = true;
    res.motivo = 'modulo abierto';
    return res;
  }
  await limpiarSolicitud(moduloApi, jefeTok, tok.clara);

  let sol1 = await req('POST', '/reapertura-modulo/solicitud', {
    token: tok.paula,
    body: { modulo: moduloApi, periodo: PERIODO, motivo: `QA CU13 solicitud ${nombre} ${PERIODO}` },
  });
  if (sol1.status >= 400) {
    const g = await req('GET', `/reapertura-modulo/solicitud?modulo=${moduloApi}&periodo=${PERIODO}`, { token: tok.clara });
    if (g.data?.id) sol1 = g;
  }
  res.solicitud1 = { status: sol1.status, id: sol1.data?.id, estado: sol1.data?.estado, msg: msg(sol1.data) };
  log(nombre, `solicitud1 HTTP ${sol1.status} ${res.solicitud1.estado} ${res.solicitud1.id || ''} ${res.solicitud1.msg}`);

  if (res.solicitud1.id) {
    const vb = await req('POST', '/reapertura-modulo/vb-jefatura', {
      token: jefeTok,
      body: { solicitudId: res.solicitud1.id, motivo: `QA CU13 VB ${nombre}` },
    });
    res.vb1 = { status: vb.status, estado: vb.data?.estado, msg: msg(vb.data) };
    log(nombre, `${jefeLabel} VB HTTP ${vb.status} ${res.vb1.estado} ${res.vb1.msg}`);
  }

  const reab = await req('POST', `/periodos-contables/${periodoId}/reabrir-ciclo-modulo`, {
    token: tok.clara,
    body: {
      solicitudReaperturaModuloId: res.solicitud1.id,
      motivo: `QA CU13 reabrir ciclo contable ${nombre} ${PERIODO}`,
      pin: PIN,
    },
  });
  res.reabrirCiclo = { status: reab.status, estado: reab.data?.estado, msg: msg(reab.data) };
  log(nombre, `reabrir-ciclo HTTP ${reab.status} ${res.reabrirCiclo.estado} ${res.reabrirCiclo.msg}`);

  const ex = await req('POST', '/reapertura-modulo/ejecutar', {
    token: tok.clara,
    body: { solicitudId: res.solicitud1.id, motivo: `QA CU13 ejecutar ${nombre}`, pin: PIN },
  });
  res.ejecutar = { status: ex.status, estado: ex.data?.estado, msg: msg(ex.data) };
  log(nombre, `ejecutar HTTP ${ex.status} ${res.ejecutar.estado} ${res.ejecutar.msg}`);

  res.extra = await extra();

  const cl2 = await closeFn(closerTok, `QA CU13 segundo cierre ${nombre} ${PERIODO}`);
  res.segundoCierre = { status: cl2.status, data: summarizeClose(cl2.data), msg: msg(cl2.data) };
  log(nombre, `cierre2 HTTP ${cl2.status} ${JSON.stringify(res.segundoCierre).slice(0, 240)}`);

  const cierra = await req('POST', `/periodos-contables/${periodoId}/cerrar`, { token: tok.clara });
  res.cerrarConta = { status: cierra.status, estado: cierra.data?.estado, msg: msg(cierra.data) };
  log(nombre, `cerrar conta HTTP ${cierra.status} ${res.cerrarConta.estado}`);

  const sol2 = await req('POST', '/reapertura-modulo/solicitud', {
    token: tok.paula,
    body: { modulo: moduloApi, periodo: PERIODO, motivo: `QA CU13 solicitud pendiente ${nombre}` },
  });
  res.solicitudActiva = { status: sol2.status, id: sol2.data?.id, estado: sol2.data?.estado, msg: msg(sol2.data) };
  log(nombre, `solicitud pendiente HTTP ${sol2.status} ${res.solicitudActiva.estado} ${res.solicitudActiva.id || ''}`);

  res.notifClara = (await notifs(tok.clara)).items.slice(0, 8);
  return res;
}

async function sembrarMovimientos(tok, ctx, { ronda }) {
  ctx.seed = ctx.seed || {};
  await sembrarCtr(tok, ctx, { ronda });
  await sembrarInsumos(tok, ctx, { ronda });
  await sembrarAf(tok, ctx);
}

async function sembrarCtr(tok, ctx, { ronda }) {
  const reopen = await req('POST', `/contratistas/traspaso-cierre/${PERIODO}/reabrir`, {
    token: tok.bruno,
    body: { motivo: `QA CU13 abrir CTR ronda ${ronda} para movimientos`, pin: PIN },
  });
  log('CTR', `reabrir modulo HTTP ${reopen.status} ${msg(reopen.data)}`);

  const ctrs = arr((await req('GET', '/contratistas', { token: tok.paula })).data);
  const ctr = ctrs[0];
  const ccs = arr((await req('GET', '/centros-costo', { token: tok.paula })).data);
  const cc = ccs[0];
  const labores = arr((await req('GET', '/labores', { token: tok.bruno })).data);
  const acts = arr((await req('GET', '/actividades', { token: tok.bruno })).data);
  const labor = labores.find((l) => l.codigo === 'PACK-CER' || l.id === 'LAB-EX-PACK') || labores[0];
  const actividad = acts.find((a) => a.codigo === 'SEL-CER' || a.id === 'ACT-EX-SEL') || acts[0];
  const laborId = labor.id;
  const actividadId = actividad.id;
  const tarifas = arr((await req('GET', '/tarifas-contratista', { token: tok.bruno })).data)
    .filter((t) => t.laborId === laborId && t.actividadId === actividadId)
    .sort((a, b) => String(a.vigenciaDesde).localeCompare(String(b.vigenciaDesde)));
  if (tarifas.length > 1) {
    const extra = tarifas.find((t) => Number(t.tarifa) === 18000) || tarifas[tarifas.length - 1];
    const del = await req('DELETE', `/tarifas-contratista/${extra.id}`, { token: tok.bruno });
    log('CTR', `borra tarifa solapada ${extra.id} HTTP ${del.status} ${msg(del.data)}`);
  }
  const tarifas2 = arr((await req('GET', '/tarifas-contratista', { token: tok.bruno })).data)
    .filter((t) => t.laborId === laborId && t.actividadId === actividadId);
  const precio = Number(tarifas2[0]?.tarifa || 12500);
  log('CTR', `usa labor=${labor.codigo} act=${actividad.codigo} nTarifas=${tarifas.length} precio=${precio}`);
  const fecha = ronda === 1 ? FECHA : FECHA2;
  const ing = await req('POST', '/ingresos-labor-diario', {
    token: tok.paula,
    body: {
      fecha,
      contratistaId: ctr.id,
      laborId: laborId,
      actividadId: actividadId,
      centroCostoId: cc.id,
      tipoJornada: 'JORNADA',
      cantidad: ronda === 1 ? 8 : 5,
      precioUnitario: precio,
    },
  });
  log('CTR', `ingreso r${ronda} HTTP ${ing.status} id=${ing.data?.id} ${msg(ing.data)}`);
  ctx.seed[`ingreso${ronda}`] = { status: ing.status, id: ing.data?.id, monto: ing.data?.monto };
  if (!ing.data?.id) return ctx.seed;
  const nro = `PF-CU13-08-${ronda}-${Date.now().toString().slice(-4)}`;
  const pf = await req('POST', '/proformas-contratista', {
    token: tok.paula,
    body: {
      numero: nro,
      contratistaId: ctr.id,
      periodo: PERIODO,
      montoNeto: Number(ing.data?.monto) || 18000 * (ronda === 1 ? 8 : 5),
      moneda: 'CLP',
      ingresoIds: [ing.data.id],
    },
  });
  log('CTR', `proforma r${ronda} HTTP ${pf.status} ${pf.data?.estado} ${msg(pf.data)}`);
  if (pf.data?.id) {
    let def = await req('POST', `/proformas-contratista/${pf.data.id}/definitiva`, { token: tok.bruno, body: { pinAprobacion: PIN } });
    if (def.status >= 400) {
      def = await req('POST', `/proformas-contratista/${pf.data.id}/definitiva`, { token: tok.admin, body: { pinAprobacion: PIN } });
    }
    log('CTR', `definitiva r${ronda} HTTP ${def.status} ${def.data?.estado} ${msg(def.data)}`);
    ctx.seed[`pf${ronda}`] = { id: pf.data.id, estado: def.data?.estado, status: def.status };
  }
  return ctx.seed;
}

async function sembrarInsumos(tok, ctx, { ronda }) {
  const st = await req('GET', `/insumos/cierre-bodega?periodo=${PERIODO}`, { token: tok.hugo });
  if (st.data?.cerrado) {
    log('INS', `omitido r${ronda}: bodega ya cerrada`);
    return ctx.seed;
  }
  const ins = arr((await req('GET', '/insumos', { token: tok.hugo })).data)[0];
  const bod = arr((await req('GET', '/bodegas', { token: tok.hugo })).data)[0];
  const fecha = ronda === 1 ? FECHA : FECHA2;
  if (ronda === 1) {
    const ent = await req('POST', '/movimientos-bodega', {
      token: tok.hugo,
      body: {
        fecha,
        tipo: 'ENTRADA_PROVEEDOR',
        bodegaId: bod.id,
        insumoId: ins.id,
        cantidad: 40,
        precioUnitario: 2500,
        estado: 'CONFIRMADO',
        nota: 'QA CU13 entrada agosto',
      },
    });
    log('INS', `entrada HTTP ${ent.status} ${ent.data?.id || msg(ent.data)}`);
    ctx.seed.entrada = { status: ent.status, id: ent.data?.id };
  }
  const sal = await req('POST', '/movimientos-bodega', {
    token: tok.hugo,
    body: {
      fecha,
      tipo: 'SALIDA_APLICACION',
      bodegaId: bod.id,
      insumoId: ins.id,
      cantidad: ronda === 1 ? 12 : 4,
      precioUnitario: 2500,
      estado: 'CONFIRMADO',
      nota: `QA CU13 salida aplicacion r${ronda}`,
    },
  });
  log('INS', `salida r${ronda} HTTP ${sal.status} ${sal.data?.id || msg(sal.data)}`);
  ctx.seed[`salida${ronda}`] = { status: sal.status, id: sal.data?.id };
  return ctx.seed;
}

async function sembrarAf(tok, ctx) {
  const existentes = arr((await req('GET', '/activo-fijo/activos', { token: tok.admin })).data);
  const ya = existentes.find((a) => /QA|Camara frio/i.test(`${a.nombre} ${a.descripcion}`));
  if (ya?.id) {
    ctx.seed.activoId = ya.id;
    log('AF', `reusa activo ${ya.id} ${ya.codigo || ya.nombre}`);
    return ctx.seed;
  }
  if (ctx.seed.activoId) return ctx.seed;
  const seed = await req('POST', '/activo-fijo/parametrizacion-inicial', { token: tok.admin });
  log('AF', `parametrizacion HTTP ${seed.status} ${msg(seed.data)}`);
  const fams = arr((await req('GET', '/activo-fijo/familias', { token: tok.admin })).data);
  const fam = fams[0];
  const subs = arr(fam?.subfamilias) || arr((await req('GET', `/activo-fijo/familias`, { token: tok.admin })).data);
  let sub = fam?.subfamilias?.[0];
  if (!sub) {
    const created = await req('POST', '/activo-fijo/subfamilias', {
      token: tok.admin,
      body: {
        familiaId: fam.id,
        codigo: 'QA08',
        nombre: 'Equipo QA agosto',
        vidaUtilFinancieraMeses: 36,
        seDeprecia: true,
      },
    });
    sub = created.data;
    log('AF', `subfamilia HTTP ${created.status} ${msg(created.data)}`);
  }
  const cuentas = arr((await req('GET', '/cuentas', { token: tok.clara })).data);
  const imputables = cuentas.filter((c) => c.nivel >= 4 && c.noImputable !== true && c.activa !== false);
  const cAct = pickCuenta(imputables, (c) => String(c.codigo).startsWith('1-1') && /maq|equip|activo/i.test(c.nombre));
  const cDep = pickCuenta(imputables, (c) => /deprec/i.test(c.nombre) || String(c.codigo).startsWith('1-1-0'));
  const cGas = pickCuenta(imputables, (c) => String(c.codigo).startsWith('6') || /gasto/i.test(c.nombre));
  const putFam = await req('PUT', `/activo-fijo/familias/${fam.id}`, {
    token: tok.admin,
    body: {
      codigo: fam.codigo,
      nombre: fam.nombre,
      cuentaActivoId: cAct?.id,
      cuentaDepAcumId: cDep?.id,
      cuentaGastoDepId: cGas?.id,
      activa: true,
    },
  });
  log('AF', `cuentas familia HTTP ${putFam.status} act=${cAct?.codigo} dep=${cDep?.codigo} gas=${cGas?.codigo} ${msg(putFam.data)}`);

  const ipc = await req('PUT', '/activo-fijo/ipc', { token: tok.admin, body: { periodoYm: PERIODO, valor: 0.4 } });
  log('AF', `ipc HTTP ${ipc.status} ${msg(ipc.data)}`);

  const ocs = arr((await req('GET', '/ordenes-compra', { token: tok.admin })).data);
  const ocAfExistente = ocs.find((o) => o.tipo === 'ACTIVO_FIJO' && ['APROBADO', 'RECEPCIONADA'].includes(o.estado));
  const ocRef = ocAfExistente || ocs.find((o) => o.ramaDocumentoId) || ocs[0];
  const ocDet = ocRef?.id ? (await req('GET', `/ordenes-compra/${ocRef.id}`, { token: tok.admin })).data : {};
  const proveedores = arr((await req('GET', '/proveedores', { token: tok.admin })).data);
  const prov = proveedores[0];
  const ocBody = {
    fecha: '2026-08-03',
    proveedor: prov.razonSocial,
    proveedorId: prov.id,
    solicitante: 'QA CU13',
    moneda: 'CLP',
    neto: 1200000,
    afacto: 'AFECTO',
    estado: 'APROBADO',
    tipo: 'ACTIVO_FIJO',
    departamento: ocDet.departamento || 'Administracion',
    ramaDocumentoId: ocDet.ramaDocumentoId,
    lineas: [
      {
        descripcion: 'Camara frio QA agosto',
        cantidad: 1,
        precioUnitario: 1200000,
        total: 1200000,
        cuentaContableId: cAct?.id || ocDet.lineas?.[0]?.cuentaContableId,
        centroCostoId: ocDet.centroCostoId || arr((await req('GET', '/centros-costo', { token: tok.admin })).data)[0]?.id,
        activoFijoFamiliaId: fam.id,
        activoFijoSubfamiliaId: sub.id,
      },
    ],
  };
  let ocRow = ocAfExistente || null;
  if (!ocRow?.id) {
    const oc = await req('POST', '/ordenes-compra', { token: tok.admin, body: ocBody });
    log('AF', `OC create HTTP ${oc.status} ${oc.data?.numero} ${oc.data?.estado} ${msg(oc.data)}`);
    ocRow = oc.data?.id ? oc.data : null;
  } else {
    log('AF', `reusa OC ${ocRow.numero} ${ocRow.estado}`);
  }
  if (ocRow?.id && ocRow.estado !== 'APROBADO' && ocRow.estado !== 'RECEPCIONADA') {
    const up = await req('PUT', `/ordenes-compra/${ocRow.id}`, {
      token: tok.admin,
      body: {
        ...ocBody,
        estado: 'APROBADO',
        numero: ocRow.numero,
        pinAprobacion: PIN,
        ramaDocumentoId: ocRow.ramaDocumentoId || ocBody.ramaDocumentoId,
      },
    });
    log('AF', `OC aprobar HTTP ${up.status} ${up.data?.estado} ${msg(up.data)}`);
    if (up.data?.id) ocRow = up.data;
  }
  if (ocRow?.numero) {
    const recp = await req('POST', '/recepciones-oc', {
      token: tok.admin,
      body: {
        ocNumero: ocRow.numero,
        fecha: '2026-08-05',
        tcAplicado: 1,
        moneda: 'CLP',
        monto: 1200000,
        estado: 'CONFIRMADA',
      },
    });
    log('AF', `recepcion HTTP ${recp.status} ${msg(recp.data)}`);
  }
  const facturaNro = `F-CU13-08-${Date.now().toString().slice(-5)}`;
  const fac = await req('POST', '/registros-compra', {
    token: tok.elena,
    body: {
      factura: facturaNro,
      proveedorOc: prov.razonSocial,
      proveedorFactura: prov.razonSocial,
      monto: 1200000,
      fechaDocumento: '2026-08-06',
      tipoDte: '33',
      tipoDteSii: '33',
      afactoFactura: 'AFECTA',
    },
  });
  log('AF', `factura HTTP ${fac.status} ${fac.data?.id} ${msg(fac.data)}`);
  const alta = await req('POST', '/activo-fijo/activos', {
    token: tok.admin,
    body: {
      nombre: 'Camara frio packing QA',
      descripcion: 'Alta QA CU13 agosto 2026',
      familiaId: fam.id,
      subfamiliaId: sub.id,
      fechaCompra: '2026-08-03',
      montoNeto: 1200000,
      nroFactura: facturaNro,
      registroCompraId: fac.data?.id,
      ordenCompraId: ocRow?.id,
      vidaUtilMeses: 36,
      fechaInicioDepreciacion: '2026-08-03',
      valorResidual: 0,
      cantidad: 1,
      moneda: 'CLP',
      estado: 'ACTIVO',
    },
  });
  log('AF', `activo HTTP ${alta.status} ${alta.data?.id} ${alta.data?.codigo} ${msg(alta.data)}`);
  ctx.seed.activoId = alta.data?.id;
  ctx.seed.ocAf = ocRow?.id;
  ctx.seed.facturaAf = fac.data?.id;
  const sim = await req('GET', `/activo-fijo/traspaso?periodoYm=${PERIODO}`, { token: tok.admin });
  log('AF', `preview lineas=${(sim.data?.lineas || []).length} total=${sim.data?.total} ${msg(sim.data)}`);
  ctx.seed.previewAf = { n: (sim.data?.lineas || []).length, total: sim.data?.total };
  return ctx.seed;
}

async function sembrarAfExtra(tok, ctx) {
  if (!ctx.seed.activoId) return { skip: true };
  const mov = await req('POST', `/activo-fijo/activos/${ctx.seed.activoId}/movimientos`, {
    token: tok.admin,
    body: { tipo: 'MEJORA', fecha: FECHA2, monto: 80000, glosa: 'QA CU13 mejora post reapertura' },
  });
  log('AF', `mejora HTTP ${mov.status} ${msg(mov.data)}`);
  return { status: mov.status, msg: msg(mov.data) };
}

async function capturas() {
  const imgs = {};
  try {
    const browser = await chromium.launch({ executablePath: CHROME, headless: true });
    const ctxb = await browser.newContext({ viewport: { width: 1600, height: 900 } });
    const page = await ctxb.newPage();
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.setItem('almahue-erp-demo-mode', 'false'));
    await page.locator('input[type="email"]').first().fill('cvidal@almahuexport.cl');
    await page.locator('input[type="password"]').first().fill(OPS);
    await page.getByRole('button', { name: /Entrar con clave/i }).click();
    await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 45000 });
    await page.evaluate((per) => {
      try {
        const raw = localStorage.getItem('erp.session');
        if (!raw) return;
        const s = JSON.parse(raw);
        s.periodoYm = per;
        localStorage.setItem('erp.session', JSON.stringify(s));
      } catch { /* ignore */ }
    }, PERIODO);
    for (const [key, url, file] of [
      ['campana', null, 'cu13-campana-clara.png'],
      ['ctr', `${BASE}/contratistas/traspaso`, 'cu13-contratistas-cierre.png'],
      ['ins', `${BASE}/insumos/cierre`, 'cu13-insumos-cierre.png'],
      ['af', `${BASE}/activo-fijo/traspaso`, 'cu13-activo-fijo-cierre.png'],
      ['conta', `${BASE}/contabilidad/periodos`, 'cu13-contabilidad-periodos.png'],
    ]) {
      if (url) await page.goto(url, { waitUntil: 'domcontentloaded' });
      else {
        await page.getByRole('button', { name: /^9$|^\d+$/ }).first().click().catch(() => {});
      }
      await page.waitForTimeout(1200);
      const dest = path.join(OUT, file);
      await page.screenshot({ path: dest, fullPage: true });
      imgs[key] = `evidencia/${file}`;
    }
    await browser.close();
  } catch (e) {
    log('UI', `Playwright: ${e.message}`);
  }
  return imgs;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
