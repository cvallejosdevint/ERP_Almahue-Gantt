/**
 * Export organigrama (ramas + cargos activos) desde API para clonar estructura.
 * Uso: SOURCE_BASE=http://127.0.0.1:3001/api/v1 SOURCE_EMPRESA=EMP-EXPORT node ERP/scripts/export-organigrama-api.mjs
 */
const BASE = process.env.SOURCE_BASE || process.env.BASE || 'http://127.0.0.1:3001/api/v1';
const EMAIL = process.env.EMAIL || 'admin@almahue.local';
const PASS = process.env.PASS || 'Admin123!';
const EMP = process.env.SOURCE_EMPRESA || process.env.EMPRESA_ID || 'EMP-EXPORT';
const OUT = process.env.OUT || 'ERP/scripts/organigrama-canon-export.json';

async function login() {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASS }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`login ${r.status} ${JSON.stringify(j)}`);
  return j.accessToken || j.token;
}

async function main() {
  const token = await login();
  const h = { Authorization: `Bearer ${token}`, 'x-empresa-id': EMP };
  const ramas = await fetch(`${BASE}/ramas-jerarquicas`, { headers: h }).then((r) => r.json());
  const cargos = await fetch(`${BASE}/cargos-jerarquicos`, { headers: h }).then((r) => r.json());
  const ramaById = Object.fromEntries(ramas.map((r) => [r.id, r]));
  const cargoById = Object.fromEntries(cargos.map((c) => [c.id, c]));

  const ramasCanon = ramas
    .filter((r) => r.activo !== false)
    .map((r) => ({
      codigo: r.codigo,
      nombre: r.nombre,
      subtitulo: r.subtitulo ?? null,
      nivel: r.nivel,
      padreCodigo: r.padreRamaId ? ramaById[r.padreRamaId]?.codigo ?? null : null,
      modulos: r.modulos ?? [],
      colorBadge: r.colorBadge ?? null,
      colorBorder: r.colorBorder ?? null,
      colorBg: r.colorBg ?? null,
      colorText: r.colorText ?? null,
      orden: r.orden ?? 0,
    }))
    .sort((a, b) => a.orden - b.orden || String(a.codigo).localeCompare(b.codigo));

  const cargosCanon = cargos
    .filter((c) => c.activo !== false)
    .map((c) => ({
      codigo: c.codigo,
      nombre: c.nombre,
      ramaCodigo: ramaById[c.ramaId]?.codigo ?? null,
      rango: c.rango,
      nivel: c.nivel ?? c.rango,
      padreCodigo: c.padreCargoId ? cargoById[c.padreCargoId]?.codigo ?? null : null,
      modalidadEscala: c.modalidadEscala,
      tipoAprobacion: c.tipoAprobacion,
      topeClp: c.topeClp,
      topeUsd: c.topeUsd,
      topeCny: c.topeCny,
      requierePin: !!c.requierePin,
      tieneAprobacion: c.tieneAprobacion !== false,
      modulos: c.modulos ?? [],
      rangoEtiqueta: c.rangoEtiqueta ?? null,
      descripcion: c.descripcion ?? null,
      miembros: (c.miembros || c.usuariosAsignados || []).map((m) => ({
        id: m.id,
        nombre: m.nombre,
        email: m.email,
      })),
    }))
    .sort((a, b) => a.rango - b.rango || String(a.codigo).localeCompare(b.codigo));

  const payload = {
    exportedAt: new Date().toISOString(),
    source: { base: BASE, empresaId: EMP },
    ramas: ramasCanon,
    cargos: cargosCanon,
  };

  const fs = await import('node:fs');
  const path = await import('node:path');
  const outPath = path.resolve(OUT);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
  console.log('Wrote', outPath, 'ramas', ramasCanon.length, 'cargos', cargosCanon.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});