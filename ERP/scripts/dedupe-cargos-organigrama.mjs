/**
 * Elimina cargos duplicados en organigrama (misma area + nombre + rango).
 * Canon: deja BOD-INS y quita clones como SUP-BOD para «Supervisor de Bodega» en ABASTECIMIENTO.
 *
 * Uso local:
 *   node ERP/scripts/dedupe-cargos-organigrama.mjs
 *
 * Prod EMP-1:
 *   BASE=http://45.7.229.46/almahue-erp/api/v1 EMPRESA_ID=EMP-1 EMAIL=admin@almahue.local PASS=Admin123! \\
 *     node ERP/scripts/dedupe-cargos-organigrama.mjs
 *
 * Solo simulacion:
 *   DRY_RUN=1 ...
 */
const BASE = process.env.BASE || 'http://127.0.0.1:3001/api/v1';
const EMAIL = process.env.EMAIL || 'admin@almahue.local';
const PASS = process.env.PASS || 'Admin123!';
const EMPRESA_ID = process.env.EMPRESA_ID || 'EMP-1';
const DRY_RUN = process.env.DRY_RUN === '1' || process.env.DRY_RUN === 'true';

/** Codigo canonico por clave area|nombre normalizado. */
const CANON_POR_CLAVE = new Map([
  ['ABASTECIMIENTO|supervisor de bodega', 'BOD-INS'],
]);

const REGLAS = [
  {
    ramaCodigos: ['ABASTECIMIENTO'],
    nombreExacto: 'Supervisor de Bodega',
    codigoCanonico: 'BOD-INS',
    codigosDescartar: ['SUP-BOD'],
  },
];

async function login() {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASS }),
  });
  if (!r.ok) throw new Error(`login ${r.status} ${await r.text()}`);
  const j = await r.json();
  return j.accessToken || j.token;
}

function headers(token) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'x-empresa-id': EMPRESA_ID,
  };
}

async function jget(pathName, h) {
  const r = await fetch(`${BASE}/${pathName}`, { headers: h });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`GET ${pathName} ${r.status} ${JSON.stringify(body)}`);
  return body;
}

async function jput(pathName, h, body) {
  if (DRY_RUN) {
    console.log('[dry] PUT', pathName, body?.codigo ?? body.activo);
    return body;
  }
  const r = await fetch(`${BASE}/${pathName}`, { method: 'PUT', headers: h, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`PUT ${pathName} ${r.status} ${JSON.stringify(out)}`);
  return out;
}

function claveCargo(c, ramaPorId) {
  const rama = ramaPorId.get(c.ramaId);
  const codigoRama = String(rama?.codigo || c.rama || '').trim().toUpperCase();
  const nombre = String(c.nombre || '').trim().toLowerCase();
  return `${codigoRama}|${nombre}`;
}

function miembrosCount(c) {
  const m = c.miembros || c.usuariosAsignados || [];
  return Array.isArray(m) ? m.length : 0;
}

async function desactivarCargo(c, h) {
  await jput(`cargos-jerarquicos/${c.id}`, h, {
    nombre: c.nombre,
    ramaId: c.ramaId,
    rango: c.rango,
    nivel: c.nivel,
    padreCargoId: c.padreCargoId ?? null,
    modalidadEscala: c.modalidadEscala,
    tipoAprobacion: c.tipoAprobacion,
    modulos: c.modulos ?? [],
    miembroIds: [],
    activo: false,
  });
}

function eligeCanonico(grupo, codigoPreferido) {
  const porCodigo = grupo.find((c) => c.codigo === codigoPreferido);
  if (porCodigo) return porCodigo;
  const conTitular = [...grupo].sort((a, b) => miembrosCount(b) - miembrosCount(a));
  return conTitular[0];
}

async function main() {
  const token = await login();
  const h = headers(token);
  const [ramas, cargos] = await Promise.all([
    jget('ramas-jerarquicas', h),
    jget('cargos-jerarquicos', h),
  ]);
  const ramaPorId = new Map((ramas || []).map((r) => [r.id, r]));
  const activos = (cargos || []).filter((c) => c.activo !== false);

  const removidos = [];

  for (const regla of REGLAS) {
    const candidatos = activos.filter((c) => {
      const rama = ramaPorId.get(c.ramaId);
      const codigoRama = String(rama?.codigo || '').toUpperCase();
      if (!regla.ramaCodigos.includes(codigoRama)) return false;
      if (String(c.nombre || '').trim() !== regla.nombreExacto) return false;
      return true;
    });
    if (candidatos.length <= 1) continue;

    const canon = eligeCanonico(candidatos, regla.codigoCanonico);
    for (const c of candidatos) {
      if (c.id === canon.id) continue;
      const forzar =
        regla.codigosDescartar.includes(c.codigo)
        || miembrosCount(c) === 0;
      if (!forzar) continue;
      console.log('dedupe off', c.codigo || c.id, '-> canon', canon.codigo);
      await desactivarCargo(c, h);
      removidos.push({ id: c.id, codigo: c.codigo, canon: canon.codigo });
    }
  }

  const porClave = new Map();
  for (const c of activos) {
    if (removidos.some((x) => x.id === c.id)) continue;
    const k = claveCargo(c, ramaPorId);
    if (!porClave.has(k)) porClave.set(k, []);
    porClave.get(k).push(c);
  }

  for (const [k, grupo] of porClave) {
    if (grupo.length <= 1) continue;
    const preferido = CANON_POR_CLAVE.get(k);
    const canon = eligeCanonico(grupo, preferido);
    for (const c of grupo) {
      if (c.id === canon.id) continue;
      if (miembrosCount(c) > 0 && c.codigo && c.codigo === canon.codigo) continue;
      console.log('dedupe clave off', c.codigo || c.id, k, 'canon', canon.codigo);
      await desactivarCargo(c, h);
      removidos.push({ id: c.id, codigo: c.codigo, clave: k, canon: canon.codigo });
    }
  }

  try {
    if (!DRY_RUN) {
      await fetch(`${BASE}/ramas-jerarquicas/sync-escalas`, {
        method: 'POST',
        headers: h,
        body: '{}',
      });
      console.log('sync-escalas OK');
    }
  } catch (e) {
    console.warn('sync-escalas skip:', e.message);
  }

  console.log('RESUMEN dedupe', { desactivados: removidos.length, detalle: removidos });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});