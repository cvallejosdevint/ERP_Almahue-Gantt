const API = 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';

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
  try { data = text ? JSON.parse(text) : null; } catch { data = { _text: text.slice(0, 400) }; }
  return { status: res.status, data };
}

async function login(email, password = 'demo123') {
  const r = await req('POST', '/auth/login', { body: { email, password } });
  return { token: r.data?.token || r.data?.accessToken, status: r.status, data: r.data };
}

const emails = [
  ['admin', 'admin@almahue.local', 'Admin123!'],
  ['paula', 'pmendez@almahuexport.cl'],
  ['bruno', 'blagos@almahuexport.cl'],
  ['clara', 'cvidal@almahuexport.cl'],
  ['hugo', 'hsaez@almahuexport.cl'],
  ['natalia', 'nbravo@almahuexport.cl'],
];

const out = {};
for (const [k, email, pass] of emails) {
  const l = await login(email, pass || 'demo123');
  out[k] = { login: l.status, token: Boolean(l.token), msg: l.data?.message || l.data?.email };
}
const admin = await login('admin@almahue.local', 'Admin123!');
const tok = admin.token;
const vb = await req('GET', '/vb-reversa-param', { token: tok });
const periodos = await req('GET', '/contabilidad/periodos', { token: tok });
const pList = Array.isArray(periodos.data) ? periodos.data : (periodos.data?.items || periodos.data || []);
const perBrief = (Array.isArray(pList) ? pList : []).map((p) => ({
  codigo: p.codigo || p.periodo || p.periodoYm,
  estado: p.estado,
})).slice(0, 20);

const months = ['2026-08', '2026-09', '2026-10', '2026-11'];
const mods = {};
for (const m of months) {
  const ctr = await req('GET', `/contratistas/traspaso-cierre/${m}`, { token: tok });
  const ins = await req('GET', `/insumos/cierre-bodega?periodo=${m}`, { token: tok });
  const af = await req('GET', `/activo-fijo/traspaso?periodoYm=${m}`, { token: tok });
  mods[m] = {
    ctr: { status: ctr.status, cerrado: ctr.data?.cerrado, id: ctr.data?.id, n: ctr.data?.proformas, monto: ctr.data?.montoTotal, msg: ctr.data?.message },
    ins: { status: ins.status, cerrado: ins.data?.cerrado, id: ins.data?.cierreId || ins.data?.id, mov: ins.data?.movimientos?.length, msg: ins.data?.message },
    af: { status: af.status, cerrado: af.data?.cerrado, n: af.data?.lineas?.length, total: af.data?.total, msg: af.data?.message },
  };
}

console.log(JSON.stringify({ out, vb: vb.data, periodos: perBrief, mods }, null, 2));
