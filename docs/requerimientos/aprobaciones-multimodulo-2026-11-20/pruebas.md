# Pruebas ejecutadas: aprobaciones multimodulo 2026-11-20

Tenant `EMP-EXPORT` / ALMAHUE EXPORT SPA. Front `http://localhost:5174`. API `http://localhost:3001/api/v1`. Operadores `demo123`, PIN `4821`. Sin `migrate deploy`, sin DTE, sin pago, sin cierre de mes. `admin@` no fue emisor de la OC viva.

Fuentes: `hallazgos-compras.md` (retest tarde), `hallazgos-ctr.md`, `hallazgos-comercial.md`. Plan: `plan-pruebas.md`.

## Folios vivos de esta tanda

| Folio | Modulo | Quien | Resultado |
|---|---|---|---|
| **OC-2026-0002** | Compras | Elena Rojas > Felipe Castro PIN 4821 | **APROBADO** 1/1. Neto $200.000. POST 201, visado PUT 200. Natalia no hizo falta (bajo tope N1 $500.000). |
| OV 1000 | Ventas | Valentina Diaz | **CONFIRMADA** sin PIN ni bandeja (D4). |
| OV 1001 | Ventas | Valentina | Borrador de intento de sobrestock, no confirmado. |
| PF-00001 / PF-00002 | Contratistas | historico Admin Almahue | DEFINITIVA. No se emitio PF nueva con Paula en la corrida CTR. |
| SOL-REV-2026-001 a 003 | Reversa | historico Admin (1º y 2º VB) | CONSUMIDA. No hay pendiente Bruno > Clara. |

## Resumen por bloque

| Bloque | Resultado | Nota |
|---|---|---|
| Cadena OC default (Elena > Felipe) | **PASS** | Una fila en bandeja, pide PIN, Elena no auto-visa. |
| D4 / D11 / D16 | **PASS** | Valentina sin bandeja OC. Cotizacion no es CRUD. Venta bajo precio compra 400. |
| Combo area del documento | **FAIL** abierto | Comex / Admin / Agricola / Packing: `Sin regla Compras` (no retest tarde). |
| Proforma / reversa viva | **FAIL / HUECO** | Paula no emitio (gate UI write; parche front posterior). Cadena historica Oscar Nunez, no Bruno. |
| Tesoreria gate OC | **LIMIT** | Irene ve Pagos. No se pago. No habia factura ligada a OC pendiente. |

## Cerrado en codigo / entorno (esta tanda)

- DTO `ramaDocumentoId` / `destinatarioUsuarioId`: Nest viejo + Prisma client sin columnas. Tras `prisma generate`, SQL `IF NOT EXISTS` y restart, preview 201 y envio 201.
- Front: digitador CTR con `capture`/`finalize` y **sin** `contratistas:write` ahora puede escribir Ingreso diario y Proformas (`usuarioPuedeEscribirPantalla`). Falta retest Paula.

## Sigue abierto

1. Cadena por area explicita del combo (CU-COMPRAS-02/03).
2. Login operadores abre a veces en Modo demo.
3. CC se limpia al elegir cuenta en el wizard OC.
4. Listado OC filtra mes de sesion; folio noviembre no se ve en agosto hasta Todos (bandeja Felipe si lo vio).
5. `ROL-CTR` mezcla digitador y cierre (Paula ve Centralizar).
6. Hugo emite OC insumos sin grupo Insumos.
7. Reversa: no hay Solicitar vs Realizar; historico lo firmo admin@ dos veces.
8. Clara no entra a organigrama ni bandeja OC por URL.

## Analogos no cubiertos

Fran, MJ, Pia, Martin no estan en BD local. Se uso Elena / Felipe / Natalia / Paula / Bruno / Clara / Valentina / Irene / Hugo.

## Veredicto reviewer

**No listo** el paquete de aprobaciones multimodulo 2026-11-20. La cadena OC por default del emisor y los anclas D4 / D11 / D16 si estan acreditados en EMP-EXPORT. El resto del plan (area del documento, CTR viva, reversa viva, insumos JT, tesoreria gate) no cierra.

Revisor: contraste contra `plan-pruebas.md` (60 IDs) y `contraste-codigo.md`. No se re-ejecuto la bateria. Folio vivo Compras: **OC-2026-0002 APROBADO** (Elena > Felipe PIN, 1/1, Natalia no aplica bajo $500.000).

### Que si cierra (no reabrir)

| Tema | Clasificacion | Nota |
|---|---|---|
| D4 OV sin cadena / Valentina sin bandeja OC (P-NEG-01, OV 1000 CONFIRMADA) | **Cerrado en codigo** | No es defecto. No restaurar `/comercial/aprobaciones`. |
| D11 cotizacion no CRUD (P-C16) | **Cerrado en codigo** | Referencia en OC. Redirect a ordenes. |
| D16 piso `precioCompra` sin flag empresa | **Cerrado en codigo** | 400 a precio 400 vs maestro 2000. Sin combo merma. |
| P-C01 envio + bandeja 1 fila (no triple) | **PASS** | Tras fix DTO `ramaDocumentoId` / `destinatarioUsuarioId`. |
| P-NEG-02 Elena no auto-visa | **PASS** | Digitador. No cubre P-C11 (jefe que emite). |
| P-C12 admin@ no es nodo | **PASS** | Preview Felipe. admin@ no firmo esta OC. |
| P-CTR09 Elena sin maestro CTR | **PASS** | Analog Fran. |
| D7 / D12 / D13 / D14 / D15 / Emitir tipos | **PASS** o **LIMIT** | DTE no ejecutado a proposito. Productor = flag, no maestro. |

### FAIL clasificados

| ID / sintoma | Clasificacion | Prioridad | Comentario |
|---|---|---|---|
| P-C02, P-C03, P-C05, P-C07, P-O01, P-NEG-03: combo area explicita `Sin regla Compras` / preview 400 | **Evidencia ambigua** (manana, DTO viejo) | P1 | No retest tarde. Default emisor si armo packing > Felipe. No acreditar como PASS de area del gasto ni como FAIL de motor hasta retest. Si el combo lista Comex/Admin/Agricola y el envio 400, entonces **defecto nuevo**. Si la rama no opera Compras, **entorno** + P-NEG-03. Packing sin titular = stopper de dato, no FAIL de producto. |
| P-CTR01 / P-CTR04: Paula no emite; PIN Bruno no corrido; preview historico Oscar Nunez | **Defecto nuevo** (gate `contratistas:capture`/`finalize` vs `ROL-CTR` write) + **entorno** (PF seed Admin, visador Oscar) | P1 | Parche front `usuarioPuedeEscribirPantalla` posterior: falta retest. Historico no acredita JT. |
| P-CTR10 alta ingreso | **Defecto nuevo** | P1 | Mismo gate. Copy "VB en proforma" PASS parcial. |
| P-REV01 / P-REV04 historico Admin x2; Paula sin Solicitar reversa | **Entorno** (seed admin@ emisor/VB, prohibido por el plan) + **hueco** UI | P2 | No es corrida viva Bruno > Clara. No clasificar como motor de reversa roto hasta P-REV01 vivo. |
| P-CTR07 / P-CTR08 Paula ve Centralizar; un boton no Solicitar vs Realizar | **Deuda conocida** (CU-CTR-08 CAMBIAR) + **entorno** (rol mezclado) | P2 | Hueco de protocolo. No se cerro mes. |
| Hugo P-I01: OC insumos sin grupo Insumos; bandeja vacia | **Deuda conocida** (CU-INSUMOS-01 CAMBIAR, dato JT) | P2 | No promover Hugo a visador. Preview que no arma cadena es coherente con el seed. |
| Login operadores abre Modo demo | **Defecto nuevo** | P2 | Riesgo de visar folios demo. Se apago a mano. No se visaron docs demo. |
| CC se limpia al elegir cuenta (wizard OC) | **Defecto nuevo** | P3 | No bloqueo el envio; se re-eligio PACK. |
| Listado OC filtra mes sesion (P-C09 MIXTO) | **Defecto nuevo** (inconsistencia listado vs bandeja) | P3 | Bandeja Felipe si mostro OC-2026-0002 sin Todos. CU-COMPRAS-09 pide bandeja, no el listado emisor. |
| Clara sin organigrama ni bandeja OC por URL | **Defecto nuevo** o **entorno** RBAC AdminConcepto | P2 | No retest tarde. Skill: re-login tras concepto. |
| P-C18 / P-TES02 / P-NEG-04 / D17 / Emitir DTE | **Deuda conocida** o **LIMIT** de paquete | - | No pagar, no DTE, no SII. SMTP / productor maestro / workflows-admin / recepcion OC != stock / H14 / cobranza R4-18: no FAIL de piloto. |

P-C04 solo caso 1 nivel ($200.000 < $500.000). Escala 2 pasos (P-C04 sobre tope, P-CTR02, P-I03) **no cubierta**. P-C11 jefe emisor **no cubierta**. P-SIM **no cubierta**.

### Cobertura vs plan (60 IDs)

Acreditados en esta tanda (PASS real): P-PRE, P-C01, P-C04 parcial, P-C10, P-C12, P-C16 parcial, P-NEG-01, P-NEG-02, P-CTR09, anclas comercial D4/D11/D16/D7/D12-D15/Emitir.

No cubiertos o no retest: P-SIM, P-C02/03/05-08/11/13-15/17-24, P-I01-I06, P-CTR01-08/10 vivos, P-REV01-06 vivos, P-O01-O06, P-TES01-02, P-NEG-03/04.

### Defectos priorizados (accion)

1. **P1** Retest area del documento post-DTO (Comex / Admin / Agricola) con preview y envio.
2. **P1** Retest Paula emite PF + Bruno PIN 4821 (tras parche write/capture).
3. **P1** No usar admin@ como evidencia de CTR/reversa.
4. **P2** Seed: Bruno en Insumos+CTR; ROL-CTR sin cierre; Clara AdminConcepto.
5. **P2** Login no debe abrir Modo demo en operadores holding.
6. **P3** Wizard: no borrar CC al elegir cuenta; alinear filtro mes listado vs bandeja.

### Retest IDs (minimo, no bateria)

Obligatorios para cambiar el veredicto del paquete:

- **P-C02, P-C03, P-O01, P-NEG-03** (area explicita, no default emisor)
- **P-CTR01, P-CTR04, P-CTR10** (Paula alta + Bruno PIN; Natalia no paralelo)
- **P-REV01** (Bruno luego Clara; no admin@)

Recomendados si hay tiempo:

- **P-C04** monto > tope N1; **P-C11** Felipe emite Comex
- **P-C24** borrador no llena bandeja
- **P-I01** solo si Bruno queda en grupo Insumos (si no: STOPPER de dato)
- **P-TES02 / P-NEG-04** con factura ligada a OC pendiente (sin pagar)
- **P-SIM, P-O02, Clara organigrama** (re-login JWT)

No retest: D4, D11, D16, P-C01 cadena default OC-2026-0002, P-NEG-01, P-NEG-02.

### Criterio para listo con salvedades

Pasaria a **listo con salvedades** si P-C02/P-C03 y P-CTR01/P-CTR04 PASS, dejando como salvedad: reapertura un boton, notas de cobro sin bandeja, DTE/SMTP, productor no maestro, Hugo no es JT, cifras 50M/30M pendientes, Packing/AF stopper de dato.
