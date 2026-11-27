const API = 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';
const login = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Empresa-Id': EMP },
  body: JSON.stringify({ email: 'admin@almahue.local', password: 'Admin123!' }),
}).then((r) => r.json());
const token = login.token || login.accessToken;
for (const p of [
  '/organigrama',
  '/organigrama/ramas',
  '/admin/organigrama',
  '/ramas',
  '/ramas-documento',
  '/grupos-aprobacion',
  '/escalas-aprobacion',
]) {
  const r = await fetch(`${API}${p}`, {
    headers: { Authorization: `Bearer ${token}`, 'X-Empresa-Id': EMP },
  });
  const t = await r.text();
  console.log(p, r.status, t.slice(0, 180));
}
