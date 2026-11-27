# Validacion matriz informe 23/11 (27/11/2026)

Fuentes: [`transcripcion-2026-11-23-reunion.md`](../../reuniones/transcripciones/transcripcion-2026-11-23-reunion.md) (primaria), [`matriz-cumplimiento-local.md`](matriz-cumplimiento-local.md), [`analisis-items.md`](analisis-items.md), codigo `ERP/erp_back` + `ERP/erp_front`.

Criterio veredicto: **CUMPLE** (testeado o Jest/Playwright PASS alineado a transcripcion), **PARCIAL** (codigo con hueco UX/dato/QA), **NO** (sin codigo o bloqueo cliente), **DATO** (solo entrega cliente).

| N | Transcripcion (ancla) | Doc / matriz dice | Codigo local (evidencia) | Veredicto |
|---|---|---|---|---|
| 1 | `[02:32]` export/import; `[03:20]` no espejo; `[03:56]` aislamiento por empresa | Traspaso parametrizacion; F0 monedas/unidades/tipos; sin sync | `TraspasarOtraEmpresaModal`, `admin.service` `traspasar`, manifest `traspaso-pantallas`; migracion `20261127180000_*` pendiente BD | **PARCIAL** - Jest traspasar PASA; Playwright modal OK; falta migracion F0 + E2E POST real |
| 2 | `[12:17]` Facturar desde guia; wizard 3 pasos | Libro guias emitidas + `origen=guia` | `GuiasDespachoPage`, `EmitirDocumentoPage`, `pathEmitirFacturaDesdeGuias` | **PARCIAL** - seed + gate; wizard E2E inestable sin stack |
| 3 | `[20:06]` ventas sin guias; `[20:23]` libro guias emitidas/recibidas | Separacion libros + boton Facturar | Rutas Ventas/Insumos guias; filtro libro ventas sin GUIA; sync recibidas corregido 403 | **CUMPLE** - P-03 PASA (API + UI) |
| 4 | `[30:02]` solo constituye venta factura | Gate Facturar por tipo traslado | `guia-constituye-venta.util`, UI libro emitidas | **PARCIAL** - unit PASA; Playwright parcial |
| 5 | `[16:28]` aceptada no editar; anular | `anularDocumento`; ocultar Editar si ACCEPTED | API `anularDocumento`, billing status en guias | **PARCIAL** - logica en codigo; captura Playwright pendiente |
| 6 | `[10:28]` sync solo mes sesion | Rango mes en modal sync compras | `libro-compras-sync-period.util` + UI agosto | **PARCIAL** - admin editable; falta rol no-admin readonly |
| 7 | `[13:05]` fechas al mes sesion; `[01:49:45]` error fuera de mes | Periodo login + bounds emision | `boundsDiasPeriodoYm`, `usePeriodoVista`, Emitir/OV | **CUMPLE** - P-07 PASA |
| 8 | `[32:02]` MAYUSCULAS; `[39:50]` alta sin stock | `createInsumo` normaliza; stock 0 | `insumos.service` `createInsumo`; spec PASA | **CUMPLE** - P-08 PASA |
| 9 | `[43:46]` gerencia aprueba insumos; jefe solo recepcion | Escalas insumos vs compras | Bandeja `/insumos/aprobaciones` existe; escalas dependen organigrama #16 | **DATO** - sin tabla Fran; no inventar escala |
| 10 | `[54:23]` stock negativo bodega AlmaWeb; calce fin mes | `permiteStockNegativo` | migration `20261127120000_*`, `stock-bodega.util`, seed `BOD-NEG-INF` | **PARCIAL** - negativo OK; calce automatico fin mes **no** codificado |
| 11 | `[57:35]` clic fuera no cierra modal | `dismissOnBackdrop` default false | `Modal`, `useBackdropDismiss`, spec 74 PASS front | **CUMPLE** - P-11 PASA |
| 12 | `[01:55:28]` PIN 4 digitos; gate nota cobro | PIN + copy; no JWT en motivo | `pin-aprobacion`, `notas-cobro.aprobacion.spec` | **CUMPLE** - P-12 PASA |
| 13 | `[02:02:52]` columnas OC; `[02:07:55]` match factura | `/compras/reporte-oc-pendientes` | Ruta + columnas en UI; fusion Excel pendiente (P-L03) | **CUMPLE** - nucleo reporteria; fusion Excel fuera |
| 14 | `[08:37]` stock en selector OV | `labelInsumoSelector` + `mostrarStock` | `emitir-ov-helpers`, Playwright `pw-p14` | **CUMPLE** - P-14 PASA; Comex/bultos/DTE33 parcial fuera pase |
| 15 | `[01:16:17]` OC activo fijo aprobada | Gate `ordenCompraId` tipo AF | `familia-insumo-activo-fijo.util`, dialogo OC | **CUMPLE** - P-15 PASA (sin alta AF real) |
| 16 | `[02:13:31]` carga maestros/usuarios reales | Pendiente dato | Sin import cliente; seed demo | **DATO** - explicito en transcripcion |
| 17 | `[50:06]` cantidad fija; solo monto editable | `guias-factura.util` `CANTIDAD_DISTINTA` | Back+front utils; wizard bloqueado sin guias BD | **PARCIAL** - unit SI; UI E2E BLOQUEO datos |
| 18 | `[02:10:19]` refs guias en cabecera DTE | `referenciasDte` JSON | migration `20261125220000_*`, `canonical-builder` | **PARCIAL** - unit SI; multi-guia sin seed E2E |
| 19 | `[02:10:43]` consolidar codigo+nombre; override tipeo | `consolidarLineasGuias`, checkbox UI | `EmitirDocumentoPage` `unirPorTipeo` | **PARCIAL** - unit SI; depende P-18 datos |
| 20 | `[28:54]` columna/filtro tipo traslado | Libro guias emitidas | Columna + filtro en `GuiasDespachoPage` | **CUMPLE** - P-20 Playwright PASA |
| 21 | `[34:45]` codigo no editable; correlativo familia | `FAM-SUB-NNNN`, update sin cambiar codigo | Spec `familia-insumo` + UI hidden/disabled | **CUMPLE** - P-21 PASA |
| 22 | `[21:50]` monto simbolico guia venta | `PRECIO_SIMBOLICO_GUIA_VENTA_CLP=1` | Constante en back+front; wizard aplica en `EmitirDocumentoPage` | **PARCIAL** - unit PASA; P-22 wizard NO EJEC (sin emitir) |
| 23 | `[51:03]` facturacion ventas desde insumos AlmaWeb | Modulo no existe | Sin pantalla `ventas-en-insumos`; solo APIs auxiliares insumos | **NO** - vision sala; fuera scope implementado |
| 24 | `[01:18:13]` emisor OC sin bandeja Compras; si estados OC | Organigrama + `bandejaModulos` | `bandeja-aprobacion.util`, Sidebar `Estado de OC`; bloqueo `sin_grupo` con seed incompleto | **DATO** - codigo parcial; pase con organigrama #16 |

## Resumen veredictos

| Veredicto | Cantidad | Items |
|---|---|---|
| CUMPLE | 10 | 3, 7, 8, 11, 12, 13, 14, 15, 20, 21 |
| PARCIAL | 11 | 1, 2, 4, 5, 6, 10, 17, 18, 19, 22 |
| NO | 1 | 23 |
| DATO | 3 | 9, 16, 24 |

## Pruebas 27/11 (esta pasada)

- **Back Jest:** 11/12 suites informe PASS (142 tests); falla ajena `AdminService.updateCargoJerarquico` (organigrama); `catalogos.service` warn UF (1 test fail en lote amplio).
- **Front node:** 74/74 PASS (`guias-factura`, `guia-constituye-venta`, `useBackdropDismiss`, `emitir-ov-helpers`, traspaso utils).
- **Playwright:** **SKIP** - `localhost:3001` / `5174` no respondieron al inicio de la pasada 27/11 tarde.

## Cambios de estado vs matriz anterior (27/11 manana)

Reclasificacion a convencion CONTROL EJECUTIVO (`testeado y listo` / `En QA` / `Codeado sin revision` / `Pendiente de codigo` / `Pendiente de dato`): ver [`matriz-cumplimiento-local.md`](matriz-cumplimiento-local.md) totalizado actualizado. Principal correccion: items con P-0N **PASA** pasan a **testeado y listo**; parciales a **En QA**; #17-19 quedan **Codeado sin revision** (unit OK, E2E sin guias).