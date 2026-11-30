# Resultados de pruebas: informe acuerdos 23/11 (P-01 a P-24)

Fecha: **2026-11-28** (retest Playwright post-iteracion auditoria `erp_back b6319e3`, `erp_front 9262aa5`). Corrida previa 27/11 abajo. Plan cierre: [`plan-cierre-pendientes-2026-11-27.md`](plan-cierre-pendientes-2026-11-27.md). Plan: [`plan-pruebas.md`](plan-pruebas.md). Matriz canon: [`matriz-cumplimiento-local.md`](matriz-cumplimiento-local.md). Un pase es solo **Esperado (sala)**. No se emitio DTE, no se pago, no se cerro mes.

**Entorno 28/11:** `start-local-stack.ps1` (API reiniciada), health `db=ok`, front :5174 HTTP 200. Seeds guias idempotentes (`skip GD-INFORME-*`). Harness: fix `dismissModals` en P-10 script; P-17 warm-up antes de multi-guia.

### 2a pasada 28/11 (parciales #1 #19 #22 #24)

| # | Resultado | Evidencia |
|---|---|---|
| 1 | PASA | POST `traspasar` 201 (`P01_post_ok`); UI wizard; F0 `apply-migraciones`; Jest traspasar. Usuario: admin / EMP-EXPORT. |
| 19 | PASA | E2E `P19_PASS`: conflicto nombres + checkbox **Unir por tipeo** (`playwright-results-p19-p22-only.json`, `pw-p19-unir-tipeo.png`). Fix API `codigoProducto` en lineas. |
| 22 | PASA | `P22_PASS`: ind `1 Operación constituye venta`, aviso precio 1 CLP, precio unitario `1` paso 2 (30/11, `playwright-results-p19-p22-only.json`). Harness fix precio paso 2 + SearchableSelect tipo traslado. |
| 24 | PASA | `fca.vasquez@almahuexport.cl`: sin menu Aprobaciones, enviar OC OK (`P24_PASS`, `pw-p24-fran-emisor.png`). |

### Retest 28/11 - resumen por item (#)

| # | Resultado | Nota corta |
|---|---|---|
| 1 | PASA | Cerrado en 2a pasada (POST + UI + F0). |
| 2 | PASA | Facturar V-01, wizard `origen=guia`. |
| 3 | PASA | Recibidas 19 filas, sin 403. |
| 4 | PASA | NV deshabilitada + paso 3 GUIA con label Tipo de traslado (`P04_tipo_traslado: true`). |
| 5 | PASA | Aceptada sin Editar, Anular visible. |
| 6 | PASA (parcial) | Modal sync; Desde/Hasta 2026-10-01..31 con labels. |
| 7-9 | Sin rerun | Jest/ bloqueo datos previo (#9 excluido dato). |
| 10 | PASA | Movimiento negativo + saldo -3 en UI (`P10_PASS: true`, `bmolina@almservices.cl`). |
| 11-16 | Sin rerun | Jest / bloqueo #16 dato. |
| 17 | PASA (parcial) | Multi-guia URL 2 ids; cantidad en copy; precio input sin assert. |
| 18 | PASA (parcial) | 2 guias API + wizard carga. |
| 19 | PASA | Checkbox **Unir por tipeo** E2E (2a pasada). |
| 20 | PASA | Columna tipo traslado. |
| 21-23 | Sin rerun | #23 pendiente codigo (excluido). |
| 22 | PASA | Cerrado 30/11 en 2a pasada (#22). |
| 24 | PASA | Fran `fca.vasquez@almahuexport.cl` pase sala (2a pasada). Exploratorio `qa-p24-sin-grupo@` no cuenta. |

**Playwright 28/11:** `run-informe-acuerdos-p04-p06.mjs` exit 0; `run-informe-p17-p22.mjs` exit 0; `run-informe-p10-p24.mjs` P-10 exit 0 (P-24 exploratorio sin usuario); `run-informe-p01-traspaso.mjs` exit 0.

## Recuento P-01 a P-24 (acumulado post-28/11)

| Resultado | Cantidad | IDs |
|---|---|---|
| PASA | 15 | P-02, P-03, P-04, P-05, P-07, P-08, P-10, P-11, P-12, P-13, P-14, P-15, P-20, P-21, P-22 |
| PASA (parcial) | 2 | P-06, P-17 |
| FALLA | 0 | - |
| BLOQUEO | 3 | P-09, P-16, P-23 |
| NO EJECUTADA | 0 | - |
| **Total** | **24** | |

**Entorno (27/11):** local levantado en corrida 27/11 PM (`postgresql-x64-18`, `erp_back` :3001 `db=ok`, `erp_front` :5174 HTTP 200). `npx prisma migrate deploy` **bloqueado** en `20261125180000_subcuenta_contable` (FK ya existe); no se forzo resolve. **Mes QA informe: 2026-10** (GoSocket + seed emitidas). Login principal `admin@almahue.local` / **EMP-EXPORT**; P-10 `bmolina@almservices.cl` / EMP-SERVICES.

**Playwright:** plugin Playwright, pagina completa, sin achicar viewport. Informe 27/11: [`playwright-informe-2026-11-27.md`](playwright-informe-2026-11-27.md). Sin emitir DTE.

Estados de producto (matriz sala): ver tabla en [`matriz-cumplimiento-local.md`](matriz-cumplimiento-local.md). **P-23** = pendiente de codigo; **P-16, P-09, P-24** = pendiente de dato organigrama.

P-PRE (ambiente): usable (health + login + prompt de mes). No es item de matriz.

## Specs Jest / node (sin producto arreglado)

Back `ERP/erp_back` (`npx jest --runInBand` sobre specs tocados):

| Suite | Resultado |
|---|---|
| `guias-factura.util.spec.ts` | PASA |
| `guia-constituye-venta.util.spec.ts` | PASA |
| `familia-insumo-activo-fijo.util.spec.ts` | PASA |
| `canonical-builder.spec.ts` | PASA |
| `pin-aprobacion.spec.ts` | PASA |
| `notas-cobro.aprobacion.spec.ts` | PASA |
| `libro-compras-sync-period.util.spec.ts` | PASA |
| `insumos.service.spec.ts` | PASA (retest 26/11: `DEVOLUCION_NC exige factura y no usa el CPP`) |
| `stock-bodega.util.spec.ts` | PASA (27/11: negativo solo con `permiteStockNegativo`) |
| `admin.service.spec.ts` (`traspasar`) | PASA |
| `catalogos.service.spec.ts` / `monedas.service.spec.ts` (F0 tenant) | PASA (27/11 tarde) |
| `admin-maestros-io.node.spec.ts` (labores, afUbicaciones) | PASA (27/11 tarde) |

Retest 27/11 back (subconjunto informe): `guias-factura.util`, `libro-compras-sync-period`, `notas-cobro.aprobacion` **8 tests PASA**; `admin traspasar` **PASA**.

Front 27/11: `guias-factura`, `guia-constituye-venta`, `useBackdropDismiss`, `emitir-ov-helpers` **70 tests / 70 PASA** (fix expect stock `1250.50`). `traspasar-otra-empresa.util` **PASA** (26/11).

**Corrida 27/11 PM:** Back Jest informe (5 suites util + `createInsumo` + `traspasar`): **17 PASS**. Front `node --experimental-strip-types --test` (5 specs informe): **72 PASS**. Playwright: `run-informe-p01-traspaso.mjs` **OK** (`playwright-results-p01.json`); `run-informe-acuerdos-p04-p06.mjs` **OK** (`playwright-results-2026-10.json` - P02 wizard, P03 recibidas, P04 gate, P14 stock, P20 columna; P04 wizard GUIA paso 3 y fechas P06 vacias en label); `run-informe-p10-p24.mjs` P-24 exploratorio OK, P-10 movimiento OK / saldo UI no leido.

**Harness QA (no producto):** `informe-login-helper.mjs` (login API + sesion), `run-informe-acuerdos-p04-p06.mjs`, `run-informe-p17-p22.mjs`, `run-informe-p01-traspaso.mjs`. Seed extra: `GD-INFORME-V-02` en `seed-informe-guias-export.mjs`.

**18/11 #13 (NCB TC):** Jest `nota-cobro-moneda.util` + `notas-cobro.aprobacion` **PASA** (cierre 27/11 noche). Sin corrida Playwright CU-18 completa.

## Casos P-01 a P-24

| ID | Resultado | Evidencia / motivo |
|---|---|---|
| P-01 | PASA (parcial) | Playwright 27/11 PM: `/catalogos/centros-costo`, boton **Traspasar otra empresa**, copy **Sin sync**, paso 2 destino, Traspasar deshabilitado sin destino (`playwright-results-p01.json`). Jest `traspasar` PASA. Falta POST real P01-E05/E06 y migracion F0 si aplica. |
| P-02 | PASA | Seeds `GD-INFORME-V-01/02`. Playwright: **Facturar** habilitado; URL wizard `origen=guia` (`playwright-results-2026-10.json`, `pw-p02-wizard-guia.png`). Sin emitir DTE. |
| P-03 | PASA | Libro ventas + guias Emitidas/Recibidas. **403 corregido** (GET recibidas sin flag insumos). GoSocket **15 recibidas** EXPORT oct-2026 tras sync. UI **Traer de GoSocket** en libro Ventas. |
| P-04 | PASA (parcial) | Playwright: NV muestra boton **Facturar (solo constituye venta)** y `isDisabled` true (`P04_facturar_deshabilitado_nv`). Emitir GUIA paso 3: timeout label **Tipo de traslado** (`P04_tipo_traslado: false`). Jest gate PASA. |
| P-05 | PASA | `GD-INFORME-ACEPT-01`: sin accion **Editar**, **Anular** visible (`playwright-results-p17-p22.json` 27/11 noche). |
| P-06 | PASA (parcial) | Playwright PM: modal sync libro compras visible (`P06_modal: true`). `getByLabel` Desde/Hasta vacio con admin (revisar selector / operador sin admin). Evidencia `pw-p06-sync-modal.png`. |
| P-07 | PASA | Login mostro **Seleccionar periodo contable**; se confirmo 2026-10. Emitir GUIA: fecha de emision **2026-10-31** (ultimo dia del mes de sesion, no 25/11). Pickers Emitir con `min`/`max` de periodo. |
| P-08 | PASA | Unitario `createInsumo`: nombre/detalle/unidad MAYUSCULAS, codigo `EMB-PZ-0001`, stock 0, sin `applyStockDelta`. UI maestro: codigo oculto al alta; hint MAYUSCULAS. No se guardo articulo nuevo. |
| P-09 | BLOQUEO | Falta tabla area/cargo/gerencia de Fran (#16). No se invento escala. No se viso OC como superadmin. |
| P-10 | PASA (parcial) | Jest `stock-bodega` PASA. Playwright PM: movimiento traslado `QA-P10-INS` **confirmado** (`P10_movimiento_guardado: true`); lectura UI stock **-3** no detectada en esta corrida (`P10_PASS: false`; corrida madrugada si mostro -3). Sin calce fin de mes. |
| P-11 | PASA | Unitario: shell **no** cierra por overlay salvo `dismissOnBackdrop true`. `Modal` default `false`. No se sustituyo con Escape/X. |
| P-12 | PASA | Unitario PIN exactamente 4; copy corto; motivo usuario sin JWT/SQL. Back notas-cobro aprobacion PASA. No se contabilizo ni pago. PIN 4821 no se uso (no se viso). |
| P-13 | PASA | UI `/compras/reporte-oc-pendientes`: titulo **Estado de ordenes de compra**. Columnas solicitante, codigo OC, aprobador, CC, estado, factura. Filas con BORRADOR, PENDIENTE_APROBACION, APROBADO, RECEPCIONADA. Fusion depto/usuario no se corrio (P-L03). |
| P-14 | PASA | Playwright 27/11: paso 2 OV, opcion `EX-CEREZA-CAJ · … · stock 1320`. Evidencia `pw-p14-ov-stock-selector.png`. Jest `labelInsumoSelector` PASA. |
| P-15 | PASA | DTO `ordenCompraId` obligatorio. Dialogo filtra OC `ACTIVO_FIJO` en APROBADO o posterior. Familias `getActivoFijoFamilias`. No se dio de alta AF. |
| P-16 | BLOQUEO | Pendiente de dato HTML. Seed/demo no es pase. |
| P-17 | PASA (parcial) | Jest PASA. E2E multi-guia `origen=guia` carga (`pw-p17-19-wizard-multi-guia.png`); cantidad fija en copy; selector precio no assertado en esta corrida. |
| P-18 | PASA (parcial) | Seed `GD-INFORME-V-02` + 2 ids API. Jest refs tipo 52. Wizard multi-guia abierto; refs en cabecera no visibles sin emitir. |
| P-19 | PASA (parcial) | Jest consolidacion PASA. Checkbox **unir por tipeo** no detectado en paso 1 (revisar UX / paso wizard). |
| P-20 | PASA | Playwright 27/11: columna **Tipo de traslado** en Emitidas; valor **Traslado no venta** en GD-2026-110; filtro en cabecera. Evidencia `pw-p20-p02-libro-guias.png`. Recibidas: consola 403 (P-03). |
| P-21 | PASA | Unitario correlativo `FAM-SUB-NNNN` y `updateInsumo` no cambia codigo. UI: codigo hidden al crear, disabled al editar. |
| P-22 | PASA | Unitario constante `1`. Playwright GUIA paso 3 ind 1: aviso simbolico + precio `1` al Anterior (`pw-p22-guia-precio-simbolico.png`, `playwright-results-p19-p22-only.json` 30/11). Usuario sesion: admin / EMP-EXPORT. |
| P-23 | BLOQUEO | Sin pantalla / diseno MJ-Agustin. Insumos no tiene factura de venta. Un DTE 33 de Ventas no acredita. |
| P-24 | BLOQUEO | **Pase sala (re-etiquetado 27/11):** emisor en organigrama del area (eslabon menor) puede **enviar OC a aprobacion**; **no** ve submenú Compras › **Aprobaciones**; **si** ve listado / **Estado de OC** para pendientes. No es OC sin cadena. Bloqueo: organigrama #16 (Fran). Corrida exploratoria `qa-p24-sin-grupo@` solo documenta bug actual (`sin_grupo`), **no** cuenta como pase: `pw-p24-oc-sin-grupo.png`. |

## Limites (no cuentan en el recuento de 24)

| ID | Nota |
|---|---|
| P-L01 | No se probo sync automatico. |
| P-L02 | No hay pantalla de bodegas cruzadas; no FAIL. |
| P-L03 | Excel fusion depto/usuario no corrido. |
| P-L04 | Sin emision DTE, CAF, GoSocket, sync real. |
| P-L05 | Sin cierre/reapertura de mes. |
| P-L06 | Sin depreciacion / auto-alta AF / gate stock recepcion. |
| P-L07 | NC/ND export y PDF asiento nota de cobro fuera. |
| P-L08 | Sin entidad GrupoEmision. |

## Defectos vs deuda (no se corrigieron)

| Tema | Clasificacion | Nota |
|---|---|---|
| Libro ventas / libro guias HTTP 500 | **corregido en local** | Columna `referenciasDte` faltaba en BD. Tras DDL, `GET /documentos?libro=1`, `GET /guias-despacho` y `GET /libro-comercial?ambito=despachos` responden 200 (array vacio en muestra). Repetir Playwright P-02 a P-05 y P-17 a P-20 con guias en BD. |
| Stock en selector OV (P-14) | **corregido + Playwright 27/11** | Combo OV con `stock NNN`. |
| Recibidas guias 403 (P-03) | **corregido 27/11** | GET list sin `assertRecibeInsumosConGuia`; sync Ventas `libro-guias-despacho/sincronizar-gosocket`. |
| Copy wizard GUIA "factura solo desde OV" | posible choque con #2 | No se emitio. |
| `applyStockDelta` negativo | **corregido 27/11** | Solo bodega con `permiteStockNegativo`. QA `BOD-NEG-INF`. |
| Usuario sin cargo + enviar OC | bug demo 23/11, no requisito | Requiere organigrama #16. P-24 valida menu + enviar con Fran en emision. |
| Jest `DEVOLUCION_NC` CPP | **corregido** | Spec alineado a regla sala: NC no recalcula CPP. `notas-cobro.aprobacion.spec` mock delegaciones. |

## Retest

1. Arreglar 500 de `guias-despacho` / libro comercial **sin** migrate deploy a ciegas; repetir P-02 a P-05 y P-17 a P-20 con guias **ya** en BD.
2. Login no-admin para P-06 (rango readonly). P-24: `fca.vasquez` tras organigrama #16 (menu sin Aprobaciones, enviar OC si).
3. P-01: completar traspaso real + `QA-ISO-01` / cambio de empresa (UI wizard ya visto).
4. P-14: OV nueva, stock en el combo de producto.
5. P-16 / P-23 / P-09 / P-10: esperan dato de sala.
6. Cobertura transcripcion vs 24 items: [`cobertura-transcripcion-planilla-24.md`](cobertura-transcripcion-planilla-24.md).
