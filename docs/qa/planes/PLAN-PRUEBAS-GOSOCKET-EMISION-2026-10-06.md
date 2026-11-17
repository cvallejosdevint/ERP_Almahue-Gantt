# Plan de pruebas

Emisión de documentos tributarios electrónicos

Holding Almahue
Ambiente QA GoSocket
Noviembre 2026

Cada caso de este plan ya se ejecutó. Queda escrito qué se envió, qué se esperaba ver y qué respondió el SII. El folio es el que asignó el CAF. El mismo número se repite entre tipos y entre sociedades: el caso indica el tipo junto con el folio.

Salvo que el caso diga otra cosa, emite ALMAHUE EXPORT SPA, RUT 77.032.638-9, resolución N° 0 del 11-10-2024. ALM es ALM SERVICES SPA, RUT 77.032.639-7, resolución N° 0 del 14-02-2020.

## Objetivo

Dejar en el QA tres o cuatro documentos de cada tipo, distintos entre sí, y registrar si salen aceptados, con reparo o rechazados.

## Alcance

Factura afecta (33), factura exenta (34), guía de despacho (52), nota de débito (56), nota de crédito (61), factura de exportación (110) y notas de exportación (111 y 112).

## Ambiente

| | ALMAHUE EXPORT SPA | ALM SERVICES SPA |
|---|---|---|
| RUT | 77.032.638-9 | 77.032.639-7 |
| Resolución | N° 0, 11-10-2024 | N° 0, 14-02-2020 |

Las facturas de exportación del 17/11/2026 usan el dólar observado de ese día, 999,10 pesos por dólar.

## Cómo se lee un caso

El título trae el estado: Aceptado o Rechazado.

Datos enviados: la primera tabla es la carátula (emisor, receptor, fecha, forma de pago, totales y, si corresponde, referencia, traslado o aduana). La segunda es el detalle de ítems.

Resultado esperado: el documento queda del tipo indicado, con esas mismas partes y montos, y el SII lo acepta.

Resultado obtenido: folio, identificador de GoSocket, estado consultado el 17/11/2026 y el texto que devolvió el portal. Aceptado es la respuesta favorable del SII. Rechazado es la respuesta desfavorable. En esta corrida no hubo un reparo separado del rechazo.

## Factura afecta (33)

### 33-1. Folio 94. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Importadora Pacific Fruit SpA |
| RUT receptor | 76.210.101-7 |
| Dirección | Av. Apoquindo 4501, Las Condes, Santiago |
| Fecha | 15/03/2026 |
| Forma de pago | Crédito |
| Referencia | Sin referencia |
| Neto | 3.800.400 |
| IVA | 722.000 |
| Total | 4.522.400 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1.200 | 3.167 | 3.800.400 |

Esperado. Tipo 33. Receptor, ítem y totales iguales a lo enviado. Sin referencia.

Obtenido. Aceptado. GID 25053e95-416f-0ec3-9b3c-786b384acf66.

### 33-2. Folio 93. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Importadora Pacific Fruit SpA |
| Fecha | 21/10/2026 |
| Forma de pago | No informada |
| Referencia | Sin referencia |
| Neto | 46.500 |
| IVA | 8.835 |
| Total | 55.335 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| 0001 | Pallets | 1 | 46.500 | 46.500 |

Esperado. Tipo 33. Un ítem y totales iguales a lo enviado.

Obtenido. Aceptado. GID 55e6dc9a-32c7-7cad-287e-3a740995452e.

### 33-3. Folio 66. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALM SERVICES SPA |
| Receptor | ALMAHUE EXPORT SPA |
| RUT receptor | 77.032.638-9 |
| Giro receptor | Exportacion agricola |
| Dirección | Camino Almahue s/n, San Vicente |
| Fecha | 21/10/2026 |
| Forma de pago | Crédito |
| Tipo referencia | 801 |
| Folio referencia | OC-2026-0006 |
| Fecha referencia | 21/10/2026 |
| Glosa | Factura insumos parcial 1/2 |
| Neto | 40.000 |
| IVA | 7.600 |
| Total | 47.600 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| SV-PALLET-UN | Pallet logistico reutilizable | 4 | 10.000 | 40.000 |

Esperado. Tipo 33. La carátula es la de ALM. La orden de compra aparece con tipo, folio y fecha. Totales iguales a lo enviado.

Obtenido. Aceptado. GID 49c06e11-ba12-1abc-f8dd-a8f5762951b0.

### 33-4. Folio 65. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALM SERVICES SPA |
| Receptor | ALMAHUE EXPORT SPA |
| RUT receptor | 77.032.638-9 |
| Giro receptor | Exportacion agricola |
| Dirección | Camino Almahue s/n, San Vicente |
| Fecha | 21/10/2026 |
| Forma de pago | Crédito |
| Referencia | Sin referencia |
| Neto | 9.500 |
| IVA | 1.805 |
| Total | 11.305 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| SV-PALLET-UN | Pallet logistico reutilizable | 1 | 9.500 | 9.500 |

Esperado. Tipo 33. Carátula de ALM, con la resolución del 14-02-2020. Totales iguales a lo enviado.

Obtenido. Aceptado. GID 06d57d46-e40a-7132-2627-0a9bc850de2e.

### 33-5. Folio 95. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | ALM SERVICES SPA |
| RUT receptor | 77.032.639-7 |
| Giro receptor | Venta de insumos de bodega |
| Dirección | Rengo 15232, Rengo |
| Fecha | 17/11/2026 |
| Forma de pago | Contado |
| Referencia | Sin referencia |
| Neto | 1.850 |
| IVA | 352 |
| Total | 2.202 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 | 1.850 |

Esperado. Tipo 33, contado, un ítem y totales iguales a lo enviado.

Obtenido. Aceptado. GID bb3a8b7c-684d-38e8-15e3-a1231caa0260. Sobre esta factura se emitieron los casos 56-2, 56-3 y 61-3.

## Factura exenta (34)

### 34-1. Folio 51. Rechazado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALM SERVICES SPA |
| Receptor | ALMAHUE EXPORT SPA |
| Dirección | Camino Almahue s/n, San Vicente |
| Fecha | 12/10/2026 |
| Forma de pago | Crédito |
| Indicador | Exento |
| Referencia | Sin referencia |
| Neto | 500.000 |
| IVA | 0 |
| Total | 500.000 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| SV-PALLET-UN | Pallet logistico reutilizable. Servicio. | 1 | 500.000 | 500.000 |

Esperado. Tipo 34. Monto exento 500.000, sin IVA, aceptado.

Obtenido. Rechazado. GID 832ec044-487d-034d-e2d7-7c736d03a065. El SII respondió que el monto neto no debe informarse (HED-3-224 y HED-3-852), que el IVA 0 no cuadra con la tasa por el neto (HED-2-230: 0 contra 95.000) y que el total no cuadra con los parciales (HED-2-260).

### 34-2. Folio 52. Rechazado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALM SERVICES SPA |
| Receptor | ALMAHUE EXPORT SPA |
| Dirección | Camino Almahue s/n, San Vicente |
| Fecha | 12/10/2026 |
| Forma de pago | Crédito |
| Indicador | Exento |
| Tipo referencia | 801 |
| Folio referencia | OC-2026-0017 |
| Neto | 500.000 |
| IVA | 0 |
| Total | 500.000 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| SV-PALLET-UN | Pallet logistico reutilizable. Servicio. | 1 | 500.000 | 500.000 |

Esperado. Tipo 34, sin IVA, con la referencia visible, aceptado.

Obtenido. Rechazado. GID c2f2cf3b-a138-e629-a0e0-56529a62aafd. Mismo motivo que 34-1.

### 34-3. Folio 1. Rechazado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | ALM SERVICES SPA |
| Dirección | Rengo 15232, Rengo |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Indicador | Exento |
| Referencia | Sin referencia |
| Neto | 1.850 |
| IVA | 0 |
| Total | 1.850 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 | 1.850 |

Esperado. Tipo 34. Monto exento 1.850, sin IVA, aceptado.

Obtenido. Rechazado. GID 03189683-e06b-91f5-22e5-8db6f2c3ce45. Mismo motivo: monto neto informado, IVA 0 contra 352, total que no cuadra.

## Guía de despacho (52)

### 52-1. Folio 57. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALM SERVICES SPA |
| Receptor | ALMAHUE EXPORT SPA |
| Dirección | Camino Almahue s/n, San Vicente |
| Fecha | 21/10/2026 |
| Forma de pago | Crédito |
| Traslado | 1, operación constituye venta |
| Destino | Fundo El Carmen 120, Rancagua |
| Transportista | 76.888.901-5 |
| Chofer | 12.345.678-5, Juan Perez |
| Patente | ABCD12 |
| Carro | XY9901 |
| Salida | 21/10/2026, 08:30 |
| Llegada | 21/10/2026 |
| Neto | 9.500 |
| IVA | 1.805 |
| Total | 11.305 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| SV-PALLET-UN | Pallet logistico reutilizable | 1 | 9.500 | 9.500 |

Esperado. Tipo 52. IndTraslado 1, destino, transportista, chofer, patentes y fechas iguales a lo enviado.

Obtenido. Aceptado. GID 8925a987-19a7-99ba-e481-4a6115f35f40.

### 52-2. Folio 55. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Importadora Pacific Fruit SpA |
| Dirección | Av. Apoquindo 4501, Las Condes, Santiago |
| Fecha | 15/03/2026 |
| Traslado | 2, ventas por efectuar |
| Destino | Av. Apoquindo 4501, Las Condes, Santiago |
| Transportista | 76.111.111-1 |
| Chofer | 12.345.678-5, Chofer QA MAR26 |
| Patente | AABB12 |
| Salida | 15/03/2026, 09:00 |
| Llegada | 15/03/2026, 09:00 |
| Neto | 1 |
| IVA | 0 |
| Total | 1 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| | Despacho cereza export MAR26. Servicio. | 1 | 1 | 1 |

Esperado. Tipo 52. IndTraslado 2 y los datos de traslado iguales a lo enviado.

Obtenido. Aceptado. GID b4ffb40d-df26-3d8a-e9c2-e442e5915eb2.

### 52-3. Folio 54. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | ALM SERVICES SPA |
| RUT receptor | 77.032.639-7 |
| Giro receptor | Venta de insumos de bodega |
| Dirección | Rengo 15232, Rengo |
| Ciudad | Región del Libertado |
| Fecha | 16/10/2026 |
| Forma de pago | Crédito |
| Traslado | 6, otros traslados no venta |
| Destino | Camino Almahue s/n Frigorifico, Rengo |
| Transportista | 77.032.638-9 |
| Chofer | 12.345.678-5, Juan Perez |
| Patente | ABCD12 |
| Salida | 16/10/2026, 08:00 |
| Llegada | 16/10/2026, 08:00 |
| Neto | 100.000 |
| IVA | 19.000 |
| Total | 119.000 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| 0001 | Pallets | 10 | 10.000 | 100.000 |

Esperado. Tipo 52. IndTraslado 6 y los datos de traslado iguales a lo enviado.

Obtenido. Aceptado. GID d1fbadcc-3b4f-5f18-c062-ea7be34087c3.

### 52-4. Folio 56. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | ALM SERVICES SPA |
| Dirección | Rengo 15232, Rengo |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Traslado | 5, traslados internos |
| Destino | Bodega Santiago, Santiago |
| Transportista | 76.888.901-5 |
| Chofer | 12.345.678-5, Juan Perez |
| Patente | ABCD12 |
| Carro | XY9901 |
| Salida | 17/11/2026, 08:30 |
| Llegada | 17/11/2026, 08:30 |
| Glosa | Traslado entre bodegas del emisor |
| Neto | 1.850 |
| IVA | 352 |
| Total | 2.202 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 | 1.850 |

Esperado. Tipo 52. IndTraslado 5, destino de bodega y patentes iguales a lo enviado.

Obtenido. Aceptado. GID 8908f7aa-b017-427b-480a-b508be94521d.

## Nota de débito (56)

### 56-1. Folio 52. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Importadora Pacific Fruit SpA |
| Dirección | Av. Apoquindo 4501, Las Condes, Santiago |
| Fecha | 15/03/2026 |
| Forma de pago | Crédito |
| Código referencia | 3, corrige montos |
| Tipo referencia | 33 |
| Folio referencia | 94 |
| Fecha referencia | 15/03/2026 |
| Neto | 95.000 |
| IVA | 18.050 |
| Total | 113.050 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 95.000 | 95.000 |

Esperado. Tipo 56. Referencia tipo 33, folio 94, código 3, montos iguales a lo enviado.

Obtenido. Aceptado. GID 1d94a1e1-90ad-0856-5e00-2aa61137885a.

### 56-2. Folio 53. Rechazado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | ALM SERVICES SPA |
| Dirección | Rengo 15232, Rengo |
| Fecha | 17/11/2026 |
| Forma de pago | Contado |
| Código referencia | 2, corrige la glosa |
| Tipo referencia | 33 |
| Folio referencia | 95 |
| Fecha referencia | 17/11/2026 |
| Glosa | Corrige la glosa. Montos iguales a la factura. |
| Neto | 1.850 |
| IVA | 352 |
| Total | 2.202 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 | 1.850 |

Esperado. Tipo 56. Código 2, montos iguales a la factura 95, glosa una sola vez.

Obtenido. Rechazado. GID c99af2e7-0055-9f35-17bc-1bb340061d6b. Texto devuelto: Recibido por el Sii, TrackId 264179630.

### 56-3. Folio 54. Rechazado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | ALM SERVICES SPA |
| Dirección | Rengo 15232, Rengo |
| Fecha | 17/11/2026 |
| Forma de pago | Contado |
| Código referencia | 1, anula |
| Tipo referencia | 33 |
| Folio referencia | 95 |
| Fecha referencia | 17/11/2026 |
| Glosa | Anula la factura. |
| Neto | 1.850 |
| IVA | 352 |
| Total | 2.202 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 | 1.850 |

Esperado. Tipo 56. Código 1, referencia a la 95, montos iguales a la factura.

Obtenido. Rechazado. GID 0c031119-746c-ccb6-5495-0fed4bca246c. Texto devuelto: Recibido por el Sii, TrackId 264179628.

## Nota de crédito (61)

### 61-1. Folio 51. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALM SERVICES SPA |
| Receptor | ALMAHUE EXPORT SPA |
| Dirección | Camino Almahue s/n, San Vicente |
| Fecha | 12/10/2026 |
| Forma de pago | Crédito |
| Código referencia | 1, anula |
| Tipo referencia | 33 |
| Folio referencia | 71 |
| Fecha referencia | 02/11/2026 |
| Neto | 12.500.000 |
| IVA | 2.375.000 |
| Total | 14.875.000 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| SV-PALLET-UN | Pallet logistico reutilizable. Servicio. | 1 | 12.500.000 | 12.500.000 |

Esperado. Tipo 61. Código 1, referencia a la factura 71, montos iguales a lo enviado.

Obtenido. Aceptado. GID c6e2a763-bd27-a17b-e5eb-ec6a6ec007b4.

### 61-2. Folio 60. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Importadora Pacific Fruit SpA |
| Dirección | Av. Apoquindo 4501, Las Condes, Santiago |
| Fecha | 15/03/2026 |
| Forma de pago | Crédito |
| Código referencia | 3, corrige montos |
| Tipo referencia | 33 |
| Folio referencia | 94 |
| Fecha referencia | 15/03/2026 |
| Neto | 380.000 |
| IVA | 72.200 |
| Total | 452.200 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 380.000 | 380.000 |

Esperado. Tipo 61. Código 3. El total no pasa el de la factura 94.

Obtenido. Aceptado. GID 0afca29b-5daa-7cb6-8a31-ad288274486e.

### 61-3. Folio 61. Rechazado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | ALM SERVICES SPA |
| Dirección | Rengo 15232, Rengo |
| Fecha | 17/11/2026 |
| Forma de pago | Contado |
| Código referencia | 2, corrige la glosa |
| Tipo referencia | 33 |
| Folio referencia | 95 |
| Fecha referencia | 17/11/2026 |
| Glosa | Corrige la glosa. Montos iguales a la factura. |
| Neto | 1.850 |
| IVA | 352 |
| Total | 2.202 |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| | Cereza export caja 5 kg. Servicio. | 1 | 1.850 | 1.850 |

Esperado. Tipo 61. Código 2, montos iguales a la factura 95.

Obtenido. Rechazado. GID 823f7460-150b-ddf0-df0e-40355c496417. Texto devuelto: Recibido por el Sii, TrackId 264179624.

## Factura de exportación (110)

### 110-1. Folio 74. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 1, marítima |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 1 |
| Marca | - |
| Neto | 1.850 USD |
| IVA | 0 |
| Total | 1.850 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 USD | 1.850 USD |

Esperado. Tipo 110, sin IVA. País, vía, cláusula, puertos, bulto, dólar, tipo de cambio y el equivalente en pesos iguales a lo enviado.

Obtenido. Aceptado. GID 6e265f26-1771-c753-d48a-e7797139c1db.

### 110-2. Folio 75. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 4, aérea |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 1 |
| Marca | - |
| Neto | 1.850 USD |
| IVA | 0 |
| Total | 1.850 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 USD | 1.850 USD |

Esperado. Tipo 110. El código de vía es 4. El resto igual a 110-1.

Obtenido. Aceptado. GID 84dda4dd-c08e-f235-bbbf-6d42b3b01b0e.

### 110-3. Folio 76. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 1, marítima |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 5 |
| Marca | - |
| Neto | 9.250 USD |
| IVA | 0 |
| Total | 9.250 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 2 | 1.850 USD | 3.700 USD |
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 3 | 1.850 USD | 5.550 USD |

Esperado. Tipo 110. Dos líneas y cantidad de bultos 5.

Obtenido. Aceptado. GID 428bc7d8-5eee-e575-de74-2e63745f6871.

## Nota de débito de exportación (111)

### 111-1. Folio 55. Rechazado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Código referencia | 1, anula |
| Tipo referencia | 110 |
| Folio referencia | 76 |
| Fecha referencia | 17/11/2026 |
| Glosa | Anula la factura de exportación. |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 1, marítima |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 1 |
| Marca | - |
| Neto | 9.250 USD |
| IVA | 0 |
| Total | 9.250 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 5 | 1.850 USD | 9.250 USD |

Esperado. Tipo 111. Código 1, referencia a la 76, monto 9.250 USD.

Obtenido. Rechazado. GID 81d38273-9712-28ba-55b3-25ef69b60262. Texto devuelto: Recibido por el Sii, TrackId 264179688.

### 111-2. Folio 53. Rechazado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Código referencia | 2, corrige la glosa |
| Tipo referencia | 110 |
| Folio referencia | 74 |
| Fecha referencia | 17/11/2026 |
| Glosa | Corrige la glosa. Montos iguales a la factura. |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 1, marítima |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 1 |
| Marca | - |
| Neto | 1.850 USD |
| IVA | 0 |
| Total | 1.850 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 USD | 1.850 USD |

Esperado. Tipo 111. Código 2, monto igual a la factura 74.

Obtenido. Rechazado. GID dbf42cb4-ed35-66d3-c521-301cbbd5171f. Texto devuelto: Recibido por el Sii, TrackId 264179646.

### 111-3. Folio 54. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Código referencia | 3, corrige montos |
| Tipo referencia | 110 |
| Folio referencia | 74 |
| Fecha referencia | 17/11/2026 |
| Glosa | Corrige el monto a 2.000 USD. |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 1, marítima |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 1 |
| Marca | - |
| Neto | 2.000 USD |
| IVA | 0 |
| Total | 2.000 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 2.000 USD | 2.000 USD |

Esperado. Tipo 111. Código 3. El monto es 2.000 USD y el tipo de cambio sigue en 999,10.

Obtenido. Aceptado. GID 1f8ffcbc-f8e0-05a4-2f16-22fa9a3054a1.

## Nota de crédito de exportación (112)

### 112-1. Folio 57. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Código referencia | 1, anula |
| Tipo referencia | 110 |
| Folio referencia | 75 |
| Fecha referencia | 17/11/2026 |
| Glosa | Anula la factura de exportación. |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 1, marítima |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 1 |
| Marca | - |
| Neto | 1.850 USD |
| IVA | 0 |
| Total | 1.850 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 1.850 USD | 1.850 USD |

Esperado. Tipo 112. Código 1, referencia a la 75, monto 1.850 USD.

Obtenido. Aceptado. GID 6f55d10b-def2-3f11-292b-1da45b1e2cb8.

### 112-2. Folio 58. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Código referencia | 2, corrige la glosa |
| Tipo referencia | 110 |
| Folio referencia | 76 |
| Fecha referencia | 17/11/2026 |
| Glosa | Corrige la glosa. Montos iguales a la factura. |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 1, marítima |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 1 |
| Marca | - |
| Neto | 9.250 USD |
| IVA | 0 |
| Total | 9.250 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| | Cereza export caja 5 kg. Servicio. | 5 | 1.850 USD | 9.250 USD |

Esperado. Tipo 112. Código 2, monto igual a la factura 76.

Obtenido. Aceptado. GID 22c93248-c836-a123-b3b8-d285571bb3d6.

### 112-3. Folio 56. Aceptado

Datos enviados

| Campo | Valor |
|---|---|
| Emisor | ALMAHUE EXPORT SPA |
| Receptor | Pacific Growers Inc |
| RUT receptor | 55.555.555-5 |
| Giro receptor | Fruit import |
| Dirección | 1200 Harbor Blvd, Los Angeles |
| Fecha | 17/11/2026 |
| Forma de pago | Crédito |
| Código referencia | 3, corrige montos |
| Tipo referencia | 110 |
| Folio referencia | 74 |
| Fecha referencia | 17/11/2026 |
| Glosa | Corrige el monto en forma parcial, 925 USD. |
| Moneda | Dólar USA |
| Tipo de cambio | 999,10 |
| País receptor | 225, Estados Unidos |
| País destino | 225, Estados Unidos |
| Cláusula | 5, FOB |
| Modalidad | 3, en consignación libre |
| Puerto de embarque | 905, Valparaíso |
| Puerto de desembarque | 174, Los Ángeles |
| Vía | 1, marítima |
| Indicador de traslado | Despacho por cuenta del emisor |
| Tipo de bulto | 22, caja de cartón |
| Cantidad de bultos | 1 |
| Marca | - |
| Neto | 925 USD |
| IVA | 0 |
| Total | 925 USD |

| Código | Descripción | Cantidad | Precio | Monto |
|---|---|---|---|---|
| EX-CEREZA-CAJ | Cereza export caja 5 kg | 1 | 925 USD | 925 USD |

Esperado. Tipo 112. Código 3. El monto es 925 USD, menor que los 1.850 de la factura 74.

Obtenido. Aceptado. GID 75ca4c3e-2e5f-0c42-9225-739f75497b1c.

## Resumen

| Caso | Tipo | Folio | Emisor | Estado |
|---|---|---|---|---|
| 33-1 | 33 | 94 | Export | Aceptado |
| 33-2 | 33 | 93 | Export | Aceptado |
| 33-3 | 33 | 66 | ALM | Aceptado |
| 33-4 | 33 | 65 | ALM | Aceptado |
| 33-5 | 33 | 95 | Export | Aceptado |
| 34-1 | 34 | 51 | ALM | Rechazado |
| 34-2 | 34 | 52 | ALM | Rechazado |
| 34-3 | 34 | 1 | Export | Rechazado |
| 52-1 | 52 | 57 | ALM | Aceptado |
| 52-2 | 52 | 55 | Export | Aceptado |
| 52-3 | 52 | 54 | Export | Aceptado |
| 52-4 | 52 | 56 | Export | Aceptado |
| 56-1 | 56 | 52 | Export | Aceptado |
| 56-2 | 56 | 53 | Export | Rechazado |
| 56-3 | 56 | 54 | Export | Rechazado |
| 61-1 | 61 | 51 | ALM | Aceptado |
| 61-2 | 61 | 60 | Export | Aceptado |
| 61-3 | 61 | 61 | Export | Rechazado |
| 110-1 | 110 | 74 | Export | Aceptado |
| 110-2 | 110 | 75 | Export | Aceptado |
| 110-3 | 110 | 76 | Export | Aceptado |
| 111-1 | 111 | 55 | Export | Rechazado |
| 111-2 | 111 | 53 | Export | Rechazado |
| 111-3 | 111 | 54 | Export | Aceptado |
| 112-1 | 112 | 57 | Export | Aceptado |
| 112-2 | 112 | 58 | Export | Aceptado |
| 112-3 | 112 | 56 | Export | Aceptado |

Veintisiete casos. Diecinueve aceptados y ocho rechazados. GoSocket anota, en la observación del caso, si el PDF y el XML muestran lo enviado. Si hay rechazo, se corrige ese caso y se vuelve a mirar.
