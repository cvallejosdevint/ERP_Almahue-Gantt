# Cobertura: transcripcion 23/11 vs planilla #1 a #24

Fecha: 2026-11-27. Fuentes: [`transcripcion-2026-11-23-reunion.md`](../../reuniones/transcripciones/transcripcion-2026-11-23-reunion.md), minuta [`reunion-2026-11-23-cliente.md`](../../reuniones/minutas/reunion-2026-11-23-cliente.md), matriz [`_informe_23_11.html`](../../reuniones/minutas/_informe_23_11.html), analisis [`analisis-items.md`](analisis-items.md).

**Regla:** la planilla de **24 filas (matriz de cumplimiento)** es la trazabilidad del informe 23/11. El detalle pormenorizado del mismo HTML **no** usa la misma numeracion (ver aviso en `analisis-items.md`).

## Veredicto

| Alcance | Cubierto por los 24 items |
|---|---|
| Acuerdos formales **A1 a A22** (minuta, segunda pasada) | **Si** - 1:1 con #1 a #24 (salvo A14 = #16 dato) |
| Excel cliente **filas 40 a 50** | **Si** - todas mapeadas (algunas comparten item) |
| Bloques 0 a 7 de la minuta (tema de sala) | **Si, como ancla** - cada bloque tiene al menos un #; subpuntos quedan como hueco dentro del item o en limites |
| Transcripcion **completa** (todos los minutos) | **No al 100%** - hay pedidos/dudas sin fila propia; listados abajo |

Conclusion para integracion: los **24 items son la planilla correcta** para codigo y QA del informe 23/11. Lo que falta en la transcripcion sin fila no debe abrir item #25 sin acuerdo nuevo; va a **huecos** (#N), **limites P-L01 a P-L08**, o **fuera de alcance** (18/11, D4, D11).

## Mapa acuerdos A1-A22 -> matriz

| Acuerdo | Minuto (minuta) | Item # |
|---|---|---|
| A1 Duplicar/importar; sin sync | `[02:32]`, `[03:20]` | #1 |
| A2 Facturar desde guia emitida | `[12:17]`, `[20:23]` | #2 |
| A3 Libros ventas vs guias | `[20:06]` | #3 |
| A4 Tipo traslado / Facturar | `[30:02]` | #4 |
| A5 Guia aceptada: anular, no editar | `[16:28]` | #5 |
| A6 Sync GoSocket mes sesion | `[10:28]` | #6 |
| A7 Fechas / periodo de trabajo | `[13:05]` | #7 |
| A8 Maestro MAYUSCULAS, codigo auto, sin stock alta | `[32:02]`, `[38:25]` | #8 |
| A9 OC insumos gerencia / recepcion | `[43:46]` | #9 |
| A10 Bodega AlmaWeb negativo | `[52:55]` | #10 |
| A11 Modales clic fuera | `[57:35]` | #11 |
| A12 Notas cobro PIN / gate | `[01:54:26]`, `[01:55:08]` | #12 |
| A13 Reporteria OC + match factura | `[02:01:18]`, `[02:07:55]` | #13 |
| A14 Carga maestros/usuarios | `[02:13:31]` | #16 (pendiente dato) |
| A15 Cantidad fija; precio en wizard | `[49:49]`, `[50:06]` | #17 |
| A16 Referencias guias en cabecera DTE | `[02:10:19]` | #18 |
| A17 Consolidar lineas codigo+nombre | `[02:10:43]` | #19 |
| A18 Columna/filtro tipo traslado | `[28:54]` | #20 |
| A19 Codigo no editable; correlativo familia | `[34:45]`, `[37:48]` | #21 |
| A20 Monto simbolico guia venta | `[21:50]`, `[22:32]` | #22 |
| A21 AlmaWeb factura desde insumos | `[51:03]` | #23 |
| A22 Emisor OC: sin bandeja Aprobaciones; si seguimiento estados | `[01:18:13]` | #24 |

Items **#14** (OV export) y **#15** (activo fijo OC) no tienen fila A* dedicada en la tabla corta, pero estan en minuta **§3** y **§5** y en Excel (#14 extiende 18/11 #21; #15 = demo OC activo).

## Mapa Excel filas 40-50 -> matriz

| Fila Excel | Pedido | Item # | Minuto ref |
|---|---|---|---|
| 40 | Stock al elegir item OV | #14 | `[08:37]` |
| 41 | Sync libros mes sesion | #6 | `[10:28]` |
| 42 | Recepcionar / facturar segun tipo traslado | #4, #22 | `[30:02]` |
| 43 | MAYUSCULAS maestro | #8 | `[32:02]` |
| 44 | Codigo automatico | #8, #21 | `[33:07]` |
| 45 | Ver emitidos de todos (libros) | #3 | `[25:02]` |
| 46-47 | Bultos editables export | #14 | `[01:27:40]` |
| 48 | Fecha emision compras | #7 | `[13:05]`, `[01:49:45]` |
| 49-50 | Reporteria OC columnas/fechas | #13 | `[02:02:52]` |

## Bloques de minuta (0-7) -> item ancla

| Bloque minuta | Items principales | Notas |
|---|---|---|
| 0 Multiempresa | #1 | Bodegas cruzadas = futuro (#1 hueco; limite P-L02) |
| 1 Guias / facturacion | #2, #3, #4, #5, #17, #18, #19, #20, #22 | Filtro "todos" y marca "sin asociar": huecos en #3 |
| 2 Sync / fechas / libros | #6, #7, #3 | Acuse antes de acciones / etiqueta bodega destino: no tienen # propio; ver tabla gaps |
| 3 Ventas export | #14 | NC/ND: limite P-L07 |
| 4 Maestro / insumos | #8, #9, #10, #11, #21 | Creador nombre vs correo: gap (CU-28) |
| 5 Activo fijo | #15, #24 (demo bloquea) | |
| 6 Compras / notas / reporteria | #12, #13, #16 | Importar comprobantes, reapertura mes: fuera matriz |
| 7 Carga datos | #16 | |

## Temas en transcripcion / minuta sin fila propia en los 24

| Tema | Minuto | Destino (no nuevo #) |
|---|---|---|
| Visualizar bodegas otra empresa (solo lectura) | `[04:09]` | Hueco #1; P-L02 |
| Libro guias / filtro por modulo vs todos | `[24:09]`, `[25:02]` | Hueco #3 (cubierto parcialmente por fila 45) |
| Marca guias recibidas "sin asociar" | `[25:46]` | Hueco #3 (propuesta Devint) |
| Etiqueta bodega destino en ingreso guia | `[11:13]` | No acordado; sin item |
| Acuse DTE antes del resto (recibidas) | `[45:24]` | Operacion insumos; relacion #3 recepcion |
| Libro guias visible para toda la empresa | `[47:46]` | Hueco #3 / permisos |
| NC/ND export, herencia lineas | `[01:29:29]` | P-L07 |
| Creador: nombre no correo | `[32:20]` | CU-28; **no** esta en matriz 24 |
| Al recepcionar: incluye carga bodega | `[39:01]` | Hueco #9 / insumos |
| Trazabilidad guias en ficha articulo | `[40:28]` | Fuera informe 23/11 |
| Consumos packing/manual sin guia | `[42:02]` | Fuera informe 23/11 |
| Orden menu insumos (aprobaciones abajo) | `[46:11]` | Hipotesis Carlos; QA anotacion |
| Importar comprobantes compras | `[01:23:59]` | Espera Excel; no matriz |
| Reapertura meses contables | `[01:15:33]` | P-L05; no matriz |
| Recepcion OC insumos gate de stock | `[43:36]` | Duda sin si MJ; hueco #9 |
| PDF asiento nota de cobro | `[01:59:13]` | Hipotesis Devint; P-L07 |
| Purga BD prueba / dos usuarios reales | `[02:13:42]`, `[02:14:59]` | Parte operativa de #16 |
| Fusion Excel reporteria (matrices MJ) | `[02:05:16]` | Hueco #13; P-L03 |

**D4 / D11:** reglas vigentes del repo; no son items del 23/11 pero aparecen en sala (OV sin cadena; OC sin cotizacion menu).

## Cruce con especificacion (analisis-items)

Los 24 items tienen bloque en `analisis-items.md` con citas de transcripcion:

| Veredicto especificacion | Cantidad | Numeros |
|---|---|---|
| SI | 8 | 3, 4, 5, 12, 17, 18, 20, 21 |
| PARCIAL | 15 | 1, 2, 6, 7, 8, 9, 10, 11, 13, 14, 15, 19, 22, 23, 24 |
| NO (solo dato) | 1 | 16 |

Eso no contradice la cobertura: la transcripcion **entra** en la planilla; muchos items quedan **PARCIAL** porque la sala no cerro UX o datos.

## Pruebas (P-01 a P-24)

Cada P-0N apunta al mismo #N en [`plan-pruebas.md`](plan-pruebas.md). Limites P-L01 a P-L08 recogen sync automatico (#1), bodegas cruzadas, fusion Excel (#13), DTE live, etc.