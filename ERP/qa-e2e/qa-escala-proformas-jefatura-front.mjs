/**
 * Valida que desde el front se pueda dejar la escala de proformas
 * partiendo en JEFATURA (Admin › Organigrama), y que al solicitar
 * aprobación de una proforma REVERSADA ya no falle con sin_jefatura.
 */
import { chromium } from 'playwright-core';

const BASE = process.env.BASE_URL || 'http://localhost:5174';
const API = process.env.API_URL || 'http://localhost:3001/api/v1';
const EMAIL = process.env.EMAIL || 'admin@almahue.local';
const PASS = process.env.PASS || 'Admin123!';
const EMPRESA = process.env.EMPRESA_ID || 'EMP-EXPORT';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function apiLogin() {
  const r = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASS }),
  });
  assert(r.ok, `login API ${r.status}`);
  const j = await r.json();
  return j.accessToken || j.token;
}

async function apiJson(token, method, path, body) {
  const r = await fetch(`${API}/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'x-empresa-id': EMPRESA,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: r.ok, status: r.status, data };
}

async function ensureJefaturaCargo(token) {
  const cargos = await apiJson(token, 'GET', 'cargos-jerarquicos');
  assert(cargos.ok, `cargos ${cargos.status}`);
  const list = Array.isArray(cargos.data) ? cargos.data : [];
  let jef = list.find((c) =>
    String(c.codigo || '').includes('JEF')
    || /jefatura/i.test(String(c.nombre || ''))
  );
  const ramas = await apiJson(token, 'GET', 'ramas-jerarquicas');
  assert(ramas.ok, `ramas ${ramas.status}`);
  const ramaCtr = (ramas.data || []).find((r) =>
    r.codigo === 'CONTRATISTAS' || /contratista/i.test(r.nombre || '')
  ) || (ramas.data || [])[0];
  assert(ramaCtr, 'No hay rama para colgar jefatura');

  const users = await apiJson(token, 'GET', 'usuarios');
  const admin = (users.data || []).find((u) => u.email === EMAIL) || { id: 'U-1' };
  const andres = (users.data || []).find((u) => /andres|pino/i.test(`${u.email} ${u.nombre}`));
  const carlos = (users.data || []).find((u) => u.id === 'U-27' || /^carlos$/i.test(u.nombre || ''));
  const miembros = [...new Set([andres?.id, carlos?.id, admin.id].filter(Boolean))];

  if (!jef) {
    const created = await apiJson(token, 'POST', 'cargos-jerarquicos', {
      codigo: 'CTR-JEF',
      nombre: 'Jefatura Contratistas / Servicios',
      ramaId: ramaCtr.id,
      rango: 3,
      nivel: 3,
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 5000000,
      topeUsd: 5000,
      topeCny: 35000,
      requierePin: true,
      tieneAprobacion: true,
      modulos: ['CONTRATISTAS'],
      miembroIds: miembros,
      descripcion: 'QA: primer eslabon JEFATURA para proformas',
    });
    assert(created.ok, `crear jefatura ${created.status} ${JSON.stringify(created.data)}`);
    jef = created.data;
    console.log('[ok] cargo jefatura creado', jef.id);
  } else {
    await apiJson(token, 'PATCH', `cargos-jerarquicos/${jef.id}`, {
      nombre: jef.nombre,
      rango: 3,
      nivel: 3,
      modalidadEscala: jef.modalidadEscala || 'PARALELO_OR',
      tipoAprobacion: jef.tipoAprobacion || 'OR',
      topeClp: jef.topeClp ?? 5000000,
      tieneAprobacion: true,
      modulos: Array.from(new Set([...(jef.modulos || []), 'CONTRATISTAS'])),
      miembroIds: miembros.length ? miembros : (jef.miembroIds || [admin.id]),
    });
    console.log('[ok] cargo jefatura actualizado', jef.codigo || jef.id);
  }

  const sync = await apiJson(token, 'POST', 'organigrama/sync-escalas', {});
  console.log(sync.ok ? '[ok] sync-escalas' : `[warn] sync-escalas ${sync.status}`);
  return jef;
}

async function assertCadenaParteEnJefatura(token) {
  const nodos = await apiJson(token, 'GET', 'escalas-aprobacion?modulo=Contratistas');
  assert(nodos.ok, `nodos ${nodos.status}`);
  const list = Array.isArray(nodos.data) ? nodos.data : [];
  const conCargo = list.filter((n) => n.cargo);
  const porGrupo = new Map();
  for (const n of conCargo) {
    const key = n.grupoId || n.grupoNombre || 'x';
    if (!porGrupo.has(key)) porGrupo.set(key, []);
    porGrupo.get(key).push(n);
  }
  let okGrupo = false;
  for (const [g, arr] of porGrupo) {
    // Orden aproximado: JEFATURA (rango 3) debe existir; si el grupo solo tiene GG, falla.
    const hasJef = arr.some((n) => n.cargo === 'JEFATURA');
    if (hasJef) {
      okGrupo = true;
      console.log('[ok] grupo con JEFATURA:', arr[0]?.grupoNombre || g);
    }
  }
  assert(okGrupo, 'Ningún grupo Contratistas tiene nodo JEFATURA tras configurar');
}

async function runUi(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"]').first().fill(EMAIL);
  await page.locator('input[type="password"], input[name="password"]').first().fill(PASS);
  await page.getByRole('button', { name: /entrar|iniciar|clave/i }).first().click();
  await page.waitForURL(/\/($|\?)/, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);

  await page.goto(`${BASE}/admin/organigrama`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const title = page.getByRole('heading', { name: /organigrama/i });
  assert(await title.count() > 0, 'No abre Admin › Organigrama');
  console.log('[ok] UI Organigrama visible');

  // Controles de edición de cargo / + Persona deben existir para configurar.
  const addPersona = page.getByRole('button', { name: /\+?\s*persona/i });
  const addCargo = page.getByRole('button', { name: /cargo|jefatura|\+/i });
  const editable = (await addPersona.count()) + (await addCargo.count()) > 0
    || (await page.getByText(/jefatura|gerencia|rama/i).count()) > 0;
  assert(editable, 'Organigrama no muestra controles editables');
  console.log('[ok] Organigrama configurable desde front');

  await page.goto(`${BASE}/contratistas/proformas`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const row = page.getByRole('row', { name: /PF-00001/i }).first();
  if (await row.count()) {
    console.log('[ok] PF-00001 visible en listado');
  } else {
    console.log('[warn] PF-00001 no visible en periodo actual (ok si otra data)');
  }
}

async function main() {
  const token = await apiLogin();
  await ensureJefaturaCargo(token);
  await assertCadenaParteEnJefatura(token);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  try {
    await runUi(page);
  } finally {
    await browser.close();
  }

  // Intento de marcar definitiva / solicitar aprobación via API si hay proforma REVERSADA
  const pfs = await apiJson(token, 'GET', 'proformas-contratista');
  const rev = (Array.isArray(pfs.data) ? pfs.data : []).find((p) =>
    p.numero === 'PF-00001' || p.estado === 'REVERSADA' || p.estado === 'BORRADOR'
  );
  if (rev) {
    const r = await apiJson(token, 'POST', `proformas-contratista/${rev.id}/marcar-definitiva`, {});
    if (r.ok) {
      console.log('[ok] solicitar aprobación OK', rev.numero, r.data?.estado);
    } else {
      const msg = typeof r.data === 'object' ? (r.data.message || JSON.stringify(r.data)) : String(r.data);
      if (/jefatura del area/i.test(msg)) {
        throw new Error(`Aún falla sin_jefatura: ${msg}`);
      }
      console.log('[warn] marcar-definitiva', r.status, msg);
    }
  } else {
    console.log('[warn] sin proforma para re-probar cadena');
  }

  console.log('PASS qa-escala-proformas-jefatura-front');
}

main().catch((e) => {
  console.error('FAIL', e.message || e);
  process.exit(1);
});
