/**
 * Recorrido CTR → Compras → Conta periodo 2026-04 con cuentas operador.
 * Usa los mismos endpoints que el front. No imprime JWT.
 * node ERP/qa-e2e/run-recorrido-abril-2026.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = process.env.API || 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';
const PERIODO = '2026-04';
const FECHA = '2026-04-15';
const PIN = '4821';

const USERS = {
  paula: { email: 'pmendez@almahuexport.cl', password: 'demo123' },
  bruno: { email: 'blagos@almahuexport.cl', password: 'demo123' },
  elena: { email: 'erojas@almahuexport.cl', password: 'demo123' },
  felipe: { email: 'fcastro@almahuexport.cl', password: 'demo123' },
  clara: { email: 'cvidal@almahuexport.cl', password: 'demo123' },
  natalia: { email: 'nbravo@almahuexport.cl', password: 'demo123' },
};

const tokens = {};
const cases = [];
const created = { ids: {} };

function rec(id, result, evidencia, user = '') {
  cases.push({ id, result, evidencia, user });
  const mark = result === 'PASS' ? '✓' : result === 'FAIL' ? '✗' : '·';
  console.log(`${mark} ${id} [${result}] ${user} ${evidencia}`.slice(0, 220));
}

function strip(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const clone = Array.isArray(obj) ? [...obj] : { ...obj };
  for (const k of Object.keys(clone)) {
    const lk = k.toLowerCase();
    if (lk.includes('token') || lk.includes('password') || lk === 'pin' || lk === 'pinaprobacion') {
      clone[k] = '[redacted]';
    } else if (typeof clone[k] === 'object' && clone[k]) {
      clone[k] = strip(clone[k]);
    }
  }
  return clone;
}

function msgOf(data) {
  if (!data) return '';
  if (typeof data.message === 'string') return data.message;
  if (Array.isArray(data.message)) return data.message.join('; ');
  return JSON.stringify(strip(data)).slice(0, 180);
}

function arr(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  return data.items || data.rows || data.data || [];
}

async function req(method, path, { token, body, keepRaw } = {}) {
  const headers = { Accept: 'application/json', 'X-Empresa-Id': EMP };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API}${path}`, {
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
  return { status: res.status, data: keepRaw ? data : strip(data) };
}

async function login(key) {
  const { email, password } = USERS[key];
  const r = await req('POST', '/auth/login', {
    body: { email, password },
    keepRaw: true,
  });
  const access = r.data?.accessToken || r.data?.access_token || r.data?.token;
  if (r.status >= 200 && r.status < 300 && access) {
    tokens[key] = access;
    return true;
  }
  rec(`LOGIN-${key}`, 'FAIL', `${r.status} ${msgOf(r.data)}`, email);
  return false;
}

function tok(key) {
  return { token: tokens[key] };
}

async function main() {
  const health = await req('GET', '/health');
  rec('SIST-00', health.status === 200 && health.data?.db === 'ok' ? 'PASS' : 'FAIL', `health ${health.status} db=${health.data?.db}`);

  for (const k of Object.keys(USERS)) {
    const ok = await login(k);
    rec(`LOGIN-${k}`, ok ? 'PASS' : 'FAIL', USERS[k].email, USERS[k].email);
  }

  // Asegurar periodo CTR abierto (intentos previos pueden haberlo cerrado vacío)
  await req('POST', `/contratistas/traspaso-cierre/${PERIODO}/reabrir`, {
    ...tok('bruno'),
    body: { motivo: 'Preparar recorrido abril (abrir CTR)' },
  });

  // --- CTR maestros + ingresos + proformas (Paula) ---
  const ctrs = arr((await req('GET', '/contratistas', tok('paula'))).data);
  let ctr = ctrs.find((c) => String(c.rut || '').includes('76.900.426')) || ctrs[0];
  if (!ctr) {
    const crearCtr = await req('POST', '/contratistas', {
      ...tok('paula'),
      body: {
        rut: '76.900.426-K',
        razonSocial: 'Servicios Agricolas Abril SpA',
        activo: true,
      },
    });
    ctr = crearCtr.data;
    rec('CTR-MAESTRO', crearCtr.status < 300 && ctr?.id ? 'PASS' : 'FAIL', `POST contratista ${crearCtr.status} ${msgOf(crearCtr.data)}`, USERS.paula.email);
  } else {
    rec('CTR-MAESTRO', 'PASS', `reusa ${ctr.razonSocial || ctr.nombre} ${ctr.rut}`, USERS.paula.email);
  }
  created.ids.contratistaId = ctr?.id;

  // Labores / actividades / tarifas: listar y tomar vigentes
  const ccs = arr((await req('GET', '/centros-costo', tok('paula'))).data);
  const cc = ccs.find((c) => c.activa !== false) || ccs[0];

  const lab = await req('POST', '/labores', {
    ...tok('paula'),
    body: { codigo: '0426', nombre: 'Cosecha abril QA', activa: true },
  });
  const act = await req('POST', '/actividades', {
    ...tok('paula'),
    body: { codigo: '0426', nombre: 'Jornal abril QA', activa: true },
  });
  // Si codigo ya existe, reutilizar
  const labores = arr((await req('GET', '/labores', tok('paula'))).data);
  const actividades = arr((await req('GET', '/actividades', tok('paula'))).data);
  const labor = lab.data?.id ? lab.data : labores.find((l) => l.codigo === '0426' || l.codigo === '1111') || labores[0];
  const actividad = act.data?.id
    ? act.data
    : actividades.find((a) => a.codigo === '0426' || a.codigo === '1111') || actividades[0];
  const link = await req('POST', '/labor-actividad', {
    ...tok('paula'),
    body: { laborId: labor?.id, actividadId: actividad?.id },
  });
  const tarifa = await req('POST', '/tarifas-contratista', {
    ...tok('paula'),
    body: {
      contratistaId: ctr.id,
      laborId: labor?.id,
      actividadId: actividad?.id,
      tarifa: 15000,
      unidad: 'JORNADA',
      centroCostoId: cc?.id,
      vigenciaDesde: '2026-04-01',
    },
  });
  rec(
    'CTR-MAESTROS',
    labor?.id && actividad?.id && (link.status < 300 || String(msgOf(link.data)).toLowerCase().includes('existe')) && cc?.id
      ? 'PASS'
      : 'FAIL',
    `lab=${labor?.id}/${labor?.codigo} act=${actividad?.id}/${actividad?.codigo} link=${link.status} tarifa=${tarifa.status} labPost=${lab.status} ${msgOf(lab.data)}`,
    USERS.paula.email,
  );
  created.ids.laborId = labor?.id;
  created.ids.actividadId = actividad?.id;

  // Ingresos
  const ingresosPayload = [
    { fecha: '2026-04-07', cantidad: 8, tarifa: 15000 },
    { fecha: '2026-04-08', cantidad: 8, tarifa: 15000 },
    { fecha: '2026-04-09', cantidad: 4, tarifa: 15000 },
  ];
  const ingresoIds = [];
  for (const [i, row] of ingresosPayload.entries()) {
    const body = {
      fecha: row.fecha,
      contratistaId: ctr.id,
      laborId: labor?.id,
      actividadId: actividad?.id,
      centroCostoId: cc?.id,
      tipoJornada: 'JORNADA',
      cantidad: row.cantidad,
      precioUnitario: row.tarifa,
    };
    const final = await req('POST', '/ingresos-labor-diario', { ...tok('paula'), body });
    if (final.data?.id) ingresoIds.push(final.data.id);
    rec(
      `CTR-01-${i + 1}`,
      final.status < 300 && final.data?.id ? 'PASS' : 'FAIL',
      `POST ingresos-labor-diario ${row.fecha} ${final.status} id=${final.data?.id || '-'} monto=${final.data?.monto} ${msgOf(final.data)}`,
      USERS.paula.email,
    );
  }
  created.ids.ingresos = ingresoIds;

  if (ingresoIds[0]) {
    const e = await req('PUT', `/ingresos-labor-diario/${ingresoIds[0]}`, {
      ...tok('paula'),
      body: {
        fecha: '2026-04-07',
        contratistaId: ctr.id,
        laborId: labor?.id,
        actividadId: actividad?.id,
        centroCostoId: cc?.id,
        tipoJornada: 'JORNADA',
        cantidad: 9,
        precioUnitario: 15000,
      },
    });
    rec('CTR-02', e.status < 300 ? 'PASS' : 'FAIL', `PUT ingreso ${e.status} monto=${e.data?.monto} ${msgOf(e.data)}`, USERS.paula.email);
  }

  if (ingresoIds[2]) {
    const d = await req('DELETE', `/ingresos-labor-diario/${ingresoIds[2]}`, tok('paula'));
    rec('CTR-03', d.status < 300 || d.status === 204 ? 'PASS' : 'FAIL', `DELETE ingreso ${d.status}`, USERS.paula.email);
    ingresoIds.pop();
  }

  // Proformas A/B/C (requieren ingresoIds pendientes)
  async function createPf(numero, neto, ids) {
    return req('POST', '/proformas-contratista', {
      ...tok('paula'),
      body: {
        numero,
        contratistaId: ctr.id,
        periodo: PERIODO,
        montoNeto: neto,
        moneda: 'CLP',
        ingresoIds: ids,
      },
    });
  }
  const idsA = ingresoIds.slice(0, 1);
  const idsB = ingresoIds.slice(1, 2);
  // crear ingreso extra para C / delete test
  const ingC = await req('POST', '/ingresos-labor-diario', {
    ...tok('paula'),
    body: {
      fecha: '2026-04-10',
      contratistaId: ctr.id,
      laborId: labor?.id,
      actividadId: actividad?.id,
      centroCostoId: cc?.id,
      tipoJornada: 'JORNADA',
      cantidad: 3,
      precioUnitario: 15000,
    },
  });
  const idsC = ingC.data?.id ? [ingC.data.id] : [];
  const pfA = await createPf('PF-ABR26-A', 135000, idsA);
  const pfB = await createPf('PF-ABR26-B', 120000, idsB);
  const pfC = await createPf('PF-ABR26-C', 45000, idsC);
  created.ids.pfA = pfA.data?.id;
  created.ids.pfB = pfB.data?.id;
  created.ids.pfC = pfC.data?.id;
  rec('CTR-04-A', pfA.status < 300 && pfA.data?.estado === 'BORRADOR' ? 'PASS' : 'FAIL', `${pfA.status} ${pfA.data?.estado} ${msgOf(pfA.data)}`, USERS.paula.email);
  rec('CTR-04-B', pfB.status < 300 && pfB.data?.estado === 'BORRADOR' ? 'PASS' : 'FAIL', `${pfB.status} ${pfB.data?.estado}`, USERS.paula.email);
  rec('CTR-04-C', pfC.status < 300 && pfC.data?.estado === 'BORRADOR' ? 'PASS' : 'FAIL', `${pfC.status} ${pfC.data?.estado}`, USERS.paula.email);

  if (created.ids.pfC) {
    const editC = await req('PUT', `/proformas-contratista/${created.ids.pfC}`, {
      ...tok('paula'),
      body: {
        numero: 'PF-ABR26-C',
        contratistaId: ctr.id,
        periodo: PERIODO,
        montoNeto: 45000,
        moneda: 'CLP',
        ingresoIds: idsC,
      },
    });
    rec('CTR-05', editC.status < 300 ? 'PASS' : 'FAIL', `${editC.status} estado=${editC.data?.estado} ${msgOf(editC.data)}`, USERS.paula.email);
    const delC = await req('DELETE', `/proformas-contratista/${created.ids.pfC}`, tok('paula'));
    rec('CTR-06', delC.status < 300 || delC.status === 204 ? 'PASS' : 'FAIL', `DELETE C ${delC.status}`, USERS.paula.email);
  }

  const negElena = await req('POST', '/proformas-contratista', {
    ...tok('elena'),
    body: {
      numero: 'PF-ABR26-NEG',
      contratistaId: ctr.id,
      periodo: PERIODO,
      montoNeto: 1000,
      moneda: 'CLP',
      ingresoIds: idsA,
    },
  });
  rec('NEG-01', negElena.status === 403 || negElena.status === 401 ? 'PASS' : negElena.status < 300 ? 'FAIL' : 'PASS', `Elena POST proforma ${negElena.status}`, USERS.elena.email);

  // Definitivas Bruno
  for (const [label, id] of [
    ['A', created.ids.pfA],
    ['B', created.ids.pfB],
  ]) {
    if (!id) continue;
    const def = await req('POST', `/proformas-contratista/${id}/definitiva`, { ...tok('bruno'), body: {} });
    rec(
      `CTR-07-${label}`,
      def.status < 300 && (def.data?.estado === 'DEFINITIVA' || def.data?.estado === 'APROBADA') ? 'PASS' : 'FAIL',
      `definitiva ${def.status} estado=${def.data?.estado} ${msgOf(def.data)}`,
      USERS.bruno.email,
    );
  }

  // Factura GoSocket emulada (Elena) - DTO libro: factura/proveedorOc/proveedorFactura/monto
  const proveedorNombre = ctr.razonSocial || ctr.nombre || 'Servicios Agricolas Abril SpA';
  const facBody = {
    factura: '90426',
    proveedorOc: proveedorNombre,
    proveedorFactura: proveedorNombre,
    monto: 238000,
    fechaDocumento: FECHA,
    tipoDte: '33',
    tipoDteSii: '33',
    afactoFactura: 'AFECTA',
    proformaIds: [created.ids.pfA, created.ids.pfB].filter(Boolean),
  };
  const fac = await req('POST', '/registros-compra', { ...tok('elena'), body: facBody });
  created.ids.factura = fac.data?.id;
  rec('CMP-01', fac.status < 300 && fac.data?.id ? 'PASS' : 'FAIL', `POST registro ${fac.status} id=${fac.data?.id || '-'} ${msgOf(fac.data)}`, USERS.elena.email);

  if (created.ids.factura && created.ids.pfA) {
    const asoc = await req('PATCH', `/registros-compra/${created.ids.factura}/asociar-proformas`, {
      ...tok('elena'),
      body: { proformaIds: [created.ids.pfA, created.ids.pfB].filter(Boolean) },
    });
    const asoc2 =
      asoc.status >= 400
        ? await req('PUT', `/registros-compra/${created.ids.factura}`, {
            ...tok('elena'),
            body: { proformaIds: [created.ids.pfA, created.ids.pfB].filter(Boolean) },
          })
        : asoc;
    const a = asoc.status < 400 ? asoc : asoc2;
    rec('CMP-02', a.status < 300 ? 'PASS' : 'FAIL', `asociar ${a.status} ${msgOf(a.data)}`, USERS.elena.email);
  }

  if (created.ids.factura) {
    // Asociar por endpoint de proforma (flujo front)
    if (created.ids.pfA) {
      const asocPf = await req('POST', `/proformas-contratista/${created.ids.pfA}/factura`, {
        ...tok('elena'),
        body: {
          registroCompraId: created.ids.factura,
          numero: '90426',
          proformaIds: [created.ids.pfA, created.ids.pfB].filter(Boolean),
        },
      });
      rec(
        'CMP-02',
        asocPf.status < 300 ? 'PASS' : 'FAIL',
        `POST proforma/factura N:1 ${asocPf.status} ${msgOf(asocPf.data)}`,
        USERS.elena.email,
      );
    }
    const c = await req('PUT', `/registros-compra/${created.ids.factura}`, {
      ...tok('elena'),
      body: {
        factura: '90426',
        proveedorOc: proveedorNombre,
        proveedorFactura: proveedorNombre,
        monto: 238000,
        fechaDocumento: FECHA,
        tipoDte: '33',
        estado: 'CONTABILIZADA',
      },
    });
    rec(
      'CMP-04',
      c.status < 300 && String(c.data?.estado || '').includes('CONTAB') ? 'PASS' : 'FAIL',
      `PUT CONTABILIZADA ${c.status} estado=${c.data?.estado} asiento=${c.data?.asientoId || c.data?.asientoNumero || '-'} ${msgOf(c.data)}`,
      USERS.elena.email,
    );
  }

  // Clara ve asientos
  const asientos = await req('GET', `/asientos?periodo=${PERIODO}`, tok('clara'));
  const asientos2 =
    asientos.status >= 400 ? await req('GET', `/contabilidad/asientos?periodo=${PERIODO}`, tok('clara')) : asientos;
  const asi = asientos.status < 400 ? asientos : asientos2;
  const nAsi = arr(asi.data).length;
  rec('CON-01', asi.status < 300 ? 'PASS' : 'FAIL', `GET asientos ${asi.status} n=${nAsi}`, USERS.clara.email);

  // Reabrir si quedó cerrado de un intento anterior, luego cerrar con datos
  await req('POST', `/contratistas/traspaso-cierre/${PERIODO}/reabrir`, {
    ...tok('bruno'),
    body: { motivo: 'Reabrir antes de cierre final recorrido abril' },
  });
  const cierreGet = await req('GET', `/contratistas/traspaso-cierre?periodo=${PERIODO}`, tok('bruno'));
  rec('CTR-09-PRE', cierreGet.status < 400 ? 'PASS' : 'FAIL', `GET traspaso-cierre ${cierreGet.status} ${msgOf(cierreGet.data)}`, USERS.bruno.email);

  const ci = await req('POST', '/contratistas/traspaso-cierre', {
    ...tok('bruno'),
    body: { periodo: PERIODO },
  });
  rec('CTR-09', ci.status < 300 ? 'PASS' : 'FAIL', `POST traspaso-cierre ${ci.status} monto=${ci.data?.montoTotal} cerrado=${ci.data?.cerrado} ${msgOf(ci.data)}`, USERS.bruno.email);

  // Negativo Paula contabiliza
  if (created.ids.factura) {
    const neg = await req('PUT', `/registros-compra/${created.ids.factura}`, {
      ...tok('paula'),
      body: { estado: 'CONTABILIZADA' },
    });
    rec('NEG-02', neg.status === 403 || neg.status === 401 ? 'PASS' : 'FAIL', `Paula PUT registro ${neg.status}`, USERS.paula.email);
  }

  // VB param visible
  const vb = await req('GET', '/vb-reversa-param', tok('clara'));
  rec(
    'REV-04',
    vb.status < 300 && vb.data?.vbReversaContabilidadEmail === USERS.clara.email ? 'PASS' : 'FAIL',
    `vb param ${vb.status} ctr=${vb.data?.vbReversaContratistasEmail} conta=${vb.data?.vbReversaContabilidadEmail}`,
    USERS.clara.email,
  );

  const pass = cases.filter((c) => c.result === 'PASS').length;
  const fail = cases.filter((c) => c.result === 'FAIL').length;
  const blocked = cases.filter((c) => c.result === 'BLOCKED' || c.result === 'SKIP').length;

  const outDir = join(
    dirname(fileURLToPath(import.meta.url)),
    '../../docs/qa/resultados/2026-11-11-recorrido-ctr-compras-conta-abril',
  );
  mkdirSync(outDir, { recursive: true });
  const md = `# Resultados recorrido CTR→Compras→Conta abril 2026

**Entorno:** local  
**Periodo:** ${PERIODO}  
**Empresa:** ${EMP}  
**Fecha ejecucion:** ${new Date().toISOString()}

## Conteo

| PASS | FAIL | SKIP/BLOCKED | Total |
|---|---|---|---|
| ${pass} | ${fail} | ${blocked} | ${cases.length} |

## Casos

| ID | Resultado | Usuario | Evidencia |
|---|---|---|---|
${cases.map((c) => `| ${c.id} | ${c.result} | ${c.user} | ${String(c.evidencia).replace(/\|/g, '/')} |`).join('\n')}

## IDs creados

\`\`\`json
${JSON.stringify(created.ids, null, 2)}
\`\`\`

## Plan

Ver \`docs/qa/planes/PLAN-RECORRIDO-CTR-COMPRAS-CONTA-ABRIL-2026.md\`
`;
  writeFileSync(join(outDir, 'RESULTADOS.md'), md, 'utf8');
  writeFileSync(join(outDir, 'resultados.json'), JSON.stringify({ pass, fail, blocked, cases, created }, null, 2), 'utf8');
  console.log(`\nResumen PASS=${pass} FAIL=${fail} → ${outDir}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
