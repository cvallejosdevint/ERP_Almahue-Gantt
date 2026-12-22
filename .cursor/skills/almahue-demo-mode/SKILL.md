---
name: almahue-demo-mode
description: Datos ficticios del modo demo (toggle front). Use when filling empty demo screens, editing mock fixtures, demo-store, or seed vs mock alignment.
---

# Modo demo Almahue

El toggle **Modo demo / Modo real** (`DemoModeToggle`) enruta lecturas/escrituras a `ERP/erp_front/src/services/mock/` vía `pickApi` en `services/api.ts`. Auth y usuarios siguen en API real.

## Dónde viven los datos

| Qué | Archivo |
|---|---|
| Maestros, asientos, proformas, OC, áreas | `services/mock/fixtures.ts` |
| Bodegas/insumos/clientes MJ | `services/mock/fixtures-almahue-demo.ts` |
| Grupos, escalas, AdminConcepto, suplencias | `services/mock/fixtures-aprobaciones-demo.ts` |
| Store mutable + diario/mayor/traspaso | `services/mock/demo-store.ts` |
| Handlers mock (reset al activar demo) | `services/mock/api.ts` |

Al activar demo se llama `resetDemoStore()` (store + grupos/escalas/delegaciones).

## Pautas

- Tenant `EMP-1`, periodo de trabajo **2026-08 ABIERTO**; 2026-07 y 2026-06 CERRADOS (contraste).
- Personas y PIN: skill `almahue-aprobaciones` → `reference.md` sección **B** (seed EMP-1 / Jorge). El QA desde cero (Laura / EMP-BOOT) no es el toggle demo.
- Compras cotización → OC; Ventas OV → stock → factura. No restaurar cotiz→NP.
- Libro diario/mayor se **derivan** de asientos `CONTABILIZADO` con `lineas` + `cuentaId`. No devolver arrays vacíos.
- Bandeja proformas: al menos una `PENDIENTE_APROBACION`. Traspaso: historial de un mes cerrado + proformas DEFINITIVA/FACTURADA en el mes abierto.
- Áreas de negocio: mismas que seed (`PACK`, `CAMPO`) más packing/frig coherentes.
- `workflows-admin` es pool legacy; la UI de reglas usa **grupos + escalas**.

## Pantallas que no pueden quedar vacías

`/admin/aprobaciones`, `/catalogos/areas-negocio`, `/contratistas/aprobaciones`, `/contratistas/traspaso`, `/contabilidad/libro-diario`, `/contabilidad/mayor`.

Insumos: `/insumos/ordenes-aplicacion` (seed `almahue_oa_EMP-1`, `getOrdenesAplicacion` con `empresaId`), `/insumos/devoluciones-proveedor` (EMP-1 `permiteDevolucionProveedor: true` + fixtures DEV).

Activo fijo: `/activo-fijo/traspaso` (simulación + historial cerrado p. ej. 2026-07), `/activo-fijo/parametrizacion` (IPC mensual).

Comercial/compras: guías emitidas y recibidas, recepciones con al menos una OC `APROBADO` no insumos en 2026-08.

Tesorería (periodo **2026-08**): cartolas (incl. `2026/08`), conciliación Ago, flujo de caja con banco/moneda, pagos calzados a folios MJ, nómina `POR_PAGAR`, estado de cuenta. Un folio de CC debe existir en libro compras, libro ventas, órdenes o pagos - no enlazar OC a `/compras/registro`.

Si falta una pantalla: fixture + persistencia en store (no `return []` en `mock/api.ts`).
