# Auditoría arquitectura - Organigrama / Aprobaciones

Fuente: [Módulos](4c6e7a36-0dad-45dd-9609-efca08cc23bb) · 2026-11-09

## Veredicto

**FAIL estructural.** El organigrama jerárquico UI no está conectado al motor de cadena del backend.

## Critical

### C1 - Organigrama sin backend (localStorage)

- `ERP/erp_front/src/services/real/api.ts` (~5284-5390)
- `ERP/erp_front/src/services/real/cargos-jerarquicos-real.ts`
- `ERP/erp_front/src/components/aprobaciones/EsquemaRamasAprobacion.tsx`

`CargoJerarquico` / `DefinicionRama` no existen en Prisma. CRUD + `simularAprobacionJerarquica` en `localStorage` (`erp.real.ramas-jerarquicas` / `erp.real.cargos-jerarquicos`). El motor real (grupos + escalas) no consume el organigrama. Cambiar la UI no cambia quién aprueba una OC.

**Fix:** entidades Prisma + endpoints `@RequireAprobacionesConfig` + retirar localStorage. Mientras tanto, UI debe declarar que es solo visualización si la cadena operativa sigue en Grupos/Escalas - o unificar de verdad.

### C2 - `workflowConfig` legacy en `simularAprobacion`

- `ERP/erp_back/src/modules/admin/admin.service.ts` (~2344-2354, ~849-868)

Si no viene `grupoId`, cae a `workflowConfig`. Viola `erp-backend.mdc` (no mezclar workflows-admin con grupos/escalas).

**Fix:** resolver grupo vía `resolveGrupoSolicitante()`; `BadRequestException` si no hay grupo; deprecar helper ~845.

## Warning

- `WorkflowAprobacionesPage.tsx` huérfana (sin Route). Eliminar o alias explícito.

## OK

- `/workflow/*` redirige a bandeja compras
- Front ya no llama HTTP `workflows-admin`
- Sidebar único `/admin/organigrama`
- Grupos/escalas con `@RequireAprobacionesConfig`
