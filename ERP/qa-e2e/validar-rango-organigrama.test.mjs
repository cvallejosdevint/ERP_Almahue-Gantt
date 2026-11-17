/**
 * Pruebas de validarRangoAlGuardar + getRangoInfo (sin bundler).
 * Réplica mínima de la lógica exportada en EsquemaRamasAprobacion.
 */
import assert from 'node:assert/strict';

function getRangoCargo(c) {
  const cod = (c.codigo || '').toUpperCase();
  const nom = (c.nombre || '').toLowerCase();
  const rama = String(c.rama || '').toUpperCase();
  if (rama === 'DIRECCION' || cod.includes('GG') || nom.includes('gerencia general')) return 1;
  if (c.rango != null) {
    const v = typeof c.rango === 'number' ? c.rango : parseFloat(String(c.rango));
    if (!Number.isNaN(v) && v >= 2) return v;
  }
  if (cod.includes('GER') || nom.includes('gerencia')) return 2;
  if (cod.includes('ASIST') || nom.includes('asistente')) return 4;
  return 3;
}

function validarRangoAlGuardar(cargo, todos, nivelRama) {
  const raw = cargo.rango ?? cargo.nivel;
  const r = typeof raw === 'number' ? raw : parseFloat(String(raw ?? ''));
  if (raw === '' || raw == null || Number.isNaN(r)) {
    return 'Debe indicar un rango numérico válido (ej. 2, 3, 3.1, 4).';
  }
  if (r < 1 || r > 4) return 'El rango debe estar entre 1 y 4.';
  if (nivelRama > 1 && r < 2) {
    return 'Fuera de Dirección General no se usa Rango 1. Use 2 o superior.';
  }
  const mismaRama = (c) => c.rama === cargo.rama || (!!cargo.ramaNombre && c.ramaNombre === cargo.ramaNombre);
  if (cargo.padreCargoId) {
    const padre = todos.find((c) => c.id === cargo.padreCargoId);
    if (!padre) return 'El superior (padre) indicado no existe.';
    if (!mismaRama(padre)) return 'El superior (padre) debe pertenecer a la misma rama.';
    const rPadre = getRangoCargo(padre);
    if (!(r > rPadre)) {
      return `El rango (${r}) debe ser mayor que el del superior «${padre.nombre}» (Rango ${rPadre}).`;
    }
  }
  const hijos = todos.filter((c) => c.padreCargoId === cargo.id && c.id !== cargo.id);
  for (const hijo of hijos) {
    const rHijo = getRangoCargo(hijo);
    if (!(r < rHijo)) {
      return `El rango (${r}) debe ser menor que el del subordinado «${hijo.nombre}» (Rango ${rHijo}).`;
    }
  }
  const duplicado = todos.find(
    (c) => c.id !== cargo.id && mismaRama(c) && Math.abs(getRangoCargo(c) - r) < 0.001,
  );
  if (duplicado) {
    return `Ya existe «${duplicado.nombre}» con Rango ${r} en esta rama. Use un subrango (ej. ${r}.1) o otro número.`;
  }
  return null;
}

function getRangoInfoLabel(rango, etiqueta) {
  const r = rango > 1 && rango < 2 ? rango + 1 : rango;
  const subStr = Number.isInteger(r) ? String(r) : String(Number(r.toFixed(1)));
  const custom = (etiqueta || '').trim();
  return custom
    ? custom.toLowerCase().startsWith('rango')
      ? custom
      : `Rango ${subStr} · ${custom}`
    : `Rango ${subStr}`;
}

const ger = {
  id: 'G1',
  nombre: 'Gerencia Agrícola',
  rama: 'AGRICOLA',
  codigo: 'AGR-GER',
  rango: 2,
  padreCargoId: null,
};
const jef = {
  id: 'J1',
  nombre: 'Jefatura de Faena',
  rama: 'AGRICOLA',
  codigo: 'AGR-JEF',
  rango: 3,
  padreCargoId: 'G1',
};
const todos = [ger, jef];

// 1) Bajar jefatura 3 -> 2 con padre gerencia 2: FAIL
{
  const err = validarRangoAlGuardar({ ...jef, rango: 2 }, todos, 2);
  assert.ok(err && err.includes('mayor que el del superior'), err);
  console.log('PASS: jefatura 3>2 con padre rango 2 bloqueado');
}

// 2) Subir gerencia 2 -> 3 con hijo jefatura 3: FAIL
{
  const err = validarRangoAlGuardar({ ...ger, rango: 3 }, todos, 2);
  assert.ok(err && err.includes('menor que el del subordinado'), err);
  console.log('PASS: gerencia 2>3 con hijo rango 3 bloqueado');
}

// 3) Duplicar rango 2 en misma rama: FAIL
{
  const err = validarRangoAlGuardar(
    { id: 'NEW', nombre: 'Otra Ger', rama: 'AGRICOLA', rango: 2, padreCargoId: null },
    todos,
    2,
  );
  assert.ok(err && err.includes('Ya existe'), err);
  console.log('PASS: duplicado rango 2 bloqueado');
}

// 4) Rango 1 en rama operativa: FAIL
{
  const err = validarRangoAlGuardar({ ...jef, rango: 1, padreCargoId: null }, todos, 2);
  assert.ok(err && err.includes('Rango 1'), err);
  console.log('PASS: rango 1 fuera de Dirección bloqueado');
}

// 5) Subrango 3.1 bajo gerencia 2: OK
{
  const err = validarRangoAlGuardar({ ...jef, rango: 3.1 }, todos, 2);
  assert.equal(err, null);
  console.log('PASS: subrango 3.1 bajo gerencia OK');
}

// 6) Padre de otra rama: FAIL
{
  const packingGer = { id: 'PG', nombre: 'Ger Packing', rama: 'PACKING', rango: 2, codigo: 'PCK-GER' };
  const err = validarRangoAlGuardar(
    { ...jef, padreCargoId: 'PG', rango: 3 },
    [...todos, packingGer],
    2,
  );
  assert.ok(err && err.includes('misma rama'), err);
  console.log('PASS: padre de otra rama bloqueado');
}

// 7) Labels solo número
{
  assert.equal(getRangoInfoLabel(2), 'Rango 2');
  assert.equal(getRangoInfoLabel(3), 'Rango 3');
  assert.equal(getRangoInfoLabel(1), 'Rango 1');
  assert.ok(!getRangoInfoLabel(2).includes('Gerencia'));
  assert.ok(!getRangoInfoLabel(3).includes('Jefatura'));
  console.log('PASS: labels solo número de rango');
}

// 8) Usuario único por rama (simulación)
{
  const ocupados = new Map();
  for (const c of [
    { id: 'G1', rama: 'AGRICOLA', usuarios: ['U-ALE'] },
    { id: 'J1', rama: 'AGRICOLA', usuarios: ['U-PINO'] },
  ]) {
    if (c.id === 'J1') continue;
    for (const uid of c.usuarios) ocupados.set(uid, c.id);
  }
  assert.equal(ocupados.has('U-ALE'), true);
  assert.equal(ocupados.has('U-PINO'), false);
  console.log('PASS: filtro usuario único por rama');
}

console.log('\nTodas las pruebas de rango OK');
