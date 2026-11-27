/**
 * Sincroniza estructura de organigrama (ramas + cargos) en un tenant, sin titulares.
 * Canon: mismo layout que seed-organigrama-prod-real.mjs + escala Admin 3.2 (Tesorería) > 3.1 (Contabilidad).
 *
 * Idempotente por codigo. No borra usuarios. Quita miembroIds en todos los cargos.
 * Elimina basura conocida (rama TEST sin código, cargos JEF-xxxx autogenerados).
 *
 * Uso:
 *   node ERP/scripts/sync-organigrama-estructura-sin-titulares.mjs
 *   BASE=http://45.7.229.46/almahue-erp/api/v1 EMAIL=admin@almahue.local PASS=Admin123! EMPRESA_ID=EMP-1 node ...
 *
 * Opcional exportar desde otra API (ej. local con datos):
 *   SOURCE_BASE=http://127.0.0.1:3001/api/v1 SOURCE_EMPRESA=EMP-1 ... (solo lectura; aún aplica canon con miembros vacíos)
 */
const BASE = process.env.BASE || 'http://127.0.0.1:3001/api/v1';
const EMAIL = process.env.EMAIL || 'admin@almahue.local';
const PASS = process.env.PASS || 'Admin123!';
const EMPRESA_ID = process.env.EMPRESA_ID || 'EMP-1';
const DRY_RUN = process.env.DRY_RUN === '1' || process.env.DRY_RUN === 'true';

/** Códigos de cargo esperados; otros activos con patrón JEF-\d+ se desactivan/borran */
const CARGO_WHITELIST = new Set([
  'GG-01',
  'ADM-GER',
  'ADM-JEF-CONT',
  'ADM-JEF-TESO',
  'ADM-ANA-CONT',
  'AGR-GER',
  'AGR-JEF-CTRL',
  'AGR-ANA-CTRL',
  'PCK-GER',
  'PCK-JEF-MAT',
  'PCK-ASI',
  'CTR-GER',
  'CTR-JEF',
]);

const RAMAS = [
  {
    codigo: 'DIRECCION',
    nombre: 'Dirección General',
    subtitulo: 'Gerencia General y Directorio',
    nivel: 1,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    colorBadge: 'bg-rose-100 text-rose-800 border-rose-300',
    colorBorder: 'border-rose-400',
    colorBg: 'bg-rose-50/70',
    colorText: 'text-rose-900',
    orden: 1,
    padreCodigo: null,
  },
  {
    codigo: 'ADMINISTRACION',
    nombre: 'Rama Administración y Finanzas',
    subtitulo: 'Contabilidad, tesorería y control',
    nivel: 2,
    padreCodigo: 'DIRECCION',
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    colorBadge: 'bg-purple-100 text-purple-800 border-purple-300',
    colorBorder: 'border-purple-400',
    colorBg: 'bg-purple-50/70',
    colorText: 'text-purple-900',
    orden: 2,
  },
  {
    codigo: 'AGRICOLA',
    nombre: 'Rama Agrícola / Faena',
    subtitulo: 'Gerencia de área transversal',
    nivel: 2,
    padreCodigo: 'DIRECCION',
    modulos: ['COMPRAS', 'INSUMOS'],
    colorBadge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    colorBorder: 'border-emerald-400',
    colorBg: 'bg-emerald-50/70',
    colorText: 'text-emerald-900',
    orden: 3,
  },
  {
    codigo: 'PACKING',
    nombre: 'Rama Packing / Abastecimiento',
    subtitulo: 'Materiales y packing',
    nivel: 2,
    padreCodigo: 'DIRECCION',
    modulos: ['COMPRAS', 'INSUMOS'],
    colorBadge: 'bg-blue-100 text-blue-800 border-blue-300',
    colorBorder: 'border-blue-400',
    colorBg: 'bg-blue-50/70',
    colorText: 'text-blue-900',
    orden: 4,
  },
  {
    codigo: 'CONTRATISTAS',
    nombre: 'Rama Contratistas y Servicios',
    subtitulo: 'Proformas y cuadrillas',
    nivel: 2,
    padreCodigo: 'DIRECCION',
    modulos: ['CONTRATISTAS'],
    colorBadge: 'bg-amber-100 text-amber-800 border-amber-300',
    colorBorder: 'border-amber-400',
    colorBg: 'bg-amber-50/70',
    colorText: 'text-amber-900',
    orden: 5,
  },
];

function cargoDefs(ramaIds) {
  return [
    {
      codigo: 'GG-01',
      nombre: 'Gerencia General',
      ramaCodigo: 'DIRECCION',
      rango: 1,
      nivel: 1,
      padreCodigo: null,
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 30000000,
      topeUsd: 3000,
      topeCny: 3000,
      requierePin: true,
      modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
      descripcion: 'Tope de contencion tipeo.',
    },
    {
      codigo: 'ADM-GER',
      nombre: 'Gerencia Administración (vía área)',
      ramaCodigo: 'ADMINISTRACION',
      rango: 2,
      nivel: 2,
      padreCodigo: 'GG-01',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 50000000,
      topeUsd: 50000,
      topeCny: 350000,
      modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
      descripcion: 'Gerencia de área para Admin/Finanzas.',
    },
    {
      codigo: 'ADM-JEF-CONT',
      nombre: 'Jefatura Contabilidad / Admin',
      ramaCodigo: 'ADMINISTRACION',
      rango: 3.1,
      nivel: 3.1,
      padreCodigo: 'ADM-GER',
      modalidadEscala: 'ESCALONADO',
      tipoAprobacion: 'OR',
      topeClp: 5000000,
      topeUsd: 5000,
      topeCny: 35000,
      modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
      descripcion: 'Tramo superior escala secuencial Admin (3.1).',
    },
    {
      codigo: 'ADM-JEF-TESO',
      nombre: 'Jefatura Tesorería / Operaciones admin',
      ramaCodigo: 'ADMINISTRACION',
      rango: 3.2,
      nivel: 3.2,
      padreCodigo: 'ADM-GER',
      modalidadEscala: 'ESCALONADO',
      tipoAprobacion: 'OR',
      topeClp: 5000000,
      topeUsd: 5000,
      topeCny: 35000,
      modulos: ['COMPRAS', 'INSUMOS'],
      rangoEtiqueta: 'Tesorería',
      descripcion: 'Tramo inferior escala secuencial Admin (3.2 > 3.1).',
    },
    {
      codigo: 'ADM-ANA-CONT',
      nombre: 'Analista Contabilidad',
      ramaCodigo: 'ADMINISTRACION',
      rango: 4,
      nivel: 4,
      padreCodigo: 'ADM-JEF-CONT',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      tieneAprobacion: false,
      topeClp: 0,
      modulos: ['COMPRAS'],
      descripcion: 'Analista / emisora contabilidad.',
    },
    {
      codigo: 'AGR-GER',
      nombre: 'Gerencia Agrícola / Área',
      ramaCodigo: 'AGRICOLA',
      rango: 2,
      nivel: 2,
      padreCodigo: 'GG-01',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 50000000,
      topeUsd: 50000,
      topeCny: 350000,
      modulos: ['COMPRAS', 'INSUMOS'],
      descripcion: 'Gerencia de área agrícola / transversal.',
    },
    {
      codigo: 'AGR-JEF-CTRL',
      nombre: 'Jefatura Control de Gestión',
      ramaCodigo: 'AGRICOLA',
      rango: 3,
      nivel: 3,
      padreCodigo: 'AGR-GER',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 5000000,
      topeUsd: 5000,
      topeCny: 35000,
      modulos: ['COMPRAS', 'INSUMOS'],
      descripcion: 'Jefatura control de gestión.',
    },
    {
      codigo: 'AGR-ANA-CTRL',
      nombre: 'Analista Control de Gestión',
      ramaCodigo: 'AGRICOLA',
      rango: 4,
      nivel: 4,
      padreCodigo: 'AGR-GER',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      tieneAprobacion: false,
      topeClp: 0,
      modulos: ['COMPRAS'],
      descripcion: 'Analista control de gestión.',
    },
    {
      codigo: 'PCK-GER',
      nombre: 'Gerencia Packing / Abastecimiento',
      ramaCodigo: 'PACKING',
      rango: 2,
      nivel: 2,
      padreCodigo: 'GG-01',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 50000000,
      topeUsd: 50000,
      topeCny: 350000,
      modulos: ['COMPRAS', 'INSUMOS'],
      descripcion: 'Gerencia packing / abastecimiento.',
    },
    {
      codigo: 'PCK-JEF-MAT',
      nombre: 'Jefatura Compras de Materiales',
      ramaCodigo: 'PACKING',
      rango: 3,
      nivel: 3,
      padreCodigo: 'PCK-GER',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 35000000,
      topeUsd: 35000,
      topeCny: 250000,
      modulos: ['COMPRAS', 'INSUMOS'],
      descripcion: 'Jefatura compras de materiales.',
    },
    {
      codigo: 'PCK-ASI',
      nombre: 'Asistente / Analista Packing',
      ramaCodigo: 'PACKING',
      rango: 4,
      nivel: 4,
      padreCodigo: 'PCK-GER',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      tieneAprobacion: false,
      topeClp: 0,
      modulos: ['COMPRAS', 'INSUMOS'],
      descripcion: 'Asistente / analista packing.',
    },
    {
      codigo: 'CTR-GER',
      nombre: 'Gerencia Contratistas / Servicios',
      ramaCodigo: 'CONTRATISTAS',
      rango: 2,
      nivel: 2,
      padreCodigo: 'GG-01',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 50000000,
      topeUsd: 50000,
      topeCny: 350000,
      modulos: ['CONTRATISTAS'],
      descripcion: 'Gerencia de área para proformas.',
    },
    {
      codigo: 'CTR-JEF',
      nombre: 'Jefatura Contratistas / Servicios',
      ramaCodigo: 'CONTRATISTAS',
      rango: 3,
      nivel: 3,
      padreCodigo: 'CTR-GER',
      modalidadEscala: 'PARALELO_OR',
      tipoAprobacion: 'OR',
      topeClp: 15000000,
      topeUsd: 15000,
      topeCny: 100000,
      requierePin: true,
      modulos: ['CONTRATISTAS'],
      descripcion: 'Primer eslabón de proformas (jefatura).',
    },
  ];
}

async function login(base) {
  const r = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASS }),
  });
  if (!r.ok) throw new Error(`login ${base} ${r.status} ${await r.text()}`);
  const j = await r.json();
  return j.accessToken || j.token;
}

function headers(token, empresaId) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'x-empresa-id': empresaId,
  };
}

async function jget(base, path, h) {
  const r = await fetch(`${base}/${path}`, { headers: h });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`GET ${path} ${r.status} ${JSON.stringify(body)}`);
  return body;
}

async function jpost(base, path, h, body) {
  if (DRY_RUN) {
    console.log('[dry] POST', path, JSON.stringify(body).slice(0, 120));
    return { id: `dry-${path}` };
  }
  const r = await fetch(`${base}/${path}`, { method: 'POST', headers: h, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`POST ${path} ${r.status} ${JSON.stringify(out)}`);
  return out;
}

async function jput(base, path, h, body) {
  if (DRY_RUN) {
    console.log('[dry] PUT', path, JSON.stringify(body).slice(0, 120));
    return body;
  }
  const r = await fetch(`${base}/${path}`, { method: 'PUT', headers: h, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`PUT ${path} ${r.status} ${JSON.stringify(out)}`);
  return out;
}

async function jdelete(base, path, h) {
  if (DRY_RUN) {
    console.log('[dry] DELETE', path);
    return { ok: true };
  }
  const r = await fetch(`${base}/${path}`, { method: 'DELETE', headers: h });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`DELETE ${path} ${r.status} ${JSON.stringify(out)}`);
  return out;
}

function isJunkCargo(c) {
  if (!c?.activo) return false;
  if (CARGO_WHITELIST.has(c.codigo)) return false;
  if (/^JEF-\d+$/i.test(c.codigo || '')) return true;
  if (String(c.nombre || '').toUpperCase().includes('TEST FRAN')) return true;
  return false;
}

function isJunkRama(r) {
  if (!r?.activo) return false;
  const codigo = String(r.codigo || '').trim();
  if (!codigo && String(r.nombre || '').toUpperCase() === 'TEST') return true;
  return false;
}

async function purgeJunk(base, h, ramas, cargos) {
  for (const c of cargos.filter(isJunkCargo)) {
    console.log('del cargo basura', c.codigo, c.id);
    await jdelete(base, `cargos-jerarquicos/${c.id}`, h);
  }
  for (const r of ramas.filter(isJunkRama)) {
    const childCargos = cargos.filter((c) => c.ramaId === r.id);
    for (const c of childCargos) {
      console.log('del cargo en rama TEST', c.codigo);
      await jdelete(base, `cargos-jerarquicos/${c.id}`, h);
    }
    console.log('del rama basura', r.nombre, r.id);
    await jdelete(base, `ramas-jerarquicas/${r.id}`, h);
  }
}

async function upsertRamas(base, h) {
  let ramas = await jget(base, 'ramas-jerarquicas', h);
  if (!Array.isArray(ramas)) ramas = [];
  const byCodigo = Object.fromEntries(ramas.map((r) => [String(r.codigo || '').trim() || `__id_${r.id}`, r]));

  const ramaIds = {};
  for (const rama of RAMAS) {
    const padreRamaId = rama.padreCodigo ? ramaIds[rama.padreCodigo] : null;
    const payload = {
      codigo: rama.codigo,
      nombre: rama.nombre,
      subtitulo: rama.subtitulo,
      nivel: rama.nivel,
      padreRamaId,
      modulos: rama.modulos,
      colorBadge: rama.colorBadge,
      colorBorder: rama.colorBorder,
      colorBg: rama.colorBg,
      colorText: rama.colorText,
      orden: rama.orden,
      activo: true,
    };
    const existing = byCodigo[rama.codigo];
    if (existing?.id) {
      try {
        await jput(base, `ramas-jerarquicas/${existing.id}`, h, payload);
        console.log('rama~', rama.codigo);
      } catch (e) {
        // En prod antiguo, CONTRATISTAS con sync escalas puede fallar si solo cambia modulos.
        const lite = {
          ...payload,
          modulos:
            existing.modulos && existing.modulos.length
              ? existing.modulos
              : payload.modulos,
        };
        try {
          await jput(base, `ramas-jerarquicas/${existing.id}`, h, lite);
          console.warn('rama~ (lite)', rama.codigo, String(e.message || e));
        } catch (e2) {
          console.warn('rama skip', rama.codigo, String(e2.message || e2));
        }
      }
      ramaIds[rama.codigo] = existing.id;
    } else {
      const created = await jpost(base, 'ramas-jerarquicas', h, payload);
      ramaIds[rama.codigo] = created.id;
      byCodigo[rama.codigo] = created;
      console.log('rama+', rama.codigo, created.id);
    }
  }
  return ramaIds;
}

function toCargoBody(def, ramaIds, cargoIds) {
  const ramaId = ramaIds[def.ramaCodigo];
  if (!ramaId) throw new Error(`sin rama ${def.ramaCodigo} para ${def.codigo}`);
  const padreCargoId = def.padreCodigo ? cargoIds[def.padreCodigo] ?? null : null;
  return {
    codigo: def.codigo,
    nombre: def.nombre,
    ramaId,
    rango: def.rango,
    nivel: def.nivel,
    padreCargoId,
    modalidadEscala: def.modalidadEscala,
    tipoAprobacion: def.tipoAprobacion,
    topeClp: def.topeClp ?? null,
    topeUsd: def.topeUsd ?? null,
    topeCny: def.topeCny ?? null,
    requierePin: !!def.requierePin,
    tieneAprobacion: def.tieneAprobacion !== false,
    modulos: def.modulos,
    miembroIds: [],
    rangoEtiqueta: def.rangoEtiqueta ?? null,
    descripcion: def.descripcion ?? null,
  };
}

async function upsertCargos(base, h, ramaIds) {
  let cargos = await jget(base, 'cargos-jerarquicos', h);
  if (!Array.isArray(cargos)) cargos = [];
  const cargoIds = Object.fromEntries(cargos.map((c) => [c.codigo, c.id]));
  const defs = cargoDefs(ramaIds);

  const sorted = [...defs].sort((a, b) => a.rango - b.rango);
  for (const def of sorted) {
    const body = toCargoBody(def, ramaIds, cargoIds);
    if (cargoIds[def.codigo]) {
      await jput(base, `cargos-jerarquicos/${cargoIds[def.codigo]}`, h, body);
      console.log('cargo~', def.codigo);
    } else {
      const created = await jpost(base, 'cargos-jerarquicos', h, body);
      cargoIds[def.codigo] = created.id;
      console.log('cargo+', def.codigo, created.id);
    }
  }

  cargos = await jget(base, 'cargos-jerarquicos', h);
  for (const c of cargos) {
    if (!c.activo) continue;
    const miembros = c.miembros || [];
    if (miembros.length === 0) continue;
    const def = defs.find((d) => d.codigo === c.codigo);
    const patch = def
      ? toCargoBody(def, ramaIds, cargoIds)
      : {
          nombre: c.nombre,
          ramaId: c.ramaId,
          rango: c.rango,
          nivel: c.nivel,
          padreCargoId: c.padreCargoId ?? null,
          modalidadEscala: c.modalidadEscala,
          tipoAprobacion: c.tipoAprobacion,
          modulos: c.modulos,
          miembroIds: [],
        };
    await jput(base, `cargos-jerarquicos/${c.id}`, h, patch);
    console.log('cargo clr titulares', c.codigo, miembros.length);
  }
  return cargoIds;
}

async function syncEscalas(base, h) {
  try {
    await jpost(base, 'ramas-jerarquicas/sync-escalas', h, {});
    console.log('sync-escalas OK');
  } catch (e) {
    console.warn('sync-escalas skip:', e.message);
  }
}

async function report(base, h) {
  const ramas = await jget(base, 'ramas-jerarquicas', h);
  const cargos = await jget(base, 'cargos-jerarquicos', h);
  const summary = {
    ramas: ramas.map((r) => ({ codigo: r.codigo, nombre: r.nombre, modulos: r.modulos })),
    cargos: cargos
      .filter((c) => c.activo)
      .sort((a, b) => a.rango - b.rango)
      .map((c) => ({
        codigo: c.codigo,
        rango: c.rango,
        modalidad: c.modalidadEscala,
        titulares: (c.miembros || []).length,
      })),
  };
  console.log('RESUMEN', JSON.stringify(summary, null, 2));
  return summary;
}

async function main() {
  console.log({ BASE, EMPRESA_ID, DRY_RUN });
  const token = await login(BASE);
  const h = headers(token, EMPRESA_ID);

  let ramas = await jget(BASE, 'ramas-jerarquicas', h);
  let cargos = await jget(BASE, 'cargos-jerarquicos', h);
  await purgeJunk(BASE, h, ramas, cargos);

  const ramaIds = await upsertRamas(BASE, h);
  await upsertCargos(BASE, h, ramaIds);
  await syncEscalas(BASE, h);
  await report(BASE, h);
  console.log('DONE sync organigrama estructura sin titulares');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});