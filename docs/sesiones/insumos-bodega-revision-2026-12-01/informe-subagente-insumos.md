# Subagente Insumos / Bodega - revision exhaustiva (2026-12-01)

Skill `almahue-diseno`. Transcripcion cliente 23/11. Capturas EMP-1 y EMP-2 (1536x960, demo, periodo 2026-08). Sin commit. Sin Guardar en movimientos para fotos.

Evidencia: `docs/sesiones/insumos-bodega-revision-2026-12-01/overlay-*.png` (27 capturas). Script: `_capture-overlays.mjs` (ejecutar desde `ERP/qa-e2e`).

## Acuerdos 23/11 aplicables

| Ref | Pedido | Estado codigo |
|---|---|---|
| `[11:13]` | Entrada proveedor: etiqueta **bodega destino**, no origen | **Corregido** en `MovimientosBodegaPage` (`resolveFormFields` + hint). Columna lista pasa a **Bodega**. |
| `[57:35]` P-11 / linea ~258 `formExtra` maestro | Clic fuera no cierra modal ni pierde borrador | **Cumple** en `Modal` (`dismissOnBackdrop=false` default). MockList y `FormularioInsumoModal` heredan. **Escape** sigue cerrando (hueco conocido). |
| `[01:10]` item transversal / "244" tenant | Articulo creado en ALM reflejado en AlmaWeb | **Pendiente producto**: maestro filtra por `empresaId`; no hay sync ni boton import (transcripcion: MJ vs Fran arquitectura sin cruce). |
| Ficha detalle = edicion | Mismos bloques (tipo, origen, bodega, items, adjuntos) | Ver tabla por pantalla abajo. |

## Cambios hechos en esta tanda (sin commit)

1. `InsumosPages.tsx`: `enableExport` en maestro y bodegas (D-EXP).
2. `MovimientosBodegaPage`: eliminado modal `dl` paralelo; click fila usa **MockList viewFirst** (misma ficha que edicion). Quitado `RowActions` ver duplicado.
3. Etiqueta dinamica bodega entrada proveedor (reunion 23/11).

## Checklist diseno por pantalla

| Pantalla | C1-C3 | Export | Click detalle | Deuda |
|---|---|---|---|---|
| Maestro articulos | OK MockList | OK (nuevo) | OK viewFirst + stock `formExtra` | `FormularioInsumoModal` aparte (wizard OV); Escape pierde borrador |
| Bodegas | OK | OK (nuevo) | OK viewFirst + Activar/Desactivar | - |
| Stock | OK C2 totales | OK | Click va a detalle producto (navegacion) | Aceptado |
| Movimientos | OK filtros barra + totales periodo | OK | **OK** ficha MockList | Traslado mantiene origen/destino; reapertura en RowActions |
| Packings | OK MockList | OK | OK viewFirst | - |
| Devoluciones proveedor | OK | OK | **D-DET**: `onRowClick` abre detalle distinto del form edicion | TS preexistente en archivo |
| Ordenes aplicacion (OA) | OK listas | OK | **D-DET** en 4 grillas: `setOaDetalle` etc. | D-TAB HTML (4 tablas wizards) |
| Cierre bodega | OK C2 + export | OK | Modales contables densos OK | solicitud reapertura tipos TS |
| Ordenes insumos | OK | OK | Detalle OC con lineas + `AdjuntosDocumentoSection` | Paridad con wizard compras (items OK) |
| Recepciones | OK | OK | Detalle recepcion | - |
| Guias insumos | OK listados | OK | **D-DET** multiples `setDetalle` | D-TAB HTML modal asociar guia |
| Auditoria | OK C2 KPI + filterBarExtra | OK | Modal timeline (no edicion) | Query deep-link `entidadId` TS |

## tsc (`ERP/erp_front`, `npx tsc -b`)

- **Global**: falla por errores fuera de Insumos (parametrizacion, mock, contratistas, etc.).
- **Modulo insumos**: 17 diagnosticos preexistentes (Auditoria, Cierre, Devoluciones, Guias, OA, `createInsumo` payload). Ninguno introducido por los 3 cambios de `InsumosPages.tsx` (solo import `RowActions` limpiado).

## Overlays EMP-1 vs EMP-2

Replica sesion correcciones: `localStorage` empresa, periodo 2026-08, login demo.

- **EMP-1**: 14 PNG (12 listas + movimiento nuevo sin guardar + ficha maestro).
- **EMP-2**: 13 PNG (falta ficha maestro: tabla vacia o sin fila clickeable en captura).
- Evidencia tenant: bodegas/maestro muestran datos distintos por empresa (sin sync cruzado).

Archivos clave para revision visual:

- `overlay-emp-1-movimientos-nuevo-overlay.png` - etiqueta **Bodega destino** en entrada proveedor.
- `overlay-emp-1-maestro-ficha-overlay.png` - ficha densa C4 + stock embebido (linea 258 `formExtra`).
- `overlay-emp-2-maestro.png` vs `overlay-emp-1-maestro.png` - aislamiento tenant articulos.

## Prioridad siguiente (solo Insumos)

1. **D-DET** Devoluciones, Guias (3 detalles), OA (4 listas): unificar con MockList viewFirst o ficha completa.
2. **D-TAB** Guias modal asociar + wizards OA/receta.
3. Producto: politica transversal articulos / centros de costo (no implementar sync sin decision MJ).
4. P-11: confirmar comportamiento Escape en modales de ingreso largos.