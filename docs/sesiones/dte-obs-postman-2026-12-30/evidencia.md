# Observaciones PDF vs Pablo (sandbox GoSocket 30/12/2026)

Sandbox `developers-sbx`. Emisor ALM SERVICES SPA (`77.032.639-7`) y ALMAHUE EXPORT SPA (`77.032.638-9`). Factura 33. No SII live. No deploy. No reemision CAF.

Credenciales: environment Postman local / `.env` billing-gateway. No se copian aqui.

## Postman (esta sesion)

- Plugin MCP Postman: **401** (API key invalida o vencida). No se listaron collections/environments/runs cloud.
- Collection en disco: `E:\source\repos\billing-gateway\postman\Almahue-DTE.postman_collection.json` (detalle en `postman-coleccion.md`).
- Los folios 118-124 y 147-151 **no** estan como saved responses en la collection. Los GID y PDF salen de las corridas locales documentadas abajo.
- Carpeta 3 "Escala Pablo" usa ExtraInfoDoc; el chat pidio personalizado `Observaciones`. Las pruebas A/G usan `campoString`.

## Contraste Pablo (17/11 + 01/12 Jasper) vs envio

| | Pablo mostro | Lo que mandamos |
|---|---|---|
| Caja PDF | Static `Observacion` / etiqueta export `OBSERVACIONES:`. En Jasper **sin field** (sin expression). | Se esperaba ExtraInfoDoc o TermPagoGlosa; no pinta |
| Name pedido | Chat: personalizado **Observaciones** | Folio **119**: `campoString name='Observaciones'` |
| ExtraInfo | Solo ExtraInfoTransporte (PatenteCarro, RUTChofer) | No mezclar con esta caja |
| Campo 1 Pago/Vence | FmaPago / vence en PDF | **Cumplido** folio **118**: Pago Credito, Vence 31-08-2026 |
| Campo 2 Observaciones | Caja llena | **No**: label + linea vacia |

## Campo 1 cumplido: Pago / forma de pago

Folio **118** ALM (wizard ERP, `docs/sesiones/dte-obs-pago-2026-12-30/` + `folio-118.txt` y `recorte-pago-118.txt` aqui):

- PDF: Pago = Credito, Vence = 31-08-2026
- XML: `FmaPago=2`, `FchVenc=2026-08-31`
- Tambien viaja `campoString Observaciones` (la caja sigue vacia)

## Campo 2 no: caja Observacion vacia pese a GUF

Variantes ALM CAF 119-124 (este folder). Tras POST GetDocument > DownloadDocumentPdf. Exito = PDF contiene el string unico. Ninguna pinta.

| Variante | Folio | GID (corto) | PDF | Texto en caja | Payload |
|---|---|---|---|---|---|
| A | **119** | bf2f6413-... | si | no | Solo `campoString name='Observaciones'`. Sin ExtraInfoDoc de glosa. Sin TermPagoGlosa |
| B | **120** | b79963f8-... | si | no | `campoString name='OBSERVACIONES'` |
| C | **121** | bc10b6e9-... | si | no | `campoString name='Observacion'` |
| D | **122** | bb6c9ee9-... | si | no | Solo `IdDoc/ExtraInfoDoc name='Observaciones'` |
| E | **123** | cfe181c5-... | si | no | `dte:Personalizados` + `dte:campoString name='Observaciones'` |
| F | **124** | e0f4ba15-... | si | no | `Personalizados/campoString` suelto. Name Observaciones |

Export (CAF vivo, no reemitir):

| Folio | Sociedad | GID (corto) | Que se envio | Caja PDF |
|---|---|---|---|---|
| **147** | EXPORT | dadc0635 | `campoString name='Observación'` | vacia |
| **148** | EXPORT | 369538d2 | ExtraInfoDoc + campoString con tilde | vacia |
| **149** | EXPORT | 4ff09b4b | ExtraInfo name='Observaciones' | vacia |
| **150** | EXPORT | 8df4b869 | `campo name='Observaciones'` | vacia |
| **151** | EXPORT | 4b25f6be | campoString + CDATA | vacia |

## Que pinta el PDF

ALM 119-124 (`folio-119.txt` ...): label `Observación`, linea vacia, Timbre. Pago Contado, Vence vacio (`FormaPago=1`). Recuadro transporte vacio (33, sin TipoDespacho).

ALM 118: Pago Credito + Vence lleno; misma caja Observacion vacia.

Export 147 / 149: mismo static `Observación`, string de prueba ausente.

## Archivos

- `guf-A.xml` ... `guf-F.xml`, `guf-A-personalizado.txt`
- `send-A.json` ... `send-F.json`, `send-G-folio-147.json`, `send-I-folio-149.json` (sin secretos)
- `folio-118.txt`, `folio-119.pdf` ... `folio-124.pdf` y `.txt`, copias `folio-147.txt` / `folio-149.txt`
- `recorte-pago-118.txt`, `postman-coleccion.md`, `mensaje-pablo.txt`, `resultados.json`

## Lectura

Cumplimos **Pago/Vence**. Enviamos el personalizado **Observaciones** como el chat. El sandbox dibuja la caja y el jrxml **no tiene field**. ExtraInfoTransporte no es esta glosa. Hasta que GoSocket asigne expression al text field, el XML no va a pintar.

## Hipotesis Carlos (tilde) 30/12 tarde

`campoString name='Observación'` en Export folio 147: PDF sigue vacio. Hipotesis del name con tilde **no** llena la caja.
