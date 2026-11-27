# Consistencia entre submodulos hermanos (27/11/2026)

Objetivo: propagar reglas ya acordadas (modales, periodo sesion, sync mes, gates guia, traspaso) a pantallas no citadas en informe 23/11.

## Reglas mapeadas

| Regla (origen) | Implementacion canonica | Pantallas hermanas revisadas | Hallazgo |
|---|---|---|---|
| Clic fuera no cierra modal (#11 23/11) | `Modal` + `useBackdropDismiss` default `false`; `SlidePanel` igual | Drawers y modales compras/ventas | **OK** - sin `dismissOnBackdrop={true}` en features |
| Fechas al mes de sesion (#7) | `boundsDiasPeriodoYm`, `usePeriodoVista` | OV, Emitir, Guias, CTR ingreso, Tesoreria, Libro diario, Compras | **OK** en lista larga de features; revisar wizards secundarios manualmente |
| Sync GoSocket solo mes sesion (#6) | `LibroComprasSyncConfigModal` + util back | Solo libro compras; sync guias recibidas | **PARCIAL** - compras acotado; **guia recibidas** no expone mismo modal de rango mes (riesgo deriva) |
| Gate facturar guia (#4) | `guia-constituye-venta.util` | Libro emitidas vs wizard emitir | **OK** front+back; libro insumos recibidas usa otro flujo |
| Traspaso parametrizacion (#1) | `TraspasarOtraEmpresaModal` | Admin monedas/unidades (parametrizacion legacy) | **PARCIAL** - monedas corregidas tenant 27/11; unificar con catalogos centralizados |
| PIN aprobacion (#12) | notas cobro + OC | Proformas CTR (sin PIN cadena por diseno) | **OK** por diseno D4 |

## Fixes aplicados en auditoria

| ID | Archivo | Cambio |
|---|---|---|
| SUB-C1 | `monedas.service.ts` / `monedas.controller.ts` | Tenant JWT (`resolveOperationalEmpresa`) en CRUD monedas; updates con `empresaId` |
| SUB-C1t | `monedas.service.spec.ts`, `prisma-mock.ts` | Specs y mocks alineados |

## Backlog consistencia (sin fix en esta oleada)

| Prioridad | Item | Accion sugerida |
|---|---|---|
| P1 | Sync mes en libro guias / ventas emitidas | Reutilizar util periodo de compras o meta compartida |
| P1 | `LibroComprasSyncConfigModal` readonly para no-admin | Ocultar edicion de rango salvo `admin:*` |
| P2 | Parametrizacion monedas vs modulo `catalogos` | Deprecar ruta legacy o fusionar controllers |
| P2 | Export PDF/Excel en pantallas CTR legacy | Matriz UI 04/11 aun con deuda en wizards HTML |

## Pantallas no revisadas en profundidad

Contratistas parametrizacion, Activo fijo, Reporteria custom. Recomendacion: siguiente oleada con checklist `almahue-diseno` + Playwright cuando API local este arriba.