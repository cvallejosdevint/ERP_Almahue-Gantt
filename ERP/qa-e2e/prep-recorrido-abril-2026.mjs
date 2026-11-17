/**
 * Prep admin-only: periodo 2026-04, cargos organigrama, VºBº designados.
 * No imprime JWT.
 */
const API = process.env.API || 'http://127.0.0.1:3001/api/v1';
const EMP = 'EMP-EXPORT';
const ADMIN = { email: 'admin@almahue.local', password: 'Admin123!' };

const ACTORS = {
  paula: 'pmendez@almahuexport.cl',
  bruno: 'blagos@almahuexport.cl',
  elena: 'erojas@almahuexport.cl',
  felipe: 'fcastro@almahuexport.cl',
  clara: 'cvidal@almahuexport.cl',
  natalia: 'nbravo@almahuexport.cl',
};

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
  const login = await req('POST', '/auth/login', {
    body: { email: ADMIN.email, password: ADMIN.password },
  });
  const token = login.data?.accessToken || login.data?.access_token || login.data?.token;
  if (!token) {
    console.error('LOGIN_FAIL', login.status, login.data?.message || login.data);
    process.exit(1);
  }
  console.log('login admin OK');

  const users = arr((await req('GET', '/usuarios', { token })).data);
  const byEmail = (e) => users.find((u) => String(u.email).toLowerCase() === e.toLowerCase());
  const ids = Object.fromEntries(
    Object.entries(ACTORS).map(([k, email]) => [k, byEmail(email)?.id || null]),
  );
  console.log(
    'actors',
    Object.entries(ACTORS)
      .map(([k, e]) => `${k}=${ids[k] ? 'ok' : 'MISSING'}:${e}`)
      .join(' | '),
  );

  // Periodo 2026-04
  const periodos = arr((await req('GET', '/periodos-contables', { token })).data);
  let abr = periodos.find((p) => p.codigo === '2026-04');
  if (!abr) {
    const created = await req('POST', '/periodos-contables', {
      token,
      body: {
        codigo: '2026-04',
        anio: 2026,
        mes: 4,
        fechaDesde: '2026-04-01',
        fechaHasta: '2026-04-30',
      },
    });
    abr = created.data;
    console.log('periodo create', created.status, abr?.id || created.data?.message);
  } else {
    console.log('periodo exists', abr.id, abr.estado);
  }
  if (abr?.id) {
    const act = await req('POST', `/periodos-contables/${abr.id}/activar`, { token, body: {} });
    // fallback endpoints
    if (act.status >= 400) {
      const put = await req('PUT', `/periodos-contables/${abr.id}`, {
        token,
        body: { activo: true, estado: 'ABIERTO' },
      });
      console.log('periodo activar/put', act.status, put.status);
    } else {
      console.log('periodo activar', act.status);
    }
  }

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
      const upd = await req('PUT', `/cargos-jerarquicos/${cargo.id}`, {
        token,
        body: {
          codigo: cargo.codigo,
          nombre: cargo.nombre,
          ramaId: cargo.ramaId || ramaId,
          rango: Number(cargo.rango ?? rango),
          miembroIds: [...new Set([...(cargo.miembroIds || cargo.usuariosAsignados?.map((u) => u.id) || []), ...miembroIds])],
        },
      });
      console.log('cargo update', codigo, upd.status, `miembros+${miembroIds.length}`);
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
    const jef = cargos.find((c) => c.codigo === 'CTR-JEF') ||
      arr((await req('GET', '/cargos-jerarquicos', { token })).data).find((c) => c.codigo === 'CTR-JEF');
    await ensureCargo({
      codigo: 'CTR-DIG',
      nombre: 'Digitador / Analista Contratistas',
      ramaId: ramaCtr.id,
      rango: 4,
      padreCargoId: jef?.id || ctrGer.id,
      miembroEmails: [ACTORS.paula],
      tieneAprobacion: false,
    });
    // Natalia en gerencia CTR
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

  // VºBº param
  const vb = await req('PUT', '/vb-reversa-param', {
    token,
    body: {
      vbReversaContratistasUsuarioId: ids.bruno,
      vbReversaContabilidadUsuarioId: ids.clara,
    },
  });
  console.log('vb-reversa-param', vb.status, vb.data?.vbReversaContratistasEmail || vb.data?.message || '');

  // sync escalas si existe
  const sync = await req('POST', '/organigrama/sync-escalas', { token, body: {} });
  console.log('sync-escalas', sync.status);

  console.log(JSON.stringify({
    ok: true,
    periodo: '2026-04',
    vb: { ctr: ACTORS.bruno, conta: ACTORS.clara },
    cargos: ['CTR-JEF', 'CTR-DIG', 'ADM-JEF-CONT', 'CTR-GER', 'ADM-GER'],
  }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
