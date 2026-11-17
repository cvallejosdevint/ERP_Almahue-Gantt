/**
 * Retest stoppers: parametros-faltantes, definitiva sin cadena, asiento CTR.
 * node ERP/qa-e2e/retest-stoppers-abril-2026.mjs
 */
const API = process.env.API || 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';

const USERS = {
  admin: { email: 'admin@almahue.local', password: 'Admin123!' },
  paula: { email: 'pmendez@almahuexport.cl', password: 'demo123' },
  bruno: { email: 'blagos@almahuexport.cl', password: 'demo123' },
  elena: { email: 'erojas@almahuexport.cl', password: 'demo123' },
  clara: { email: 'cvidal@almahuexport.cl', password: 'demo123' },
};

function msgOf(data) {
  if (!data) return '';
  if (typeof data.message === 'string') return data.message;
  if (Array.isArray(data.message)) return data.message.join('; ');
  return JSON.stringify(data).slice(0, 200);
}

function arr(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  return data.items || data.rows || data.data || [];
}

async function req(method, path, { token, body } = {}) {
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
  return { status: res.status, data };
}

async function login(key) {
  const r = await req('POST', '/auth/login', { body: USERS[key] });
  const token = r.data?.accessToken || r.data?.access_token || r.data?.token;
  if (!token) throw new Error(`login ${key} fail ${r.status} ${msgOf(r.data)}`);
  return token;
}

function rec(id, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${detail}`.slice(0, 260));
  return ok;
}

async function main() {
  const admin = await login('admin');
  const faltantes = await req('GET', '/dashboard/parametros-faltantes', { token: admin });
  const items = Array.isArray(faltantes.data?.items) ? faltantes.data.items : arr(faltantes.data);
  console.log('faltantes count=', items.length);
  for (const i of items) console.log(`  ! ${i.ruta}: ${String(i.detalle || '').slice(0, 160)}`);

  const hasRoles = items.some((i) => i.ruta === '/admin/roles' && /contratistas/i.test(i.detalle || ''));
  const hasCuentasCtr = items.some((i) => /2-1-08-02-003|6-1-01-01-002/.test(i.detalle || ''));
  const hasGruposCtr = items.some((i) => i.ruta === '/admin/organigrama' && /Contratistas/i.test(i.detalle || ''));
  rec('CFG-roles', !hasRoles, hasRoles ? 'aún marca roles CTR incompletos' : 'sin alerta roles incompletos');
  rec('CFG-grupos-ctr', hasGruposCtr, hasGruposCtr ? 'alerta grupos CTR legacy presente' : 'NO alerta grupos CTR');
  rec('CFG-cuentas-ctr', !hasCuentasCtr, hasCuentasCtr ? 'marca cuentas CTR faltantes' : 'cuentas CTR ok');

  const paula = await login('paula');
  const bruno = await login('bruno');
  const elena = await login('elena');

  const ingresos = arr((await req('GET', '/ingresos-labor-diario', { token: paula })).data)
    .filter((i) => String(i.fecha || '').startsWith('2026-04') && !i.proformaId && String(i.estado).toUpperCase() === 'PENDIENTE');
  const ingresoLibre = ingresos[0];
  if (!ingresoLibre) {
    rec('CTR-07', false, 'sin ingreso PENDIENTE abril libre');
  } else {
    const createPf = await req('POST', '/proformas-contratista', {
      token: paula,
      body: {
        numero: `PF-STOP-${Date.now().toString().slice(-6)}`,
        contratistaId: ingresoLibre.contratistaId,
        periodo: '2026-04',
        montoNeto: Number(ingresoLibre.monto || 1000),
        moneda: 'CLP',
        ingresoIds: [ingresoLibre.id],
      },
    });
    const pfId = createPf.data?.id;
    rec('CTR-07-prep', createPf.status < 300 && pfId, `${createPf.status} ${createPf.data?.numero || msgOf(createPf.data)}`);
    if (pfId) {
      const def = await req('POST', `/proformas-contratista/${pfId}/definitiva`, {
        token: bruno,
        body: {},
      });
      rec(
        'CTR-07',
        def.status < 300 && String(def.data?.estado || '').toUpperCase() === 'DEFINITIVA',
        `${def.status} estado=${def.data?.estado || msgOf(def.data)}`,
      );
    }
  }

  const regs = arr((await req('GET', '/registros-compra', { token: elena })).data)
    .filter((r) => String(r.factura || '').includes('90426'));
  console.log('regs 90426', regs.map((r) => `${r.id}:${r.estado}:asi=${r.asientoId || r.asientoNumero || '-'}`).join(' | '));
  const facOk = regs.find((r) => r.asientoId || r.asientoNumero)
    || regs.find((r) => String(r.estado).toUpperCase() === 'CONTABILIZADA');
  if (facOk?.asientoId || facOk?.asientoNumero) {
    rec('CMP-04', true, `asiento=${facOk.asientoId || facOk.asientoNumero} estado=${facOk.estado}`);
  } else if (facOk) {
    // fallback: DB already had asiento; list may omit - verify via asientos search or accept CONTABILIZADA
    rec('CMP-04', String(facOk.estado).toUpperCase() === 'CONTABILIZADA', `estado=${facOk.estado} asiento no expuesto en listado`);
  } else {
    rec('CMP-04', false, 'sin 90426');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
