# Reunion Almahue 2026-12-23 11:10 (Whisper large-v3 + lexico)

Idioma: es (p=1.00)
Modelo: faster-whisper `large-v3` cuda float16 + VAD (chunks 30 min)
Fuente: `docs/reuniones/medios/screen-recordings/Screen Recording 2026-12-23 114503.mp4` (copia local). Original: `C:\Users\c\Videos\Screen Recordings\`. Duracion 00:35:01. El nombre 114503 es el **fin** (LastWriteTime 11:45 Chile); el Meet arranca ~11:10 / 14:10 UTC.
Normalizacion: tools/transcript-lexico (grafias chilenas y nombres del ERP).
Informe contraste: [`docs/qa/resultados/2026-12-23-video-reunion-nc-nd.md`](../../qa/resultados/2026-12-23-video-reunion-nc-nd.md). Frames: `docs/qa/resultados/2026-12-23-video-nc-nd/`.

Si este texto y el audio chocan, gana el audio. Carlos no es fuente de verdad.

## Sala

Meet `ALMAHUE ERP - Feedback`. Presenta **Mari** (maria rodriguez / `mjesus.rodriguez@almahuexport.cl`). Host **Carlos Vallejos**. Invitados: Fran (`fca.vasquez`), Mario Ubillo, Sergio Silva. Mario habla en `[15:05]`. Fran y Sergio casi no hablan.

Hablantes (inferidos; Whisper no diariza):

| Quien | Como se oye |
|---|---|
| **Mari** | Presenta pantalla, Comex, emitir, glosa, PDF cruzado |
| **Carlos** | Host, "ya quedo actualizado", sheet, menu, Pablo/GoSocket |
| **Mario** | ND: solo cambiar precio, no agregar lineas `[15:05]` |

STT: "monstruos" = montos; "nota de venta" = orden de venta; "RP" = ERP; "labones" = eslabones; "Lidl" = item/linea; "aumentar el precio en 5" en video es P.UNIT **5** (no +5).

## Pedidos y errores (indice)

| Min | Quien | Que |
|---|---|---|
| 04:09 | Carlos | Dice que NC/ND cruzadas "ya quedo actualizado" (hipotesis; el PDF de hoy lo desmiente) |
| 05:15 | Mari | Glosa aerea/maritima en el cuerpo del DTE (texto tipo editable, no parametrizacion). Ejemplo live FA **2274** |
| 06:55 | Mari | Condicion de venta (FOB, maritima) no sale en el DTE emitido aunque va en la OV |
| 07:17 | Carlos | Campo extra del PDF: verlo con Pablo (GoSocket) |
| 08:39 | Mari | Re-test S-174: al anular, traer el articulo (ideal con mas de un item) |
| 10:28 | Mari | Listado OV / DTE: monto se lee como peso; deberia decir USD |
| 11:12 | Mari | PDF FA **105** no trae la glosa larga del 2274 |
| 13:22 | Mari | Tras NC, la FA 105 no deberia seguir eligibles como origen de otra NC |
| 14:45 | Mari | ND hereda cantidad, precio USD y articulo (S-174 ok en este caso FLETE) |
| 14:51 | Mari | Cambia P.UNIT a 5 a mano (no es el auto 50%) |
| 14:57 | Carlos / Mario | ND no debe permitir **agregar linea**; solo precio (cantidad a veces) |
| 15:51 | Mari | Cantidad de **bultos** no hereda la de la venta |
| 16:04 | Mari | PDF ND: visor dice debito y el sello dice credito. Sigue cruzado |
| 16:08 | Carlos | "supuestamente lo habiamos corregido" / "todavia esta cruzado" |
| 17:16 | Mari | Wipe demo: bodegas (ella las crea), packing, labores, contratistas |
| 24:07 | Mari | Wipe usuarios: dejar organigrama Mari + Fran + Agustin |
| 26:20 | Carlos | Sheet: `corregido` morado lo pasa Mari a OK o Rechazado. Fila 175 sigue Rechazado por el cruce |
| 27:35 | Carlos / Mari | Buscador de menu ya; orden de menus despues (Agrosoft, parametrizacion espejo) |
| 32:44 | Carlos / Mari | Proxima reunion **miercoles 30/12** |

## Transcripcion Whisper

- [03:19] Hola, Carlos.
- [03:20] ¿Cómo están?
- [03:21] Bien.
- [03:22] Bien, ¿y tú?
- [03:23] Hoy estaba metiéndome a la reunión, por eso no conectábamos.
- [03:24] Me pasa harto, así que no hay problema.
- [03:26] La intención estaba.
- [03:27] No íbamos conversando con las tendencias.
- [03:28] Qué raro que el Carlos no se conecte.
- [03:29] No se conecte.
- [03:30] Bueno, raro, raro, ¿no es?
- [03:31] Bueno, la verdad, vamos a ser bastante cortitos en la reunión porque más ya es
- [03:32] tiempo.
- [03:33] Sí, sí, sí, sí.
- [03:34] Bueno, la verdad, vamos a ser bastante cortitos en la reunión porque más ya es tiempo.
- [03:35] Bueno, la verdad, vamos a ser bastante cortitos en la reunión porque más ya es tiempo.
- [03:36] ¿Qué raro que el canal no se conecta?
- [04:09] Efectivamente estuve revisando más lo que eran las notas de crédito y débito que nos reportaste el problemita que estaban pasándose con los monstruos erróneos y que se estaban pasando, cruzada la información, de que se estaban generando notas de crédito como notas de débito y viceversa. Así que eso ya quedó actualizado.
- [04:27] Ya.
- [04:59] Lo que pasa es que cuando estábamos viendo la facturación con Comex, me pidió si se podía automatizar algo, y yo le dije que lo tenía que conversar contigo.
- [05:15] Lo que pasa es que cuando las facturas son aéreas, y este es un ejemplo, va este detalle en la descripción.
- [05:22] ¿Se ve? ¿Este?
- [05:27] Sí, se ve, se ve.
- [05:28] Es que la orden de venta no me deja poner una descripción en el cuerpo de la factura.
- [05:37] Perfecto. Consulta, Mari, ¿esa información está construida en base a info que ya existe en el RP o se imputa sí o sí de manera manual?
- [05:45] Mira, esto nosotros lo vamos copiando y pegando, pero vamos editando algunos datos. Por ejemplo, el embarque se edita, cachái.
- [05:52] Entonces, quizás, no sé si se podría poner como alguna casilla para que sea automático que uno ponga el embarque cuando emite la nota de venta.
- [06:02] Sí, más que nada te preguntaba, porque si hay información que, por ejemplo, ya existe en parametrización, lo podríamos automatizar o podríamos dejar que te deje como un texto tipo y que lo puedan editar.
- [06:14] Ya, eso sería bueno, el texto tipo, porque no es parte de la parametrización.
- [06:18] Ah, info externa, entonces.
- [06:20] Exacto, de la factura, sí. Entonces, ¿qué pasa? Esto, esto que está aquí, va cuando son aéreas y así va cuando son marítimas, lo de abajo.
- [06:28] Perfecto. Eso sería como la parte de la glosa, ¿verdad?
- [06:32] Esa es como, claro, es como la descripción adicional que se le hace al producto.
- [06:37] Perfecto. Sí, mira, yo creo que como es añadir información, va a ser como un cuadro de texto que venga con ese mismo, me voy a pasar esos mismos textos para que los deje como tipo y que sean editables.
- [06:53] Te voy a rendir este correo.
- [06:54] Sí, sí.
- [06:55] Lo otro, que la condición de venta en nuestra facturación no sale.
- [07:00] Nosotros, aunque la pongamos dentro de la orden de venta, cuando emitimos el documento, no la trae.
- [07:08] ¿Eso debería traerlo o no debería traerlo?
- [07:11] Sí, por ejemplo, sale FOB, sale marítima, dentro de la que nosotros hemos emitido.
- [07:17] Perfecto. Ahí lo que sí creo que tendríamos que verlo con Pablo, porque esa información adicional que se tiene que agregar a la representación gráfica, porque es como un campo más que está en el PDF, si te das cuenta.
- [07:31] Ya, mira, yo le dije a Pablo y me dijo que tiene que verlo contigo.
- [07:34] Ah, ya.
- [07:34] Gracias.
- [08:16] ¿Puedo revisar un problema con la info que estamos mandando? Así que voy a revisarlo, realizar pruebas para confirmar si es que efectivamente no lo estamos enviando o a lo mejor hay alguna disyuntiva con los nombres de estos campos.
- [08:29] Ya.
- [08:32] Perfecto. No sé si es que le habrán reportado alguna otra cosita.
- [08:39] Mira, por ahora no. Ah, y lo bueno, el correo que mandé ayer, que cuando quería anular un documento haciendo referencia, no me llamaba automáticamente el artículo.
- [08:49] ¿Podríamos validar eso si es que, por ejemplo, tenemos una ahí que tenga quizás más de un artículo?
- [08:56] Sí, más que nada para ver que te traiga bien la información.
- [08:59] Yo me la voy a hacer una nueva orden de venta.
- [09:01] Ya, bacán.
- [09:04] Ya estamos capitos, o sea.
- [09:06] Perdón, yo me ando montando acá rato porque ando con una tos horrible.
- [09:14] Ay, un poquito, andamos medio... medio enfermos, sí.
- [09:19] Ya, mira, por ejemplo, acá yo puse moneda dólar, ¿ya?
- [09:23] Sí.
- [09:24] Ya, sigamos.
- [09:26] Y aquí le vamos a dejar, igual, 340, dólar, tipo de cambio, fecha de referencia, y aquí me falta poner Lidl en 2, que es el producto, y así lo vamos a poner en Lidl.
- [09:53] Acá igual te lo voy a cambiar.
- [09:57] Mira, acá en cantidad ya me lo había pedido, ¿no? Lo trae automático.
- [10:01] Sí, sí.
- [10:02] 18 dólares, porque se supone que estamos en dólar.
- [10:11] Claro.
- [10:12] Ya.
- [10:25] Ya ahí está la nota de venta.
- [10:27] Exacto.
- [10:28] Ahí está.
- [10:28] Mira, si tú te fijas aquí, sale como dólar, como peso.
- [10:32] Debería decir USD.
- [10:34] USD, claro.
- [10:36] Entonces, si yo me voy a emitir el DTE con orden de compra, es esta.
- [10:40] O sea, con orden de venta, perdón.
- [10:42] Aquí la reviso.
- [10:46] Ya.
- [10:49] Y acá.
- [10:52] ¿No me sale para mi tienda?
- [10:55] Ah, me mandó a mi tienda acá.
- [10:57] Eso.
- [10:58] Que es esta, si no me llego sin facturar.
- [11:02] También aparece como peso.
- [11:07] Sí.
- [11:10] Y aquí va el PDF.
- [11:12] En la 105. ¿No veis que no lo trae?
- [11:17] Pero sí, por ejemplo, acá me hace bien el cálculo en peso y dólar.
- [11:22] Claro, es como que en la lista no tiene el identificador de qué moneda es.
- [11:26] Sí.
- [11:27] Ya, eso lo vamos a corregir.
- [11:29] Sí, y lo otro que vamos a tener que ver es el tema de los códigos de los productos.
- [11:33] Sí, pero eso es lo que te decía, por ejemplo, en este caso, como mandamos un flete, no sé si es que, por ejemplo, cuando se envían estos especiales también deberían ir con un código.
- [11:46] No, es que en realidad, por ejemplo, flete y lo que tenemos creado no va. De hecho, te haría pedir que lo elimináramos.
- [11:52] Porque aquí lo que va es el producto terminado.
- [11:55] Ya.
- [11:55] Siempre. Y entonces acá yo voy a emitir desde una nota de crédito. Claro. Y voy a poner que hace referencia. ALM, crédito, ya no corresponde, documento de referencia, la 105. Y voy a poner, anula documento. Importación, dólar, tanto, tipo de referencia. ¿Qué tengo que poner acá?
- [12:34] No, eso fue opcional, no es necesario...
- [13:18] Una modificación para ver si es que se listan los ítems.
- [13:22] Ya, mira, por ejemplo, si yo hago una nota de crédito haciendo la misma referencia a la factura, igual me deja, aunque está en un lado con una nota de crédito.
- [13:30] Ya, eso no lo teníamos considerado, que debería deshabilitarse la opción de llamarlo desde esa lista.
- [13:37] Claro, sí, porque al final ya está eliminada, pero aprovechemos de ocuparla, porque ya la tenemos.
- [13:42] Ya, dale más. Esto es más que nada como para probar ahora si es que se listan bien los ítems.
- [13:50] Sí, aquí está la 105.
- [13:54] Esa misma era, la de 61.206, también aparece como peso.
- [14:00] Es que esta, por ejemplo, es nota de crédito.
- [14:03] Entonces, por lo que estoy viendo, ya no aparece la factura.
- [14:07] Tienes toda razón.
- [14:10] Sí, ya no aparece.
- [14:13] Sí, está viendo nota de crédito.
- [14:14] Voy a emitir una nota de débito.
- [14:22] Haciendo referencia a esta.
- [14:23] Y acá, ya lo mismo, el código. Bueno, aquí se supone que copia lo mismo de la factura de referencia.
- [14:37] Claro.
- [14:38] Del documento de referencia. Y acá, acá está.
- [14:44] Y ahora voy a...
- [14:45] Y el siguiente con la cantidad, el precio en USD y el artículo.
- [14:51] Ya, voy a mantener la cantidad y voy a aumentar el precio en 5.
- [14:57] Mario, por ejemplo, acá tengo una duda, que estamos haciendo una nota de débito, ¿debería permitirte agregar más líneas?
- [15:05] No, lo único que me debería permitir es cambiar el precio.
- [15:09] De lo que ya existe, no agregar nada nuevo.
- [15:12] No te debería dejar modificar nada más.
- [15:15] Ah, ya sé, porque si te das cuenta parece el agregar línea ahí como opción.
- [15:18] Sí, también me deja modificar la cantidad.
- [15:21] Ya, ¿y la cantidad debería poder modificarse para más o no debería poder modificarse?
- [15:27] Mira, la cantidad podría llegar a modificarse, pero en nuestro caso siempre se mantiene.
- [15:35] Ya.
- [15:37] Sí.
- [15:43] Y acá sería emitir documento.
- [15:47] Exacto.
- [15:51] Y aquí tengo una duda, porque en cantidad de bultos no me trae la cantidad que yo tengo de la venta.
- [15:59] Sí, tienes razón, se me había dado cuenta.
- [16:02] Sí, entonces acá, mira, ¿no ves?
- [16:04] Emitir una nota de débito y dice nota de crédito.
- [16:08] Sí, de hecho arriba también dice nota de débito y ahí dice nota de crédito de exportación. Lo voy a revisar porque supuestamente lo habíamos corregido.
- [16:16] Sí, y ahí me hizo, claro, a mí me aumentó el monto y me hace referencia la nota de crédito. Y ahí es corregir monto.
- [16:26] Ya, sí, hay que revisarlo entonces porque todavía está cruzado.
- [16:30] Sí, y la cantidad, que siempre sea la misma cantidad del detalle.
- [16:34] ¿Qué tipo de bulto? ¿Ven antes que dijo que lo tenían uno?
- [16:43] No, el tipo de bulto es la caja de cartón, la cantidad, tiene que ser igual que la de arriba, la de acá, siempre.
- [16:52] Voy a revisarlo entonces el día de hoy, estos pequeños detallitos.
- [17:03] ¿Qué más teníamos que probar?
- [17:06] Eso con lo de ayer, porque ayer igual me puse a parametrizar más que a hacer pruebas, para poder hacer más pruebas más reales.
- [17:14] ¿Cómo te fue con la parametrización?
- [17:16] Me fue bien. De hecho ayer quedé en las bodegas, que ahora las voy a crear.
- [17:22] Ya.
- [17:23] Y hablando de los ítems de venta, quería ver la opción de también poder borrar lo que tenemos parametrizado y poder poner cajas de 5, cajas nectarines, como información real.
- [17:42] ¿Qué es lo que sería entonces lo que tenemos que borrar?
- [18:34] Creo que se alimenta del maestro de artículos, sí.
- [18:39] ¿De acá? Creo que esto fue lo que hicimos ayer.
- [18:42] Y eso no te aparece reflejado en el otro, ¿verdad?
- [18:47] No. No, pero me acuerdo que eso lo creamos.
- [18:58] No me acuerdo dónde.
- [19:02] Usamos overpacking, duplicación, devolución, movimiento, esto por bodega.
- [19:11] No, no tenemos ni bodega.
- [19:17] No, no me acuerdo dónde lo parametrizamos.
- [19:19] Ya, voy a averiguar dónde está la parametrización y a limpiar esa base de datos, pero te voy a ir validando por WhatsApp de dónde saco la información.
- [19:31] Ya.
- [19:33] Ya, entonces también tenemos que limpiar esto de la base de datos, ¿verdad?
- [19:41] Sí, y acá voy a ver el tema de la carga de proveedores.
- [19:47] Ya.
- [19:48] Aunque igual por ahora en 3DM y AlmaWeb hemos funcionado bien, porque así nos permite hacer la recepción y todo de una empresa a otra.
- [20:12] No sé si es que habrá alguna otra base de datos que sea conveniente que borremos, porque al menos lo que veo de proveedores, bastante poquito lo que teníamos.
- [20:33] No creo que no, porque acá, esto se va a alimentar de acá.
- [20:52] ¿Está en el modo AlmaWebKids?
- [21:13] Sí.
- [21:15] Acá las labores.
- [21:26] ¿Dónde están las labores?
- [21:27] Creo que están en parametrización, contratistas.
- [21:35] Aquí está parametrización, pero contratistas...
- [21:38] Perfecto, ya.
- [21:41] Esto igual habría que eliminarlo.
- [21:42] Ya.
- [21:43] Para que sea real.
- [21:44] Aquí.
- [21:44] Sí, sector final. Entonces acá debería estar...
- [21:50] Eso también, yo creo que deberíamos regularizar de que en la parametrización ponernos de acuerdo si es que los dejamos como, por ejemplo, contratistas, que agrupa como todo lo que tiene que ver con contratistas, con los demás, porque hay harto submenú de parametrización.
- [22:08] Sí, yo creo que aquí vamos a tener que ordenarlo un poquito.
- [22:10] Sí, sí, por último, por ejemplo, ese de contratista, el mes que diga solamente contratista, que sea un desplegable que te muestre todos los tabs de contratista, porque si necesitas buscar rápido, por ejemplo, actividades que lo tenemos ahí en la pantalla, va a haber siempre contratista solamente, o por ejemplo, si quieres buscar labores como ahora, en el menú solamente va a haber contratista. Quizás debería ser eso, el del menú de la izquierda, un desplegable.
- [22:32] Así como un submenú de parametrización.
- [22:35] Como está en Agrosoft, sí.
- [22:36] Sí, igual podríamos hacerlo así y agrupar más esto.
- [22:41] Sí, sí, sí, para que quede un poquitito más ordenadito.
- [22:44] Y lo que voy a hacer también, Mari, que me acabo de dar cuenta, es dejar un buscador ahí, en ese menú arribita.
- [22:50] Porque a mí también me pasa que después de tanto rato de dejar de ver un módulo, quiero ir a buscar algo de ese módulo y se me olvida y tengo que andar rebuscando harto, así que lo voy a dejar también un buscador ahí.
- [23:00] Ya.
- [23:07] Y eso, y bueno, y el tema de los usuarios, por lo que a mí también se ha ido...
- [23:10] Sí, mira, eso también te quería mostrar. Ese organigrama que está ahora se va construyendo en solo, o sea, tú no puedes venir acá como editarlo, la idea es así que no sé por qué se borró, que aquí tú puedes ponerle como un nombre a esa estructura que se va armando, pero se va armando como en los usuarios de yo a quién voy colocando de jefatura.
- [23:32] Ahora, en este caso como tenemos solamente estos usuarios que dejé de momento como con roles, te van a salir solamente como eso asignado y donde se va gestionando lo que vendría a ser las aprobaciones es en el menú que dice cadenas de aprobaciones, que está uno más bajito del organigrado.
- [23:50] Y este es el sistema antiguo donde se pueden generar cadenas y las cadenas se asignan a los roles.
- [23:59] Y por ejemplo, todos los usuarios que están dentro de ese rol van a heredar los siguientes labones de la cadena de aprobación.
- [24:07] Carlos, ¿podríamos eliminar los usuarios?
- [24:10] Sí, de hecho, si gustas, te podría dejar a ti, a Fran y a alguno de gerencia para que los vayan, si gustan, creando y probando todo el sistema de nuevo.
- [24:21] Mira, deja el mismo organigrama, al Agustín, a la Fran y a mí.
- [24:25] Ya.
- [24:27] Y una vez que ya empecemos con las pruebas del resto, empezamos a crear los usuarios con ellos.
- [24:31] Dale, genial. Mira, como estamos con el tema de que ahora se asigna por roles, los roles no los voy a eliminar,
- [24:36] y cuando ya tengamos como la parametrización de los usuarios, ahí vamos viendo si es que hace falta liberar alguno, agregar algún otro.
- [24:44] Ya, pero esto igual se puede editar.
- [24:46] Sí, está editable y eliminable, si te das cuenta. El único que no se puede eliminar es el de administrador.
- [24:50] Y lo último que me faltaría que revisáramos es un poquitito de la planilla que ahora va a compartir pantalla yo, que es más que nada como para que llegue a un acuerdo para acomodarnos las respuestas entre los dos mediante el Excel y así como tengamos la actualización de qué está haciendo el otro, por así decirlo.
- [25:17] Ya. Ayer hablé con Sergio. Ah. ¿Qué te contó? Algo así me contó por ahí. Hablé con Sergio y le dije dos veces Carlos. No, eso no me lo dijo. Y me decía Carlos, ah, perdón, Sergio. Y me decía, ¿qué pasa ahí? No, tiene ahí un poco de su medicina, así siempre me cambia el nombre.
- [25:41] ¡Ja, ja, ja, ja!
- [26:13] ¿Están corregidos? Yo este comentario tuyo no lo voy a mover para que vayamos viendo cuál era el error.
- [26:19] Y aquí voy dejando la corrección.
- [26:20] Entonces tú los que están en corregido moradito los podrías marcar como ok o como rechazado.
- [26:28] Entonces vamos dejando como actualizada esta planilla.
- [26:31] Y acá por ejemplo, no sé, pues yo me voy fijando igual en los comentarios.
- [26:35] Si por ejemplo hay uno que está, por ejemplo, corregido y el comentario de acá, o sea, perdón, hay uno que está rechazado y tiene un comentario corregido, yo lo voy a revisar igual.
- [26:45] No me fijo en este comentario que dejé yo porque esto es como una guía más que nada como para avisarte. Se revisó.
- [26:51] Ya.
- [26:53] Entonces ahí nos vamos actualizando. Ahora de los ajustes que vimos, los que me mandaste en el correo de la nota de crédito y débito, no lo he actualizado.
- [27:00] Ahora, como ya revisamos que todavía hay un pequeño cruce de las notas de crédito y débito, lo voy a dejar como rechazado, pero ahora en la mañanita, antes de ir a almuerzo, voy a dejar como encorregidos los que me falta actualizar.
- [27:12] Ya, Carlos, consulta.
- [27:14] Diga.
- [27:14] Por ejemplo, un ejemplo. Ya, reviso indicadores y me gusta cómo está, pero me gustaría que estuviera en otro lado. ¿Le pongo OK y después lo vamos viendo como en el orden?
- [27:25] Sí, mira, el orden, como aquí, esto si te das cuenta está estructurado con el orden antiguo acá.
- [27:30] Así que dejemos el cómo vamos a dejar configurado más o menos como al final.
- [27:35] Lo que sí voy a hacer es agregar el buscador para conveniencia de los dos,
- [27:39] pero el orden de los menús dejémoslo más o menos como una etapa final,
- [27:43] cuando ya tengamos como, ojalá como el 60, 70% más o menos del sistema,
- [27:49] o por ejemplo cuando estemos en pruebas dependientes ya de otra persona,
- [27:52] ahí nos dedicamos por último en una reunión a ver cómo vamos a organizar bien los menús y submenús.
- [27:59] Ya creo que quizá vamos a tener que igual copiar un poco lo de Agrosoft, que tiene la parametrización por módulos.
- [28:04] Sí, y sabés que yo igual creo eso mismo. De hecho, lo que estaba pensando, de que podríamos sí o sí tener toda la parametrización en el módulo de parametrización,
- [28:12] y adicionalmente tener duplicada la parametrización en sus módulos, más que nada esto pensando en que, por ejemplo, tú podrías tener un jefe que a lo mejor agregarle el módulo de parametrización,
- [28:23] Nunca lo va a ver, pero SII, por ejemplo, va a estar, si es por ejemplo el encargado de ver las órdenes de compra, él va a poder ver dentro del módulo de órdenes de compra la parametrización de estas como un espejo.
- [28:34] Claro.
- [28:35] Porque eso me suena como estaba en Agrosoft, que lo encuentro igual para el usuario que va a tener como diferente rol y no acceso a todo, lo encuentro más útil que tener como un submenú donde por ejemplo voy a tener dos o tres parametrizaciones, no me suena mucho.
- [28:49] Entonces, tener como la parametrización máster y dejar de todas formas como una página de espejo a los demás módulos de sus propias parametrizaciones. Así, por ejemplo, el administrador, fácil, se va a parametrizaciones y el jefe que no tiene acceso a parametrizaciones se va a su módulo.
- [29:06] Entonces yo creo que eso es como la forma, y también ordenar lo que te decía de que sean como desplegables dentro del menú, en parametrización sobre todo, de que por ejemplo sea por concepto de contratistas, compras, ventas, y que uno lo despliegue y vea las diferentes parametrizaciones que tenga para buscarla más rápido.
- [29:28] Sí, estaría bueno. Al final es como sacar un resumido de los módulos.
- [29:31] Sí, sí, tal cual. Y que sea accesible, es eso más que nada, porque ahora si te das cuenta, cuando, por ejemplo, el de contratistas, que viva solamente contratista en el menú, no te sirve como para saber qué es lo que tiene dentro.
- [29:43] Sí, yo pensé que era para agregar contratistas nomás.
- [29:46] Sí, sí.
- [29:47] Es que no es crédito.
- [29:48] Sí, sí. A mí, por ejemplo, no me pasa tanto porque he estado construyendo esto, pero lo que te decía, cuando pasamos como, por ejemplo, a un módulo que no lo revisamos en unas dos semanitas, quedo perdido total de dónde está cada menú, así que...
- [30:00] Ahí nos facilitamos harto la vida y yo creo que igual cuando pasemos al sistema final, alguien que tenga acceso a todo va a encontrar un problema y eso no va a poder encontrar dónde están los módulos.
- [30:09] Sí, es real.
- [30:11] Así que ahí voy a dejar primero el buscador y más adelante nos ponemos como de acuerdo en cómo vamos a dejar el enredo.
- [30:18] Ya, o sea, si yo veo la pestaña y estoy de acuerdo, lo pongo OK y después vemos dónde va a quedar.
- [30:22] Sí, sí, sí.
- [30:23] Ya.
- [30:24] Por último, ahí podríamos generar aquí un tab aparte de una nueva forma de ir ordenándole.
- [30:30] Cuando ya lo tengamos como estructurado bien, lo aplico.
- [30:32] O mira, ahí en el mismo exo, cuando le pongo OK, en observación le voy a poner revisar ubicación.
- [30:40] Ya, ya.
- [30:41] Para que sepamos que hay que cambiar.
- [30:43] Sí, genial, genial.
- [30:44] Ya.
- [30:46] Y eso es...
- [30:47] Igual ir avanzando en los OK, porque igual hay otras cosas que ya están listas.
- [30:51] Sí, más que nada esto igual...
- [30:54] Y nos sirve como para ir mostrando para las dos jefaturas de cómo va el estado.
- [30:58] Encontré que esta era la forma más resumida porque el Trello sirve como organización interna,
- [31:03] pero en este caso como el desarrollador principal lo estoy revisando yo,
- [31:07] y son poquitas cosas la verdad lo que pasa los demás chicos,
- [31:10] porque igual es harto lo que hay que tener en mente al momento de realizar la ejecución.
- [31:15] El Trello realmente no lo estoy ocupando y encuentro que esto es más práctico, más simple y más rápido.
- [31:20] Sí, está bueno.
- [31:21] ¡Gracias por ver el video!
- [31:54] ¡Gracias por ver este video!
- [32:24] Como por ejemplo, alguna, o sea, pues por ejemplo, haya algún error de que no te permita emitir DTE, que eso es como grave y no te podría permitir revisar los demás módulos, cositas así, avísanos más, nos vemos lo más rápido posible y lo salgamos del paso.
- [32:38] Y para la próxima semana...
- [32:44] ¿Podría ser el martes la reunión? Bueno, esto más que nada pensando en que igual hay que darle tiempo a la revisión a ustedes, así que yo creo que a lo mejor más que el martes sería mejor el miércoles.
- [32:57] Deja ver el calendario.
- [33:00] ¿Miércoles 30?
- [33:01] Sí.
- [33:05] ¿O usted, por ejemplo?
- [33:05] Ya, mira, podría ser. Sí, podría ser porque después yo creo que vamos a tener que tener reunión en la semana del 10.
- [33:12] Ya.
- [33:13] Del 11.
- [33:14] Sí, porque esa semana nos vamos a estar en cierre y nos va a tocar, como es, entre comillas, semana corta, nos va a tocar full cierre la otra semana, la semana del 4 al 8.
- [33:28] Esa se viene pesada.
- [33:31] Sí, esa se viene pesada.
- [33:33] Ya, mira, entonces dejémoslas para el 30, así les damos lo que resta de esta semanita en la próxima para que revisen el sistema.
- [33:42] Y, mira, ahí, de hecho, aprovechando como igual vamos a tener una semana de espacio, yo creo que en esa semanita de espacio igual voy a proponer un orden del menú.
- [33:56] Ya.
- [33:57] Como para adelantar un poco de tiempo y aprovechar esa semana.
- [34:00] ¿Te has metido a Agrosoft?
- [34:04] Sí, pero muy poquito, muy poquito para validar el tema de los códigos nomás me he metido.
- [34:08] Ah, ya.
- [34:08] Bueno, cuando tengas tiempo, ahí navega en Agrosoft, igual es amigable Agrosoft, si el tema es que es muy limitante.
- [34:20] Sí, sí, a mí me gusta, quizás no la vista que tiene el menú, pero el cómo está construido el menú lo encuentro súper fácil de ubicarse.
- [34:30] Sí, es amigable.
- [34:32] Sí, así que ahí lo voy a, quizás va a ser más tan ese mismo.
- [34:36] Ya.
- [34:36] Por último hay como una propuesta y si la pruebas la pasamos al sistema.
- [34:40] Ya, ya por Carlos, estamos en contacto entonces.
- [34:48] Ya pues chiquillas, nos estamos al habla, cualquier cosita grave me avisan nomás, y que tengan una muy buena tarde.
- [34:54] Ya.
- [34:55] Cuídense, chao chao.
- [34:57] Chao.
