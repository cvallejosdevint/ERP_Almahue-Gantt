# Reunion Almahue - 13/11/2026 (Minuta)

| Parametro | Detalle |
|---|---|
| **Fecha** | 13/11/2026, grabacion `10:59` (01:35:02) |
| **Fuente** | `C:\Users\c\Videos\Screen Recordings\Screen Recording 2026-11-13 105912.mp4` |
| **Transcripcion** | [`transcripcion-2026-11-13-reunion.md`](../transcripciones/transcripcion-2026-11-13-reunion.md) |
| **Modelo STT** | faster-whisper `large-v3` cuda float16 + lexico ERP |

**Sala:** Maria Jesus (voz principal en pantalla; la transcripcion la oye como Mari/Mori), usuario de Fran (AFRAN) en paralelo, Carlos (Devint). Sergio entra al cierre `[01:32:25]`. Se despiden de Mario `[01:34:47]`. Lupe no esta (la nombran de paso).

**Nota:** Carlos y Sergio = hipotesis. Requisitos = lo que dice el cliente. Si esta minuta y la transcripcion chocan, gana la transcripcion. El audio dice "AlmaWeb" por Almahue.

Pausa de la sala entre `[01:01:01]` y `[01:14:14]` (vuelven ~10:35).

---

## 1. Contratistas: proforma, aviso y cierre `[02:19 - 12:15]`

* Ingreso diario y envio de proforma funcionan. Mezclaron jornadas y tratos, varios ingresos y proveedores, en una misma proforma. `[02:33]`, `[05:09]`, `[05:15]`
* Al aprobar, la notificacion le llega a Fran y el click abre Proforma y Registro. `[04:15]`, `[04:23]`
* Quien aprueba no ve el detalle. El cliente pide que, al abrir la proforma, salgan todos los movimientos asociados. `[03:05]`, `[03:15]`, `[03:32]`
* La auditoria de contratistas es historial de estados. El "pendiente de aprobacion" que sigue ahi es el rastro, no el estado vigente. `[05:32]`, `[05:48]`
* En la referencia de esa auditoria falta el numero de proforma. Carlos lo anota en la sala: deberia aparecer. `[06:03]`
* Sin CAF de GoSocket no facturan la proforma. El cierre del modulo se simula igual, porque la proforma no exige factura. `[06:24]`, `[06:35]`
* Cierre de octubre: dos proformas, total 111.000. El 56.000 y el periodo 2026-11 de "ejecutado" son rastro de la reunion anterior. El asiento se vio bien. `[08:01]`, `[08:52]`, `[09:09]`, `[10:02]`
* Pantalla: Tesoreria, asientos / comprobantes (`[10:23]` "Esto es la tesoreria"). Al cerrar el periodo faltan los totales en otra moneda y el tipo de cambio. En el audio se oye "dolares y millones"; la nota de Carlos dice yuan, dolar y otras. Tambien faltan en el PDF. `[10:17]`, `[11:51]`
* "Editar glosa" no deja editar la glosa ya guardada del cierre. El cliente, ademas, pide comentarios aparte de la glosa. `[11:00]`, `[11:15]`
* Las referencias del PDF no van en este cierre: no hay documento ingresado, solo proformas. El cliente lo acepta. `[12:05]`, `[12:12]`

## 2. Solicitar reapertura con periodo cerrado `[12:19 - 14:49]`

* Al solicitar la reapertura de una proforma del periodo cerrado, Fran y la otra usuaria reciben "el periodo contratista esta cerrado". `[12:26]`, `[14:05]`
* Carlos lo atribuye a la implementacion nueva de editar al enviar. Queda para revision. `[12:58]`, `[14:49]`

## 3. Insumos: orden de aplicacion `[15:01 - 44:39]`

* Tras cambiar un rol hay que cerrar sesion y volver a entrar. El permiso no se aplica al tiro. `[16:26]`, `[19:13]`
* Si la fecha no cae en el periodo que corresponde, tiene que haber alerta en todo lo que se ingresa. Carlos lo anota para la proxima correccion. `[20:04]`, `[20:18]`, `[20:23]`
* Una orden de aplicacion puede salir de varias bodegas. El cliente prefiere elegir la bodega en cada linea. Carlos ofrece primero el insumo y despues las bodegas donde existe. El cliente dice que tambien puede ser asi. `[20:39]`, `[21:20]`, `[21:30]`, `[22:33]`, `[22:48]`
* Lineas habituales: 1 o 2. El encargado de bodega agricola dijo maximo 8. Carlos dejo tope 10. La vista recortaba a 5. El cliente pide que la grilla cubra esas 8-10 lineas de insumo (Whisper `[22:21]` "contar con los de horas" es el alto de la vista, no un modulo de tractor/jornal). `[21:49]`, `[22:07]`, `[22:10]`, `[22:21]`
* Cada empresa tiene sus bodegas. No se listan bodegas de otra empresa. `[23:06]`, `[23:11]`
* Calculo del consumo: la formula que le dio bodega divide por 100. La explicacion que tiene el cliente divide por 1000. Lo confirma con el encargado de bodega antes de cambiar el cero. `[35:18]`, `[38:12]`, `[38:24]`
* La cadena muestra a Juan Agustin aunque el monto no llega a su tope (ejemplo: no pasa de 50 millones). Debe cortar en quien corresponde. Si quien pide tambien puede aprobar, igual envia a aprobacion y le llega el aviso: no se aprueba sola, para poder revisarla. `[36:14]`, `[36:30]`, `[36:45]`, `[36:59]`, `[37:33]`, `[44:04]`
* Un aviso de la prueba de ayer aparecio detras de la ventana. `[37:18]` **Resuelto** 16/11/2026 (mismo fix global de modales que E7 del 10/11).
* En el movimiento, origen y destino se piden siempre. El cliente pide preguntar primero el tipo: destino solo si es traslado. `[25:52]`, `[26:06]`, `[39:12]`
* Al aprobar, el stock baja (Dormex y la bodega DESP). Si queda pendiente, no descuenta. Eso se probo y quedo bien. `[41:06]`, `[42:42]`, `[43:39]`, `[42:07]`
* La orden de aplicacion es solo de insumos agricolas. Cajas y materiales van por receta o por consumo individual, no por esta orden. El decimal de las cajas sale del calculo actual y no se queda asi. `[41:41]`, `[41:45]`

## 4. Familias y subfamilias `[28:33 - 32:42]`

* Para crear un articulo, familia y subfamilia salen de Parametrizacion > Activo fijo y piden depreciacion. `[28:33]`, `[30:28]`, `[30:54]`
* El cliente pide separarlas de activo fijo y de contratistas: parametrizacion de insumos por su lado. Carlos esta de acuerdo y lo trabaja para no mezclar la carga de activos con la de insumos. `[30:49]`, `[31:07]`, `[32:36]`, `[01:20:52]`, `[01:21:23]`

## 5. Auditoria de insumos `[45:33 - 47:25]`

* El rechazo no queda en la bandeja de aprobaciones. Queda en auditoria. El cliente lo acepta ahi. `[45:33]`, `[46:03]`, `[46:07]`
* No quiere el movimiento diario de bodega en esa auditoria. La quiere general: totales aprobadas y totales rechazadas. `[46:53]`, `[46:58]`
* Falta el registro de los ingresos. El usuario sale dos veces (nombre y correo). `[47:15]`, `[47:23]`

## 6. Tres salidas de bodega `[48:15 - 57:50]`

| Salida | Que es | Donde |
|---|---|---|
| Orden de aplicacion | Insumo agricola, con su calculo | Se queda con ese nombre |
| Consumo por packing | Receta de embalaje | La receta va en parametrizacion, no dentro del consumo |
| Consumo manual | Un item suelto, sin receta (solo caja, bolsa, camisa) | Modulo de consumos |

* El consumo por packing lo hace el analista y el jefe lo aprueba. Eso no estaba considerado: hay que programar la aprobacion. `[54:40]`, `[54:49]`
* Hoy el consumo por packing no se edita: quedo informativo. `[55:04]`
* Al declarar el consumo, el stock de la receta salio de una sola bodega (cereza / arandano / packing). El cliente pide **mostrar la existencia totalizada** de los materiales en las bodegas, no dos columnas ni un segundo stock. El combo de bodega sigue siendo el origen del movimiento. `[53:27]`, `[53:47]`

## 7. Libro de guias y facturas GoSocket `[58:15 - 01:16:43]`

* El libro no cargaba. Hay que editar la empresa Almahue Export y marcar el check de recepcion con guia. Despues aparecieron las guias (trajo la del 21/10). `[58:15]`, `[58:38]`, `[59:45]`
* La paginacion no mostro el resto: el cliente no vio que eran 10 guias. `[01:00:00]`, `[01:00:10]`
* Marcar la recepcion (acuse) en la guia no lo permite GoSocket. Quedan sin acuse. Carlos lo consulta con ellos. `[01:00:17]`, `[01:00:27]`, `[01:14:48]`
* En libro de compras, sincronizar trajo facturas. Las "rechazado por el SII" son del ambiente de prueba de GoSocket (ALM emitio a Almahue y el SII las rechazo ahi). Valen las que dicen aceptado. `[01:15:16]`, `[01:16:10]`, `[01:16:35]`

## 8. Compras: recepcion y luego factura `[01:16:56 - 01:30:45]`

* Probaron una OC de servicio por el neto de una factura aceptada (10.000, afecta). La solicitante pudo aprobarla. Quedo aprobada, sin recepcion. `[01:23:21]`, `[01:24:11]`, `[01:25:17]`, `[01:25:57]`
* El maestro de la OC solo ofrecio Dormex, tambien con tipo servicio y con tipo activo fijo. El Tote creado en familias de activo fijo no aparece. La OC no esta encadenada al activo fijo. `[01:18:36]`, `[01:21:50]`, `[01:22:38]`, `[01:22:47]`, `[01:23:57]`
* Al ingresar el monto de esa OC de activo fijo no aparecio el tope ni la cadena. `[01:19:44]`, `[01:19:53]`
* Orden que pide el cliente: aprobar, despues recepcionar, despues asociar la factura. `[01:26:12]`, `[01:28:23]`
* La recepcion es un paso propio (bajo aprobaciones y arriba de libro de compras). Pide la fecha del servicio: esa fecha es la de contabilizacion. Le llega a quien solicito la OC. `[01:26:29]`, `[01:26:34]`, `[01:27:19]`, `[01:29:36]`
* Fotos, documentos y comentarios en la recepcion: opcionales, no requisito. En bodega sirven. En servicios de temporada no van a subir archivos. `[01:27:33]`, `[01:27:47]`, `[01:28:00]`
* Sin marcar recepcion, ni el libro de compras ni la OC dejan asociar. El reporte OC pendientes de recepcion si la lista. Falta el boton de marcar recepcionado. Carlos: esta a medias. `[01:28:40]`, `[01:28:53]`, `[01:29:13]`, `[01:29:25]`

## 9. GoSocket operativo y el ERP `[01:32:03 - 01:33:23]`

* El cliente va a firmar y pasar a modo operativo. Mientras el ERP no este en produccion, facturan en el portal de GoSocket. Sergio lo nombra IONI (el 10/11 MJ lo llamo YoFacturo). `[01:32:10]`, `[01:32:26]`, `[01:33:10]`
* La integracion del ERP sigue en ambiente de prueba. Un documento emitido en el portal operativo no se puede usar para probar el ERP: son ambientes distintos. `[01:32:38]`, `[01:32:50]`, `[01:32:56]`
* Cuando el ERP pase a produccion, la emision sale del ERP y dejan el portal. `[01:33:00]`, `[01:33:14]`

## 10. Cierre y proxima reunion `[01:20:20 - 01:34:45]`

* Carlos: esta tarde al cierre de contratistas, lunes a detalles. Manda un bosquejo de como subir activos e insumos sin mezclarlos. `[01:20:41]`, `[01:21:23]`
* El cliente prefiere miercoles en la tarde: si manda mejoras, el martes no alcanza. Horario de manana o tarde le da igual. `[01:21:13]`, `[01:21:22]`
* El lunes cuadran: martes si el cierre ya dejo espacio, si no miercoles. Seguimiento por WhatsApp. `[01:33:59]`, `[01:34:14]`, `[01:34:25]`, `[01:34:41]`
* Lo que el cliente quiere seguir viendo: consumo manual de insumos y la recepcion de la OC. El resto que depende de emitir entre las dos empresas queda al debe mientras no haya mas CAF. `[01:31:05]`, `[01:31:29]`, `[01:31:38]`

---

## Acuerdos

| # | Acuerdo | Quien | Minuto |
|---|---|---|---|
| A1 | Al aprobar la proforma se ve el detalle de todos los movimientos asociados | Cliente | `[03:15]`, `[03:32]` |
| A2 | En Tesoreria > asientos, el cierre muestra totales en otra moneda y tipo de cambio. Tambien en el PDF | Visto en sala | `[10:17]`, `[10:23]`, `[11:51]` |
| A3 | Comentarios aparte de la glosa. Hoy "editar glosa" no edita | Cliente | `[11:00]`, `[11:15]` |
| A4 | Alerta si la fecha no esta en el periodo, en todo ingreso | Cliente + Carlos | `[20:18]`, `[20:23]` |
| A5 | Orden de aplicacion con bodega por linea. Preferencia: primero la bodega | Cliente | `[21:20]`, `[22:48]` |
| A6 | Familias y subfamilias de insumos separadas de activo fijo | Cliente | `[30:49]`, `[32:36]` |
| A7 | Movimiento: primero el tipo. Destino solo si es traslado | Cliente | `[26:06]`, `[39:12]` |
| A8 | Quien puede aprobar su propia solicitud igual la envia y la aprueba con aviso. No queda aprobada sola | Cliente | `[36:45]`, `[36:59]` |
| A9 | La cadena se corta en el tope del monto. No mostrar el eslabon siguiente | Cliente | `[36:30]`, `[37:33]` |
| A10 | Orden de aplicacion = insumos agricolas. Embalaje = receta o consumo manual | Cliente | `[41:45]`, `[56:23]`, `[57:46]` |
| A11 | El stock de la orden de aplicacion baja al aprobar, no al dejarla pendiente | Probado en sala | `[42:42]`, `[43:39]` |
| A12 | Auditoria de insumos general (totales aprobadas / rechazadas), no el movimiento diario | Cliente | `[46:53]` |
| A13 | Consumo por packing: lo declara el analista y lo aprueba la jefatura | Cliente | `[54:42]` |
| A14 | Receta de embalaje en parametrizacion, no dentro de la pantalla de consumo | Cliente | `[55:10]` |
| A14b | Consumo packing: existencia totalizada de cada material (suma de bodegas). No recortar el stock a una sola | Cliente | `[53:27]`, `[53:47]` |
| A5b | OA: la vista cubre 8-10 lineas de insumo. No es un modulo de horas | Cliente | `[21:49]`, `[22:10]`, `[22:21]` |
| A15 | Recepcion de la OC antes de asociar la factura. Fecha de recepcion = fecha contable | Cliente | `[01:26:12]`, `[01:27:19]` |
| A16 | Fotos y comentarios de la recepcion, opcionales | Cliente | `[01:27:47]`, `[01:28:00]` |
| A17 | Facturas del sandbox rechazadas por el SII no se usan. Valen las aceptadas | Carlos, el cliente lo toma | `[01:16:17]`, `[01:16:35]` |
| A18 | Hasta produccion del ERP, la factura operativa sale del portal GoSocket | Sergio + cliente | `[01:32:38]`, `[01:33:10]` |

## Pendiente de dato

* Divisor del consumo en la orden de aplicacion: /100 (bodega) o /1000 (la explicacion que tiene el cliente). Lo cierra el encargado de bodega. `[38:12]`

## Notas de Carlos (planilla de la sala)

Las anoto el mismo 13/11. No reemplazan la transcripcion. Donde la planilla y el audio no dicen lo mismo, queda marcado.

| Modulo | Submodulo | Nota de Carlos | En la transcripcion |
|---|---|---|---|
| Proformas | Aprobaciones | Al aprobar, mostrar el detalle de los ingresos diarios | Si. Cliente `[03:15]`, `[03:32]` |
| Proformas | Auditoria | Mostrar el numero de proforma en la referencia | Si. Carlos lo anota `[06:03]` |
| Proformas | Solicitar reapertura | Al pedir la reapertura de una proforma cerrada, error de periodo cerrado | Si. `[12:57]`, `[14:05]` |
| Tesoreria | Asientos comprobantes | Al cerrar el periodo, actualizar el total en yuan, dolar y otras monedas | La pantalla es tesoreria `[10:23]`. El audio dice "dolares y millones" y tipo de cambio `[10:17]`, `[11:51]`. Yuan no se nombra |
| Tesoreria | Asientos comprobantes | No deja editar la glosa guardada de un cierre de mes | Si. `[11:00]`, `[11:15]`. El cliente ademas pide comentarios aparte de la glosa |
| Insumos | Nueva orden de aplicacion | Fecha de otro periodo: advertencia | Si. `[20:04]`, `[20:18]` |
| Insumos | Stock por bodega | Mostrar el costo del insumo en la lista | No esta en el audio |
| Insumos | Orden de aplicacion | Al rechazar, registrar el motivo y quien rechazo | El audio pide dejar registro de que se rechazo `[45:33]`, `[45:59]`. El motivo no se dice. Despues el cliente pide la auditoria en totales, no el movimiento diario `[46:53]` |
| Insumos | Auditoria de insumos | Solo solicitudes, aprobaciones y rechazos. A Maria Jesus el usuario le sale con nombre y con correo | Si, las dos cosas. `[46:53]`, `[47:23]`, `[47:25]` |
| Insumos | Orden de aplicacion | El consumo por packing pasa por aprobacion | Si. Lo hace el analista y lo aprueba la jefatura `[54:42]` |
| Insumos | Orden de aplicacion | Consumo manual: un item suelto, sin receta (por caja), con ese nombre | Si. Sin receta `[56:23]`, `[56:28]`, `[57:15]` |
| Compras | Faltante | Modulo de recepciones: fecha de recepcion, y fotos y comentarios opcionales | Si. `[01:26:29]`, `[01:27:19]`, `[01:28:00]` |
| Compras | Recepcion de OC | Falta la opcion de OC para desencadenar el uso de la (la celda queda cortada) | En el audio: marcar recepcionado en la OC habilita asociar la factura en libro de compras. Hoy esta a medias `[01:29:25]`, `[01:29:42]` |
