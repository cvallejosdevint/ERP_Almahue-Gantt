# Pendientes cliente Almahue (vivo 22/12/2026)

**Este es el backlog vivo.** Reemplaza el uso de `checklist-pendientes-acuerdos-2026-11-05.md` y `informe-acuerdos-2026-11-23/plan-cierre-pendientes-2026-11-27.md` como lista del dia. El plan de releases sigue en [`feedback-cliente-2026-12-16/planificacion.md`](feedback-cliente-2026-12-16/planificacion.md).

**Cruce (sheet re-leida 22/12 18:21 UTC, post-edicion Carlos):** [`cruzado-sheet-pendientes-2026-12-22.md`](cruzado-sheet-pendientes-2026-12-22.md). Cerrados vs huecos aparte. 7 filas `corregido` de hoy salen de abiertos (9, 18, 22-26). Fila 174 = a revisar (obs vieja).

| Parametro | Detalle |
|---|---|
| **Corte** | 22/12/2026 |
| **Fuente primaria** | `docs/reuniones/transcripciones/transcripcion*.md` + PTT Mari de hoy |
| **Minutas** | Solo indice. Si minuta y transcripcion chocan, gana la transcripcion. |
| **Jerarquia** | Mari / MJ / Fran / Lupe / Mario / Agustin > Carlos / Sergio |
| **No reabrir** | D4 (aprobacion solo OC) · D11 (sin CRUD cotizaciones) · OV sin cadena |

Empresas en los PTT de hoy: **ALM** (EMP-2 ALM SERVICES), **AlmaWeb / Export** (EMP-1 ALMAHUE EXPORT), **Los Palos** (EMP-3, otro maestro, no tocar).

---

## Hechos esta semana (prod 22/12) - no volver a pedir

No duplicar como pendiente. Evidencia en `docs/qa/resultados/`.

| Que | Quien lo pidio | Evidencia |
|---|---|---|
| Cadena por rol en prod (OC, D4 intacto) | Fran / Mari 18/12 | `2026-12-22-deploy-cadenas-por-rol-prod.md` |
| Fran = **solicitante**, no N1 que firma | Carlos al ver prod; alinea 18/12 Fran | mismo deploy + correccion de roles |
| Wipe maestro de **articulos** (familias/subfamilias se quedan) | MJ WhatsApp 22/12 | `2026-12-22-wipe-maestro-articulos-prod-mj.md` |
| Carga Excel Agrosoft 711 SKU en EMP-1 y EMP-2 | Mari PTT 12:58 + Excel `ASPxGridInsumos.xls` | `2026-12-22-carga-maestro-mari.md` (superada: el Excel 13 es el correcto) |
| Reload maestro Excel `(13).xls` 179 SKU EMP-1 y EMP-2 (wipe + carga) | Carlos: este Excel es el correcto, antes de NC/ND | `2026-12-22-reload-maestro-xls-prod.md` |
| EMP-3 Los Palos sin esa carga | Mari 12:58 | misma carga |
| Periodo de sesion no queda pegado en agosto al salir de modo demo | Carlos (fix front) | deploy periodo demo 22/12 |
| Ficha / organigrama / eslabones de cadena (UI) | sala 18/12 + captura prod | mismo lote cadenas; menu de eslabon no debe generar scroll horizontal |

---

## Mari pide revisar (PTT 22/12)

Transcripcion: [`transcripcion-2026-12-22-mari-ptt.md`](../reuniones/transcripciones/transcripcion-2026-12-22-mari-ptt.md). Audio: `docs/qa/entradas-mari-2026-12-22/`.

### Ventas Comex / NC-ND (12:21) - NUEVO, priorizar

Cruza con Fran el **01/12** `[14:50]`-`[21:13]`: al emitir NC no cargan los items de la factura. Mari hoy agrega PDF invertido, moneda y mitad de monto.

| Id | Pedido / error | Estado |
|---|---|---|
| M-01 | Al emitir NC o ND, al **seleccionar la factura no trae el producto** automatico | Abierto. Ya dicho 01/12. |
| M-02 | Emite NC y el **PDF dice nota de debito**. Viceversa: emite ND y el PDF dice credito | Abierto. Cruza 18/12 `[50:28]` (PDF / representacion de todos los DTE). |
| M-03 | El monto, aunque lo ingresa en **dolar**, aparece en **pesos** | Abierto. |
| M-04 | NC sobre factura de **68.000 USD** le trae **34.000** (la mitad) | Abierto. |

### Maestro articulos (12:33, 12:35, 12:58)

| Id | Pedido / duda | Estado |
|---|---|---|
| M-05 | Cargar el maestro de ALM en ALM y AlmaWeb (179 insumos en una familia; "seria ideal" carga masiva) | **Hecho** 711 x EMP-1 + EMP-2. No rehacer. |
| M-06 | Codigos familia/subfamilia 1, 2, 3… puestos a mano vs correlativo automatico del articulo: **duda de cruce** | Abierto a **responder**. La carga uso codigo Agrosoft 8 d (`02010001`…). El alta UI sigue `FAM-SUB-NNNN`. No hay evidencia de 500. |
| M-07 | Cuenta del alta = **Existencia insumo**; el **consumo de bodega** mueve otra | Abierto a **acordar**. Causa ya vista: maestro (`Insumo.cuentaContableId`) vs mapa `CuentaTipoMovimientoBodega` por tipo de movimiento, no por familia/subfamilia como Agrosoft. Informe de carga seccion "Causa". No se cambio codigo de contabilizacion el 22/12. |

---

## Abiertos de reuniones ya registradas

Fuente: transcripciones 01/12, 15/12, 16/12, 18/12. Plan de olas: `feedback-cliente-2026-12-16/`. Carlos en sala = hipotesis salvo que Fran/Mari lo cierren.

### Aprobaciones (Release A - motor ya en prod, afinar)

| Id | Que | Origen | Nota |
|---|---|---|---|
| A-08 | Default = jefe; cambiar de persona del mismo rol exige **motivo** | Fran 18/12 `[30:16]` | Verificar en prod con Fran solicitante |
| A-09 | Si el monto pasa el tope, el aprobador **elige gerente** (no auto-envio mudo) | Fran 18/12 `[36:57]` | |
| A-10 | Suplencia no cambia la gerencia del documento | Fran 18/12 `[31:00]` | |
| A-11 | Fran (analista transversal) puede pedir a **varias jefaturas** (comex, logistica, planificacion) | Fran 18/12 `[24:37]` | |
| A-12 | Atajo en OC: aviso de aprobacion pendiente | Fran 18/12 `[49:01]` | |
| A-13 | OA / proforma / pago / NC / ajuste en el mismo motor | PDF 16/12 + Carlos 17/12; **diferido** | D4: OV no se reabre |

### GoSocket (Release G - prioridad 17/12)

| Id | Que | Origen |
|---|---|---|
| G-1 | Orden acuse **32 ERM > 30 ARR > 33 ACD**. 34 tacito SII | 15/12 + PDF Pablo |
| G-2 | Aviso de dias (tope 8) en listado de recepciones | 16/12 F-02 |
| G-3 | Emitir **todos** los tipos de DTE + PDF / representacion **antes** de productivo | Mari 18/12 `[50:28]` `[52:53]`. Hoy M-02 es evidencia de PDF mal rotulado. |

### Maestros / parametrizacion (Release C, M, E)

| Id | Que | Origen |
|---|---|---|
| C-1 | Traspasar a otra empresa: check, correlativo, columna Multiempresa; solo si el usuario tiene mas de una empresa | 16/12 + Carlos 17/12 |
| C-2 | Articulo ligado a **cuenta contable** (OC imputa articulo, el plan agrupa) | Fran 18/12 `[55:57]` **prioridad**. La carga 22/12 dejo `1-1-08-01-003` en los 711; no cierra este pedido. |
| C-3 | Plantilla Excel de cuentas **desplazada**; cuentas 5 cargan como 4 | Mari 18/12 `[03:14]` `[03:41]` |
| C-4 | Centro de costo: tipo, especie, variedad opcional, hectareas; fondo descartado | 18/12 `[10:14]` |
| C-5 | Codigo empresa 1 ALM / 2 AlmaWeb / 3 Agricola | 18/12 `[45:21]` |
| C-6 | UM codigo numerico el mismo en todas las empresas; GR/CA a correlativo | 16/12 E-01/E-02 |
| C-8 | Banco: moneda del mantenedor, no tipeo; dos monedas = dos cuentas | 18/12 `[01:15:01]` |
| C-9 | Dos personas en el mismo usuario: al cambiar de empresa se pisa la sesion | 18/12 `[01:13:29]` |

### Comex / compras / libro (01/12 y 18/12)

| Id | Que | Origen |
|---|---|---|
| V-1 | NC: al anular, **cargar items** de la factura; poder editar texto de servicio | Fran 01/12 `[16:39]` `[17:06]`. Hoy M-01. |
| V-2 | Libro compras: separar pendientes de **asociacion** vs **contabilizacion** | MJ 01/12 `[23:30]` |
| V-3 | Excel Comex > OV (planilla real; el boton estaba visual) | Mari 18/12 `[53:17]` |
| V-4 | Carga masiva OC DA1 una linea + nro factura | Mario 18/12 `[54:16]` |
| V-5 | Orden de menu: Fran se pierde entre OC y bandeja. Esperar documento del cliente | 16/12 H-01 + 18/12 `[48:41]` |

### Fuera / no codigo

| Id | Que |
|---|---|
| X-1 | Reportes / viaje diciembre: no es codigo (16/12 H-02). Reagendar. |
| X-2 | Planilla Google (Seguimiento). Carlos la actualizo 22/12; cruce en `cruzado-sheet-pendientes-2026-12-22.md`. |
| X-3 | Contrato GoSocket: compliance / Cristian (15/12). |

---

## Videos 1-22/12 (screen recordings)

Carpeta principal: `C:\Users\c\Videos\Screen Recordings`. Copias gitignored: `docs/reuniones/medios/screen-recordings/`.

### Con cliente Almahue ERP (ya transcritos)

| Fecha | Archivo | Duracion | Sala | Transcripcion |
|---|---|---|---|---|
| 01/12 10:08 | `Screen Recording 2026-12-01 100831.mp4` | 01:03:23 | Cliente (Fran / Mari / MJ; NC, libro, proforma) | `transcripcion-2026-12-01-reunion-1.md` |
| 01/12 11:27 | `Screen Recording 2026-12-01 112706.mp4` | 00:21:47 | Cliente (organigrama, Fran en dos ramas) | `transcripcion-2026-12-01-reunion-2.md` |
| 16/12 15:30 | `Screen Recording 2026-12-16 153004.mp4` | 01:13:22 | Feedback Fran | `transcripcion-2026-12-16-feedback.md` |
| 18/12 13:15 | `Screen Recording 2026-12-18 131516.mp4` | 01:12:58 | Mari, Fran, Mario | `transcripcion-2026-12-18-almahue.md` parte 1 |
| 18/12 13:18 | `Screen Recording 2026-12-18 131847.mp4` | 00:03:04 | Continuacion | misma, parte 2 |

No aparecio otra grabacion **con el cliente del ERP** en 1-22/12. El 12-04 es el ERP pero **sin cliente** (Carlos solo, OV, ~4 min, casi sin audio).

### Partner (no sala operativa Almahue)

| Fecha | Archivo | Duracion | Quien | Transcripcion |
|---|---|---|---|---|
| 01/12 12:18 | `Screen Recording 2026-12-01 121839.mp4` | 00:15:03 | GoSocket | `transcripcion-2026-12-01-gosocket.md` |
| 15/12 12:18 | `Screen Recording 2026-12-15 121840.mp4` | 00:11:53 | GoSocket (Pablo, MJ, Carlos) | `transcripcion-2026-12-15-gosocket.md` |

### No son reunion cliente ERP (peek Whisper + frame)

| Fecha | Archivo | Duracion | Que es |
|---|---|---|---|
| 02/12 09:27 | `Screen Recording 2026-12-02 092730.mp4` | 00:21:36 | Interno Discord Devint (Carlos / Sergio, Drive credenciales) |
| 04/12 20:25 | `Screen Recording 2026-12-04 202542.mp4` | 00:04:02 | ERP local/prod, Carlos en **Nueva OV** EMP-1, sin habla de cliente |
| 09/12 16:33 | `Screen Recording 2026-12-09 163327.mp4` | 01:33:52 | Meet **FreshLink - Avances** (Jose Robles). Invitado `mario.ubillo@almahuexport.cl`. Otro producto. |
| 10/12 20:02 | `Screen Recording 2026-12-10 200237.mp4` | 00:06:12 | Capstone / profe. No ERP. |
| 16/12 18:26 | `Screen Recording 2026-12-16 182651.mp4` | 00:02:45 | Clip / serie, no reunion. |

WhatsApp video 11/12, 14/12 y **22/12 08:57** (Downloads): pantallas **FreshLink / Imahue** (Market intelligence, Registro de precios), no el ERP. Sin audio util. No cruzan con los PTT de Mari.

OneDrive Videos / Documents: no existen esas carpetas en esta maquina. Recurse de `E:\source\repos\Almahue` solo repitio las copias de `medios/screen-recordings/`.

---

## Cruce PTT Mari vs historial workspace

| Tema | Ya hecho hoy | Sigue abierto |
|---|---|---|
| Excel maestro ALM > Export + Services | Si (711) | M-07 cuenta existencia vs consumo |
| Wipe articulos, no familias | Si (MJ) | - |
| Cadenas por rol + Fran solicitante | Si | A-08 a A-12 afinar con Fran |
| NC no carga linea de factura | No (pedido 01/12 + Mari 12:21) | M-01 / V-1 |
| PDF NC/ND, USD, mitad de monto | No | M-02 M-03 M-04 |
| Codigo familia 1-2-3 vs auto SKU | Carga uso codigo Agrosoft | M-06 responder, no recargar |
| Periodo demo / ficha detalle | Si (lote 22/12) | - |
