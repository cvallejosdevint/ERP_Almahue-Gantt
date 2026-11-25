# Resultados de pruebas: informe acuerdos 23/11 (P-01 a P-24)

Fecha: 2026-11-25. Plan: [`plan-pruebas.md`](plan-pruebas.md). Un pase es solo **Esperado (sala)**. No se emitio DTE, no se pago, no se cerro mes, no se corrio `prisma migrate deploy`.

**Entorno:** local. Front `http://localhost:5174` (HTTP 200). API health `db=ok` (`erp_back` 0.0.1). Periodo de sesion confirmado **2026-10** (abierto). Login `admin@almahue.local` en ALMAHUE EXPORT SPA. Empresas visibles: EXPORT, ALM SERVICES SPA, Bootstrap QA inactivo.

**Playwright:** plugin Playwright, pagina completa, sin achicar viewport. Wizard GUIA abierto y **Cancelar/salir** sin Emitir.

## Recuento P-01 a P-24

| Resultado | Cantidad | IDs |
|---|---|---|
| PASA | 7 | P-07, P-08, P-11, P-12, P-13, P-15, P-21 |
| FALLA | 2 | P-03, P-14 |
| BLOQUEO | 10 | P-02, P-05, P-09, P-10, P-16, P-17, P-18, P-19, P-20, P-23 |
| NO EJECUTADA | 5 | P-01, P-04, P-06, P-22, P-24 |
| **Total** | **24** | |

Fijos por plan: **P-16** y **P-23** = BLOQUEO por dato.

P-PRE (ambiente): usable (health + login + prompt de mes). No es item de matriz.

## Specs Jest / node (sin producto arreglado)

Back `ERP/erp_back` (`npx jest --runInBand` sobre specs tocados):

| Suite | Resultado |
|---|---|
| `guias-factura.util.spec.ts` | PASA |
| `guia-constituye-venta.util.spec.ts` | PASA |
| `familia-insumo-activo-fijo.util.spec.ts` | PASA |
| `canonical-builder.spec.ts` | PASA |
| `pin-aprobacion.spec.ts` | PASA |
| `notas-cobro.aprobacion.spec.ts` | PASA |
| `libro-compras-sync-period.util.spec.ts` | PASA |
| `insumos.service.spec.ts` | FALLA 1 caso ajeno: `DEVOLUCION_NC exige factura y no usa el CPP`. Casos correlativo/MAYUSCULAS/stock 0 del mismo archivo existen y el runner corto en el primero fallido de esa suite. |

Totales Jest de esa corrida: **7 suites PASA, 1 FALLA; 66 tests PASA, 1 FALLA**.

Front `ERP/erp_front` (`node --experimental-strip-types --test` sobre specs tocados): **94 tests PASA, 0 FALLA** (`guias-factura`, `guia-constituye-venta`, `useBackdropDismiss`, `periodo-trabajo`, `appSettings.periodo-prompted`, `aviso-fecha-periodo`, `notas-cobro-pin.util`, `siguiente-codigo`, `emitir-ov-helpers`).

El fallo Jest de devolucion NC **no se corrigio** (no bloquea el arranque).

## Casos P-01 a P-24

| ID | Resultado | Evidencia / motivo |
|---|---|---|
| P-01 | NO EJECUTADA | UI: Admin > Empresas > **Exportar / importar maestros**. Modal "Duplicar maestros entre empresas" (clientes, CC, articulos; origen/destino). No se exporto ni importo JSON y no se dio de alta `QA-ISO-01` (no persistir). Aislamiento no comprobado. |
| P-02 | BLOQUEO | UI: Ventas > Libro de guias existe. `GET` guias de despacho **error de servidor**; Emitidas (0). Sin guia emitida usable. No se creo folio 52. Unitario: `pathEmitirFacturaDesdeGuias` y precarga `origen=guia` en codigo. |
| P-03 | FALLA | Menu Ventas: Libro de ventas y **Libro de guias** debajo. Libro ventas copy "Solo DTE emitidos" pero **error de servidor** (0 docs). Libro guias **error de servidor**. Tres listas no se pudieron leer. Insumos > Libro de guias no se reabrio en esta corrida. |
| P-04 | NO EJECUTADA | UI: wizard GUIA abierto (sin emitir). Paso 1 no mostro el combo tipo de traslado; copy dice "factura solo desde OV". Lista emitidas no cargo. Unitario: 1 y 9 = venta; null = no venta. Gate de boton Facturar no se vio. |
| P-05 | BLOQUEO | Sin guia con acuse en pantalla (error de lista; no emitir para crearla). Codigo: `esGuiaAceptadaLegal` ignora stub; `anularDocumento` en UI de libro. |
| P-06 | NO EJECUTADA | Unitario: `rangoSyncPeriodo` acota al mes. Codigo: inputs `readOnly` si no `rangoEditable`; admin:`*` / `admin:write` puede ensanchar. Corrida con **admin**, no se abrio el modal de sync (prohibido pulsar Sincronizar; no se inspecciono como no-admin). |
| P-07 | PASA | Login mostro **Seleccionar periodo contable**; se confirmo 2026-10. Emitir GUIA: fecha de emision **2026-10-31** (ultimo dia del mes de sesion, no 25/11). Pickers Emitir con `min`/`max` de periodo. |
| P-08 | PASA | Unitario `createInsumo`: nombre/detalle/unidad MAYUSCULAS, codigo `EMB-PZ-0001`, stock 0, sin `applyStockDelta`. UI maestro: codigo oculto al alta; hint MAYUSCULAS. No se guardo articulo nuevo. |
| P-09 | BLOQUEO | Falta tabla area/cargo/gerencia de Fran (#16). No se invento escala. No se viso OC como superadmin. |
| P-10 | BLOQUEO | MJ no nombro bodega. Codigo: `applyStockDelta` sigue rechazando `next < 0`. No SQL de stock. |
| P-11 | PASA | Unitario: shell **no** cierra por overlay salvo `dismissOnBackdrop true`. `Modal` default `false`. No se sustituyo con Escape/X. |
| P-12 | PASA | Unitario PIN exactamente 4; copy corto; motivo usuario sin JWT/SQL. Back notas-cobro aprobacion PASA. No se contabilizo ni pago. PIN 4821 no se uso (no se viso). |
| P-13 | PASA | UI `/compras/reporte-oc-pendientes`: titulo **Estado de ordenes de compra**. Columnas solicitante, codigo OC, aprobador, CC, estado, factura. Filas con BORRADOR, PENDIENTE_APROBACION, APROBADO, RECEPCIONADA. Fusion depto/usuario no se corrio (P-L03). |
| P-14 | FALLA | Stock visible en **Emitir DTE**, no en selector de OV (`OrdenVentaPage` no muestra existencias al elegir producto). Ver stock en Emitir no acredita el item. COMEX/bultos/TC: specs helper PASA; no se recorrio OV export en UI. |
| P-15 | PASA | DTO `ordenCompraId` obligatorio. Dialogo filtra OC `ACTIVO_FIJO` en APROBADO o posterior. Familias `getActivoFijoFamilias`. No se dio de alta AF. |
| P-16 | BLOQUEO | Pendiente de dato HTML. Seed/demo no es pase. |
| P-17 | BLOQUEO | Sin guia para wizard `origen=guia`. Unitario: cantidad distinta a guias lanza `CANTIDAD_DISTINTA_GUIAS`; precio puede cambiar. |
| P-18 | BLOQUEO | Sin 2+ guias persistidas. Unitario: `referenciasDteDesdeGuias` arma N refs tipo 52 en cabecera. |
| P-19 | BLOQUEO | Depende de P-18. Unitario: merge codigo+nombre; no mezcla nombre distinto salvo `unirPorTipeo`. |
| P-20 | BLOQUEO | Libro guias no listo (500). Codigo de grilla: columna/filtro `etiquetaConstituyeVenta`. |
| P-21 | PASA | Unitario correlativo `FAM-SUB-NNNN` y `updateInsumo` no cambia codigo. UI: codigo hidden al crear, disabled al editar. |
| P-22 | NO EJECUTADA | Unitario `PRECIO_SIMBOLICO_GUIA_VENTA_CLP = 1`. Wizard GUIA (sin emitir) no mostro default simbolico ni corte venta/no venta en el paso 1. No NC. |
| P-23 | BLOQUEO | Sin pantalla / diseno MJ-Agustin. Insumos no tiene factura de venta. Un DTE 33 de Ventas no acredita. |
| P-24 | NO EJECUTADA | UI: no hay usuario `compras:write` fuera del grupo (tabla #16). No se guardo borrador OC. Codigo: **enviar** a aprobacion sigue `sin_grupo` con 400. |

## Limites (no cuentan en el recuento de 24)

| ID | Nota |
|---|---|
| P-L01 | No se probo sync automatico. |
| P-L02 | No hay pantalla de bodegas cruzadas; no FAIL. |
| P-L03 | Excel fusion depto/usuario no corrido. |
| P-L04 | Sin emision DTE, CAF, GoSocket, sync real. |
| P-L05 | Sin cierre/reapertura de mes. |
| P-L06 | Sin depreciacion / auto-alta AF / gate stock recepcion. |
| P-L07 | NC/ND export y PDF asiento nota de cobro fuera. |
| P-L08 | Sin entidad GrupoEmision. |

## Defectos vs deuda (no se corrigieron)

| Tema | Clasificacion | Nota |
|---|---|---|
| Libro ventas / libro guias HTTP 500 | defecto de corrida / API | Impidio leer listas; no se diagnostico SQL ni se migro. |
| Copy wizard GUIA "factura solo desde OV" | posible choque con #2 | No se emitio. |
| `applyStockDelta` no admite negativo | deuda vs #10 | Esperable hasta que MJ nombre bodega. |
| Enviar OC `sin_grupo` = 400 | choque vs #24 si el pase incluye enviar | Borrador no se probo con usuario ajeno. |
| Jest `DEVOLUCION_NC` CPP | spec desalineado | No es item de matriz. |

## Retest

1. Arreglar 500 de `guias-despacho` / libro comercial **sin** migrate deploy a ciegas; repetir P-02 a P-05 y P-17 a P-20 con guias **ya** en BD.
2. Login no-admin para P-06 (rango readonly) y P-24 (guardar borrador OC).
3. P-01: import JSON de prueba o alta `QA-ISO-01` + cambio de empresa.
4. P-14: OV nueva, stock en el combo de producto.
5. P-16 / P-23 / P-09 / P-10: esperan dato de sala.
