# WhatsApp Mari 2026-12-22 (4 PTT)

Idioma: es (p=1.00)
Modelo: faster-whisper `large-v3` cuda float16 + VAD
Normalizacion: tools/transcript-lexico (grafias chilenas y nombres del ERP).
Audio: `docs/qa/entradas-mari-2026-12-22/`
Pendientes: [`docs/requerimientos/pendientes-cliente-2026-12-22.md`](../../requerimientos/pendientes-cliente-2026-12-22.md)

Si este texto y el audio chocan, gana el audio. Carlos no es fuente de verdad.

---

## PTT 12:21 (`mari-ptt-12-21-14.ogg`, ~57 s)

- [00:00] Ya, Carlos, ningún problema. Yo creo que me acomoda más en el área M y lo otro es que las desviaciones que te voy a mandar del módulo de venta de Comex es que, por ejemplo, yo emite la factura y al momento de emitir una nota de crédito o débito, al momento de seleccionar la factura, no me trae el producto automático y, adicional a eso, si yo emito una nota de crédito, se me emite una nota de crédito,
- [00:29] Pero en el documento del PDF me sale nota de débito.
- [00:33] Y viceversa, si invito una nota de débito, me sale en el documento nota de crédito.
- [00:38] Y lo otro es que el monto, aunque yo lo ingrese en dólar, me aparece en pesos.
- [00:43] Y al momento de seleccionar emitir una nota de crédito, muchas veces me pasó que la factura era por 68.000 dólares
- [00:51] y me traía 34.000, me traía la mitad. Entonces no sé por qué pasa eso.

Nota STT: "invito" = emito. "área M" queda como dijo Whisper (puede ser Comex / planilla).

---

## PTT 12:33 (`mari-ptt-12-33-57.ogg`, ~13 s)

- [00:00] Mira, sería ideal porque solamente en una familia tengo 179 insumos, en una familia, y son tres.

Hilo con 12:35 y 12:58 (carga masiva del maestro). El Excel `ASPxGridInsumos.xls` trae 173 filas de MATERIALES DE EMBALAJE (cerca de esos 179) y 5 familias en total.

---

## PTT 12:35 (`mari-ptt-12-35-08.ogg`, ~34 s)

- [00:00] Ya, y lo otro es que creé las familias y subfamilias en parametrización, pero, por ejemplo, lo hice con un código súper simple que era 1, 2 y 3, y después las subfamilias lo mismo, 1, 2, 3, 4, 5, 6 y 7, entonces estoy cachando que al momento de crear el artículo se me hace un código automático, pero no sé si en algún momento se me va a cruzar la información, o sea, en el sentido de que se me pise un código, no debería pasar, pero igual quedé con la duda porque como en familia y subfamilia no se me hace como un correlativo,
- [00:29] El código automático lo puse manual, entonces no sé si eso influye.

---

## PTT 12:58 (`mari-ptt-12-58-10.ogg`, ~38 s)

Ya usado el 22/12 para la carga en prod. No re-inventar. Informe: [`docs/qa/resultados/2026-12-22-carga-maestro-mari.md`](../../qa/resultados/2026-12-22-carga-maestro-mari.md).

- [00:00] Sí, ese es el maestro de artículos de ALM, pero igual yo lo estoy cargando en las dos empresas, en ALM y AlmaWeb. Todo lo que he creado, lo he cargado en ALM y AlmaWeb. Y la que he dejado diferente es Los Palos, porque esos son otros maestros de artículos.
- [00:13] Ah, y los otros... Carlos, tengo una duda, porque al momento de crear el insumo, me pregunta a la cuenta contable. Y la cuenta contable que yo selecciono, esa es la que se carga, que es Existencia Insumo.
- [00:27] Pero no es la misma cuenta contable que se mueve cuando yo hago el consumo de bodega, así que si igual lo podríamos ver.
