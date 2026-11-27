# 18 - Fix aislamiento tenant en organigrama

Fecha: 2026-11-09
Review origen: `551f82d8`

## Criticals cerrados

### Critical 1 - miembroIds: usuario.updateMany sin filtro empresaId

**Problema:** En `createCargoJerarquico`, `updateCargoJerarquico`, `deleteCargoJerarquico` y `deleteRamaJerarquica`, los `usuario.updateMany` que setean/limpian `cargoJerarquicoId` no filtraban por `empresaId`. Un admin de tenant A podia mutar el `cargoJerarquicoId` de usuarios de tenant B si conocia sus IDs.

**Fix:**

- `createCargoJerarquico`: se agrego `assertUsuariosAccesibles(user, miembroIds)` antes de la transaccion (valida que cada miembro pertenezca al tenant del usuario). Ademas, el `usuario.updateMany` ahora incluye `empresaId: rama.empresaId` en el `where`.
- `updateCargoJerarquico`: se agrego `assertUsuariosAccesibles(user, miembroIds)` antes de la transaccion. Los dos `usuario.updateMany` (removidos y nuevos) ahora incluyen `empresaId: existing.empresaId`.
- `deleteCargoJerarquico`: `usuario.updateMany` ahora incluye `empresaId: cargo.empresaId`.
- `deleteRamaJerarquica`: `usuario.updateMany` ahora incluye `empresaId: rama.empresaId`.

**Archivos:** `admin.service.ts` (4 metodos).

### Critical 2 - padreCargoId / ramaId: sin validacion cross-tenant

**Problema:** En `createCargoJerarquico`, el `padreCargoId` se usaba sin verificar que perteneciera al mismo `empresaId`. En `updateCargoJerarquico`, ni `ramaId` ni `padreCargoId` se validaban contra el tenant. Un admin podia referenciar un cargo padre o rama de otro tenant.

**Fix:**

- `createCargoJerarquico`: antes de la transaccion, si viene `padreCargoId`, se busca el cargo y se compara `empresaId` con `rama.empresaId`. Si no coincide > `BadRequestException`. (La `ramaId` ya estaba validada.)
- `updateCargoJerarquico`: antes de la transaccion, si viene `ramaId` distinta a la actual, se busca la rama y se compara `empresaId` con `existing.empresaId`. Si viene `padreCargoId`, se busca el cargo padre y se compara. Si no coincide > `BadRequestException`.

**Archivos:** `admin.service.ts` (2 metodos).

### Critical 3 - derivarDesdeCargo: sin filtro empresaId

**Problema:** La funcion `derivarDesdeCargo` en `organigrama-sync.ts` buscaba el cargo por ID sin filtrar por `empresaId`. Si un usuario asignaba un `cargoJerarquicoId` de otro tenant en `updateUsuario`, se derivaba `jefeId` y `montoMaxAprobacion` desde datos de otro tenant.

**Fix:**

- `derivarDesdeCargo` ahora recibe un tercer parametro opcional `empresaId`. Si el cargo encontrado tiene un `empresaId` distinto, retorna nulls (ignora el cargo cross-tenant). El parametro es opcional para retrocompatibilidad, pero el unico call-site (`updateUsuario`) ahora lo pasa.
- `updateUsuario` en `admin.service.ts`: la llamada a `derivarDesdeCargo` ahora incluye `empresaId` (resuelto desde `tenantEmpresaId`).

**Archivos:** `organigrama-sync.ts`, `admin.service.ts`.

## Tests

- `organigrama-sync.spec.ts`: se agregaron 5 tests para `derivarDesdeCargo`:
  - null/undefined > retorna nulls
  - cargo inexistente > retorna nulls
  - cargo de otro tenant > retorna nulls (Critical 3)
  - cargo del mismo tenant > retorna datos
  - sin empresaId (backward compat) > no filtra

23 tests, 23 pasan.

## Archivos tocados

| Archivo | Cambio |
|---|---|
| `ERP/erp_back/src/modules/admin/admin.service.ts` | Critical 1 + 2 + 3 (5 metodos) |
| `ERP/erp_back/src/modules/admin/organigrama-sync.ts` | Critical 3 (derivarDesdeCargo) |
| `ERP/erp_back/src/modules/admin/organigrama-sync.spec.ts` | 5 tests nuevos |
| `docs/sesiones/export-antigravity-2026-11-09/18-SECURITY-TENANT-FIX.md` | este documento |
