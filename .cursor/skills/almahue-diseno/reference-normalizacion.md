# Referencia - normalizacion visual

Plan 2026-12-01 (usar este, no solo la matriz 04/11):

- [`docs/requerimientos/normalizacion-ui-2026-12-01-estilo-actual.md`](../../../docs/requerimientos/normalizacion-ui-2026-12-01-estilo-actual.md)
- [`docs/requerimientos/normalizacion-ui-2026-12-01-inventario.md`](../../../docs/requerimientos/normalizacion-ui-2026-12-01-inventario.md)
- [`docs/requerimientos/normalizacion-ui-2026-12-01-objetos.md`](../../../docs/requerimientos/normalizacion-ui-2026-12-01-objetos.md)
- [`docs/requerimientos/normalizacion-ui-2026-12-01-plan.md`](../../../docs/requerimientos/normalizacion-ui-2026-12-01-plan.md)

Matriz historica: [`docs/requerimientos/matriz-ui-normalizacion-2026-11-04.md`](../../../docs/requerimientos/matriz-ui-normalizacion-2026-11-04.md). Los conteos de banners/boton emerald de esa fecha **sobreestiman** el estado actual (hubo limpieza 04/11 noche).

## Referencias visuales

| Rol | Pantalla | Que imitar / evitar |
|---|---|---|
| Bueno | Plan de cuentas > modal Detalle y edicion de cuenta | Tabs, grilla 2-3 cols llena, seccion requisitos, badge codigo en titulo, footer hint + ghost + primary |
| Malo | Editar Ingreso (`MockListPage`, 3 cols) | Tercera columna vacia, huecos grandes, pocos campos en modal wide |

## Pedidos cliente (export y regularizacion)

- 22/10: PDF y Excel en **todos** los modulos (`transcripcion-2026-10-22-reunion-cliente.md` [27:42]-[27:48]).
- 28/10: "Todo siempre PDF y Excel" + regularizar en **todas las paginas** (`transcripcion-2026-10-28-reunion.md` [58:40], [02:46:11]-[02:46:18]).
- 03/11: filtros en barra; estados vs contabilizacion; modal de detalle propio (no zigzag); color de estado coherente.

## Checklist al normalizar una pantalla

1. Shell = `PageHeader` (export outline, primario al final).
2. Totales = `CollapsibleLibroSection` + fila `KpiStatCard`.
3. Lista = `DataTable` (filtros en `filterBarExtra`, chips en `toolbarExtra`).
4. Modal: si >= 5 campos visibles usar densificacion Plan de cuentas; si < 4, max 2 columnas.
5. Estados = `Badge`. Acciones = `RowActions`.
   Menu de eslabon/fila/combo: portal `fixed` a body (`EslabonMenuPortal`); no `absolute` dentro de un canvas con overflow (queda detras y fuerza scroll horizontal).
6. Sin banners sky/amber/emerald ni `className` emerald en `Button`. Aviso = `PageAviso` (C9) o `afterField` muted.
7. Export PDF/Excel disponible en listados (pedido transversal).
8. Click fila = detalle; edicion con «Editar datos». Parametrizacion: Activar/Desactivar + Editar + Eliminar.
9. Ordenes de compra (listado, detalle, wizard, desglose C-4) entran en el mismo checklist; no las saltees.
10. Historial / trazabilidad en modal o tab propio - nunca embebido en sidebar de la ficha (`formExtra` sidebar vacia = deuda).
11. `MockListPage.formExtraPlacement`: default `below`; `sidebar` solo con panel denso util.
12. Actualizar deuda en el inventario 2026-12-01 (no solo la matriz 04/11).

Detalle click: [`auditoria-click-detalle-vs-edicion-2026-11-04.md`](../../../docs/requerimientos/auditoria-click-detalle-vs-edicion-2026-11-04.md).

## Composer 2.5

Codigo UI: una fase del plan a la vez. F0 primitives, luego **F1 Parametrizacion**. No masivo. Commits de app en `ERP/erp_front`. Pruebas: Playwright pagina completa, sin Guardar/Pagar/Contabilizar/Emitir solo para fotos.
