# Contraste Excel (Carlos) vs transcripcion 18/11/2026

Fuente primaria: [`transcripcion-2026-11-18-reunion.md`](../transcripciones/transcripcion-2026-11-18-reunion.md).
Minuta: [`reunion-2026-11-18-cliente.md`](../minutas/reunion-2026-11-18-cliente.md).
Excel: planilla "MIERCOLES 18/11" adjunta en chat (filas ~16-28 y 9-18; numeracion duplicada en la imagen).

Si Excel y audio chocan, gana el audio. Carlos en sala = hipotesis hasta que el cliente confirma.

| Excel # | Modulo / submodulo | Lo que dice el Excel | En la transcripcion | Veredicto |
|---|---|---|---|---|
| 16 | Contratistas / cierre de mes | No permite reapertura. Falta submodulo de cierre con detalle y apertura | Si. Cerrado el 10/11; no reabre noviembre. Cliente pide boton/submodulo. `[08:01]`, `[10:26]`, `[11:37]` | Cuadra |
| 17 | Insumos / cierre de mes | Lo mismo | Si. Reapertura propia de **insumos y contratistas**. `[39:29]`, `[39:56]` | Cuadra |
| 18 | Permisos / parametrizacion | Rol de Fran ve parametrizacion-contratistas | Si. `[06:28]`, `[12:52]`, `[13:02]` | Cuadra |
| 19 | Todos / inicio | No aparece seleccion de periodo en todos los usuarios | Si. Fran si, Mari no. `[06:08]`, `[06:28]` | Cuadra |
| 20 | Contratistas / ingreso diario | El segundo ingreso mantiene datos del anterior salvo recargar | Casi. El audio pide que **vaya en blanco** `[17:22]`. En la demo reutilizan datos a proposito `[17:29]`. El Excel describe el bug; el cliente pide el blanco | Cuadra el hueco; el Excel no cita el "en blanco" |
| 21 | Contratistas / auditoria | Cambiar "reversa" a "modificada" | Si. `[20:20]`, `[20:30]` | Cuadra |
| 22 | Contratistas / reversa | PDF de reversa/modificacion sin detalle de lo cambiado | Si. `[21:59]`, `[24:56]`, `[26:50]` | Cuadra |
| 23 | Contratistas / reversa | Ver documentos lleva a proformas y no filtra | Si. Hay que marcar Todos por el periodo. `[22:11]`, `[22:54]` | Cuadra |
| 24 | Contratistas / proformas | Falta indicio de que se modifico | Si. Ficha y trazabilidad. `[24:12]`, `[24:34]`, `[26:21]` | Cuadra |
| 27 | Tesoreria, venta y compras | Siguen el cierre contable: mes cerrado = no ingresar | Si. Compra, venta y tesoreria ligadas al periodo; se mira, no se modifica. `[40:08]`, `[40:27]` | Cuadra |
| 27b | Venta / orden de venta | Falta validar exportadora sin inventario | Si. Cliente: no stock fisico; Agrosoft era tipeo. Carlos check por empresa; cliente pide vuelta con Agustin (stock ficticio / totalizado). `[50:42]`, `[51:09]`, `[51:50]` | Cuadra el problema. El Excel no trae la vuelta con Agustin |
| 28 | Venta | Falta OV tipo exportacion; se perdio enviar OV exportacion con COMEX | Si. Paso 1 sin check exportacion/COMEX. Restaurar OV exportacion para el 110. `[58:39]`, `[59:20]`, `[01:00:31]` | Cuadra. El control sigue siendo Indicador de venta en el wizard, no un menu aparte |
| 9 | Nueva nota de credito | Titulos beneficiario>proveedor, observacion>glosa, quitar descripcion duplicada, TC informativo, contabilizar dolar/peso/yuan, quitar cantidad dejar precio | El formulario de la sala es **notas de cobro / gasto directo**. Carlos dice "esto es nueva nota de credito" mientras anota `[01:08:48]`. El contenido cuadra `[01:08:37]`-`[01:12:17]` | Cuadra el pedido. El rotulo Excel "nota de credito" no es el modulo SII 61 |
| 10 | Compras | El neto va en dolar | Si, en **linea de productores**: neto dolar, IVA peso. Motivo para moneda por linea. `[01:12:56]` | Cuadra, acotado a ese caso |
| 11 | Compras / notas de cobro | Proceso y momento de aprobacion | Si. Pasan por aprobacion; **al aprobar se contabiliza**. Fran no contabiliza directo. `[01:15:03]`, `[01:16:29]`, `[01:18:02]`, `[01:37:07]` | Cuadra |
| 12 | Notas de cobro / embarcador | Linea imputacion: debe todos los proveedores, haber el que paga | Si. `[01:39:46]`, `[01:41:50]` | Cuadra |
| 13 | Notas de cobro / embarcador | Mostrar elemento de costo, cuenta, centro de costos | En embarcador el audio pide la **linea debe/haber**, no el trio cuenta/CC/elemento. Ese trio esta en **gasto directo** (cuenta, CC, precio) `[01:12:17]` y en el **detalle de aprobacion de OC** `[02:22:30]` | Excel mezcla dos pantallas. No hay cita de elemento de costo en embarcador |
| 14 | Orden de compra | No llego notificacion a Mari | Si. `[02:17:40]`, `[02:21:50]` | Cuadra |
| 15 | OC / detalle de la aprobacion | Elemento de costo, cuenta, centro de costos | Si. Mari se corrige: no area de negocio, elemento de costo. `[02:22:27]` | Cuadra |
| 16b | Articulos | Cuenta flete del balance se parametriza por la cantidad de articulos del detalle | Si. Balance ve Fletes; el detalle son articulos tipo flete insumo / admin. `[02:23:41]`, `[02:23:56]` | Cuadra |
| 18b | Parametrizacion / plan de cuentas | Adjuntar subcuentas para elegirlas en la linea de detalle | Si. `[02:25:12]`, `[02:25:57]`, `[02:30:02]` | Cuadra |

## Lo que el Excel no trae y el audio si

* Temporadas: mensaje "no hay temporadas" al ingresar labores `[13:36]`
* Lista de proformas: lo reciente deberia ir arriba `[19:11]`
* Cierre de sesion por inactividad / al cerrar el navegador `[41:39]`
* Notificacion e icono post-cierre hacia contabilidad `[46:05]`, `[47:23]`
* Recálculo de saldos y dos cierres (modulo + contable) al reabrir `[45:30]`
* Nota de venta Comex como control antes de facturar 110 `[58:00]` (choca con la hipotesis de Carlos de emitir solo desde DTE `[57:50]`; el cliente confirma la nota de venta)
* Aviso si la OC se envia con fecha fuera del periodo de sesion `[02:20:37]`
* Cadena primer eslabon: Mario o Mari o Lupe `[01:43:47]`
* Bloque organigrama/topos/aprobaciones `[01:45:15]` a `[02:13:58]` (informe local #26-#38)
* Complementos: doble contratista ingreso `[18:25]` (#39), bandeja sin Todos `[02:18:46]` (#40), dos elementos costo OC `[02:31:11]` (#43)

## Lo que el Excel nombra distinto

* "Nueva nota de credito" = alta de **nota de cobro gasto directo**
* "OV de tipo exportacion" = indicador Exportacion + bloque COMEX (se perdio en el paso 1 de la demo)
* "Notinota de embarcador" = nota de cobro tipo embarcador
