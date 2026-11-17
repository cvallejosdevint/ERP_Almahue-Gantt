# Devolucion, precio de guia y precio promedio - interpretaciones para evaluacion

## Cerrado (12/11/2026) - implementar / no reabrir

Fuente: WhatsApp MJ + decision operativa Carlos + contraste SII/competencia.

| Tema | Decision |
|---|---|
| Bodegas | Todas igual (Almahue y packing). Se elige 1..N bodegas al devolver. |
| Traspaso packing > Almahue | No. Se baja stock desde la bodega donde esta la existencia. |
| Documento | Guia DTE 52 IndTraslado 7 hacia el proveedor; **una guia por bodega de origen**. |
| Precio comercial | Guia de llegada (lookup) o digitado. |
| Stock / CPP | Baja cantidad; valorizacion interna al **costo promedio**; diferencia > **varianza** (no recalcular CPP con precio guia). |
| NC | Vincular NC compra (tipo 61) a la devolucion / guias emitidas. |
| Diferencia contable | MJ 05/11 `[02:08:12]` y 28/10 `[01:38:47]`: evitar el descalce **precio guia vs NC**, no un asiento de varianza. La guia 52 lleva precio comercial; el stock baja al CPP; la NC se vincula. `VARIANZA_DEVOLUCION` es rastro para el **cierre de bodega** (CU-03). **No** inventar cuenta ni comprobante hasta el listado de CU-65. |
| Emision multi-bodega | Una guia 52 por origen. Si falla una emision, se conservan las que ya salieron (GoSocket/SII); se revierte stock solo de las bodegas pendientes. |
| SQL local (12/11) | En local se aplico a mano `prisma/migrations/20261112120000_devolucion_proveedor_guia52/migration.sql`. **No** `migrate deploy` del historial vacio ni `resolve --applied` en masa. El proximo deploy explicito incluye **esta** migracion; no reconstruir `init`. |

Codigo: `/insumos/devoluciones-proveedor` + `DevolucionProveedor` / lineas + billing-gateway indTraslado 7.

---

**Proposito (resto del doc).** Historial de lecturas alternativas previas al cierre. Reune lo dicho en sala (28/10 y 05/11), el informe (#21 / #38) y formas de interpretar el dialogo.

**Fuentes primarias (ganan ante minuta):**
- `docs/reuniones/transcripciones/transcripcion-2026-10-28-reunion.md` `[01:37:45]` a `[01:41:13]` (y entorno)
- `docs/reuniones/transcripciones/transcripcion-2026-11-05-reunion.md` `[01:46:11]` a `[02:09:33]`
- Indice CU ya armado: CU-35, CU-55, CU-56 en `casos-de-uso.md`
- Informe unificado: **#21** (28/10) y **#38** (05/11)

**Quien habla (lectura operativa):**
- En 28/10 el bloque de bodega/promedio/devolucion suena a **MJ / operacion de insumos** (pide que la devolucion no salga al promedio).
- En 05/11 MJ cierra consumo a promedio y devolucion al precio de guia; Carlos pregunta y propone modelos (FIFO, tracking por guia, reserva, etc.).

---

## 1. Lo que la sala dice con poca ambiguedad

Estas afirmaciones aparecen de forma reiterada y no chocan entre si:

| # | Afirmacion | Evidencia |
|---|---|---|
| A1 | El **consumo** de bodega se valoriza a **precio promedio** (ponderado), no FIFO | 28/10 `[01:38:02]`-`[01:38:10]`; 05/11 `[01:58:28]`-`[01:58:46]`, `[02:06:18]` |
| A2 | El promedio sale de **cantidad + costo de lo recibido** (guias), no de editar a mano el maestro | 05/11 `[01:51:42]`-`[01:53:24]` |
| A3 | El promedio del mes **incluye stock anterior** | 05/11 `[01:58:56]` |
| A4 | Un mes ya consumido **no se reescribe** si al mes siguiente cambia el promedio | 05/11 `[01:46:11]`-`[01:46:17]`, `[01:51:08]` |
| A5 | La **devolucion a proveedor** no debe salir al promedio; debe usar el **precio de la guia (o factura) de origen** | 28/10 `[01:38:17]`-`[01:38:42]`; 05/11 `[01:59:22]`, `[02:03:40]`-`[02:03:51]`, `[02:08:12]` |
| A6 | Motivo de negocio: calzar con la **nota de credito del proveedor**; si no, diferencia contable | 05/11 `[02:08:12]`-`[02:08:31]`; 28/10 `[01:38:47]`-`[01:39:14]` |
| A7 | Al devolver se **busca/selecciona la guia** para traer el precio | 28/10 `[01:41:02]`-`[01:41:13]`; 05/11 `[02:07:46]` |
| A8 | Alternativa nombrada: **poder digitar** el precio si hace falta | 05/11 `[02:03:45]` |
| A9 | La devolucion es un **documento nuevo**; la guia de llegada **no se rebaja** | 05/11 `[02:04:12]`-`[02:04:26]`, `[02:07:59]` |
| A10 | Se puede devolver aunque esas unidades **ya se hayan consumido** (la guia no guarda "cupo" de existencia) | 05/11 `[02:07:28]`-`[02:08:03]` |
| A11 | El packing / consumo **no elige guia**; solo ve stock y promedio | 05/11 `[02:03:17]`-`[02:03:28]`, `[02:05:10]`-`[02:05:34]` |

En el informe:
- **#21** mezcla A5 + A9 en una sola fila ("precio exacto de la guia… sin rebajar stock fisico original").
- **#38** cubre A1-A4 (consumo a promedio del mes, sin FIFO por guia).

---

## 2. Dos mundos que la sala separa (y a veces mezcla en el habla)

```
INGRESO (guia recibida)
  -> trae cantidad + precio unitario
  -> alimenta stock y el promedio de bodega

CONSUMO (orden aplicacion / receta / cierre)
  -> resta cantidad del stock agregado
  -> valoriza al PROMEDIO del mes
  -> NO elige guia

DEVOLUCION A PROVEEDOR
  -> documento NUEVO de salida
  -> valoriza al PRECIO DE LA GUIA (lookup) o digitado
  -> NO rebaja el "lote" de esa guia
  -> baja existencia de bodega (producto), no el tracking de la guia
```

La confusion tipica en la transcripcion: a veces dicen "sacarlo de la guia" (28/10) y luego aclaran que **no** quieren rebajar la guia, solo **pescar el precio** (05/11).

---

## 3. Interpretaciones alternativas (para marcar)

Cada bloque es una lectura posible. Marcar **Aceptar / Rechazar / Parcial** y notas.

### I1 - Lectura canonica del plan actual (CU-35 + CU-55 + CU-56)

**Que dice.** Consumo = promedio del mes. Devolucion = precio de guia/factura via lookup. Documento nuevo. Guia origen sin cambio de cantidad. Stock de bodega baja por el documento de devolucion (existencia fisica), no por un "saldo de guia".

**A favor.** Cuadra A1-A11. Es lo que quedo escrito en CU-35/55/56.

**En contra / riesgo.** En 28/10 suena mas a "sacar stock de esa guia/factura" (I2). El informe #21 habla de "sin rebajar stock fisico original" - ambiguo: ¿stock de la guia o stock de bodega?

**Evaluacion Carlos:** [ ]

---

### I2 - Devolucion como salida FIFO/lote contra la guia (lectura literal del 28/10)

**Que dice.** Al devolver se selecciona la guia y se **descuenta de ese lote**. El precio sale de ese lote porque el lote existe.

**A favor.** 28/10 `[01:38:37]` "stock especifico de una factura o guia"; `[01:41:13]` "productos especificos de la guia".

**En contra.** 05/11 la desmonta: no rebajar la guia `[02:07:59]`; se puede devolver sin que esa guia tenga existencia `[02:07:28]`; consumo no amarra guia `[02:05:34]`.

**Evaluacion Carlos:** [ ]

---

### I3 - Guia solo como catalogo de precios (lookup puro)

**Que dice.** La guia es un **maestro de precios de llegada**. La devolucion pide: producto + cantidad + (opcional) guia para precio. Si no hay guia, digitar precio. La existencia baja del stock agregado de bodega.

**A favor.** 05/11 `[02:03:45]` "precio de la guia, o poder digitarlo"; `[02:07:46]` buscar guia "para que me traiga el precio"; `[02:07:17]` "del producto".

**En contra.** Pierde la idea de 28/10 de "siempre son productos especificos de la guia" si se permite devolver sin vinculo documental fuerte.

**Evaluacion Carlos:** [ ]

---

### I4 - Tracking por guia informativo + promedio operativo (hibrido)

**Que dice.** Se guarda cada ingreso por guia (cantidad, precio, existencia "informativa"). El consumo usa solo promedio. La devolucion usa el precio de una guia elegida. La "existencia por guia" es **solo informativa** (o se actualiza al consumir, pero el consumo no obliga a elegir guia).

**A favor.** 05/11 `[01:59:10]`, `[02:00:00]` tracking; `[02:05:39]` "la guia solamente… para la devolucion".

**Tension interna.** Carlos propone contador antes/despues y reserva por guia `[02:00:45]`-`[02:02:41]`; MJ responde que eso complica el consumo y que packing no elige guia `[02:03:03]`-`[02:03:28]`. Queda abierto **cuanto tracking** se construye.

**Subvariantes:**
- **I4a** Tracking minimo: guardar precio de llegada por guia; sin saldo por guia.
- **I4b** Tracking con saldo por guia (informativo); consumo no lo toca; devolucion tampoco lo exige.
- **I4c** Tracking con saldo por guia que **si** se mueve al consumir (FIFO oculto) pero la UI de consumo no lo muestra. (Cercano a I2 por detras.)

**Evaluacion Carlos:** [ ] I4a / [ ] I4b / [ ] I4c / [ ] ninguna

---

### I5 - "Sin rebajar stock fisico original" = no bajar bodega al devolver

**Que dice.** Lectura extrema del texto del #21: la devolucion **no mueve stock de bodega**, solo genera documento/valorizacion.

**A favor.** Frase literal del informe.

**En contra.** Opera mal: devolver mercaderia sin bajar existencia deja stock fantasma. 05/11 habla de documento de salida y de "existencia que hay" `[02:07:41]`. Lo que no se rebaja es el **saldo de la guia de origen**, no el stock de bodega.

**Evaluacion Carlos:** [ ] (recomendacion del documento: **rechazar** salvo que indiques lo contrario)

---

### I6 - Devolucion al cliente vs devolucion al proveedor

**Que dice.** En 05/11 aparece "devoluciones al cliente" `[01:59:22]` y luego "devolucion al cliente… con mi guia hacia el proveedor" `[02:07:17]`. Posibles lecturas:
- **I6a** Slip verbal: siempre fue proveedor (NC del proveedor).
- **I6b** Hay dos flujos: devolucion de cliente (entrada) y devolucion a proveedor (salida).
- **I6c** Flujo unico mal nombrado: salen con guia propia hacia el proveedor.

**A favor de I6a/I6c.** Todo el motivo es NC del proveedor y precio de llegada `[02:08:12]`. 28/10 dice "devolucion a proveedor" `[01:38:17]`.

**Evaluacion Carlos:** [ ]

---

### I7 - Precio de guia vs precio de factura

**Que dice.** 28/10 nombra "factura o guia" `[01:38:37]`. CU-35 admite ambos. 05/11 habla casi solo de guia.

**Subvariantes:**
- **I7a** Preferir guia; factura solo si no hay guia.
- **I7b** Usuario elige guia o factura indistinto.
- **I7c** Solo guia (la factura es otro mundo / libro compras).

**Evaluacion Carlos:** [ ]

---

### I8 - Digitar precio: escape o camino normal

**Que dice.** `[02:03:45]` permite digitar.

- **I8a** Escape si no hay guia.
- **I8b** Siempre editable (la guia solo sugiere).
- **I8c** Solo lectura desde guia; digitar fuera de alcance (ignorar la frase).

**Evaluacion Carlos:** [ ]

---

### I9 - Recalculo del promedio al devolver

**Que dice.** 28/10: hoy al devolver al promedio, el promedio se recalcula mal `[01:39:16]`-`[01:39:39]`.

- **I9a** Al devolver al precio de guia, el stock baja a cantidad*precio_guia y el promedio se recalcula con costo real (consistente).
- **I9b** La devolucion baja cantidad al promedio de bodega en cantidad, pero el asiento/valorizacion usa precio guia (doble criterio: peligroso).
- **I9c** No tocar promedio hasta el cierre de mes.

**Evaluacion Carlos:** [ ]

---

### I10 - FIFO "de atras para adelante" que Carlos propone y MJ cierra

**Que dice.** Carlos pregunta consumo de mas antigua a mas nueva `[02:05:55]`-`[02:06:05]`. MJ cierra: consumo a producto + promedio, sin saber cual guia `[02:06:18]`.

- **I10a** FIFO descartado para consumo (gana MJ / #38).
- **I10b** FIFO solo interno para tracking, invisible en UI.
- **I10c** FIFO queda pendiente (no cerrado).

**Evaluacion Carlos:** [ ]

---

### I11 - Devolucion exige stock disponible en bodega

**Que dice.**
- **I11a** Si (no se puede devolver mas que el stock actual del producto).
- **I11b** No (se puede devolver "en papel" aunque stock 0; solo importa el precio) - tension con `[02:07:41]` "existencia que hay".
- **I11c** Soft warning si stock insuficiente.

**Evaluacion Carlos:** [ ]

---

### I12 - Documento de salida: guia propia vs movimiento de bodega

**Que dice.** MJ `[02:09:07]`: "voy a ingresar una guia de despacho nuestra para hacer la salida de bodega".

- **I12a** La devolucion **emite guia DTE 52** (salida) hacia el proveedor.
- **I12b** Es un **movimiento de bodega** tipo devolucion; la guia 52 es opcional/posterior.
- **I12c** Ambos: movimiento + guia 52 enlazados.

**Evaluacion Carlos:** [ ]

---

## 4. Tensiones / contradicciones utiles (no son errores de audio)

| Tension | Lado A | Lado B | Por que importa |
|---|---|---|---|
| T1 | 28/10: sacar stock de esa guia | 05/11: no rebajar la guia | Define I1 vs I2 |
| T2 | Tracking con existencia por guia | Consumo sin elegir guia | Define I4a/b/c |
| T3 | "devolucion al cliente" | NC del proveedor / guia hacia proveedor | Define I6 |
| T4 | #21 "sin rebajar stock fisico original" | Baja existencia de bodega al devolver | Define I5 vs I1 |
| T5 | Digitar precio | Precio siempre de documento | Define I8 |
| T6 | Carlos propone FIFO/reserva por guia | MJ cierra promedio simple | Define I10 |

---

## 5. Matriz de decision compacta (marcar una fila por tema)

| Tema | Opcion corta | Tu marca |
|---|---|---|
| Consumo | Promedio del mes, sin FIFO UI (#38 / I10a) | [ ] |
| Devolucion precio | Lookup guia (o factura) / digitar (I3+I8?) | [ ] |
| Saldo de guia al devolver | No se rebaja (I1 / CU-56) | [ ] |
| Stock bodega al devolver | Si baja (rechazar I5) | [ ] |
| Tracking por guia | Minimo precios (I4a) / con saldo info (I4b) / FIFO oculto (I4c) | [ ] |
| Documento | Movimiento / Guia 52 / ambos (I12) | [ ] |
| Contraparte | Solo proveedor (I6a/c) | [ ] |
| Origen precio | Guia preferente + factura (I7?) | [ ] |
| Promedio tras devolucion | Recalculo consistente (I9a?) | [ ] |
| Stock insuficiente | Bloqueo / warning / permitir (I11) | [ ] |

---

## 6. Escenarios de prueba mental (para validar la marca)

Usar el ejemplo de sala: 10 a $1.000 + 10 a $1.200 = promedio $1.100.

1. Consumo de 5 unidades en el mes: costo esperado **5 x 1.100**.
2. Devolucion de 3 unidades eligiendo la guia de $1.200: valorizacion **3 x 1.200** (no 1.100).
3. Si ya se consumieron las 10 de la guia de $1.000: ¿se puede igual devolver 2 "como si" fueran de esa guia solo por el precio? (I1/I4a dicen que si en precio; I2 dice que no.)
4. NC proveedor a $1.200 vs devolucion a $1.100: escenario que MJ quiere evitar.

---

## 7. Relacion con el informe y los PDF de guia del 05/11

Los PDF de guia de despacho (Conagus recibida / Aquagro emitida) alimentan sobre todo **#1** (campos de ingreso) y el tracking de precios de llegada. Para devolucion:
- Una guia **recibida** tipica es el documento que se busca en el lookup de precio (#21).
- Una guia **emitida** propia puede ser el documento de salida de la devolucion (I12a), si esa es la lectura que gana.

No mezclar: los PDF no cierran solos el #21; cierran el shape del documento. El #21 se cierra con las marcas de la seccion 5.

---

## 8. Propuesta neutral de "lectura operativa" (solo para discutir)

Si hubiera que proponer una linea por defecto **antes** de tu marca (criterio terreno, sin sobre-ingenieria):

1. Consumo = promedio del mes (#38). Sin FIFO en pantalla.
2. Devolucion = movimiento/documento nuevo a proveedor.
3. Precio = de guia seleccionada (o factura), editable si falta documento.
4. No rebajar saldo de guia; si bajar stock de bodega del producto.
5. Tracking: guardar precio de llegada por guia; **no** obligar saldo por guia en v1.
6. Emitir guia 52 de salida: **decidir aparte** (I12) - no asumirlo en el mismo paquete que el precio.

Esto es I1 + I3 + I4a + I8a, con I12 abierto.

---

## 9. Preguntas abiertas (responder en una linea)

1. ¿La devolucion baja stock de bodega siempre?
2. ¿La guia de origen puede quedar en 0 y aun asi usarse solo por precio?
3. ¿Factura de compra es origen de precio valido igual que la guia?
4. ¿Se digita precio libremente o solo sin documento?
5. ¿La salida de devolucion es guia DTE 52, movimiento, o ambos?
6. ¿Hace falta pantalla de "existencia por guia" o basta el precio guardado en la guia?
7. ¿"Devolucion al cliente" en la transcripcion se ignora como slip?

---

*Documento generado para evaluacion humana. No implementar contra este archivo hasta que Carlos marque las secciones 3 y 5.*
