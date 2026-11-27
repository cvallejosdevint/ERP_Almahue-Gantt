const API = 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';
async function login() {
  const r = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Empresa-Id': EMP },
    body: JSON.stringify({ email: 'admin@almahue.local', password: 'Admin123!' }),
  });
  const d = await r.json();
  return d.token || d.accessToken;
}
async function get(token, p) {
  const r = await fetch(`${API}${p}`, {
    headers: { Authorization: `Bearer ${token}`, 'X-Empresa-Id': EMP, Accept: 'application/json' },
  });
  const t = await r.text();
  let d; try { d = JSON.parse(t); } catch { d = t.slice(0, 200); }
  const arr = Array.isArray(d) ? d : d.items || d.rows || d.data || [];
  return { status: r.status, n: Array.isArray(arr) ? arr.length : 0, data: d };
}
function arr(d) {
  if (Array.isArray(d)) return d;
  if (!d || typeof d !== 'object') return [];
  return d.items || d.rows || d.data || [];
}
const t = await login();
for (const p of [
  '/periodos-contables',
  '/proveedores',
  '/ficha/proveedores',
  '/actividades',
  '/contratistas/traspaso-cierre/2026-08',
  '/insumos/cierre-bodega?periodo=2026-08',
  '/activo-fijo/traspaso?periodoYm=2026-08',
  '/movimientos-bodega',
  '/cuentas?imputable=true',
]) {
  const r = await get(t, p);
  const sample = arr(r.data)[0] || (typeof r.data === 'object' ? r.data : null);
  const keys = sample && typeof sample === 'object' ? Object.keys(sample).slice(0, 12) : [];
  console.log(p, r.status, r.n, keys.join(','), JSON.stringify(sample).slice(0, 180));
}
const ocs = await get(t, '/ordenes-compra');
const tipos = {};
for (const o of arr(ocs.data)) tipos[`${o.tipo}|${o.estado}`] = (tipos[`${o.tipo}|${o.estado}`] || 0) + 1;
console.log('OC tipos', tipos);
const c = await get(t, '/cuentas');
const rows = arr(c.data);
const leaf = rows.filter((x) => x.imputable || x.esImputable || x.permiteMovimiento);
console.log('cuentas n', rows.length, 'leafish', leaf.length);
console.log('sample cuenta', JSON.stringify(rows.find((x) => /gasto|deprec|maquin/i.test(`${x.nombre}${x.codigo}`)) || rows[20]).slice(0, 250));
const rec = await get(t, '/registros-compra');
const r0 = arr(rec.data)[0];
console.log('reg0', JSON.stringify(r0).slice(0, 300));
const prov = await get(t, '/proveedores').catch(() => null);
const fich = await get(t, '/contrapartes?rol=PROVEEDOR');
console.log('contrapartes', fich.status, fich.n, JSON.stringify(arr(fich.data)[0]).slice(0, 180));
