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
  const t = await res.text();
  let d = null;
  try { d = t ? JSON.parse(t) : null; } catch { d = { _t: t.slice(0, 200) }; }
  return { status: res.status, data: d };
}
function arr(d) {
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.items)) return d.items;
  if (Array.isArray(d?.data)) return d.data;
  return [];
}
const login = await req('POST', '/auth/login', { body: { email: 'admin@almahue.local', password: 'Admin123!' } });
const tok = login.data.token || login.data.accessToken;
const paths = [
  '/insumos', '/bodegas', '/activo-fijo/familias', '/activo-fijo/subfamilias',
  '/activo-fijo/ubicaciones', '/ordenes-compra', '/registros-compra', '/contratistas',
  '/labores', '/actividades-contratista', '/centros-costo', '/cuentas',
];
for (const p of paths) {
  const r = await req('GET', p, { token: tok });
  const a = arr(r.data);
  const s = a[0] ? Object.fromEntries(Object.entries(a[0]).filter(([k]) => ['id','codigo','nombre','razonSocial','numero','estado','folio','nroFactura','insumoId'].includes(k)).slice(0, 8)) : null;
  console.log(p, r.status, a.length, JSON.stringify(s));
}
