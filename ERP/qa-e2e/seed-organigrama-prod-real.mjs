/**
 * Organigrama REAL Almahue/ALM sobre cuentas existentes en prod.
 *
 * Fuentes:
 * - Transcripcion 05/11 (Fran/MJ): cadena Fran>MJ>Agustin>Nico; Sigrid>Mario>Agustin>Nico;
 *   Jose Tomas 30-40M materiales; MJ servicios 4-5M; Agustin ~50M; GG con tope de contencion.
 * - jefeId actuales en BD prod (2026-11-10).
 *
 * Limitaciones:
 * - No hay cuenta de Nico/Sergio Donoso en prod > GG queda con Admin (parametrizacion)
 *   hasta que exista titular. No se inventan usuarios.
 * - Mario Ubillo es EMP-2; no se asigna como miembro de cargos EMP-1 (tenant).
 * - Roxana/Cristian viven en EMP-2 (ALM Services).
 *
 * Uso (tras migrate):
 *   BASE=http://45.7.229.46/almahue-erp/api/v1 EMAIL=... PASS=... node seed-organigrama-prod-real.mjs
 *   o via SSH contra localhost:4010
 */
const BASE = process.env.BASE || 'http://127.0.0.1:4010/api/v1';
const EMAIL = process.env.EMAIL || 'admin@almahue.local';
const PASS = process.env.PASS || 'Admin123!';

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

function headers(token, empresaId) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'x-empresa-id': empresaId,
  };
}

async function jget(path, h) {
  const r = await fetch(`${BASE}/${path}`, { headers: h });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`GET ${path} ${r.status} ${JSON.stringify(body)}`);
  return body;
}

async function jpost(path, h, body) {
  const r = await fetch(`${BASE}/${path}`, {
    method: 'POST',
    headers: h,
    body: JSON.stringify(body),
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`POST ${path} ${r.status} ${JSON.stringify(out)}`);
  return out;
}

async function jpatch(path, h, body) {
  const r = await fetch(`${BASE}/${path}`, {
    method: 'PUT',
    headers: h,
    body: JSON.stringify(body),
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`PATCH ${path} ${r.status} ${JSON.stringify(out)}`);
  return out;
}

function byEmail(users, email) {
  return users.find((u) => String(u.email || '').toLowerCase() === email.toLowerCase());
}

async function ensureRama(h, ramaIds, rama) {
  if (ramaIds[rama.codigo]) {
    console.log('rama ok', rama.codigo);
    return ramaIds[rama.codigo];
  }
  const created = await jpost('ramas-jerarquicas', h, rama);
  ramaIds[rama.codigo] = created.id;
  console.log('rama+', rama.codigo, created.id);
  return created.id;
}

async function ensureCargo(h, cargoIds, cargo) {
  if (cargoIds[cargo.codigo]) {
    const id = cargoIds[cargo.codigo];
    await jpatch(`cargos-jerarquicos/${id}`, h, {
      nombre: cargo.nombre,
      rango: cargo.rango,
      nivel: cargo.nivel,
      modalidadEscala: cargo.modalidadEscala,
      tipoAprobacion: cargo.tipoAprobacion,
      padreCargoId: cargo.padreCargoId ?? null,
      topeClp: cargo.topeClp ?? null,
      topeUsd: cargo.topeUsd ?? null,
      topeCny: cargo.topeCny ?? null,
      requierePin: !!cargo.requierePin,
      tieneAprobacion: cargo.tieneAprobacion !== false,
      modulos: cargo.modulos,
      miembroIds: cargo.miembroIds,
      rangoEtiqueta: cargo.rangoEtiqueta ?? null,
      descripcion: cargo.descripcion ?? null,
    });
    console.log('cargo~', cargo.codigo);
    return id;
  }
  const created = await jpost('cargos-jerarquicos', h, {
    ...cargo,
    tieneAprobacion: cargo.tieneAprobacion !== false,
  });
  cargoIds[cargo.codigo] = created.id;
  console.log('cargo+', cargo.codigo, created.id);
  return created.id;
}

async function seedEmpresaExport(token, usersAll) {
  const empresaId = 'EMP-1';
  const h = headers(token, empresaId);
  const users = usersAll.filter((u) => u.empresaId === empresaId || u.id === 'U-1');

  const admin = byEmail(usersAll, 'admin@almahue.local');
  const agustin = byEmail(usersAll, 'javillela@almahuexport.cl');
  const mj = byEmail(usersAll, 'mjesus.rodriguez@almahuexport.cl');
  const fran = byEmail(usersAll, 'fca.vasquez@almahuexport.cl');
  const lupe = byEmail(usersAll, 'guadalupe.alvarez@almahuexport.cl');
  const martin = byEmail(usersAll, 'martin.claro@almahuexport.cl');
  const joseTomas = byEmail(usersAll, 'jose.acevedo@almahuexport.cl');
  const pia = byEmail(usersAll, 'pia.maulen@almahuexport.cl');
  const sigrid = byEmail(usersAll, 'sigrid.cespedes@almahuexport.cl');

  const need = { admin, agustin, mj, fran, lupe, martin, joseTomas, pia, sigrid };
  for (const [k, v] of Object.entries(need)) {
    if (!v) throw new Error(`Falta usuario ${k} en EMP-1/prod`);
  }

  let ramas = await jget('ramas-jerarquicas', h);
  if (!Array.isArray(ramas)) ramas = [];
  const ramaIds = Object.fromEntries(ramas.map((r) => [r.codigo, r.id]));

  const dirId = await ensureRama(h, ramaIds, {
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
  });
  const admId = await ensureRama(h, ramaIds, {
    codigo: 'ADMINISTRACION',
    nombre: 'Rama Administración y Finanzas',
    subtitulo: 'Contabilidad, tesorería y control',
    nivel: 2,
    padreRamaId: dirId,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    colorBadge: 'bg-purple-100 text-purple-800 border-purple-300',
    colorBorder: 'border-purple-400',
    colorBg: 'bg-purple-50/70',
    colorText: 'text-purple-900',
    orden: 2,
  });
  const agrId = await ensureRama(h, ramaIds, {
    codigo: 'AGRICOLA',
    nombre: 'Rama Agrícola / Faena',
    subtitulo: 'Gerencia de área transversal',
    nivel: 2,
    padreRamaId: dirId,
    modulos: ['COMPRAS', 'INSUMOS'],
    colorBadge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    colorBorder: 'border-emerald-400',
    colorBg: 'bg-emerald-50/70',
    colorText: 'text-emerald-900',
    orden: 3,
  });
  const pckId = await ensureRama(h, ramaIds, {
    codigo: 'PACKING',
    nombre: 'Rama Packing / Abastecimiento',
    subtitulo: 'Materiales y packing',
    nivel: 2,
    padreRamaId: dirId,
    modulos: ['COMPRAS', 'INSUMOS'],
    colorBadge: 'bg-blue-100 text-blue-800 border-blue-300',
    colorBorder: 'border-blue-400',
    colorBg: 'bg-blue-50/70',
    colorText: 'text-blue-900',
    orden: 4,
  });
  await ensureRama(h, ramaIds, {
    codigo: 'CONTRATISTAS',
    nombre: 'Rama Contratistas y Servicios',
    subtitulo: 'Proformas y cuadrillas',
    nivel: 2,
    padreRamaId: dirId,
    modulos: ['CONTRATISTAS'],
    colorBadge: 'bg-amber-100 text-amber-800 border-amber-300',
    colorBorder: 'border-amber-400',
    colorBg: 'bg-amber-50/70',
    colorText: 'text-amber-900',
    orden: 5,
  });

  let cargos = await jget('cargos-jerarquicos', h);
  if (!Array.isArray(cargos)) cargos = [];
  const cargoIds = Object.fromEntries(cargos.map((c) => [c.codigo, c.id]));

  // Rango 1 GG: Admin como cuenta de parametrizacion (minuta 05/11).
  const ggId = await ensureCargo(h, cargoIds, {
    codigo: 'GG-01',
    nombre: 'Gerencia General',
    ramaId: ramaIds.DIRECCION,
    rango: 1,
    nivel: 1,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 30000000,
    topeUsd: 3000,
    topeCny: 3000,
    requierePin: true,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    miembroIds: [admin.id],
    descripcion: 'Tope de contencion tipeo (05/11).',
  });

  const gerAgr = await ensureCargo(h, cargoIds, {
    codigo: 'AGR-GER',
    nombre: 'Gerencia Agrícola / Área',
    ramaId: ramaIds.AGRICOLA,
    rango: 2,
    nivel: 2,
    padreCargoId: ggId,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 50000000,
    topeUsd: 50000,
    topeCny: 350000,
    modulos: ['COMPRAS', 'INSUMOS'],
    miembroIds: [agustin.id],
    descripcion: 'Gerencia de área agrícola / transversal.',
  });

  const gerPck = await ensureCargo(h, cargoIds, {
    codigo: 'PCK-GER',
    nombre: 'Gerencia Packing / Abastecimiento',
    ramaId: ramaIds.PACKING,
    rango: 2,
    nivel: 2,
    padreCargoId: ggId,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 50000000,
    topeUsd: 50000,
    topeCny: 350000,
    modulos: ['COMPRAS', 'INSUMOS'],
    miembroIds: [martin.id],
    descripcion: 'Gerencia packing / abastecimiento.',
  });

  const gerAdm = await ensureCargo(h, cargoIds, {
    codigo: 'ADM-GER',
    nombre: 'Gerencia Administración (vía área)',
    ramaId: ramaIds.ADMINISTRACION,
    rango: 2,
    nivel: 2,
    padreCargoId: ggId,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 50000000,
    topeUsd: 50000,
    topeCny: 350000,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    miembroIds: [agustin.id],
    descripcion: 'Gerencia de área para Admin/Finanzas.',
  });

  const jefCont = await ensureCargo(h, cargoIds, {
    codigo: 'ADM-JEF-CONT',
    nombre: 'Jefatura Contabilidad / Admin',
    ramaId: ramaIds.ADMINISTRACION,
    rango: 3,
    nivel: 3,
    padreCargoId: gerAdm,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 5000000,
    topeUsd: 5000,
    topeCny: 35000,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    miembroIds: [mj.id],
    descripcion: 'Jefatura contabilidad / admin. Tope servicios ~4-5M.',
  });

  await ensureCargo(h, cargoIds, {
    codigo: 'ADM-ANA-CONT',
    nombre: 'Analista Contabilidad',
    ramaId: ramaIds.ADMINISTRACION,
    rango: 4,
    nivel: 4,
    padreCargoId: jefCont,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    tieneAprobacion: false,
    topeClp: 0,
    modulos: ['COMPRAS'],
    miembroIds: [fran.id],
    descripcion: 'Analista / emisora contabilidad.',
  });

  await ensureCargo(h, cargoIds, {
    codigo: 'ADM-JEF-TESO',
    nombre: 'Jefatura Tesorería / Operaciones admin',
    ramaId: ramaIds.ADMINISTRACION,
    rango: 3.1,
    nivel: 3.1,
    padreCargoId: gerAdm,
    modalidadEscala: 'ESCALONADO',
    tipoAprobacion: 'OR',
    topeClp: 5000000,
    topeUsd: 5000,
    topeCny: 35000,
    modulos: ['COMPRAS', 'INSUMOS'],
    miembroIds: [lupe.id],
    rangoEtiqueta: 'Tesorería',
    descripcion: 'Jefatura tesorería / operaciones admin.',
  });

  await ensureCargo(h, cargoIds, {
    codigo: 'AGR-JEF-CTRL',
    nombre: 'Jefatura Control de Gestión',
    ramaId: ramaIds.AGRICOLA,
    rango: 3,
    nivel: 3,
    padreCargoId: gerAgr,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 5000000,
    topeUsd: 5000,
    topeCny: 35000,
    modulos: ['COMPRAS', 'INSUMOS'],
    // Mario es EMP-2: no se asigna aqui. Asiento vacante en EMP-1; Sigrid queda bajo gerencia.
    miembroIds: [],
    descripcion: 'Jefatura control de gestión (titular en EMP-2).',
  });

  await ensureCargo(h, cargoIds, {
    codigo: 'AGR-ANA-CTRL',
    nombre: 'Analista Control de Gestión',
    ramaId: ramaIds.AGRICOLA,
    rango: 4,
    nivel: 4,
    padreCargoId: gerAgr,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    tieneAprobacion: false,
    topeClp: 0,
    modulos: ['COMPRAS'],
    miembroIds: [sigrid.id],
    descripcion: 'Analista control de gestión.',
  });

  await ensureCargo(h, cargoIds, {
    codigo: 'PCK-JEF-MAT',
    nombre: 'Jefatura Compras de Materiales',
    ramaId: ramaIds.PACKING,
    rango: 3,
    nivel: 3,
    padreCargoId: gerPck,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 35000000,
    topeUsd: 35000,
    topeCny: 250000,
    modulos: ['COMPRAS', 'INSUMOS'],
    miembroIds: [joseTomas.id],
    descripcion: 'Jefatura compras de materiales. Tope 30-40M.',
  });

  await ensureCargo(h, cargoIds, {
    codigo: 'PCK-ASI',
    nombre: 'Asistente / Analista Packing',
    ramaId: ramaIds.PACKING,
    rango: 4,
    nivel: 4,
    padreCargoId: gerPck,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    tieneAprobacion: false,
    topeClp: 0,
    modulos: ['COMPRAS', 'INSUMOS'],
    miembroIds: [pia.id],
    descripcion: 'Asistente / analista packing.',
  });

  // Contratistas / proformas: la escala DEBE partir en JEFATURA (rango 3),
  // luego gerencia de area y GG. Sin esto, solicitar aprobacion falla con sin_jefatura.
  const gerCtr = await ensureCargo(h, cargoIds, {
    codigo: 'CTR-GER',
    nombre: 'Gerencia Contratistas / Servicios',
    ramaId: ramaIds.CONTRATISTAS,
    rango: 2,
    nivel: 2,
    padreCargoId: ggId,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 50000000,
    topeUsd: 50000,
    topeCny: 350000,
    modulos: ['CONTRATISTAS'],
    miembroIds: [agustin.id],
    descripcion: 'Gerencia de área para proformas.',
  });
  await ensureCargo(h, cargoIds, {
    codigo: 'CTR-JEF',
    nombre: 'Jefatura Contratistas / Servicios',
    ramaId: ramaIds.CONTRATISTAS,
    rango: 3,
    nivel: 3,
    padreCargoId: gerCtr,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 15000000,
    topeUsd: 15000,
    topeCny: 100000,
    requierePin: true,
    modulos: ['CONTRATISTAS'],
    miembroIds: [mj.id, lupe.id],
    descripcion: 'Primer eslabón de proformas (jefatura).',
  });

  // Forzar sync escalas si existe endpoint
  try {
    await jpost('organigrama/sync-escalas', h, {});
    console.log('sync-escalas OK');
  } catch (e) {
    console.warn('sync-escalas skip:', e.message);
  }

  console.log('EMP-1 listo', {
    ramas: Object.keys(ramaIds).length,
    cargos: Object.keys(cargoIds).length,
    users: users.length,
  });
}

async function seedEmpresaAlm(token, usersAll) {
  const empresaId = 'EMP-2';
  const h = headers(token, empresaId);
  const mario = byEmail(usersAll, 'mario.ubillo@almahuexport.cl');
  const roxana = byEmail(usersAll, 'roxana.gonzalez@almahuexport.cl');
  const cristian = byEmail(usersAll, 'cristian.medina@almahuexport.cl');
  if (!mario || !roxana || !cristian) {
    console.warn('EMP-2 incompleto, skip');
    return;
  }

  let ramas = await jget('ramas-jerarquicas', h);
  if (!Array.isArray(ramas)) ramas = [];
  const ramaIds = Object.fromEntries(ramas.map((r) => [r.codigo, r.id]));

  const dirId = await ensureRama(h, ramaIds, {
    codigo: 'DIRECCION',
    nombre: 'Dirección ALM Services',
    subtitulo: 'Servicios / packing ALM',
    nivel: 1,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    colorBadge: 'bg-rose-100 text-rose-800 border-rose-300',
    colorBorder: 'border-rose-400',
    colorBg: 'bg-rose-50/70',
    colorText: 'text-rose-900',
    orden: 1,
  });
  await ensureRama(h, ramaIds, {
    codigo: 'OPERACIONES',
    nombre: 'Rama Operaciones ALM',
    subtitulo: 'Control de gestión y apoyo packing',
    nivel: 2,
    padreRamaId: dirId,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    colorBadge: 'bg-blue-100 text-blue-800 border-blue-300',
    colorBorder: 'border-blue-400',
    colorBg: 'bg-blue-50/70',
    colorText: 'text-blue-900',
    orden: 2,
  });

  let cargos = await jget('cargos-jerarquicos', h);
  if (!Array.isArray(cargos)) cargos = [];
  const cargoIds = Object.fromEntries(cargos.map((c) => [c.codigo, c.id]));

  const gg = await ensureCargo(h, cargoIds, {
    codigo: 'ALM-GG',
    nombre: 'Dirección ALM',
    ramaId: ramaIds.DIRECCION,
    rango: 1,
    nivel: 1,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 30000000,
    topeUsd: 3000,
    topeCny: 3000,
    requierePin: true,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    miembroIds: [cristian.id],
    descripcion: 'Cristian Medina (sin jefe en BD).',
  });

  await ensureCargo(h, cargoIds, {
    codigo: 'ALM-JEF-CTRL',
    nombre: 'Jefatura Control de Gestión ALM',
    ramaId: ramaIds.OPERACIONES,
    rango: 3,
    nivel: 3,
    padreCargoId: gg,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    topeClp: 5000000,
    topeUsd: 5000,
    topeCny: 35000,
    modulos: ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
    miembroIds: [mario.id],
    descripcion: 'Mario Ubillo. En Almahue Export es jefe de Sigrid (jefeId cruzado).',
  });

  await ensureCargo(h, cargoIds, {
    codigo: 'ALM-ANA-MAT',
    nombre: 'Analista Materiales / Packing',
    ramaId: ramaIds.OPERACIONES,
    rango: 4,
    nivel: 4,
    padreCargoId: cargoIds['ALM-JEF-CTRL'] || gg,
    modalidadEscala: 'PARALELO_OR',
    tipoAprobacion: 'OR',
    tieneAprobacion: false,
    topeClp: 0,
    modulos: ['COMPRAS', 'INSUMOS'],
    miembroIds: [roxana.id],
    descripcion: 'Roxana Gonzalez. En BD reporta a Jose Tomas (EMP-1).',
  });

  try {
    await jpost('organigrama/sync-escalas', h, {});
    console.log('EMP-2 sync-escalas OK');
  } catch (e) {
    console.warn('EMP-2 sync-escalas skip:', e.message);
  }
  console.log('EMP-2 listo');
}

async function main() {
  const token = await login();
  let users = [];
  for (const path of ['usuarios', 'admin/usuarios']) {
    try {
      const j = await jget(path, headers(token, 'EMP-1'));
      users = Array.isArray(j) ? j : j?.data || j?.items || [];
      if (users.length) break;
    } catch {
      /* next */
    }
  }
  if (!users.length) throw new Error('No se listaron usuarios');
  console.log('usuarios', users.map((u) => `${u.id}:${u.email}:${u.empresaId}`).join(' | '));

  await seedEmpresaExport(token, users);
  // Reloguear / cambiar empresa si el JWT es de EMP-1
  await seedEmpresaAlm(token, users);
  console.log('DONE organigrama real');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
