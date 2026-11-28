const API = 'http://localhost:3001/api/v1';

/** Login real via API + inyeccion de sesion (evita flaky UI login en harness). */
export async function loginInforme(
  page,
  opts = {},
) {
  const {
    email = 'admin@almahue.local',
    password = 'Admin123!',
    periodo = '2026-10',
    base = 'http://localhost:5174',
    empresaId,
    empresaNombre,
  } = opts;

  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(`login API ${res.status}`);
  }
  const data = await res.json();
  const user = { ...data.user, token: data.token, refreshToken: data.refreshToken };
  if (empresaId) {
    user.empresaId = empresaId;
    if (empresaNombre) user.empresa = empresaNombre;
  }

  await page.goto(`${base}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(
    ({ session, ym }) => {
      localStorage.setItem('erp.session', JSON.stringify(session));
      localStorage.setItem('almahue-erp-demo-mode', 'false');
      localStorage.setItem(
        'almahue-erp-periodo-contable',
        JSON.stringify({ codigo: ym, nombre: 'Mes QA', abierto: true }),
      );
      localStorage.setItem('almahue-erp-periodo-prompted', '1');
      if (session.empresaId) {
        localStorage.setItem('almahue-erp-selected-empresa', String(session.empresaId));
      }
    },
    { session: user, ym: periodo },
  );
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 20_000 }).catch(() => {});
  await page.reload({ waitUntil: 'load' });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 20_000 }).catch(() => {});
}

export async function apiLogin(email, password = 'Admin123!') {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`login API ${res.status}`);
  return res.json();
}

export async function fetchGuiaDocIds(token, empresaId, folios) {
  const res = await fetch(`${API}/guias-despacho`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Empresa-Id': empresaId,
    },
  });
  if (!res.ok) throw new Error(`guias ${res.status}`);
  const rows = await res.json();
  const arr = Array.isArray(rows) ? rows : rows?.data ?? [];
  const wanted = new Set(folios);
  return arr.filter((r) => wanted.has(r.folio)).map((r) => r.id);
}

export async function dismissModals(page, periodo = '2026-10') {
  const confirm = page.getByRole('button', { name: new RegExp(`Confirmar ${periodo}`, 'i') });
  if (await confirm.isVisible().catch(() => false)) await confirm.click();
  await page.getByRole('button', { name: /Más tarde|Mas tarde/i }).click().catch(() => {});
}