# Analisis de items #1 a #24 (informe 23/11) vs transcripcion

Fecha de lectura: 2026-11-25. Empresa de lectura: ALMAHUE EXPORT SPA / ALM / AlmaWeb (local). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`.

**No se implementa codigo.** No hay commit, no se emite DTE, no se paga, no se cierra mes y no se corre `prisma migrate deploy`.

## Fuentes

| Fuente | Uso |
|---|---|
| `docs/reuniones/transcripciones/transcripcion-2026-11-23-reunion.md` | Fuente primaria |
| `docs/reuniones/minutas/_informe_23_11.html` | Matriz de cumplimiento #1-#24 (este pedido) |
| `docs/reuniones/minutas/reunion-2026-11-23-cliente.md` | Indice de minutos; si choca, gana la transcripcion |
| `docs/requerimientos/reunion-cliente-2026-11-23/casos-de-uso.md` | Cruce CU; no se copia a ciegas |
| `docs/requerimientos/alcance-modulos-y-submodulos-2026-11-23.md` | Solo si hay cruce de menu |

Carlos y Sergio = hipotesis. Entra lo que dice el cliente (Agustin, Maria Jesus / MJ, Francisca / Fran, Lupe, Mario) o lo que el cliente confirma.

La transcripcion Whisper **no etiqueta hablante** en cada linea. El **quien** se infiere por contexto de sala (MJ y Fran en el cuerpo; Mario en cierre; Devint conduce). Si la voz no tiene nombre, se dice.

## Aviso de numeracion del HTML

La **matriz de cumplimiento** (tabla 24 filas) y el **detalle pormenorizado** del mismo HTML **no numeran igual**. Este archivo sigue **solo la matriz**.

Ejemplos de desalineo del detalle:

- Detalle `#5` habla de varias guias a una factura; matriz `#5` es guia aceptada no se edita.
- Detalle `#11` es OV exportacion; matriz `#11` es modales.
- Detalle `#12` es reporteria OC; matriz `#12` es notas de cobro.
- Detalle `#7` reduce a "preguntar mes al login"; matriz `#7` es fechas de emision alineadas al mes de sesion (mas amplio).

---

## Item #1

**Texto del informe:** Duplicar o importar parametrizacion entre empresas; sin sync cruzado automatico de maestros.

**Citas de transcripcion:**

- `[01:10]` MJ (pregunta sobre el documento de correcciones): el punto 3 decía que la parametrizacion seria transversal; crear un articulo en AlmaWeb y que se refleje en ALM.
- `[01:24]` MJ: mismo criterio para un centro de costo (ejemplo Cereza) en las dos empresas.
- `[01:41]` Devint (hipotesis): el ERP se penso sin cruzar informacion ALM / AlmaWeb; un cruce vivo tardaria.
- `[02:19]` MJ: la idea de transversal es no tener que crear todos los clientes dos veces.
- `[02:32]` Devint: parametrizacion ya tiene exportar e importar; propone usarlo para no cruzar cambios entre empresas.
- `[03:06]` Devint: boton duplicar para obtener datos de la otra; las empresas tienen BD independientes.
- `[03:20]` Cliente (MJ, confirma): "No, no hay problema" (acepta duplicar / importar, no espejo cruzado).
- `[03:31]` a `[03:56]` Fran: hoy un articulo creado en ALM parece verse en la otra empresa; "como deberia funcionar es que si uno crea un articulo que en una empresa, no en las dos".
- `[04:09]` a `[04:25]` voz cliente + sala: conviene **visualizar** bodegas de una u otra; "hay que buscar como la forma de que tengan como interaccion" - **sin cierre de producto**.

**Especificacion suficiente:** PARCIAL

**Huecos:** que maestros entran en duplicar (clientes, CC, articulos dichos; el resto no listado); unidireccional o ambas empresas; quien puede ejecutar; overwrite vs alta nueva; IDs y correlativos. **No** implementar sync automatico (cliente confirmo que no). Consulta de bodegas cruzadas queda **futuro** (sin "si" de pantalla).

**Cruce CU:** CU-01, CU-02. CU-03 es futuro, no es el texto de la matriz.

**Menu:** Admin / Parametrizacion (empresas, maestros). No pide un submodulo nuevo.

---

## Item #2

**Texto del informe:** Facturar DTE desde guia emitida (libro de guias), mismo wizard que OV con datos precargados.

**Citas:**

- `[05:08]` a `[05:23]` Fran: quiso facturar con referencia de la guia; recepciono en AlmaWeb, consumo, y no pudo asociar la guia a la factura.
- `[12:17]` a `[12:41]` Fran: las OV se pueden facturar; las guias tambien deberian; no quiere OV referenciada a guia y luego factura a OV; en la lista, guia con boton Facturar que levante datos y "siguiente".
- `[15:00]` a `[15:16]` Devint resume y Fran confirma: el boton Facturar abre el mismo visualizador de tres pasos, con datos de la guia cargados.
- `[48:55]` a `[49:47]` Devint pregunta si hace falta aceptacion del receptor; Fran: si el receptor nunca da acuse, no pueden esperar eternamente; **independiente del estado de la guia** se pueden heredar datos para facturar.
- `[58:03]` a `[58:11]` Fran (Excel / observaciones): se emitio guia ALM > AlmaWeb y el sistema no deja seleccionar la referencia; "deberia poder tomarse la guia para facturar".

**Especificacion suficiente:** PARCIAL

**Huecos:** la sala movio el boton entre emitir DTE, libro de ventas y libro de guias; el destino estable es libro de guias emitidas (#3). Falta: seleccion multiple en este item (esta en #18/#19); que pasa si la guia ya tiene factura; impuestos/receptor si el maestro no calza.

**Cruce CU:** CU-04, CU-05, CU-16.

---

## Item #3

**Texto del informe:** Libro de ventas sin guias; libro de guias con emitidas y recibidas; boton Facturar en emitidas.

**Citas:**

- `[17:46]` a `[19:22]` Fran / Devint: en ventas solo OV; libro de guias en insumos; en una empresa solo recibidas; faltan emitidas (como GoSocket).
- `[20:06]` Fran: las guias que estan en libro de ventas las sacaria de ahi.
- `[20:19]` Fran: libro de ventas = facturas de venta.
- `[20:23]` Fran: otro item de guias emitidas con opcion Facturar; libro de guias con las dos listas (recibidas y emitidas).
- `[25:30]` a `[25:37]` sala: libro de guias debajo del libro de ventas.
- `[45:15]` a `[45:19]` Devint: integrara pestana recepcion y envio; Fran confirma que hoy son solo recibidas.

**Especificacion suficiente:** SI (estructura de libros y boton). Detalle de columnas extra va a #20.

**Huecos:** nombre exacto del menu (Ventas vs Insumos); filtro "solo este modulo" / "todas" (MJ `[24:09]`-`[25:10]`, no esta en el texto corto de la matriz). Marca "sin asociar" en recibidas (`[25:46]`) es propuesta de Devint, no un si cerrado de MJ.

**Cruce CU:** CU-06, CU-07, CU-08, CU-09, CU-22. Menu: Ventas (libro ventas vs libro guias) e Insumos (libro guias del modulo).

---

## Item #4

**Texto del informe:** Tipo de traslado: solo constituye venta habilita Facturar; traslado interno no es venta.

**Citas:**

- `[21:27]` MJ: bodega de material / agroquimicos siempre con guia para entrar y salir; hay guias de traslado que **no constituyen venta**.
- `[26:20]` MJ: pregunta si se puede segregar constituye venta vs solo traslado.
- `[28:16]` MJ: en tipo de traslado, condicion constituye venta u otro traslado no venta.
- `[28:35]` MJ: traslado no venta es el mas usado (bins, totes internos).
- `[30:02]` MJ: las que constituyen venta se facturan; traslado no venta, no.
- `[30:12]` Devint anota acciones segun tipo; `[30:18]` cliente: "Si, seria bueno."

**Especificacion suficiente:** SI para el gate del boton.

**Huecos:** catalogo SII de tipos de traslado vs flag interno (MJ: dato interno, no necesariamente impreso `[27:43]`); valor por defecto al emitir; guias ya emitidas sin el campo.

**Cruce CU:** CU-10, CU-11.

---

## Item #5

**Texto del informe:** Guia aceptada no se edita; anular y reemitir con nuevo folio.

**Citas:**

- `[15:16]` Fran: si la guia la aceptaron, esta bien emitida.
- `[15:44]` a `[16:07]` Fran: si ALM hace guia a AlmaWeb y recepciona, se da por buena; diferencia de producto o precio = rechazar y anular.
- `[16:28]` Fran: como factura: anular y hacer guia de nuevo.
- `[17:00]` a `[17:07]` sala: no seria la misma guia; si aceptaron, no modificar.

**Especificacion suficiente:** SI para post-aceptacion.

**Huecos:** editar **antes** de aceptacion (Devint insinua emitir con nuevo numero `[16:54]`; Fran dice que no es la misma guia). Flujo GoSocket rechazo vs anulacion ERP. Facturar sin aceptacion (#2 / CU-16) convive: no contradice "no editar si ya aceptaron".

**Cruce CU:** CU-12.

---

## Item #6

**Texto del informe:** Sincronizar libros GoSocket acotado al mes de sesion (relacionado 18/11 #40 periodo activo).

**Citas:**

- `[05:58]` Devint: sesion en septiembre.
- `[10:28]` Fran: mejora: si esta en septiembre, actualizar septiembre nomás.
- `[10:35]` Devint: sincronizar de los libros.
- `[10:46]` Fran: que sea en el mes.

**Especificacion suficiente:** PARCIAL

**Huecos:** compras y ventas, o tambien guias; mes de sesion vs rango de fechas en pantalla; que pasa si el periodo activo no es un mes calendario; reintentos / documentos de otro mes ya en el ERP. El cruce 18/11 #40 no esta en esta transcripcion.

**Cruce CU:** CU-19.

---

## Item #7

**Texto del informe:** Amplia 18/11 #1 y #11: fechas de emision alineadas al mes de sesion (OV, DTE, listados).

**Citas:**

- `[06:21]` a `[06:26]` Fran: al abrir usuario AFRAN no pregunto mes de trabajo; a veces pregunta a una y no a la otra.
- `[13:05]` a `[13:35]` Fran: OV hecha en septiembre se **emitio en noviembre**; en el formulario puso septiembre en emision y vencimiento y no lo cambio.
- `[14:03]` Devint: mostrar fecha en que se digito.
- `[14:08]` a `[14:21]` Fran: lo ideal es la fecha que tabula en la OV; pueden estar en diciembre cerrando noviembre.
- `[01:27:25]` Fran: si sesion es septiembre, calendario solo septiembre.
- `[01:49:45]` a `[01:50:04]` Fran: pusieron fecha septiembre y GoSocket/SII salio 23/11; Devint confirma error.

**Especificacion suficiente:** PARCIAL

**Huecos:** una regla para login (siempre preguntar mes) vs emision DTE vs date picker vs listados; fecha de digitacion vs fecha de emision (Fran pide la tabulada; Devint habla de digitacion). Alcance documentos (OV, factura, guia, compras). El detalle HTML reduce esto a "periodo al login"; la matriz es mas ancha. 18/11 #1/#11 no re-auditados aqui.

**Cruce CU:** CU-23, CU-24, CU-25, CU-26.

---

## Item #8

**Texto del informe:** Maestro articulo: MAYUSCULAS, codigo automatico por familia, alta sin movimiento de stock.

**Citas:**

- `[32:02]` a `[32:10]` Fran: se nota mezcla; "podemos dejar que todo sea mayuscula"; tema con minusculas.
- `[32:53]` Devint: "todos los campos hasta el nombre tienen que ser con mayuscula"; `[32:56]` Fran: si. Y codigo automatico.
- `[33:19]` a `[33:57]` Fran: el codigo lo da el sistema, correlativo; depende de la subfamilia; ultimo genero + 1.
- `[38:25]` a `[38:32]` Fran: le gusta que el ingreso sea con guia; ingresos de bodega con guia.
- `[39:50]` Fran: generar articulo **no** deberia dar ingreso de existencias; solo registrar; la guia hace el ingreso.
- `[40:02]` Fran: maestro 1:1 (cereza, caja, camisa, paleta).

**Especificacion suficiente:** PARCIAL

**Huecos:** "hasta el nombre" vs descripciones largas / rubro; codigo por familia o subfamilia (sala dice subfamilia). Alta sin stock esta clara. Pregunta al recepcionar si incluye articulos en bodega (`[39:01]`) no esta en el texto de la matriz.

**Cruce CU:** CU-27, CU-29, CU-31. Relacionado CU-28 (creador nombre vs correo) no esta en este item.

---

## Item #9

**Texto del informe:** OC insumos: aprueba gerencia; recepcion solicitante o jefe (no aprobacion en jefe de area).

**Citas:**

- `[43:36]` Devint: duda si hay que marcar recepcion de OC insumos para liberar.
- `[43:46]` Fran: en insumos la aprobacion viene de gerencia; desmarcar al jefe de area la opcion de aprobar; solo recepcionar.
- `[44:12]` a `[44:29]` Devint confirma gerencia aprueba; Fran: recepcion la puede hacer el jefe o el usuario que pide.
- `[44:42]` Fran: escalas aparte insumos vs compras, por area.
- `[46:11]` a `[46:19]` Devint pregunta si mueve bandejas; Fran: **dejarlas donde estan** (segun ticket). Eso es menu, no el texto de la matriz.

**Especificacion suficiente:** PARCIAL

**Huecos:** `[43:36]` recepcion fisica como gate de stock: Fran pregunta, **no hay si claro de MJ**. Quien es "gerencia" en organigrama (dato 18/11 / #16). Escalas por modulo (CU-37) no caben en una frase.

**Cruce CU:** CU-36, CU-37, CU-38.

---

## Item #10

**Texto del informe:** Bodega especial AlmaWeb: stock negativo controlado; cierre a cero al calzar factura ALM.

**Citas:**

- `[52:55]` a `[53:19]` MJ: cajas; no manejan stock porque compran y venden; facturas ALM-AlmaWeb a fin de mes; primero venden y despues compran.
- `[54:23]` MJ: en bodega AlmaWeb poder sacar stock negativo.
- `[54:40]` MJ: todo el mes vende y despues ALM le vende las cajas ya vendidas.
- `[54:51]` MJ: a fin de mes la bodega quedaria en cero.
- `[55:39]` MJ: solo esa bodega con negativo; ingreso real diario; fin de mes verificar cantidades de factura ALM.
- `[55:56]` Devint propone marcar productos de solo salida y calzar con factura; MJ: "Si" / doble check.

**Especificacion suficiente:** PARCIAL

**Huecos:** que bodega (una flag vs todas AlmaWeb); que productos; asiento contable del negativo; si el calce es automatico o pantalla de control; guia entre bodegas ficticias (`[52:20]` MJ: lo correcto seria con guia) no esta en la frase de la matriz.

**Cruce CU:** CU-39, CU-40.

---

## Item #11

**Texto del informe:** Modales: clic fuera no cierra ni pierde datos (insumos, notas de cobro).

**Citas:**

- `[57:35]` Fran: ingresando insumo, aprieta afuera y se elimina todo.
- `[57:44]` Devint: clic no cierra la ventana.
- `[01:55:12]` a `[01:55:17]` Mario: el motivo muestra sus claves; "horrible".
- `[01:55:17]` Fran: sacar de **todas las paginas**; tambien le saca de quicio el clic afuera.

**Especificacion suficiente:** PARCIAL

**Huecos:** inventario de modales (Fran pide transversal; la matriz cita insumos y notas de cobro). Cerrar con X / Cancelar / Escape no se voto. No mezclar con PIN (#12).

**Cruce CU:** CU-41 (y parte UX de CU-52).

---

## Item #12

**Texto del informe:** Complemento 18/11 #14: notas de cobro - PIN 4 digitos y UX anulacion (gate aprobacion en 18/11).

**Citas:**

- `[01:54:26]` a `[01:54:42]` Fran: en borrador no pide aprobacion; si pone contabilizar, pasa; Devint: primero deberia pasar por aprobacion.
- `[01:55:04]` a `[01:55:08]` Mario: mensaje rojo de arriba "muy feo".
- `[01:55:12]` Mario: motivo muestra claves.
- `[01:55:28]` a `[01:55:47]` Mario: PIN exactamente 4 digitos; el mensaje del sistema es confuso ("pesimo servicio").

**Especificacion suficiente:** SI para gate + PIN 4 + no volcar credenciales en motivo.

**Huecos:** copy exacto del error PIN; si el gate es la misma cadena Compras 18/11 o escala propia. PDF asiento (`[01:59:13]`) es hipotesis Devint, no acuerdo.

**Cruce CU:** CU-51, CU-52.

---

## Item #13

**Texto del informe:** Reporteria OC: estado global, columnas solicitante/aprobador/CC/codigo; match OC-factura.

**Citas:**

- `[02:01:18]` Fran: menu reporteria de recepciones es redundante.
- `[02:01:50]` a `[02:02:21]` Fran: el titulo "pendientes de recepcion" esta malo; muestra rechazada, aprobada, recepcionada; debe ser **estado de la OC en general**.
- `[02:02:52]` a `[02:03:18]` Fran: filtrar proveedor, estado, solicitante; faltan columnas solicitante, codigo OC, aprobador.
- `[02:04:34]` agregar centro de costo.
- `[02:05:16]` MJ/Fran: cruzan dos informes; quieren fusionar (van a enviar ejemplos).
- `[02:05:43]` Fran: mayor sin OC asociada al movimiento.
- `[02:07:19]` Fran: todos los estados (anulado, rechazado, pendiente, recepcionado, contabilizado parcial/completo).
- `[02:07:55]` a `[02:08:20]` Fran: informe OC contabilizadas **con que factura**; match OC-factura.
- `[02:08:40]` Fran: en insumos, varias OC a una factura.

**Especificacion suficiente:** PARCIAL

**Huecos:** matrices Excel que el cliente **todavia no entrega** (CU-60). Mayor con OC y N OC : 1 factura estan en sala pero no en la frase corta de la matriz. No implementar fusion generica sin esos archivos.

**Cruce CU:** CU-54, CU-55, CU-56, CU-57, CU-58, CU-59, CU-60.

---

## Item #14

**Texto del informe:** Amplia 18/11 #21: OV export - existencias, Comex limpio, tipos de bultos editables.

**Citas:**

- `[08:37]` Fran: al elegir producto, podria decir cuanto hay en stock.
- `[01:27:40]` a `[01:27:32]` Fran: cantidad / tipo de bulto, poder editarlo (Excel 46-47; en sala se oye "cantidad de bulto").
- `[01:27:56]` Fran: OV nueva no deberia pedir tipo de referencia.
- `[01:28:15]` Fran: al sacar exportacion, el bloque Comex no deberia quedar.
- `[01:32:52]` a `[01:35:44]` Fran: no calcula dolar/peso; TC raro; calculo automatico y editable.
- `[01:44:49]` a `[01:45:19]` Fran: eligio exenta/exportacion y salio tipo **33**; Devint: se mandan 33 independiente de la seleccion.

**Especificacion suficiente:** PARCIAL

**Huecos:** la matriz junta tres temas distintos (stock, Comex, bultos) y **omite** el bug tipo DTE 33, que en sala es bloqueante. Falta catalogo de tipos de bulto; formula TC (Banco Central vs maestro del dia). 18/11 #21 no re-leido aqui.

**Cruce CU:** CU-42, CU-43, CU-46, CU-47, CU-48. NC/ND (CU-44, CU-45) salieron en el mismo tramo y **no** estan en este item de matriz.

---

## Item #15

**Texto del informe:** Activo fijo desde OC aprobada; maestro alimentado por parametrizacion.

**Citas:**

- `[01:14:16]` a `[01:14:29]` Fran: no se ha metido; pregunta si el maestro se alimenta de parametrizacion; Devint: deberia, al crear activo.
- `[01:14:29]` Fran: para ingresarlo emitir OC de activos.
- `[01:15:47]` Fran: emitir OC de activo (no OV).
- `[01:16:17]` Fran: si emite OC de activo y se aprueba, deberia venir el ingreso.
- `[01:16:28]` Devint (hipotesis): la contraparte genera venta/factura y se asocia; Fran: "como tu dices, no hay problema" (confirma el relato de demo, no un diseno de depreciacion).

**Especificacion suficiente:** PARCIAL

**Huecos:** alta libre vs solo desde OC; momento exacto del alta (aprobacion vs factura vs recepcion); depreciacion / IPC (alcance menu) **no se hablaron**. La demo se corto por grupos de aprobacion (#24).

**Cruce CU:** CU-49. Menu Activo fijo (alcance) es mas ancho que la sala.

---

## Item #16

**Texto del informe:** Continuidad 18/11 #28-#38: carga maestros reales y usuarios (correo, area, cargo, topes). Estado HTML: **Pendiente de dato**.

**Citas:**

- `[02:13:31]` Fran: mandar maestros y cargar informacion real.
- `[02:13:42]` Devint: borrar BD de prueba salvo usuarios.
- `[02:13:52]` Fran: en ALM vende post-dormex; con data real detecta otros errores (largos, caracteres).
- `[02:14:59]` a `[02:15:09]` Fran: no dos usuarios compartidos; Fran usa el suyo; ella OC y la otra persona recepcion.
- `[02:15:26]` Fran: en el correo anterior del organigrama estaban todos los que usaran el sistema; **no** venian correos.
- `[02:15:44]` Fran: mandara tabla area, cargo, correo y **monto a probar** (tope).

**Especificacion suficiente:** NO

**Huecos:** archivos de maestros y tabla de usuarios **no estan en esta sala**. No hay layout de import. Organigrama 18/11 no se reabre aqui. **No implementar carga** hasta que el cliente entregue los archivos.

**Cruce CU:** CU-61, CU-62, CU-63 (QA, no codigo de producto).

---

## Item #17

**Texto del informe:** Facturar desde guia: cantidad fija en traslado; wizard solo monto/precio editable.

**Citas:**

- `[49:49]` Devint: se heredan items, fechas, precios, todo?
- `[49:55]` Fran: los precios no.
- `[49:56]` Devint: todo aparece en el menu de tres pasos y se podria editar todo.
- `[50:06]` Fran: en guia vs factura **lo unico que se puede editar es el monto**; la cantidad se respeta en un traslado.

**Especificacion suficiente:** SI para cantidad bloqueada y precio editable.

**Huecos:** "todo" vs "solo monto": gana Fran `[50:06]`. Fechas / receptor / glosa: no se cerro. Relacion con monto simbolico (#22).

**Cruce CU:** CU-17 (y CU-05).

---

## Item #18

**Texto del informe:** Varias guias a una factura: referencias DTE en cabecera, no por linea de detalle.

**Citas:**

- `[17:20]` Fran: casos de tres guias y una factura; asociar.
- `[02:09:21]` Fran: seleccionar varias guias para emitir una factura.
- `[02:09:40]` Devint: mismo proveedor; como desplegar lineas.
- `[02:10:15]` Fran: referencia a todas las guias asociadas.
- `[02:10:19]` Devint: referencias en la misma factura; `[02:10:29]` "no irian por linea de detalle"; `[02:10:32]` Fran: **No**.

**Especificacion suficiente:** SI para referencias en cabecera.

**Huecos:** mismos receptor/emisor/moneda; guias ya parcialmente facturadas; limite SII de referencias. Consolidacion de lineas es #19.

**Cruce CU:** CU-13.

---

## Item #19

**Texto del informe:** Consolidar lineas multi-guia: match codigo+nombre; doble check y override por tipeo.

**Citas:**

- `[02:09:50]` Fran: cuatro guias mismo material; ilogico repetir cuatro veces.
- `[02:10:13]` Devint: sumar totales; Fran: exacto.
- `[02:10:43]` Devint: contraste XML codigo y nombre; si hay diferencia minima, permitir seleccionar para no duplicar por tipeo.
- `[02:11:08]` Fran: si la guia nace del maestro no deberia haber duplicidad.
- `[02:11:18]` a `[02:11:32]` Devint: guias de afuera mal tipificadas; Fran: al recepcionar se selecciona contra maestro (el match).
- `[02:11:34]` Devint: deja doble check codigo y nombre; `[02:11:45]` alerta de seguridad si no calza.

**Especificacion suficiente:** PARCIAL

**Huecos:** UI del override (merge forzado vs dos lineas); quien confirma; umbral de "diferencia minima". Fran ancla el match fuerte en **recepcion** contra maestro, no solo al facturar.

**Cruce CU:** CU-14, CU-15.

---

## Item #20

**Texto del informe:** Libro de guias: columna y filtro tipo de traslado (constituye venta vs no venta).

**Citas:**

- `[27:29]` Devint: se pueden agregar columnas.
- `[28:43]` MJ: cualquiera de esos seleccionables en el detalle principal del libro de guias.
- `[28:54]` Devint: columna tipo de traslado; `[29:00]` MJ: si.
- `[29:14]` Devint: con la data, columna y filtro dinamico **sin pantalla nueva**.
- `[30:02]` MJ: gate Facturar (item #4).

**Especificacion suficiente:** SI

**Huecos:** valores exactos del combo (interno / externo vs constituye venta); aplicar a emitidas y recibidas.

**Cruce CU:** CU-10 (listado).

---

## Item #21

**Texto del informe:** Codigo articulo no editable; familia/subfamilia con correlativo heredado.

**Citas:**

- `[34:21]` a `[34:45]` Devint pregunta si habra que editar codigo; Fran: **no deberiamos poder editarlo** porque genera duplicidad.
- `[34:55]` a `[35:06]` incluso al crearlo la persona no va a ver en que codigo va.
- `[37:39]` Devint: replicar correlativo.
- `[37:48]` Fran: familia y subfamilia con numerito autogenerado correlativo, heredado al maestro de articulos.

**Especificacion suficiente:** SI

**Huecos:** formato del codigo (prefijo familia + correlativo); que pasa con articulos de prueba ya duplicados; edicion de familia despues de creados articulos.

**Cruce CU:** CU-29, CU-30.

---

## Item #22

**Texto del informe:** Guia constituye venta: monto simbolico en traslado; ajuste al liquidar.

**Citas:**

- `[21:50]` MJ: si se toma una guia para emitir una venta, esa guia deberia poder **modificar monto**.
- `[22:14]` a `[22:32]` MJ: trasladan material (paginas/bins) con cantidad exacta y precio de un peso, solo para el traslado; al terminar la temporada liquidan (cuanto devolviste, cuanto pagar).
- `[22:44]` MJ: ahi viene precio de venta con fee.
- `[50:06]` Fran: al facturar, editar monto, no cantidad (refuerza #17).

**Especificacion suficiente:** PARCIAL

**Huecos:** el ajuste es al **facturar** (precio en wizard) vs NC posterior vs reeditar guia (choca con #5 si ya aceptaron). Precio "un peso" vs $1 vs 0. Relacion bins/totes: algunas de esas guias **no** constituyen venta (#4) y no se facturan; la matriz mezcla venta simbolica y traslado interno. Hay que partir el caso: (a) guia venta con precio simbolico y liquidacion; (b) guia no venta sin Facturar.

**Cruce CU:** CU-10 (contexto), CU-17.

---

## Item #23

**Texto del informe:** AlmaWeb: ventas facturacion desde insumos y movimiento de bodega.

**Citas:**

- `[23:18]` MJ: en exportadora la venta viene de OV; en agricola, del movimiento de bodega.
- `[51:03]` MJ: OV mas para documentos que no salen de bodega (servicios); en AlmaWeb las facturas de venta **salen directo de insumos**.
- `[51:28]` MJ: hablo con Agustin; `[51:34]` "nosotros en AlmaWeb no manejamos esto" (OV/ventas clasicas).
- `[51:36]` interlocutor: "eso mismo".

**Especificacion suficiente:** PARCIAL (vision de negocio; no pantalla).

**Huecos:** no hay wizard, estados, ni si se reusa Emitir DTE de Ventas con origen insumo. Choca con menu actual (Ventas = OV + DTE; Insumos = bodega). **No implementar un modulo nuevo de ventas-en-insumos** hasta diseno con MJ/Agustin. Conservar dos puntos de **guia** (CU-08) no equivale a facturar solo desde insumos.

**Cruce CU:** CU-08 (emision guia), fragmento de CU-39. El paquete CU no tiene un caso "factura AlmaWeb 100% desde insumos" cerrado.

---

## Item #24

**Texto del informe (legacy confuso):** "grupo de emision OC sin bandeja aprobacion". Lectura acordada con sala: **no** es saltar la cadena; el emisor (eslabon del area) **solicita** OC y **no** usa la bandeja Compras › Aprobaciones; **si** consulta estados (listado / Estado de OC). Relacionado 18/11 #34.

**Citas:**

- `[01:17:59]` sistema: no pertenece a grupo de aprobacion compras; enviar a aprobacion desmarcado (bug si el emisor no esta en organigrama).
- `[01:18:13]` Fran: esta bien no estar en grupo de **aprobacion** (bandeja / visar), pero **si** en el de **emision** (poder enviar a la cadena desde su cargo).
- `[01:20:20]` Fran: escala muestra a Cristian Medina (analista) como aprobador.
- `[01:20:25]` Devint (hipotesis): no vale la pena arreglar escalas hasta actualizar organigrama.
- `[01:20:49]` Fran: solicitante mal (sale ella como si enviara).

**Especificacion suficiente:** PARCIAL

**Huecos:** modelo "grupo emision" vs permiso `compras:write`; quien arma la cadena si el emisor no esta en la escala; 18/11 #34 no esta en este archivo. El bug de escala Cristian es hipotesis Devint + dato organigrama pendiente (#16).

**Cruce CU:** no hay CU dedicado; se acerca a CU-36/CU-62. Demo de CU-49 se bloqueo aqui.

---

## Tabla resumen: poco especificados

| # | Matriz | Veredicto | Por que queda corto |
|---|---|---|---|
| 1 | Duplicar parametrizacion | PARCIAL | Aceptan duplicar, no sync; falta alcance de maestros y UX. Bodegas cruzadas = futuro. |
| 2 | Facturar desde guia | PARCIAL | Flujo si; ubicacion del boton y bordes (ya facturada) no. |
| 6 | Sync GoSocket mes sesion | PARCIAL | "Este mes" si; libros, rango y errores no. |
| 7 | Fechas = mes sesion | PARCIAL | Bug sept vs nov si; regla unica login/DTE/listados no. |
| 8 | Maestro MAYUSCULAS / codigo / sin stock | PARCIAL | Stock y correlativo subfamilia si; lista de campos MAYUSCULAS no. |
| 9 | OC insumos gerencia | PARCIAL | Quien aprueba/recepciona si; gate stock y organigrama no. |
| 10 | Bodega AlmaWeb negativo | PARCIAL | Negativo + cero al calzar si; productos, flag, contabilidad no. |
| 11 | Modales clic fuera | PARCIAL | Regla si; inventario de pantallas no (Fran pide todas). |
| 13 | Reporteria OC | PARCIAL | Columnas y match si; fusion espera Excel cliente. |
| 14 | OV export | PARCIAL | Varios bugs en vivo; catalogo bultos y TC incompletos; tipo 33 fuera de la frase. |
| 15 | Activo fijo | PARCIAL | OC + parametrizacion dichos; ciclo de vida AF no. |
| 19 | Consolidar lineas | PARCIAL | Sumar + match si; UI override no. |
| 22 | Monto simbolico | PARCIAL | Liquidar precio si; documento de ajuste y corte #4 no. |
| 23 | AlmaWeb factura desde insumos | PARCIAL | Vision Agustin/MJ; sin UI. |
| 24 | Grupo emision OC | PARCIAL | Permiso emitir vs aprobar si; modelo de grupos y organigrama no. |

## No implementar ahora (falta dato o es futuro)

| # | Motivo | Quien lo dejo asi |
|---|---|---|
| 1 (solo el espejo automatico) | Cliente acepto duplicar/importar, **no** sync cruzado | MJ `[03:20]`; Fran aislamiento `[03:56]` |
| 1 (bodegas de la otra empresa) | Futuro, sin pantalla | `[04:09]` |
| 16 | Pendiente de dato: maestros y tabla usuarios/topes | Fran `[02:13:31]`, `[02:15:44]`. HTML ya lo marca asi. |
| 13 (fusion de informes extra) | Esperan matrices que enviara el cliente | `[02:05:16]`, `[02:06:46]` |
| 23 (modulo ventas dentro de insumos) | Vision operativa, no caso de pantalla | MJ `[51:03]` cita Agustin |
| Importar comprobantes | Fuera de la matriz; UI maqueta espera Excel | Fran `[01:23:59]` |
| Reapertura de meses | Pedido en sala, "en trabajo"; no es item de matriz | Fran `[01:15:33]` |
| Duda recepcion OC insumos como gate de stock | Sin si de MJ | `[43:36]` |

D4 y D11 siguen: no cadena OV; arranque compras = OC.

---

## Recuento especificacion

| Veredicto | Items | Cantidad |
|---|---|---|
| SI | 3, 4, 5, 12, 17, 18, 20, 21 | **8** |
| PARCIAL | 1, 2, 6, 7, 8, 9, 10, 11, 13, 14, 15, 19, 22, 23, 24 | **15** |
| NO | 16 | **1** |
| **Total** | | **24** |
