const API = 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';
const OPS = 'demo123';

async function login(email) {
  const r = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: OPS }),
  });
  const d = await r.json();
  return { status: r.status, token: d.token || d.accessToken, data: d };
}

async function req(method, path, token, body) {
  const headers = { Accept: 'application/json', Authorization: `Bearer ${token}`, 'X-Empresa-Id': EMP };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const r = await fetch(`${API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { _text: text.slice(0, 300) };
  }
  return { status: r.status, data };
}

const out = {};
const lh = await login('lherrera@almahue.cl');
const periodos = await req('GET', '/periodos-contables', lh.token);
const list = Array.isArray(periodos.data) ? periodos.data : [];
out.periodos = list.map((p) => ({ codigo: p.codigo, estado: p.estado, id: p.id }));
const per07 = list.find((p) => p.codigo === '2026-07');
out.P18_02 = { periodo07: per07?.estado || 'missing' };

if (per07?.estado === 'CERRADO') {
  const oc = await req('POST', '/compras/ordenes-compra', lh.token, {
    fecha: '2026-07-15',
    proveedorId: 'placeholder',
    proveedorNombre: 'QA',
    moneda: 'CLP',
    tipo: 'SERVICIO',
    lineas: [{ descripcion: 'QA', cantidad: 1, precioUnitario: 1000 }],
  });
  out.P18_03 = { status: oc.status, message: oc.data?.message || oc.data };
}

const clara = await login('cvidal@almahuexport.cl');
if (per07?.id) {
  const abrir = await req('POST', `/periodos-contables/${per07.id}/reabrir-ciclo-modulo`, clara.token, {
    pin: '4821',
    motivo: 'QA CU-13 orden desechable',
    solicitudId: 'no-ejecutar',
  });
  out.P19_02 = { status: abrir.status, message: abrir.data?.message || abrir.data };
}

const bruno = await login('blagos@almahuexport.cl');
const reabrir = await req('POST', '/contratistas/traspaso-cierre/2026-07/reabrir', bruno.token, {
  motivo: 'QA CU-13 candado',
  pin: '4821',
});
out.P19_03 = { status: reabrir.status, message: reabrir.data?.message || reabrir.data };

console.log(JSON.stringify(out, null, 2));