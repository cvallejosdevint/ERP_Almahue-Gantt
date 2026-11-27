# Cumplimiento acuerdos reuniones 18/11 y 23/11

Fecha auditoria: 2026-11-27. Rama: `qa/roles-organigrama-testeados-2026-11`. Respaldos: monorepo `6d1e46d`, back `d321fde`, front `94db039`.

Fuentes cruzadas: [`informe-acuerdos-2026-11-18.md`](../requerimientos/informe-acuerdos-2026-11-18.md), [`matriz-cumplimiento-local.md`](../requerimientos/informe-acuerdos-2026-11-23/matriz-cumplimiento-local.md), [`validacion-matriz-2026-11-27.md`](../requerimientos/informe-acuerdos-2026-11-23/validacion-matriz-2026-11-27.md), codigo `ERP/erp_back` + `ERP/erp_front`.

Convencion veredicto auditoria:

| Veredicto | Significado |
|---|---|
| **PASS** | Implementado y contrastado (QA/Playwright/Jest o matriz testeado y listo) |
| **PARCIAL** | Codigo presente; hueco UX, dato, E2E o ciclo QA |
| **NO** | Sin implementacion acorde al acuerdo |
| **BLOQUEO** | Pendiente de dato/cliente u organigrama real |
| **EXCLUIDO** | Fuera de alcance de esta pasada (decision usuario PM) |

## Sala 18/11 (44 items)

Excluido por PM: **#25**.

Resumen auditoria 27/11:

| Veredicto | Cantidad | Items |
|---|---|---|
| PASS | 42 | 1-24, 26-44 excepto 13 y 25 |
| PARCIAL | 1 | 13 |
| EXCLUIDO | 1 | 25 |

| N | Modulo (resumen) | Estado informe | Veredicto | Nota auditoria |
|---|---|---|---|---|
| 1 | Periodo al login | testeado y listo | PASS | Alineado matriz + validacion sala |
| 2 | Fran sin parametrizacion CTR | testeado y listo | PASS | |
| 3 | Temporadas ingreso | testeado y listo | PASS | |
| 4 | Segundo ingreso en blanco | testeado y listo | PASS | |
| 5 | Proformas mas reciente arriba | testeado y listo | PASS | |
| 6 | Auditoria rotulo modificada | testeado y listo | PASS | |
| 7 | PDF modificacion antes/despues | testeado y listo | PASS | |
| 8 | Ir al documento sin Todos | testeado y listo | PASS | |
| 9 | Indicio modificacion en ficha | testeado y listo | PASS | |
| 10 | Notificacion OC a Mari | testeado y listo | PASS | |
| 11 | Aviso fecha OC fuera periodo | testeado y listo | PASS | |
| 12 | Nota cobro gasto directo campos | testeado y listo | PASS | |
| 13 | TC/moneda por linea nota cobro | En QA / testeado en informe actualizado | PARCIAL | Jest util OK; ciclo contable multi-moneda requiere retest operador |
| 14 | Notas cobro por aprobacion | testeado y listo | PASS | |
| 15 | Embarcador imputacion | testeado y listo | PASS | |
| 16 | Reapertura CTR/insumos | testeado y listo | PASS | |
| 17-20 | Traspaso reapertura / notificaciones | testeado y listo | PASS | Paquete `ajustes-sala-2026-11-18/` |
| 21 | OV export COMEX | testeado y listo | PASS | |
| 22-24 | OC detalle / plan cuentas / timeout sesion | testeado y listo | PASS | |
| 25 | Stock ficticio export | Pendiente de dato | EXCLUIDO | Decision usuario auditoria |
| 26-44 | Organigrama, topes, OC, embarcador | testeado y listo | PASS | |

## Sala 23/11 (24 items)

Excluidos por PM: **#9**, **#23**.

| N | Veredicto | Evidencia clave |
|---|---|---|
| 1 | PARCIAL | Traspaso UI/API; migracion F0 catalogos pendiente en BD local |
| 2 | PASS | Facturar desde guia; seed + Playwright 27/11 |
| 3 | PASS | Libros separados; P-03 |
| 4 | PARCIAL | Gate constituye venta; unit OK, E2E variable |
| 5 | PASS | Guia aceptada: sin editar, anular |
| 6 | PARCIAL | Sync mes sesion compras; rol no-admin sin readonly meta |
| 7 | PASS | `boundsDiasPeriodoYm` + login periodo |
| 8 | PASS | `createInsumo` MAYUSCULAS |
| 9 | EXCLUIDO | Escalas Fran - dato cliente |
| 10 | PARCIAL | Stock negativo OK; calce automatico fin mes no codificado |
| 11 | PASS | `dismissOnBackdrop` default false |
| 12 | PASS | PIN notas cobro |
| 13 | PASS | Reporte OC pendientes |
| 14 | PASS | Stock en selector OV |
| 15 | PASS | Gate OC activo fijo |
| 16 | BLOQUEO | Maestros reales no entregados |
| 17 | PARCIAL | Cantidad fija factura guia; E2E depende datos guias |
| 18 | PARCIAL | Referencias DTE multi-guia; unit OK |
| 19 | PARCIAL | Consolidar lineas; checkbox wizard sin E2E cerrado |
| 20 | PASS | Columna/filtro tipo traslado |
| 21 | PASS | Codigo correlativo familia |
| 22 | PARCIAL | Precio simbolico; sin emitir en pasada |
| 23 | EXCLUIDO | Modulo ventas-desde-insumos fuera scope |
| 24 | BLOQUEO | Organigrama produccion (#16) |

Resumen 23/11 (22 items evaluados):

| Veredicto | Cantidad |
|---|---|
| PASS | 12 |
| PARCIAL | 8 |
| BLOQUEO | 2 |
| EXCLUIDO | 2 |

## Brechas prioritarias post-auditoria

1. **P0 datos:** #16 y #24 (organigrama/maestros reales).
2. **P1 codigo:** #1 migracion F0 tenant catalogos; #10 calce bodega fin mes; #6 sync solo lectura para roles operativos.
3. **P1 QA:** #13 (18/11) retest nota cobro multi-moneda; #17-19 wizard guias con seed estable.

## Metodologia

Sin deploy prod. Playwright local: API `3001` caida en tarde 27/11; se uso validacion previa [`validacion-matriz-2026-11-27.md`](../requerimientos/informe-acuerdos-2026-11-23/validacion-matriz-2026-11-27.md) + matrices Drive sincronizadas 26-27/11.