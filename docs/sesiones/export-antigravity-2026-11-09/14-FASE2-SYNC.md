# Fase 2 - Sync Organigrama > Escalas (C1)

Fecha: 2026-11-10 | Autor: Backend Lead

---

## 1. Resumen

Se implemento la fase 2 del organigrama jerarquico: el organigrama persistido (ramas + cargos) ahora se materializa automaticamente en `GrupoAprobacion` + `NodoEscalaAprobacion`, que son las tablas que `resolveCadenaCompleta()` consume. El motor de cadena OC **no se toco**.

## 2. Archivos creados/modificados

| Archivo | Cambio |
|---|---|
| `prisma/schema.prisma` | +`origenRamaId` en GrupoAprobacion, +`origenCargoId` en NodoEscalaAprobacion (tracking sync). Relaciones inversas en Rama y Cargo. |
| `prisma/migrations/20261110000000_sync_organigrama_tracking/migration.sql` | DDL columnas + indices + FK de tracking. |
| `src/modules/admin/organigrama-sync.ts` | **Nuevo.** `syncOrganigramaToEscalas()`, `derivarDesdeCargo()`, helpers `rangoToCargoEscala`, `moduloFrontToBack`, `moduloToTipoGrupo`. |
| `src/modules/admin/organigrama-sync.spec.ts` | **Nuevo.** 18 tests unitarios para helpers puros. |
| `src/modules/admin/admin.service.ts` | (1) Import sync. (2) `updateUsuario` persiste `cargoJerarquicoId` y deriva `jefeId`/`montoMaxAprobacion`. (3) H2/H3 en create/update/delete cargo. (4) `mapUsuario` incluye `cargoJerarquicoId`. (5) Sync disparado en create/update/delete cargo y delete rama. |

## 3. syncOrganigramaToEscalas(prisma, empresaId)

Ubicacion: `organigrama-sync.ts`

### Algoritmo

1. Carga todas las ramas con cargos y miembros del tenant.
2. Carga grupos/nodos existentes gestionados por sync (los que tienen `origenRamaId` / `origenCargoId` no null).
3. Para cada rama activa, para cada modulo de la rama:
   - Filtra cargos activos con `tieneAprobacion=true` cuyo `modulos` incluya el modulo actual.
   - Ordena por rango ascendente (mayor autoridad primero).
   - Upsert `GrupoAprobacion` con `origenRamaId = rama.id`.
   - Sync miembros del grupo (`UsuarioGrupoAprobacion`).
   - Upsert `NodoEscalaAprobacion` por cargo con `origenCargoId = cargo.id`.
   - Sync `NodoAprobador` (AND/OR multi-firma).
   - Enlaza `escalaAId` segun jerarquia padre-hijo de cargos.
4. Elimina nodos huerfanos (gestionados por sync pero sin cargo activo).

### Mapeo rango > cargo escala

| Rango | Campo cargo en NodoEscalaAprobacion |
|---|---|
| <= 1 | GERENCIA_GENERAL |
| <= 2 | GERENCIA_AREA |
| <= 3.5 | JEFATURA |
| > 3.5 | null (asistente, sin marca) |

Esto alimenta `cadenaTresCargos()` que valida que el primer nodo sea JEFATURA.

### Se dispara desde

- `createCargoJerarquico` (POST)
- `updateCargoJerarquico` (PUT)
- `deleteCargoJerarquico` (DELETE)
- `deleteRamaJerarquica` (DELETE)

Siempre dentro de `$transaction`, usando el `tx` como PrismaService.

### Que NO toca

- Grupos y nodos creados manualmente (sin `origenRamaId` / `origenCargoId`).
- `resolveCadenaCompleta`, `buildCadenaDesdeGrupo`, snapshot OC, bandeja, PIN.
- WorkflowConfig (legacy).

## 4. Derivacion jefeId / montoMaxAprobacion

Ubicacion: `organigrama-sync.ts` > `derivarDesdeCargo(prisma, cargoJerarquicoId)`

Al actualizar un usuario (`PUT usuarios/:id`):

1. Si `cargoJerarquicoId` viene en el DTO:
   - Busca el cargo y su cargo padre.
   - `jefeId` = primer miembro **activo** del cargo padre.
   - `montoMaxAprobacion` = `topeClp` del cargo asignado.
   - Sobreescribe lo que el front envie en `jefeId` / `montoMaxAprobacion`.
2. Si no hay cargo:
   - Respeta `jefeId` y `montoMaxAprobacion` del DTO (comportamiento anterior).

El campo `cargoJerarquicoId` se persiste en `erp.Usuario` (FK creada en fase 1, ahora cableada en el service).

## 5. Fixes DB Review (H1-H3)

### H1: Indice CargoJerarquicoMiembro.usuarioId

Ya presente en la migracion `20261109220000` (linea 101-102). Confirmado en schema.

### H2: empresaId desde cargo padre

- `createCargoJerarquico`: `empresaId = rama.empresaId`, no del body. Validacion explicita `rama.empresaId !== empresaId`.
- `createMany miembros`: `empresaId = rama.empresaId`.
- `updateCargoJerarquico`: `empresaId = existing.empresaId` (el cargo existente).

### H3: Fuente de verdad M:N + sync Usuario.cargoJerarquicoId

**Regla**: `CargoJerarquicoMiembro` es la fuente de verdad. `Usuario.cargoJerarquicoId` se actualiza en la **misma transaccion**:

- **Create cargo**: `usuario.updateMany({ cargoJerarquicoId: created.id })` para los miembros.
- **Update cargo**: se limpian miembros removidos (`cargoJerarquicoId: null`) y se setean los nuevos.
- **Delete cargo**: se limpian todos los miembros antes de borrar.
- **Delete rama**: se limpian todos los miembros de todos los cargos de la rama antes de borrar.

No hay divergencia posible: ambos writes estan en el mismo `$transaction`.

## 6. Tests

| Suite | Tests | Estado |
|---|---|---|
| `organigrama-sync.spec.ts` | 18 | PASS |
| `approval-engine.spec.ts` | 34 | PASS (sin regresion) |

## 7. Migracion

`20261110000000_sync_organigrama_tracking`: agrega `origenRamaId` (GrupoAprobacion) y `origenCargoId` (NodoEscalaAprobacion) con FK e indices. **No ejecutar `migrate deploy` sin revision.**

## 8. Pendientes fase 2b

| Item | Prioridad |
|---|---|
| Simulador backend modo `jerarquico` (POST aprobaciones/simular con modo) | P1 |
| Eliminar fallback WorkflowConfig en `computeCadenaAprobacion` | P1 |
| Seed de cargos desde fixtures | P2 |
| Eliminar localStorage + flag ORGANIGRAMA_API del front | P2 |
| Limpiar WorkflowAprobacionesPage huerfana | P3 |
