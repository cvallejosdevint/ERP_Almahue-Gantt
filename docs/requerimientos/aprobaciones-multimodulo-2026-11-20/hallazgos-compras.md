# Hallazgos QA LOCAL - Aprobaciones Compras (EMP-EXPORT)

**Retest** 2026-11-20 (tarde) tras fix DTO `ramaDocumentoId` / `destinatarioUsuarioId`. Tenant: ALMAHUE EXPORT SPA (`EMP-EXPORT`). Front `http://localhost:5174`. API `http://localhost:3001/api/v1` health `db=ok`. Playwright plugin (pagina completa). Password operadores `demo123`. PIN `4821`. **Modo demo OFF** (el login nuevo abre en Modo demo; se apago a mano). No `prisma migrate deploy`. No DTE. No pagos. No cierre de mes. No `admin@` como emisor.

Plan: `plan-pruebas.md` (P-PRE, CU-COMPRAS, P-NEG). Corrida anterior (manana): envio bloqueado por whitelist DTO. Esta corrida: cadena real Elena > Felipe.

## Documentos creados en esta corrida

| Folio | Emisor | Proveedor | Neto | Fecha doc | Periodo sesion | Estado final |
|---|---|---|---|---|---|---|
| **OC-2026-0002** | Elena Rojas (`erojas@almahuexport.cl`) | Agricola Los Naranjos Ltda (`76.210.103-3`) | $200.000 (total $238.000 c/IVA) | 20-11-2026 | 2026-08 ABIERTO | **APROBADO** (1/1 Felipe Castro) |

API: `POST /api/v1/ordenes-compra` **201**. Preview `POST .../preview-cadena` **201**. Visado: `PUT /api/v1/ordenes-compra/{id}` **200**. No hubo message de rechazo DTO.

Listado Elena `/compras/ordenes` en 2026-08: `Sin OC en 2026-08` (fecha doc noviembre). Con **Todos**: aparece `OC-2026-0002` `Pendiente aprobacion` (antes del visado) / `Aprobado` (despues).

## Cadena ejecutada

| Paso | Usuario | Resultado |
|---|---|---|
| 1 | `erojas@almahuexport.cl` | Wizard OC **servicio**, proveedor existente, 1 linea neto **$200.000**, cuenta `6-1-01-04-032 SERVICIOS COMEX`, CC `PACK Packing export`, elemento `1002`. Area **Area del emisor (default)**. Preview: grupo `Compras - packing export`, **Paso 1 Felipe Castro hasta $500.000**. Enviar **PASS** > folio **OC-2026-0002**, UI `Pendiente aprobacion` / cadena `0/1 Felipe Castro`. |
| 2 | `fcastro@almahuexport.cl` | Modo real. Panel KPI `OC por aprobar 1` con `OC-2026-0002`. Bandeja (sin Todos): **1 fila** (no triple). Modal **pide PIN**. PIN `4821` > PUT 200. Listado: **Aprobado** `1/1 Felipe Castro`. |
| 3 | `nbravo@almahuexport.cl` | **No se uso.** Tras Felipe la OC ya esta APROBADO (tope N1 $500.000, monto $200.000). |
| 4 | `vdiaz@almahuexport.cl` | Control D4 / P-NEG-01. Ver abajo. |

Elena en bandeja `/compras/aprobaciones` (Solo pendientes + Todos): **`Sin aprobaciones`**. No ve su propia OC para visar. Tiene item de menu Compras > Aprobaciones.

## PASS / FAIL por escenario (retest)

| ID | Resultado | Evidencia (usuario) |
|---|---|---|
| **P-PRE** | **PASS** | Health `db=ok`, front 200. Login Elena, empresa **ALMAHUE EXPORT SPA**. No se emitio con admin@. |
| **P-C01** | **PASS** | Envio 201. Folio **OC-2026-0002**. Preview 1 paso Felipe. Bandeja Felipe: **una** fila, no triple. Elena no aparece como pendiente de su OC. |
| **P-C02 / P-C03 / P-C05 / P-C07 / P-NEG-03** | **NO RETEST** (siguen del hallazgo manana) | No se volvio a cambiar el combo de area. Siguen vigentes: area explicita > `Sin regla Compras`; preview 400; combo lista areas. |
| **P-C04** | **PASS** (caso 1 nivel) | $200.000 < tope UI $500.000: 1 paso Felipe, cierra en APROBADO. No se armo monto sobre tope. |
| **P-C09** | **MIXTO** | Listado OC Elena filtra 2026-08 y oculta el folio de noviembre hasta **Todos**. Bandeja Felipe **si** mostro `OC-2026-0002` (20-11) sin marcar Todos. Panel Felipe tambien. |
| **P-C10** | **PASS** | Wizard: fecha `2026-11` vs sesion `2026-08`. Textos: se puede guardar / `Se envia fuera de ese mes.` No se cerro mes. Envio igual persistio. |
| **P-C12** | **PASS** | Preview y cadena runtime: Felipe. No aparece admin@ / U-1. |
| **P-C16** | **PASS** parcial | Wizard: cotizacion solo paso 3, copy `sin adjunto`. Menu Elena sin CRUD Cotizaciones. |
| **P-NEG-01** | **PASS** | Valentina Modo real, rol Ventas. Menu **sin Compras** y sin Aprobaciones. `/compras/aprobaciones` redirige al panel (`/`). |
| **P-NEG-02** | **PASS** | Elena tiene menu Compras > Aprobaciones. Bandeja (Todos): vacia. No pudo auto-PIN de su folio. Preview: Elena = Solicitante. |
| **P-C18 / P-TES02 / P-NEG-04 / P-C24** | **LIMIT** | No se pago. No se emitio DTE. No se dejo borrador (se envio directo). |

## Bugs

1. **Envio OC DTO (CERRADO en este retest).** Antes: toast `property ramaDocumentoId should not exist, property destinatarioUsuarioId should not exist`. Ahora: `POST /ordenes-compra` **201**, cadena viva, PIN Felipe, APROBADO.
2. **Area del documento vs cadena (abierto, no retest).** Default `Area del emisor` arma preview Felipe / grupo packing. Areas explicitas del combo (corrida manana) dejaban `Sin regla Compras`.
3. **Preview 400 (abierto, no retest).** Con area distinta: `No se pudieron consultar los datos porque la solicitud no es valida.`
4. **Login operadores a veces queda en Modo demo.** Felipe y Valentina al entrar vieron MODO DEMO (Felipe: `OC-2026-MJ-006` / `OC-2026-MJ-002`). Hay que pulsar **Modo real**. No se visaron documentos demo.
5. **CC se pierde al cargar cuenta.** Al elegir `SERVICIOS COMEX`, PACK volvio a `Seleccionar...`. Se re-eligio PACK + 1002 y el envio paso. No bloqueo esta corrida.
6. **Listado OC vs mes de sesion.** Folio noviembre no aparece en 2026-08 hasta Todos (Elena). Bandeja del visador no exigio Todos.

## Huecos (codigo vs sala)

- Cadena por **area del documento** no se retesteo; el default emisor si opero.
- Bandeja/listado filtrados al mes de sesion de forma inconsistente (listado si, bandeja visador no).
- Elena digitadora tiene bandeja OC en menu (sala: no auto-visa; el menu es otro debate). En runtime no vio su folio.
- Natalia no interviene bajo $500.000 (esperado para este monto).

## Clara / Valentina / Irene

**No retest** Clara ni Irene en esta tanda.

**Valentina Diaz** (`vdiaz@almahuexport.cl`): P-NEG-01 **PASS**. Sin Compras en menu. URL bandeja OC cae al panel. No hay PIN de OC.

## Notas de corrida

- Playwright: pestañas paralelas de otros QA (CTR/comercial). Logins en contextos aislados `export-oc-elena` / `export-oc-felipe` / `export-oc-vdiaz`.
- Tipo orden: **Servicio**. Area: default emisor (preview Felipe). Enviar a: `Jefe del area (default)`.
- PIN `4821` usado por Felipe. Modal titulo `Aprobar orden de compra`, campo `PIN de aprobacion (4 digitos) *`.

## Recuento rapido para reviewer

- PASS (retest): P-PRE, P-C01 envio+bandeja 1 fila, P-C04 1 nivel, P-C10, P-C12, P-NEG-01, P-NEG-02, PIN Felipe, APROBADO `OC-2026-0002`.
- FAIL abiertos (no retest area): P-C02, P-C03, P-C05, P-C07, P-NEG-03.
- LIMIT: P-C18, P-TES02, P-NEG-04, P-C24, P-C16 parcial.
- HUECO: default area vs combo, filtro mes listado vs bandeja, Elena con menu bandeja, Modo demo al login.
- Folio: **OC-2026-0002**. Estado final: **APROBADO**. Natalia no requerida.
