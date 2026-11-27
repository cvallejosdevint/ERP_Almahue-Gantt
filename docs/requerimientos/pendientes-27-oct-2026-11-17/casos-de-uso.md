# Casos de uso: pendientes 27/10 (filas 15-25) y verificacion 13-14

Fecha de lectura: 2026-11-17. Fuente primaria: transcripciones. Las minutas del 27/10 se usaron solo como indice de minuto. Si minuta y transcripcion chocan, gana la transcripcion.

Alcance: filas 15-25 del informe ejecutivo (Pendiente de codigo) y verificacion de 13-14 (Codeado sin revision). No se abren otros acuerdos del 27/10 (guias, cartola, pagos, etc.).

Carlos y Sergio en la sala se tratan como hipotesis del equipo. Un caso entra aqui cuando el cliente lo dice (Agustin, Maria Jesus / MJ, Fran, Lupe, Mario, Rodrigo) o cuando el cliente confirma la frase. No hay caso inventado para tapar un silencio.

Los locutores de Whisper casi nunca traen nombre. Donde el archivo no rotula la voz, se dice "locutor no rotulado" y se usa la pista de la sala (primera persona de contabilidad, "nosotros ingresamos", "me gusta", "pidio Agustin", "La Fran").

Criterio operativo: flujo de terreno, sin wizard extra, Excel no es el unico camino de notas de cobro, activo fijo nace de OC (no alta libre).

## 1. Reuniones leidas y quien era cliente

| Reunion | Archivo | Cliente en la sala | Que se busco |
|---|---|---|---|
| 2026-10-27 manana | `docs/reuniones/transcripciones/transcripcion-2026-10-27-reunion.md` | Maria Jesus, Fran, Lupe, Mario. Equipo Devint (Carlos, Sergio). | Tipo de contrato [32:42]; asiento de cierre [36:05] y [01:11:29]; reversa [48:10] a [01:06:40]. |
| 2026-10-27 tarde | `docs/reuniones/transcripciones/transcripcion-2026-10-27-reunion-tarde.md` | Maria Jesus, Fran, Lupe, Mario. Equipo Devint. Agustin no esta; MJ lo cita. | Auditoria [00:00]; balance 8 columnas [04:20]; notas de cobro OPB/Asoex [15:17]; depreciacion [24:36]; AF desde OC [25:04]; honorarios [54:13]; notaria [01:03:30]; TAF [01:08:56]. |
| 2026-10-28 | `docs/reuniones/transcripciones/transcripcion-2026-10-28-reunion.md` | Maria Jesus (la sala la nombra). | Notas de cobro: filtro proveedor, Excel de entrada, export Excel/PDF [44:03] a [58:44]. |
| 2026-11-03 PM | `docs/reuniones/transcripciones/transcripcion-2026-11-03-reunion-pm.md` (mismo audio que `transcripcion-2026-11-03-reunion.md`) | Voz cliente (PM). | Reversa: no reabrir; linea vs asiento de ajuste [27:36] a [35:35]. |
| 2026-11-05 | `docs/reuniones/transcripciones/transcripcion-2026-11-05-reunion.md` | Maria Jesus, Fran. | Piso: correccion sobre la linea, sin asiento de ajuste [05:53]; auditoria de jefatura [21:20]; grafico y TAF [02:17:22]; AF solo OC recepcionada [02:20:28]. |
| 2026-11-10 | `docs/reuniones/transcripciones/transcripcion-2026-11-10-reunion.md` | Maria Jesus. | Desglose del asiento de cierre [01:29:18]; reversa con dos vistos buenos (detalle de #16, no abre alcance). |
| 2026-11-13 | `docs/reuniones/transcripciones/transcripcion-2026-11-13-reunion.md` | Fran / MJ en prueba. | Hueco de #16: periodo cerrado bloquea la solicitud [12:19]. |

Minutas solo como indice: `docs/reuniones/minutas/reunion-2026-10-27-am-cliente.md`, `docs/reuniones/minutas/reunion-2026-10-27-pm-cliente.md`. Indice del dia: `docs/requerimientos/acuerdos-por-dia/2026-10-27-acuerdos.md` (resumen corto; no cita minutos).

Busqueda en el resto de transcripciones con cliente (28/10, 03/11 AM/PM, 05/11, 10/11, 13/11):

- `transcripcion-2026-10-28-reunion.md`: confirma y afina #14 (dos tipos: embarcador y gasto directo) y #15 (filtro, Excel, export). No pisa el 27/10.
- `transcripcion-2026-11-03-reunion-am.md`: no habla de #13 a #25. No aplica.
- `transcripcion-2026-11-03-reunion-pm.md`: confirma no reabrir el modulo; mezcla "asiento de ajuste" con "modificar la linea". Lo de ajuste lo pisa el 05/11.
- `transcripcion-2026-11-05-reunion.md`: pisa el asiento de ajuste de #16; confirma #17, #20, #23, #25.
- `transcripcion-2026-11-10-reunion.md`: confirma el desglose de #19; no pisa el agrupado por centro de costo del 27/10.
- `transcripcion-2026-11-13-reunion.md`: prueba de reversa con periodo cerrado; no dicta regla nueva.
- Reu1-Reu3: as-is Agrosoft. No se usan como pedido de este paquete. Reu5 no cuenta.

El indice `2026-10-27-acuerdos.md` dice "registro individual 1 a 1, sin carga Excel masiva". La transcripcion del 27/10 y del 28/10 no lo cierran asi: el camino de terreno es pinchar facturas; el Excel de entrada queda como ayuda opcional cuando hay muchas lineas. Gana la transcripcion.

## 2. Casos

### CU-01. Verificar el balance de 8 columnas acumulativo del 1 de enero al corte (#13)

- Informe: #13. Estado en codigo: Codeado sin revision. Este caso es de verificacion, no greenfield.
- Quien: cliente de contabilidad, sala 27/10 tarde. Locutor no rotulado, primera persona ("yo puedo ir sacando un balance"). La sala dice que la decision la toma Maria Jesus [10:11].
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [04:36] a [09:36], sobre todo [05:20] a [06:00] y [07:03] a [08:21].
- Que pasa: el usuario pide el balance en una fecha de consulta (ejemplo: mediados de noviembre). El informe no es del mes suelto. Siempre cubre desde el 1 de enero hasta esa fecha. La cadena dicha es libro diario > libro mayor > balance > estado de resultados y situacion. El balance alimenta la situacion (arriba) y el resultado (abajo). Hay ocho columnas. Si un modulo (contratistas, bodega) no esta centralizado, esos movimientos no entran.
- Documento: el balance de 8 columnas (reporte). No es un DTE.
- Datos que entran: fecha de corte (periodo consultado). Implicitamente el anio: desde 1 de enero.
- Datos que salen: por cada cuenta con movimiento: cuenta; sumas debe y haber; saldo deudor o acreedor; inventario activo/pasivo (activo, pasivo, patrimonio); resultado perdida/ganancia (ingreso y gasto).
- Que debe quedar: un balance acumulativo 1-ene a corte, con las ocho columnas dichas, cuadrado. No inventar un rango mensual distinto. Lo que no esta centralizado no aparece.

### CU-02. Verificar la nota de cobro Asoex / exentos como gasto directo (#14)

- Informe: #14. Estado en codigo: Codeado sin revision. Este caso es de verificacion, no greenfield.
- Quien: cliente de contabilidad, sala 27/10 tarde. Locutor no rotulado, primera persona ("nosotros le ingresamos", "a mi me cobran una comision"). El 28/10 el equipo muestra los dos tipos y el cliente deja el beneficiario solo seleccionable, no alta libre [45:09].
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [30:10] a [34:38], [37:05] a [37:23], [40:04] a [41:35]. Confirmacion de tipos: `transcripcion-2026-10-28-reunion.md` [44:35].
- Que pasa: hay dos notas de cobro. Esta es la minoritaria (la sala dice ~2%): Asoex (asociacion de exportadores) cobra comision / cuota de exportacion. No hay cambio de proveedor ni lista de facturas de terceros. Se ingresa como tipo documento nota de cobro, directo al gasto (cuenta de comision comite), contra el proveedor Asoex. Queda pendiente de pago como una factura mas. Es exenta; no pasa por SII como DTE. El 98% es el caso OPB (CU-03 y CU-06).
- Documento: nota de cobro Asoex (gasto directo). No calza facturas ajenas.
- Datos que entran: proveedor Asoex (ya existente), numero de la nota, cuenta de gasto (comision comite), monto. Sin lista de facturas de terceros.
- Datos que salen: asiento debe gasto / haber proveedor Asoex. El documento queda por pagar.
- Que debe quedar: modalidad distinta de la OPB. No mezclar con el calce N facturas. Verificar que el codigo ya separado (embarcador vs gasto directo) respete este asiento y el pago.

### CU-03. Calce de nota de cobro por seleccion de facturas, con filtro de proveedor (#15)

- Informe: #15 (camino de calce). El asiento y el no-pago estan en CU-06 (#18).
- Quien: cliente de contabilidad, sala 27/10 tarde. Locutor no rotulado ("si me llega la nota de cobro, era como que ibamos a pinchar las facturas"). El 28/10 el mismo cliente pide filtro por proveedor: "lo hacemos por proveedor" [53:31].
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [17:02] a [18:23], [39:07] a [40:40], [45:11] a [49:00]. Filtro: `transcripcion-2026-10-28-reunion.md` [50:44] a [53:59].
- Que pasa: llega la nota de cobro del embarcador (OPB) con el detalle de las facturas que ellos ya pagaron. El usuario, en Compras > notas de cobro (una pantalla, no un wizard), filtra por proveedor y pincha las facturas pendientes que van en esa nota. Una nota calza N facturas. Si no cuadra el monto, no pasa. Guardar puede dejar borrador (logistica revisa; pueden ser hasta ~400 facturas); contabilizar es un segundo acto, sin cadena de aprobacion de OC. El numero de la nota lo tipea el usuario (viene del documento); si ya existe, se valida para no duplicar.
- Documento: nota de cobro OPB + las facturas de compra ya ingresadas.
- Datos que entran: numero de nota, embarcador, facturas seleccionadas (filtro proveedor). Opcional: PDF de respaldo [19:14].
- Datos que salen: nota creada con las facturas ligadas; checklist visible; total de seleccionadas. El asiento esta en CU-06.
- Que debe quedar: el camino principal es seleccionar en pantalla. No forzar Excel como unico ingreso. No alta de proveedor en esta pantalla (28/10: solo seleccionable).

### CU-04. Excel de entrada opcional para el calce; no es el unico camino (#15)

- Informe: #15.
- Quien: cliente, sala 27/10 tarde, describe el as-is de Agrosoft (carga masiva porque al inicio de temporada llegan ~400 filas). El camino que pide para el ERP es pinchar (CU-03). El 28/10, frente al demo, dice que con el seleccionador se confirma al tiro que la factura esta pendiente y que "es mucho mejor ir seleccionando"; igual deja la carga masiva como opcion a ajustar al Excel.
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [20:20] a [21:52] y [49:29] a [49:38] ("la carga masiva igual es un cacho"). `transcripcion-2026-10-28-reunion.md` [51:21] a [52:59].
- Que pasa: si hay muchas facturas, se puede subir un Excel con los numeros. Prevalidacion: todas las facturas deben existir como recibidas y la suma debe calzar con la nota; si no cuadra, no se crea / no se contabiliza. El Excel no reemplaza la seleccion en pantalla.
- Documento: planilla del embarcador (correo) y la nota.
- Datos que entran: archivo Excel con numeros de factura (y montos, en el as-is).
- Datos que salen: mismas facturas ligadas que en CU-03, o rechazo si alguna no existe o no cuadra.
- Que debe quedar: Excel = atajo opcional. No es el unico camino. No exigir wizard de carga para el caso de 10 facturas del mes.

### CU-05. Exportar el detalle de la nota de cobro a Excel y PDF (#15)

- Informe: #15.
- Quien: cliente, sala 28/10. Locutor no rotulado. El equipo pregunta; el cliente cierra "todo siempre PDF y Excel".
- Donde: `transcripcion-2026-10-28-reunion.md` [58:30] a [58:44]. El 27/10 no pide el export; pide ver el detalle (auxiliar, numero, monto) [46:09].
- Que pasa: de una nota ya armada (borrador o contabilizada) se exporta el detalle de las facturas que contiene, en Excel y en PDF.
- Documento: la nota de cobro del ERP.
- Datos que entran: la nota seleccionada.
- Datos que salen: archivo Excel y PDF con el detalle (facturas, auxiliares, montos).
- Que debe quedar: export de detalle, no un segundo modulo. El 27/10 no lo nombra; queda como confirmacion del 28/10 sobre el mismo objeto.

### CU-06. Asiento OPB: debe proveedores originales / haber embarcador; esas facturas no se pagan (#18)

- Informe: #18.
- Quien: cliente de contabilidad, sala 27/10 tarde. Locutor no rotulado. [22:10] "reconozco que no le debo la factura al proveedor que me la emitio, sino que al proveedor que me la pago". [40:21] las facturas asociadas "quedan bloqueadas en el cobro".
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [15:23] a [15:47], [22:07] a [22:18], [37:25] a [37:46], [40:21] a [40:40], [45:49] a [46:27].
- Que pasa: el embarcador (OPB) pago N facturas de terceros a nombre de Almahue y manda la nota mas los comprobantes. Al contabilizar la nota: se rebajan las deudas con los proveedores originales (debe) y se reconoce la deuda con el embarcador (haber). Tesoreria paga la nota de cobro, no esas facturas. Si la misma nota llega repetida (logistica), el registro evita duplicar.
- Documento: nota de cobro OPB + N facturas ya en el libro.
- Datos que entran: las mismas del CU-03, mas el proveedor de la nota (embarcador).
- Datos que salen: asiento debe proveedores originales (auxiliar de cada factura) / haber embarcador. Facturas en estado no pagable / bloqueadas de cobro. La nota queda por pagar.
- Que debe quedar: no pagar las facturas calzadas. No usar este asiento para Asoex (CU-02). Sin cadena de aprobacion.

### CU-07. Reversa de proforma con solicitud previa; mes cerrado no se reabre; se corrige la linea, sin asiento de ajuste (#16)

- Informe: #16. El 27/10 tarde [01:07:47] todavia habla de "ajuste" si el mes esta cerrado. El 03/11 PM mezcla asiento de ajuste con editar la linea. El 05/11 pisa el asiento de ajuste.
- Quien: cliente de contabilidad, sala 27/10 manana. Locutor no rotulado, primera persona ("yo la tomo y la calzo", "solo yo apruebo, regreso" [55:01]). Opera el calce factura-proforma (MJ). El 05/11 MJ confirma "Ya, buenisimo" a no reapertura y a la linea [06:13].
- Donde: `transcripcion-2026-10-27-reunion.md` [48:10] a [01:00:39] (solicitud, dos checks, no desarmar la centralizacion, historial en la linea). Tarde [56:40] "no se van a reabrir, se va a editar la linea nomas". Piso: `transcripcion-2026-11-05-reunion.md` [05:53] a [06:39]. Confirmacion de no abrir el modulo: `transcripcion-2026-11-03-reunion-pm.md` [28:57] a [31:10] y [33:27] ("modificaria la linea nomas"). Hueco de prueba: `transcripcion-2026-11-13-reunion.md` [12:19] a [14:05].
- Que pasa:
  1. Hay que corregir una proforma que ya paso (error de cuartel / centro de costo, o similar). No se reabre el periodo.
  2. El usuario pide una solicitud de reversa (motivo). Pasan dos vistos buenos: jefatura de contratistas y jefatura de contabilidad.
  3. Si hay factura asociada, contabilidad desvincula la factura; la proforma no queda como un pendiente comun: se distingue como reversada (ojo de que ya habia sido aprobada).
  4. Con periodo / modulo cerrado: no hay boton de reabrir ni se genera un asiento de ajuste aparte. Se corrige la linea del comprobante de cierre. Queda rastro en auditoria (quien, cuando, quien aprobo).
- Documento: proforma (y, si aplica, la factura asociada). El comprobante de cierre de contratistas se edita en la linea; no nace un comprobante "ajuste".
- Datos que entran: proforma, motivo, dos vistos buenos. Detalle de lo que se quiere cambiar (el 10/11 pide que viaje en la solicitud; es refinamiento, no contradice el 27/10).
- Datos que salen: linea del asiento de cierre actualizada; historial / icono en esa linea; auditoria. Reporteria de mayores sin el par reversa + re-centralizacion.
- Que debe quedar: mes cerrado = cerrado. Sin asiento de ajuste (05/11 pisa 27/10 [01:07:52] y 03/11 [32:48]). Sin wizard extra ni PIN del solicitante como tercer candado (eso lo cierra el 10/11 en otro acuerdo ya codeado; no se reabre aqui). El 13/11 el sistema bloqueo con "periodo contratista esta cerrado": es el hueco a cubrir, no una regla nueva.

### CU-08. Activo fijo solo desde OC tipo Activo Fijo recepcionada; sin alta libre; aviso si no hay factura (#17)

- Informe: #17.
- Quien: Agustin, citado por MJ el 27/10 tarde [25:04] (Agustin no esta en la sala). El 05/11 MJ lo cierra en primera persona: todo nace de la OC; no crear maestro sin OC recepcionada.
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [25:04] a [27:53] (tipo de orden Activo Fijo; ficha ligada a la OC). Cierre restrictivo: `transcripcion-2026-11-05-reunion.md` [02:20:28] a [02:26:01].
- Que pasa: en Agrosoft el activo se metia directo en contabilidad. Agustin pide que la compra de AF vaya con OC. En Compras, tipo de orden = Activo Fijo (ademas de insumo y servicio). El maestro de AF se crea cuando esa OC esta recepcionada (llego el bien). No hay alta libre ni borrador sin OC. La factura se asocia en Libro de compras; si la OC recepcionada aun no tiene factura, el sistema avisa (no bloquea el alta del maestro: la factura "puede tardarse"). Selector de OC tipo AF recepcionadas, no lista suelta de facturas.
- Documento: OC tipo Activo Fijo recepcionada. Factura de compra asociada en el libro, cuando exista.
- Datos que entran: OC tipo AF en estado recepcionada. Opcional: factura ya calzada.
- Datos que salen: ficha de activo en el maestro, ligada a esa OC. Advertencia si esa OC no tiene factura. Estado visible recepcionado vs facturado.
- Que debe quedar: sin alta libre. El 27/10 [28:22] el equipo hipotetiza "generar el activo sin orden de compra"; el 05/11 MJ lo descarta. No gatillar el maestro al solo aprobar la OC.

### CU-09. Asiento de cierre de contratistas: gasto agrupado por centro de costo; facturas por recibir con auxiliar RUT (#19)

- Informe: #19.
- Quien: cliente de contabilidad, sala 27/10 manana. Locutor no rotulado. [01:11:29] pide las lineas de mano de obra por centro de costo distinto. [01:13:23] "facturas por recibir contratistas tienen que traer el auxiliar".
- Donde: `transcripcion-2026-10-27-reunion.md` [36:05] (gasto contra facturas por recibir contratista) y [01:11:15] a [01:13:47]. Confirmacion de desglose en demo: `transcripcion-2026-11-10-reunion.md` [01:29:18] (el equipo muestra labor y centro de costo; el pedido del 27/10 es el agrupado por centro de costo).
- Que pasa: al cerrar / centralizar contratistas se genera el asiento: gasto (mano de obra contratista) contra facturas por recibir contratistas. En el debe, si hay 20 proformas y solo dos centros de costo, salen dos lineas de gasto (misma cuenta, distinto centro). En el haber (facturas por recibir) el auxiliar (RUT del contratista) es obligatorio, para ver que factura tiene que llegar. El centro de costo en esa linea del haber "da lo mismo" para quien habla [01:13:31]; el juego del gasto es por centro de costo.
- Documento: cierre de contratistas (comprobante). Las proformas aprobadas del periodo, con o sin factura todavia.
- Datos que entran: proformas aprobadas del mes (cuenta, centro de costo, RUT).
- Datos que salen: asiento agrupado. Lineas de gasto por centro de costo. Lineas de facturas por recibir con auxiliar RUT.
- Que debe quedar: no una linea por proforma en el gasto. El 10/11 no pisa el agrupado; solo muestra tambien la labor en el desglose de pantalla.

### CU-10. Auditoria por modulo; la jefatura ve solo el suyo (#20)

- Informe: #20.
- Quien: cliente, sala 27/10 tarde. Locutor no rotulado [01:36] "ojala la auditoria este en todos los modulos"; [01:42] por cada modulo, acceso de "tu y el jefe del area", sin meterse en la de los demas. [02:21] "Me gusto". El 05/11 MJ: no quiere que otros jefes tengan nota de administrador; un pinchazo para ver la auditoria de su modulo, sin poder eliminar / mover / agregar [21:20].
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [00:48] a [02:57] (contratistas, insumos, activo fijo, contabilidad). Permisos: `transcripcion-2026-11-05-reunion.md` [08:47] a [21:20] y [25:21] a [26:22].
- Que pasa: cada modulo operativo tiene su historial (quien modifico, antes/despues, post-cierre). No un modulo unico que mezcle todo. La jefatura del area ve la auditoria de su modulo. El analista, si acaso, solo la suya. Gerencia general / jefe de contabilidad parametrizan; no se regala admin:* a cada jefatura para "ver auditoria".
- Documento: no hay documento comercial. Es el historial del modulo.
- Datos que entran: eventos de alta, edicion, reversa, cierre.
- Datos que salen: listado por modulo (usuario, fecha, valor anterior / nuevo).
- Que debe quedar: auditoria dentro del modulo (contratistas, insumos, AF, contabilidad). Sin visibilidad cruzada. Sin poderes extra de escritura por el hecho de ver el historial.

### CU-11. Tipo documento boletas de honorarios 1001, 1002 y 1003 (#21)

- Informe: #21.
- Quien: cliente de contabilidad, sala 27/10 tarde. Locutor no rotulado. [54:16] "acuérdate que la boleta tiene distintos numeros, distintos codigos, cuando es con o sin retencion". Recita 1001 / 1002 / 1003 y lo confirma al repetir [58:21] a [58:32].
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [54:06] a [54:38] y [58:21] a [58:32].
- Que pasa: al ingresar boleta de honorarios (recibida) el tipo de documento distingue:
  - 1001: boleta de honorarios electronica (con retencion).
  - 1002: boleta de honorarios electronica exenta / sin retencion.
  - 1003: boleta de honorarios con retencion del 3% (prestamo solidario).
- Documento: boleta de honorarios recibida. No es un DTE de GoSocket de factura.
- Datos que entran: tipo 1001, 1002 o 1003, emisor, monto, retencion segun el codigo.
- Datos que salen: registro en compras / proveedores con ese tipo.
- Que debe quedar: tres codigos seleccionables. La sala duda un segundo sobre 1003 [58:48] y lo reafirma [58:32]. No mezclar con la regla de notaria (CU-12).

### CU-12. Boletas de notaria / exentas: ingresar solo si hay rendicion (#22)

- Informe: #22.
- Quien: Fran, nombrada en la sala [01:03:12]. Locutor no rotulado pregunta; Fran (o quien relata su practica) cierra [01:03:30].
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [01:01:35] a [01:05:22].
- Que pasa: el abogado externo (Dolores) y, ahora, Trinidad, pagan boletas chicas de notaria / firmatrix / timbre / caratula (exentas). Si se ingresan todas, queda un pasivo eterno porque Almahue no las paga (las paga el abogado y las mete en su honorario). Contabilidad solo las ingresa cuando RR.HH. u otro rinde y hay comprobante de que alguien de la empresa las pago. Si no hay rendicion, no se cargan. La prestacion del abogado (honorario con retencion) si se ingresa.
- Documento: boleta exenta de notaria u otro gasto legal chico, mas la rendicion.
- Datos que entran: boleta + rendicion (quien pago). Sin rendicion: no hay alta.
- Datos que salen: registro contabilizado solo en el caso rendido. Sin rendicion: el libro de cantidades puede no calzar con el portal; los totales de retencion si.
- Que debe quedar: gate de rendicion. No inventar un modulo de rendiciones ni un wizard. No cargar "por si acaso".

### CU-13. Cuentas TAF (activo, depreciacion, gasto) en la parametrizacion de AF, no pestana del plan de cuentas (#23)

- Informe: #23.
- Quien: cliente, sala 27/10 tarde. Locutor no rotulado [01:08:56] "la nueva pestañita" / TAF "asociarlo a los tres". El 05/11 MJ acepta dejarlo en parametrizacion arriba, "que no sea un tab" [02:18:38].
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [01:08:43] a [01:09:01]. Confirmacion: `transcripcion-2026-11-05-reunion.md` [02:18:26] a [02:19:12].
- Que pasa: las tres cuentas del tratamiento de activo fijo (activo, depreciacion acumulada, gasto de depreciacion) se configuran en la parametrizacion del modulo de AF (cierre / maestro), no como una pestana extra del plan de cuentas. El cierre de AF manda esas cuentas a contabilidad. MJ el 05/11 dice que no falta otro campo.
- Documento: no hay documento comercial. Parametrizacion de AF.
- Datos que entran: las tres cuentas TAF.
- Datos que salen: al depreciar / cerrar, el asiento usa esas cuentas.
- Que debe quedar: parametrizacion en AF, no tab del plan de cuentas. El 27/10 nombra "pestañita"; el 05/11 pisa la ubicacion (arriba, no tab).

### CU-14. Omitir tipo de contrato en contratistas (#24)

- Informe: #24.
- Quien: Maria Jesus, sala 27/10 manana. El equipo pregunta "el tipo de contrato?" y nombra a Maria Jose [32:54]. Respuesta [33:04]: "Si, no lo vamos a usar, el tipo de contrato."
- Donde: `transcripcion-2026-10-27-reunion.md` [32:42] a [33:22].
- Que pasa: el tipo de contrato quedo como rastro de codigo. En terreno ya no se usa ni se crea el contrato. El flujo va actividad / labor > ingreso diario > proforma.
- Documento: ninguno. Campo a omitir.
- Datos que entran: no se pide tipo de contrato al digitar.
- Datos que salen: pantallas de contratistas sin ese campo.
- Que debe quedar: omitido. No reponer un mantenedor de contratos.

### CU-15. Grafico de depreciacion lineal consolidada mensual, no por activo (#25)

- Informe: #25.
- Quien: cliente, sala 27/10 tarde. Locutor no rotulado [24:36] "si lo hace asi por activo, va a ser lineal. Nosotros usamos la depreciacion lineal." El 05/11 MJ confirma el mini grafico mensual [02:18:10] "Esta bien, cierto? Si."
- Donde: `transcripcion-2026-10-27-reunion-tarde.md` [23:37] a [25:00]. Confirmacion: `transcripcion-2026-11-05-reunion.md` [02:17:22] a [02:18:11].
- Que pasa: el grafico por un activo solo sale plano (misma cuota todos los meses). Se saca de la ficha individual y se muestra consolidado: depreciacion mensual de todos los activos. Sirve para ver el salto cuando entra un bien nuevo. Depreciacion lineal, mismo monto mes a mes por bien.
- Documento: no hay documento. Reporteria de AF.
- Datos que entran: cuotas de depreciacion del mes, de todos los activos.
- Datos que salen: grafico consolidado por mes (detalle al pasar el mouse, en el 05/11).
- Que debe quedar: un grafico general, no uno por ficha. Sin wizard.

## 3. Casos limite dichos en la sala

- Nota de cobro que no cuadra: CU-03 / CU-04. Si falta una factura o la suma no calza, no se crea / no se contabiliza [21:50].
- Nota de cobro repetida (logistica): CU-06. Control por numero ya ingresado [46:27]; 28/10 valida duplicado [45:53].
- Facturas calzadas a OPB: no van a pago [40:34]. Tesoreria paga la nota.
- Asoex: no hay lista de facturas de terceros [34:34]. Queda por pagar como documento propio (CU-02).
- Proforma con factura y modulo cerrado: CU-07. No reabrir. No asiento de ajuste (05/11).
- AF sin OC o OC solo aprobada (no recepcionada): no se crea el maestro (CU-08, 05/11).
- AF recepcionada sin factura: aviso, no silencio [02:25:19].
- Boleta de notaria sin rendicion: no ingresar (CU-12). Si se ingresara, quedaria pendiente eterno [01:04:52].
- Tipo de contrato: no se usa (CU-14).

## 4. Lo que el equipo dijo y el cliente no cerro, o piso despues

- 27/10 tarde [28:22]: el equipo ofrece alta de AF sin OC (dos canales). El 05/11 MJ lo cierra: no. Gana CU-08.
- 27/10 tarde [01:07:47] y 03/11 [32:48]: "asiento de ajuste" con mes cerrado. El 05/11 [06:14] pisa: correccion sobre la linea, sin asiento de ajuste. Gana CU-07.
- 03/11 [28:32] "si esta cerrado el mes hay que hacer una apertura": en el mismo tramo el cliente aclara dos cierres y termina en no reabrir el modulo [31:06]. Gana CU-07.
- Indice `2026-10-27-acuerdos.md`: "sin carga Excel masiva". La sala deja Excel como opcion. Gana CU-04.
- 10/11 [01:29:18]: el demo agrupa tambien por labor. El pedido del 27/10 es gasto por centro de costo (CU-09). No se inventa "una linea por labor" como requisito aparte; se anota como desglose mostrado despues.

## 5. Tabla CU vs informe vs estado en transcripcion

| CU | # informe | Tema | Estado en transcripcion |
|---|---|---|---|
| CU-01 | #13 | Balance 8 columnas 1-ene a corte | Pedido 27/10 tarde. Verificar (ya codeado). No aparece en 28/10 ni nov. |
| CU-02 | #14 | Asoex / exentos gasto directo | Pedido 27/10 tarde. Confirmado 28/10 (dos tipos). Verificar. |
| CU-03 | #15 | Calce por seleccion + filtro proveedor | Pedido 27/10. Confirmado y afinado 28/10 (filtro). |
| CU-04 | #15 | Excel de entrada opcional | Pedido como ayuda 27/10; 28/10 lo deja opcional y prefiere pinchar. |
| CU-05 | #15 | Export detalle Excel y PDF | Confirmado despues (28/10). El 27/10 solo pide ver el detalle. |
| CU-06 | #18 | Asiento OPB y no pagar esas facturas | Pedido 27/10 [15:23] [22:10] [40:21]. |
| CU-07 | #16 | Reversa con solicitud; no reabrir; linea sin asiento de ajuste | Pedido 27/10. Pisado el asiento de ajuste el 05/11. Confirmado no reabrir 03/11 y 05/11. Hueco visto 13/11. |
| CU-08 | #17 | AF solo OC tipo AF recepcionada; aviso sin factura | Pedido Agustin via MJ 27/10. Confirmado y cerrado (sin alta libre) 05/11. |
| CU-09 | #19 | Cierre contratistas: gasto por CC; FPR con RUT | Pedido 27/10 [01:11:29]. Confirmado el desglose 10/11 [01:29:18]. |
| CU-10 | #20 | Auditoria por modulo; jefatura solo la suya | Pedido 27/10 [02:21]. Confirmado permisos 05/11 [21:20]. |
| CU-11 | #21 | Boletas honorarios 1001, 1002, 1003 | Pedido 27/10 [54:13]. No reaparece en nov. |
| CU-12 | #22 | Notaria / exentas solo con rendicion | Pedido Fran 27/10 [01:03:30]. No reaparece en nov. |
| CU-13 | #23 | Cuentas TAF en parametrizacion AF | Pedido 27/10 [01:08:56]. Confirmado (no tab) 05/11 [02:18:38]. |
| CU-14 | #24 | Omitir tipo de contrato | Pedido MJ 27/10 [33:04]. No reaparece. |
| CU-15 | #25 | Grafico depreciacion consolidada mensual | Pedido 27/10 [24:36]. Confirmado 05/11 [02:18:10]. |
