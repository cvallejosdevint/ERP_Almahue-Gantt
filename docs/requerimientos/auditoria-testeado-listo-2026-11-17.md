# Auditoria: items "testeado y listo"

Fecha: 2026-11-17. Fuente de estados: matriz del Doc canónico (lista actualizada por el usuario). Transcripciones: `docs/reuniones/transcripciones/transcripcion-YYYY-MM-DD*.md`. Gana MJ / Fran / Lupe / Mario / Agustin. Carlos/Sergio no son requisito.

Convencion de veredicto: **se sostiene** / **mal entendido** / **definicion incompleta**.

Matriz viva (69): 53 testeado, 11 codeado, 4 pendiente (#15 #21 #22 #23), 1 En QA (#26).

## 21/10

| N | Veredicto | Transcripcion | Codigo | Nota |
|---|---|---|---|---|
| 1 | definicion incompleta | [17:56] habla Carlos (guia digitada sin GoSocket), no MJ | `crearGuiaManual`, Insumos > Guias recibidas > Ingreso manual | El alta no exige factura. La cita del informe atribuye mal el minuto. No bajar de testeado: el comportamiento de terreno esta. |

## 27/10 (los que la lista marco testeado)

| N | Veredicto | Transcripcion | Codigo | Nota |
|---|---|---|---|---|
| 13 | se sostiene | Lupe tarde: acumulado 1 ene a corte, 8 columnas | `getBalance8Columnas`, Contabilidad > Balance 8 columnas | Rango desde/hasta **mismo anio calendario**; default todos los dias del periodo. Texto del Doc actualizado. |
| 14 | se sostiene | MJ tarde gasto directo (Asoex como ejemplo de proveedor) | Compras > Notas de cobro > Nota de gasto directo | El nombre Asoex **no** va en botones. Tipo `GASTO_DIRECTO`. |
| 16 | se sostiene con matiz | Mes cerrado: correccion en linea, sin reapertura (tarde + 05/11) | `solicitud-reversa-edicion.service.ts`, Contabilidad > Reversas | El minuto [48:10] de la fila no es este tema (asociacion de factura). El protocolo 2 VB + sync de lineas si esta. |
| 17 | se sostiene | Agustin/MJ 05/11: OC AF RECEPCIONADA, sin alta libre | `altaActivoDesdeOc`, Activo fijo > Maestro > Nuevo | Tipo de documento informativo desde `tipoDteSii` de la factura. Sin pestana Tipos. Hueco menor: listado de facturas huerfanas y relacionados en libro (05/11). |
| 18 | se sostiene | MJ OPB/embarcador: calce N facturas, no pagar las calzadas | `createNotaCobroEmbarcador`, `bloqueadaNotaCobro` | Tesoreria no debe ofrecer esas facturas. Estado PAGADA de la nota: ver backlog si el pago de la nota no arranca. |
| 19 | se sostiene | MJ [01:11:29] gasto por CC; FdR con RUT | cierre contratistas GROUP BY `centroCostoId` | Fail-closed si RUT vacio: confirmar en QA. |
| 20 | se sostiene | Auditoria por modulo; jefatura ve lo suyo | `alcance-auditoria-organigrama.util.ts` + 4 pantallas | Contratar QA con usuario jefatura, no admin. |
| 24 | se sostiene | MJ [33:04] no usar tipo de contrato | tab tipos redirige; id interno | El modelo Prisma sigue. El operador no elige tipo. |
| 25 | se sostiene | Grafico lineal consolidado mensual | Activo fijo > Reportes | No mini-grafico por ficha como evidencia del acuerdo. |

## 28/10

| N | Veredicto | Transcripcion | Codigo | Nota |
|---|---|---|---|---|
| 27 | se sostiene | Lupe/MJ [02:37:40] Ver en pesos, TC BCCh informativo | Tesoreria > Flujo de caja | No es la cartola. |
| 28 | se sostiene | Demo [02:30:57] numero de asiento en la linea | `contabilizarMovimientoCartola` | Pagos no arma otro asiento de banco. |
| 29 | mal entendido (redaccion) | MJ [01:38:17] as-is promedio; **pedido** [01:38:42] precio guia; guia no se desarma [01:41:13] | Insumos > Devoluciones a proveedor | El codigo usa precio de guia/digitado y no desarma la guia de llegada. El CPP es el costo de stock, no el precio comercial. **No bajar estado**: el pedido operativo esta. Corregir texto si se reedita la fila. |
| 30 | definicion incompleta | Historico con Desde/Hasta; folio = visor | Tesoreria > Cuentas corrientes | RUT y rango: si. Folio abre libro/`DocumentoRefLink`, no un visor PDF DTE dedicado. |

## 03/11 (#31-#36)

**se sostiene** (bloque). Reversa sin reapertura desde Traspaso, wizard 2 VB, grilla proformas mes exacto, libro sin Contabilizar sin OC/proforma, hijas/ultima guia, calce por codigo de articulo.

## 05/11 organigrama y aprobaciones (#37-#44)

| N | Veredicto | Nota |
|---|---|---|
| 37-42, 44 | se sostiene | 4 niveles, sin Administradores por modulo, usuarios con rama, grupos por area, OC pasa jefatura, tope GG, AND/OR |
| 43 | definicion incompleta | UI de topes CLP/USD/CNY existe; el motor de visacion sigue pisando sobre todo en CLP. No basta para bajar el estado si la sala vio la UI; el backlog lo anota. |

## 05/11 y 13/11 insumos (#45-#47, #51-#59, #65-#67)

**se sostiene** salvo:

- **#47** mal entendido de **redaccion**: el informe dice adjuntos/fotos obligatorios. MJ 05/11 pide utilidad; **#69** (13/11, mas reciente, otro modulo: recepcion OC) deja fotos opcionales. Codigo: stock sube al **confirmar** la guia; adjuntos opcionales. No chocan #47 y #69. Ajustar texto #47 a "stock al confirmar recepcion fisica".

## 10/11 (#48-#50)

**se sostiene.** Reversa auto al 2o VB; OC servicio asiento en recepcion; modales en portal (`modal.tsx`).

## 13/11 resto (#60-#69)

| N | Veredicto | Nota |
|---|---|---|
| 60 | se sostiene con matiz | MJ "en todo ingreso". `AvisoFechaPeriodo` esta en OC, AF, cartola/flujo, notas cobro, asientos, guias, orden aplicacion, devoluciones, ingreso diario (campo `avisoPeriodo: 'cierre'`) y lote masivo. No es solo #64. Hueco residual: pantallas de alta que usen fecha sin el componente. |
| 61-67, 69 | se sostiene | Detalle ingresos al aprobar proforma; TC en PDF de cierre; no editar glosa; aviso OA se puede guardar; auditoria sin kardex; packing analista/jefatura; consumo manual. |
| 68 | definicion incompleta | Menu entre Aprobaciones y Libro: si. Fecha recepcion = fecha contable: si. Grilla local puede fallar si no corre migrate `20261113235900_oc_recepcion_fecha_comentario`. |

## Que no se bajo de "testeado y listo"

Ningun item testeado se bajo en el Doc. Los matices (#1 cita, #16 minuto, #29 redaccion, #30 visor PDF, #43 motor FX, #47 adjuntos, #68 migrate) van al backlog como **ajuste de texto o hueco menor**, no como reabrir el acuerdo.

## Donde ver (testeados que tocamos hoy)

- Parametrizacion > Activo fijo: sin pestana Tipos.
- Activo fijo > Maestro > Nuevo: tipo de documento de la factura.
- Compras > Notas de cobro: "Nota de gasto directo", no Asoex.
- Contabilidad > Balance 8 columnas: desde/hasta mismo anio.
