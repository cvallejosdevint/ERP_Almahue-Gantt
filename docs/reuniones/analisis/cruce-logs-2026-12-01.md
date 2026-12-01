# Cruce transcripciones vs nginx 2026-12-01

Reloj: videos en Chile, nginx en UTC (Chile = UTC-3). API recreada 13:29 UTC = 10:29 Chile = Reunion 1 `[00:21]`.

| Reunion | Transcripcion | Video | Inicio Chile |
|---|---|---|---|
| 1 Almahue | `transcripcion-2026-12-01-reunion-1.md` | 100831.mp4 (01:03:23) | 10:08 |
| 2 Almahue | `transcripcion-2026-12-01-reunion-2.md` | 112706.mp4 | 11:27 |
| 3 GoSocket | `transcripcion-2026-12-01-gosocket.md` | 121839.mp4 | 12:18 |

## Reunion 1 (10:08 Chile)

| Minuto | Sala (transcripcion) | Log UTC | HTTP | Endpoint |
|---|---|---|---|---|
| `[00:21]` | (reinicio API, no se oye) | 13:29 | - | `almahue_erp_api` recreate |
| `[00:27]` | (flujo OC / bandeja) | 13:35:08 | **400** | `PUT /ordenes-compra/...` x2 |
| `[00:30]` | emitir DTE | 13:38:32 | 201 | `dte/emit` + sync |
| `[00:42]` | emitir DTE | 13:50:56 | 201 | `dte/emit` |
| `[00:51]` | proforma | 13:59:51 | **409** | `POST /proformas-contratista/preview` x4 |
| `[01:06]` | copiar maestros / unidades | 14:14:23 | **400** | `GET .../traspasar/preview` |
| `[01:11]` | guardar OC en aprobaciones | 14:19:44 | **400** | `PUT /ordenes-compra/...` x3 |
| `[07:12]` | "me dio lento" | (SSE 499) | 499 | stream notificaciones |
| `[13:37]` | Fran: no me aparece para aprobar (proforma) | 403 repetidos `/usuarios` | 403 | rol sin admin |
| `[15:12]`-`[16:46]` | NC no carga lineas de la factura 84 | `POST /documentos` 400 (09:24 Chile, pre-video) | **400** | mismo endpoint libro/emitir |
| `[19:23]` | anular: facturador rechazo o no pudo emitir DTE | billing AM folio 86 ACCEPTED; anular **400** NCB era 23/11 | - | sandbox OK a la manana |
| `[32:13]` | detalle OC: no aparece en que paso esta el aprobador | preview-cadena 201 | 201 | cadena calculada; UI no pinta el paso |
| `[51:49]` | guardar cambios OC no pide aprobacion de nuevo / AF no guarda | PUT 400 14:19 | **400** | coincide |
| `[01:00:28]` | no deja guardar como activo fijo desde compras | mismo PUT | **400** | |

Pre-grabacion 09:07-10:08 Chile (no esta en el video): ingreso diario 400; notificar registro compra **503**; aprobar proforma 400; DTE emit 201 folio 86.

## Reunion 2 (11:27 Chile)

Poco 4xx en nginx. `[09:34]` error visual al mostrar empresa del dato. `[17:49]` "esta llegando todo lento" (Drive, no API). Organigrama: Fran en mas de una cadena y combo de jefatura `[01:00]`-`[01:16]` (pedido de sala, no 5xx).

## Reunion 3 GoSocket (12:18 Chile)

ERP casi sin trafico. Pablo: tipo despacho 2/3 para recuadro transporte `[00:27]`; observaciones XML `[02:26]`; no emitir con fecha antigua (timbre fuera de rango) `[10:10]`; giro distinto ALM vs AlmaWeb `[13:08]`; logo por RUT/empresa `[11:52]`. Billing sandbox de la manana (folio 86) no se toco en esta llamada.
