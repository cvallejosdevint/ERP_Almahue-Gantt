/**
 * Importa organigrama completo (areas + eslabones + jerarquia) desde JSON canon o desde otra API.
 * Sin titulares: miembroIds siempre [].
 *
 * Canon por defecto: ERP/scripts/organigrama-canon-export.json (exportado desde EMP-EXPORT local).
 *
 * Uso prod:
 *   BASE=http://45.7.229.46/almahue-erp/api/v1 EMPRESA_ID=EMP-1 EMAIL=admin@almahue.local PASS=Admin123! \\
 *     node ERP/scripts/sync-organigrama-import-canon.mjs
 *
 * Re-exportar canon desde local:
 *   SOURCE_BASE=http://127.0.0.1:3001/api/v1 SOURCE_EMPRESA=EMP-EXPORT node ERP/scripts/export-organigrama-api.mjs
 *
 * Solo simulacion:
 *   DRY_RUN=1 ...
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const BASE = process.env.BASE || 'http://127.0.0.1:3001/api/v1';
const EMAIL = process.env.EMAIL || 'admin@almahue.local';
const PASS = process.env.PASS || 'Admin123!';
const EMPRESA_ID = process.env.EMPRESA_ID || 'EMP-1';
const DRY_RUN = process.env.DRY_RUN === '1' || process.env.DRY_RUN === 'true';
const CANON_JSON =
  process.env.CANON_JSON || path.join(__dirname, 'organigrama-canon-export.json');
const DEACTIVATE_EXTRAS = process.env.DEACTIVATE_EXTRAS !== '0';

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

async function jget(base, pathName, h) {
  const r = await fetch(`${base}/${pathName}`, { headers: h });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`GET ${pathName} ${r.status} ${JSON.stringify(body)}`);
  return body;
}

async function jpost(base, pathName, h, body) {
  if (DRY_RUN) {
    console.log('[dry] POST', pathName, body?.codigo ?? '');
    return { id: `dry-${body?.codigo ?? pathName}` };
  }
  const r = await fetch(`${base}/${pathName}`, { method: 'POST', headers: h, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`POST ${pathName} ${r.status} ${JSON.stringify(out)}`);
  return out;
}

async function jput(base, pathName, h, body) {
  if (DRY_RUN) {
    console.log('[dry] PUT', pathName, body?.codigo ?? '');
    return body;
  }
  const r = await fetch(`${base}/${pathName}`, { method: 'PUT', headers: h, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`PUT ${pathName} ${r.status} ${JSON.stringify(out)}`);
  return out;
}

function sortRamasTopologico(ramas) {
  const byCodigo = Object.fromEntries(ramas.map((r) => [r.codigo, r]));
  const ordered = [];
  const done = new Set();
  let guard = 0;
  while (ordered.length < ramas.length && guard < ramas.length * 3) {
    guard += 1;
    for (const r of ramas) {
      if (done.has(r.codigo)) continue;
      const padre = r.padreCodigo;
      if (padre && !done.has(padre) && byCodigo[padre]) continue;
      if (padre && !byCodigo[padre]) {
        console.warn('rama padre ausente en canon, se ignora padre', r.codigo, padre);
      }
      ordered.push(r);
      done.add(r.codigo);
    }
  }
  if (ordered.length !== ramas.length) {
    throw new Error(`No se pudo ordenar ramas: ${ordered.length}/${ramas.length}`);
  }
  return ordered;
}

function loadCanon() {
  if (!fs.existsSync(CANON_JSON)) {
    throw new Error(`No existe canon ${CANON_JSON}. Ejecute export-organigrama-api.mjs primero.`);
  }
  const raw = JSON.parse(fs.readFileSync(CANON_JSON, 'utf8'));
  return { ramas: raw.ramas || [], cargos: raw.cargos || [], meta: raw.source || {} };
}

async function upsertRamas(base, h, ramasCanon) {
  let ramas = await jget(base, 'ramas-jerarquicas', h);
  if (!Array.isArray(ramas)) ramas = [];
  const byCodigo = Object.fromEntries(
    ramas.map((r) => [String(r.codigo || '').trim(), r]),
  );
  const ramaIds = {};
  const ordenados = sortRamasTopologico(ramasCanon);

  for (const rama of ordenados) {
    const padreRamaId = rama.padreCodigo ? ramaIds[rama.padreCodigo] ?? null : null;
    const payload = {
      codigo: rama.codigo,
      nombre: rama.nombre,
      subtitulo: rama.subtitulo ?? null,
      nivel: rama.nivel,
      padreRamaId,
      modulos: rama.modulos ?? [],
      colorBadge: rama.colorBadge ?? null,
      colorBorder: rama.colorBorder ?? null,
      colorBg: rama.colorBg ?? null,
      colorText: rama.colorText ?? null,
      orden: rama.orden ?? 0,
      activo: true,
    };
    const existing = byCodigo[rama.codigo];
    if (existing?.id) {
      await jput(base, `ramas-jerarquicas/${existing.id}`, h, payload);
      ramaIds[rama.codigo] = existing.id;
      console.log('rama~', rama.codigo);
    } else {
      const created = await jpost(base, 'ramas-jerarquicas', h, payload);
      ramaIds[rama.codigo] = created.id;
      byCodigo[rama.codigo] = created;
      console.log('rama+', rama.codigo);
    }
  }
  return { ramaIds, canonCodigos: new Set(ramasCanon.map((r) => r.codigo)) };
}

function toCargoBody(def, ramaIds, cargoIds) {
  const ramaId = ramaIds[def.ramaCodigo];
  if (!ramaId) throw new Error(`sin rama ${def.ramaCodigo} para cargo ${def.codigo}`);
  const padreCargoId = def.padreCodigo ? cargoIds[def.padreCodigo] ?? null : null;
  return {
    codigo: def.codigo,
    nombre: def.nombre,
    ramaId,
    rango: def.rango,
    nivel: def.nivel ?? def.rango,
    padreCargoId,
    modalidadEscala: def.modalidadEscala || 'PARALELO_OR',
    tipoAprobacion: def.tipoAprobacion || 'OR',
    topeClp: def.topeClp ?? null,
    topeUsd: def.topeUsd ?? null,
    topeCny: def.topeCny ?? null,
    requierePin: !!def.requierePin,
    tieneAprobacion: def.tieneAprobacion !== false,
    modulos: def.modulos ?? [],
    miembroIds: [],
    rangoEtiqueta: def.rangoEtiqueta ?? null,
    descripcion: def.descripcion ?? null,
    activo: true,
  };
}

async function upsertCargos(base, h, ramaIds, cargosCanon) {
  let cargos = await jget(base, 'cargos-jerarquicos', h);
  if (!Array.isArray(cargos)) cargos = [];
  const cargoIds = Object.fromEntries(cargos.map((c) => [c.codigo, c.id]));
  const canonCodigos = new Set(cargosCanon.map((c) => c.codigo));

  const sorted = [...cargosCanon].sort((a, b) => a.rango - b.rango);
  for (const def of sorted) {
    const body = toCargoBody(def, ramaIds, cargoIds);
    if (cargoIds[def.codigo]) {
      await jput(base, `cargos-jerarquicos/${cargoIds[def.codigo]}`, h, body);
      console.log('cargo~', def.codigo);
    } else {
      const created = await jpost(base, 'cargos-jerarquicos', h, body);
      cargoIds[def.codigo] = created.id;
      console.log('cargo+', def.codigo);
    }
  }

  cargos = await jget(base, 'cargos-jerarquicos', h);
  for (const c of cargos) {
    const miembros = c.miembros || c.usuariosAsignados || [];
    const inCanon = canonCodigos.has(c.codigo);
    if (!inCanon && c.activo && DEACTIVATE_EXTRAS) {
      await jput(base, `cargos-jerarquicos/${c.id}`, h, {
        nombre: c.nombre,
        ramaId: c.ramaId,
        rango: c.rango,
        nivel: c.nivel,
        padreCargoId: c.padreCargoId ?? null,
        modalidadEscala: c.modalidadEscala,
        tipoAprobacion: c.tipoAprobacion,
        modulos: c.modulos,
        miembroIds: [],
        activo: false,
      });
      console.log('cargo off', c.codigo);
      continue;
    }
    if (inCanon && miembros.length) {
      const def = sorted.find((d) => d.codigo === c.codigo);
      const patch = def ? toCargoBody(def, ramaIds, cargoIds) : { miembroIds: [] };
      await jput(base, `cargos-jerarquicos/${c.id}`, h, patch);
      console.log('cargo clr titulares', c.codigo);
    }
  }
  return canonCodigos;
}

async function deactivateRamasExtra(base, h, canonCodigos) {
  if (!DEACTIVATE_EXTRAS) return;
  const ramas = await jget(base, 'ramas-jerarquicas', h);
  for (const r of ramas) {
    if (!r.activo) continue;
    if (canonCodigos.has(r.codigo)) continue;
    await jput(base, `ramas-jerarquicas/${r.id}`, h, {
      codigo: r.codigo,
      nombre: r.nombre,
      subtitulo: r.subtitulo,
      nivel: r.nivel,
      padreRamaId: r.padreRamaId,
      modulos: r.modulos,
      orden: r.orden,
      activo: false,
    });
    console.log('rama off', r.codigo);
  }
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
  const ramas = (await jget(base, 'ramas-jerarquicas', h)).filter((r) => r.activo !== false);
  const cargos = (await jget(base, 'cargos-jerarquicos', h)).filter((c) => c.activo !== false);
  const summary = {
    ramas: ramas.length,
    cargos: cargos.length,
    titulares: cargos.reduce((n, c) => n + (c.usuariosAsignados || []).length, 0),
    ramasList: ramas.map((r) => r.codigo).sort(),
    cargosList: cargos.map((c) => `${c.codigo}(r${c.rango})`).sort(),
  };
  console.log('RESUMEN', JSON.stringify(summary, null, 2));
  return summary;
}

async function main() {
  const canon = loadCanon();
  console.log({
    BASE,
    EMPRESA_ID,
    DRY_RUN,
    CANON_JSON,
    canonFrom: canon.meta,
    ramas: canon.ramas.length,
    cargos: canon.cargos.length,
  });

  const token = await login(BASE);
  const h = headers(token, EMPRESA_ID);

  const before = await report(BASE, h);

  const { ramaIds, canonCodigos: ramaCanon } = await upsertRamas(BASE, h, canon.ramas);
  const cargoCanon = await upsertCargos(BASE, h, ramaIds, canon.cargos);
  await deactivateRamasExtra(BASE, h, ramaCanon);
  await syncEscalas(BASE, h);
  const after = await report(BASE, h);

  console.log('ANTES ramas', before.ramas, 'cargos', before.cargos);
  console.log('DESPUES ramas', after.ramas, 'cargos', after.cargos);
  console.log('DONE import organigrama canon sin titulares');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});