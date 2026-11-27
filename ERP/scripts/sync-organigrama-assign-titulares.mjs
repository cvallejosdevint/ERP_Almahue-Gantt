/**
 * Copia titulares del canon local (SOURCE) a prod (TARGET), solo usuarios presentes en ambos.
 *
 * - Canon de eslabones: mismos codigos que organigrama-canon-export.json (activos en TARGET).
 * - Titulares: emails en miembros del SOURCE; en TARGET se resuelven por email exacto.
 * - Alias de email (misma persona, correo distinto en prod): ver EMAIL_ALIASES.
 *
 * Uso:
 *   SOURCE_BASE=http://127.0.0.1:3001/api/v1 SOURCE_EMPRESA=EMP-EXPORT \
 *   BASE=http://45.7.229.46/almahue-erp/api/v1 EMPRESA_ID=EMP-1 \
 *   EMAIL=admin@almahue.local PASS=Admin123! \
 *   node ERP/scripts/sync-organigrama-assign-titulares.mjs
 *
 *   DRY_RUN=1 ... (solo informe)
 */
const SOURCE_BASE = process.env.SOURCE_BASE || 'http://127.0.0.1:3001/api/v1';
const SOURCE_EMPRESA = process.env.SOURCE_EMPRESA || 'EMP-EXPORT';
const BASE = process.env.BASE || 'http://45.7.229.46/almahue-erp/api/v1';
const EMPRESA_ID = process.env.EMPRESA_ID || 'EMP-1';
const EMAIL = process.env.EMAIL || 'admin@almahue.local';
const PASS = process.env.PASS || 'Admin123!';
const DRY_RUN = process.env.DRY_RUN === '1' || process.env.DRY_RUN === 'true';

/** Local canon email -> prod email (misma persona) */
const EMAIL_ALIASES = {
  'scespedes@almahuexport.cl': 'sigrid.cespedes@almahuexport.cl',
  'gbarrueto@almahuexport.cl': 'guadalupe.alvarez@almahuexport.cl',
  'blagos@almahuexport.cl': 'jose.acevedo@almahuexport.cl',
  'mclaro@almahuexport.cl': 'martin.claro@almahuexport.cl',
  'pmaulen@almahuexport.cl': 'pia.maulen@almahuexport.cl',
  'rgonzalez@almahuexport.cl': 'roxana.gonzalez@almahuexport.cl',
  'bpozo@almahuexport.cl': 'bastian.pozo@almahuexport.cl',
};

async function login(base, email, pass) {
  const r = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: pass }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`login ${base} ${r.status} ${JSON.stringify(j)}`);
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

function asList(payload) {
  if (Array.isArray(payload)) return payload;
  return payload?.data || payload?.items || [];
}

function resolveProdEmail(sourceEmail, prodByEmail) {
  const raw = String(sourceEmail || '').trim().toLowerCase();
  if (!raw) return null;
  const candidates = [raw, EMAIL_ALIASES[raw]].filter(Boolean);
  for (const e of candidates) {
    if (prodByEmail.has(e)) return e;
  }
  return null;
}

function toPatchBody(cargo, miembroIds) {
  return {
    nombre: cargo.nombre,
    ramaId: cargo.ramaId,
    rango: cargo.rango,
    nivel: cargo.nivel ?? cargo.rango,
    padreCargoId: cargo.padreCargoId ?? null,
    modalidadEscala: cargo.modalidadEscala,
    tipoAprobacion: cargo.tipoAprobacion,
    modulos: cargo.modulos ?? [],
    topeClp: cargo.topeClp ?? null,
    topeUsd: cargo.topeUsd ?? null,
    topeCny: cargo.topeCny ?? null,
    requierePin: !!cargo.requierePin,
    tieneAprobacion: cargo.tieneAprobacion !== false,
    rangoEtiqueta: cargo.rangoEtiqueta ?? null,
    descripcion: cargo.descripcion ?? null,
    miembroIds,
  };
}

async function main() {
  const sourceToken = await login(SOURCE_BASE, EMAIL, PASS);
  const targetToken = await login(BASE, EMAIL, PASS);
  const hSrc = headers(sourceToken, SOURCE_EMPRESA);
  const hTgt = headers(targetToken, EMPRESA_ID);

  const sourceCargos = asList(await jget(SOURCE_BASE, 'cargos-jerarquicos', hSrc)).filter(
    (c) => c.activo !== false,
  );
  let targetCargos = asList(await jget(BASE, 'cargos-jerarquicos', hTgt));
  const prodUsers = asList(await jget(BASE, 'usuarios', hTgt));
  const prodByEmail = new Map(
    prodUsers.map((u) => [String(u.email || '').trim().toLowerCase(), u]),
  );

  const targetByCodigo = Object.fromEntries(
    targetCargos.filter((c) => c.activo !== false && c.codigo).map((c) => [c.codigo, c]),
  );

  const report = [];

  for (const src of sourceCargos.sort((a, b) => String(a.codigo).localeCompare(b.codigo))) {
    const tgt = targetByCodigo[src.codigo];
    if (!tgt) {
      report.push({ codigo: src.codigo, accion: 'skip_sin_cargo_target' });
      continue;
    }
    const miembrosSrc = src.miembros || src.usuariosAsignados || [];
    const mapped = [];
    const missing = [];
    for (const m of miembrosSrc) {
      const prodEmail = resolveProdEmail(m.email, prodByEmail);
      if (prodEmail) {
        mapped.push({ source: m.email, prod: prodEmail, id: prodByEmail.get(prodEmail).id });
      } else {
        missing.push(m.email);
      }
    }
    const miembroIds = [...new Set(mapped.map((x) => x.id))];
    const accion = miembroIds.length ? 'assign' : 'clear';
    report.push({ codigo: src.codigo, accion, miembroIds, mapped, missing });

    if (DRY_RUN) {
      console.log('[dry]', accion, src.codigo, miembroIds.join(','), missing.length ? `faltan ${missing.join(';')}` : '');
      continue;
    }

    const patch = toPatchBody(tgt, miembroIds);
    const r = await fetch(`${BASE}/cargos-jerarquicos/${tgt.id}`, {
      method: 'PUT',
      headers: hTgt,
      body: JSON.stringify(patch),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`PUT ${src.codigo} ${r.status} ${JSON.stringify(out)}`);
    console.log(accion, src.codigo, miembroIds.length ? mapped.map((x) => x.prod).join(',') : '(vacío)');
  }

  // Limpiar titulares en cargos activos TARGET que no estan en source canon activo
  const sourceCodigos = new Set(sourceCargos.map((c) => c.codigo));
  targetCargos = asList(await jget(BASE, 'cargos-jerarquicos', hTgt));
  for (const c of targetCargos) {
    if (c.activo === false) continue;
    if (!sourceCodigos.has(c.codigo)) continue;
    const ya = report.find((r) => r.codigo === c.codigo);
    if (ya) continue;
    const actuales = c.miembros || c.usuariosAsignados || [];
    if (!actuales.length) continue;
    if (!DRY_RUN) {
      await fetch(`${BASE}/cargos-jerarquicos/${c.id}`, {
        method: 'PUT',
        headers: hTgt,
        body: JSON.stringify(toPatchBody(c, [])),
      });
    }
    console.log('clear extra', c.codigo);
  }

  if (!DRY_RUN) {
    try {
      await fetch(`${BASE}/ramas-jerarquicas/sync-escalas`, {
        method: 'POST',
        headers: hTgt,
        body: JSON.stringify({}),
      });
      console.log('sync-escalas OK');
    } catch (e) {
      console.warn('sync-escalas', e.message);
    }
  }

  const assigned = report.filter((r) => r.accion === 'assign').length;
  const cleared = report.filter((r) => r.accion === 'clear').length;
  const titulares = report.reduce((n, r) => n + (r.miembroIds?.length || 0), 0);
  console.log(
    JSON.stringify(
      { DRY_RUN, assigned, cleared, titulares, faltantes: report.filter((r) => r.missing?.length) },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});