/**
 * Prep admin-only para recorrido mayo 2026.
 * Periodo 2026-05, organigrama/VB (reusa abril), maestros CTR-MAY26.
 * node ERP/qa-e2e/prep-recorrido-mayo-2026.mjs
 */
const API = process.env.API || 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';
const PERIODO = '2026-05';
const ADMIN = { email: 'admin@almahue.local', password: 'Admin123!' };

const ACTORS = {
  paula: 'pmendez@almahuexport.cl',
  bruno: 'blagos@almahuexport.cl',
  elena: 'erojas@almahuexport.cl',
  felipe: 'fcastro@almahuexport.cl',
  clara: 'cvidal@almahuexport.cl',
  natalia: 'nbravo@almahuexport.cl',
};

const CTR_PERMISOS = [
  'contratistas:read',
  'contratistas:capture',
  'contratistas:catalogs',
  'contratistas:rates',
  'contratistas:rate-override',
  'contratistas:finalize',
  'contratistas:invoice',
  'contratistas:reverse',
  'contratistas:transfer',
  'contratistas:close',
  'contratistas:reopen',
  'contratistas:audit',
];

async function req(method, path, { token, body } = {}) {
  const headers = { Accept: 'application/json', 'X-Empresa-Id': EMP };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { _text: text.slice(0, 300) };
  }
  return { status: res.status, data };
}

function arr(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  return data.items || data.rows || data.data || [];
}

async function main() {
  const login = await req('POST', '/auth/login', { body: ADMIN });
  const token = login.data?.accessToken || login.data?.access_token || login.data?.token;
  if (!token) {
    console.error('LOGIN_FAIL', login.status, login.data?.message || login.data);
    process.exit(1);
  }
  console.log('login admin OK');

  // ROL-CTR granular
  const roles = arr((await req('GET', '/roles', { token })).data);
  const rolCtr = roles.find((r) => r.id === 'ROL-CTR' || r.codigo === 'CONTRATISTAS');
  if (rolCtr?.id) {
    const upd = await req('PUT', `/roles/${rolCtr.id}`, {
      token,
      body: {
        codigo: rolCtr.codigo,
        nombre: rolCtr.nombre,
        permisos: CTR_PERMISOS,
        aprobarConPin: rolCtr.aprobarConPin ?? true,
      },
    });
    console.log('ROL-CTR permisos', upd.status);
  } else {
    console.log('ROL-CTR no encontrado en GET /roles');
  }

  const users = arr((await req('GET', '/usuarios', { token })).data);
  const byEmail = (e) => users.find((u) => String(u.email).toLowerCase() === e.toLowerCase());
  const ids = Object.fromEntries(
    Object.entries(ACTORS).map(([k, email]) => [k, byEmail(email)?.id || null]),
  );

  // Periodo 2026-05
  const periodos = arr((await req('GET', '/periodos-contables', { token })).data);
  let per = periodos.find((p) => p.codigo === PERIODO);
  if (!per) {
    const created = await req('POST', '/periodos-contables', {
      token,
      body: {
        codigo: PERIODO,
        anio: 2026,
        mes: 5,
        fechaDesde: '2026-05-01',
        fechaHasta: '2026-05-31',
      },
    });
    per = created.data;
    console.log('periodo create', created.status, per?.id || created.data?.message);
  } else {
    console.log('periodo exists', per.id, per.estado);
  }
  if (per?.id) {
    let act = await req('POST', `/periodos-contables/${per.id}/activar`, { token, body: {} });
    if (act.status >= 400) {
      act = await req('PUT', `/periodos-contables/${per.id}`, {
        token,
        body: { activo: true, estado: 'ABIERTO' },
      });
    }
    console.log('periodo activar', act.status);
  }

  // Organigrama / VB (idempotente)
  const ramas = arr((await req('GET', '/ramas-jerarquicas', { token })).data);
  const cargos = arr((await req('GET', '/cargos-jerarquicos', { token })).data);
  const ramaCtr = ramas.find((r) => r.codigo === 'CONTRATISTAS');
  const ramaAdm = ramas.find((r) => r.codigo === 'ADMINISTRACION');
  const ctrGer = cargos.find((c) => c.codigo === 'CTR-GER');
  const admGer = cargos.find((c) => c.codigo === 'ADM-GER');

  async function ensureCargo({ codigo, nombre, ramaId, rango, padreCargoId, miembroEmails, tieneAprobacion }) {
    let cargo = cargos.find((c) => c.codigo === codigo);
    const miembroIds = miembroEmails.map((e) => byEmail(e)?.id).filter(Boolean);
    if (!cargo) {
      const created = await req('POST', '/cargos-jerarquicos', {
        token,
        body: {
          codigo,
          nombre,
          ramaId,
          rango,
          nivel: rango,
          padreCargoId: padreCargoId || null,
          modalidadEscala: 'PARALELO_OR',
          tipoAprobacion: 'OR',
          tieneAprobacion: tieneAprobacion !== false,
          topeClp: rango <= 3 ? 15000000 : 0,
          modulos: codigo.startsWith('CTR') ? ['CONTRATISTAS'] : ['COMPRAS', 'INSUMOS', 'CONTRATISTAS'],
          miembroIds,
        },
      });
      cargo = created.data;
      console.log('cargo create', codigo, created.status, cargo?.id || created.data?.message);
      if (cargo?.id) cargos.push(cargo);
    } else {
      await req('PUT', `/cargos-jerarquicos/${cargo.id}`, {
        token,
        body: {
          codigo: cargo.codigo,
          nombre: cargo.nombre,
          ramaId: cargo.ramaId || ramaId,
          rango: Number(cargo.rango ?? rango),
          miembroIds: [...new Set([...(cargo.miembroIds || cargo.usuariosAsignados?.map((u) => u.id) || []), ...miembroIds])],
        },
      });
      console.log('cargo update', codigo);
    }
    return cargo;
  }

  if (ramaCtr && ctrGer) {
    await ensureCargo({
      codigo: 'CTR-JEF',
      nombre: 'Jefatura Contratistas / Servicios',
      ramaId: ramaCtr.id,
      rango: 3,
      padreCargoId: ctrGer.id,
      miembroEmails: [ACTORS.bruno],
      tieneAprobacion: true,
    });
    const jef = cargos.find((c) => c.codigo === 'CTR-JEF')
      || arr((await req('GET', '/cargos-jerarquicos', { token })).data).find((c) => c.codigo === 'CTR-JEF');
    await ensureCargo({
      codigo: 'CTR-DIG',
      nombre: 'Digitador / Analista Contratistas',
      ramaId: ramaCtr.id,
      rango: 4,
      padreCargoId: jef?.id || ctrGer.id,
      miembroEmails: [ACTORS.paula],
      tieneAprobacion: false,
    });
    await ensureCargo({
      codigo: 'CTR-GER',
      nombre: ctrGer.nombre || 'Gerencia Contratistas',
      ramaId: ramaCtr.id,
      rango: 2,
      padreCargoId: ctrGer.padreCargoId || null,
      miembroEmails: [ACTORS.natalia],
      tieneAprobacion: true,
    });
  }
  if (ramaAdm && admGer) {
    await ensureCargo({
      codigo: 'ADM-JEF-CONT',
      nombre: 'Jefatura Contabilidad',
      ramaId: ramaAdm.id,
      rango: 3,
      padreCargoId: admGer.id,
      miembroEmails: [ACTORS.clara],
      tieneAprobacion: true,
    });
    await ensureCargo({
      codigo: 'ADM-GER',
      nombre: admGer.nombre || 'Gerencia Administración',
      ramaId: ramaAdm.id,
      rango: 2,
      padreCargoId: admGer.padreCargoId || null,
      miembroEmails: [ACTORS.elena, ACTORS.felipe],
      tieneAprobacion: true,
    });
  }

  const vb = await req('PUT', '/vb-reversa-param', {
    token,
    body: {
      vbReversaContratistasUsuarioId: ids.bruno,
      vbReversaContabilidadUsuarioId: ids.clara,
    },
  });
  console.log('vb', vb.status);

  // Maestros mayo
  let ctrs = arr((await req('GET', '/contratistas', { token })).data);
  let ctr = ctrs.find((c) => c.codigo === 'CTR-MAY26' || c.rut?.includes('76.900.526'));
  if (!ctr) {
    const created = await req('POST', '/contratistas', {
      token,
      body: {
        codigo: 'CTR-MAY26',
        rut: '76.900.526-K',
        razonSocial: 'Servicios Agricolas Mayo SpA',
        especialidad: 'Cosecha',
        ciudad: 'Rancagua',
        comuna: 'Rancagua',
        activo: true,
      },
    });
    ctr = created.data;
    console.log('contratista', created.status, ctr?.id || created.data?.message);
  } else {
    console.log('contratista exists', ctr.id);
  }

  let labores = arr((await req('GET', '/labores', { token })).data);
  let labor = labores.find((l) => l.codigo === '0526');
  if (!labor) {
    const created = await req('POST', '/labores', {
      token,
      body: { codigo: '0526', nombre: 'Cosecha mayo QA', activo: true },
    });
    labor = created.data;
    console.log('labor', created.status, labor?.id || created.data?.message);
  }

  let actList = arr((await req('GET', `/actividades?laborId=${labor?.id || ''}`, { token })).data);
  let actividad = actList.find((a) => a.codigo === '0526' || a.nombre?.includes('Jornal mayo'));
  if (!actividad && labor?.id) {
    const created = await req('POST', '/actividades', {
      token,
      body: {
        codigo: '0526',
        nombre: 'Jornal mayo QA',
        laborId: labor.id,
        unidad: 'JORNADA',
        activo: true,
      },
    });
    actividad = created.data;
    console.log('actividad', created.status, actividad?.id || created.data?.message);
  }

  const ccs = arr((await req('GET', '/centros-costo', { token })).data).filter((c) => c.activa !== false);
  const cc = ccs[0];
  console.log('cc', cc?.id, cc?.codigo);

  if (ctr?.id && labor?.id && actividad?.id) {
    const tarifas = arr((await req('GET', '/tarifas-contratista', { token })).data);
    const tarifa = tarifas.find(
      (t) => t.contratistaId === ctr.id && t.laborId === labor.id && t.actividadId === actividad.id,
    );
    if (!tarifa) {
      const created = await req('POST', '/tarifas-contratista', {
        token,
        body: {
          contratistaId: ctr.id,
          laborId: labor.id,
          actividadId: actividad.id,
          tipoJornada: 'JORNADA',
          precio: 15000,
          vigenciaDesde: '2026-05-01',
          vigenciaHasta: null,
          moneda: 'CLP',
        },
      });
      console.log('tarifa', created.status, created.data?.id || created.data?.message);
    } else {
      console.log('tarifa exists', tarifa.id);
    }
  }

  // Asegurar periodo CTR abierto
  await req('POST', `/contratistas/periodos/${PERIODO}/reabrir`, { token, body: {} }).catch(() => {});
  const cierre = await req('GET', `/contratistas/periodos/${PERIODO}`, { token });
  console.log('cierre CTR', cierre.status, cierre.data?.cerrado);

  console.log(JSON.stringify({
    ok: true,
    periodo: PERIODO,
    ctrId: ctr?.id,
    laborId: labor?.id,
    actividadId: actividad?.id,
    centroCostoId: cc?.id,
    vb: { ctr: ACTORS.bruno, conta: ACTORS.clara },
  }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
