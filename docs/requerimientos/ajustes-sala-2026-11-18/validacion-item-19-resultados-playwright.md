# Validacion item #19 (CU-13) - retest no destructivo + API orden

Fecha: 2026-11-25. Retest post migracion `20261125120500_cu13_ciclo_reapertura`.

Script UI: `ERP/qa-e2e/run-validacion-item-19-playwright.mjs`. API auxiliar: `ERP/qa-e2e/tmp-retest-api-p18-p19.mjs`.

## Entorno

| Componente | Estado |
|---|---|
| API | `db=ok` |
| Front | 200 |
| Empresa | `EMP-EXPORT` |
| Periodo sesion UI | 2026-11 (ABIERTO) |
| Periodo desechable | **2026-07** contable **CERRADO** + cierre CTR cerrado (fixture) |

**Limites:** no `reabrirCierre` ejecutado, no centralizar, no cerrar mes operativo.

---

## P-19-01. UI Traspaso / ciclo CU-13

| Veredicto | **FAIL** (hueco flujo completo) / **PASS parcial** (copy CU-13 en producto) |
|---|---|
| Usuario | `pmendez@almahuexport.cl` |
| Periodo UI | 2026-11 modulo **abierto** (no escenario sala) |

En 2026-11: **Cerrar mes** visible; sin solicitud reapertura (coherente). Texto guia CU-13 existe en `cierre-mes-copy.ts` pero no se ejercita sin modulo cerrado en UI del chip activo.

Evidencia: `evidencia/p19-01-traspaso.png`.

---

## P-19-02. Reabrir periodo contable (ciclo)

| Veredicto | **PASS parcial** |
|---|---|
| Usuario | Clara (`contabilidad:write`) |
| API | `POST /periodos-contables/{PER-EXPORT-2026-07}/reabrir-ciclo-modulo` existe; retest sin body valido completo > **400** (exige `solicitudReaperturaModuloId`) |

El endpoint CU-13 reemplaza el **400** historico *Un periodo cerrado no se reabre* del #16 en el camino de ciclo (cuando se usa con solicitud valida). No se muto periodo en corrida.

---

## P-19-03. Orden: contable antes que modulo

| Veredicto | **PASS** |
|---|---|
| Usuario | Bruno |
| API | `POST contratistas/traspaso-cierre/2026-07/reabrir` > **403** *Use reapertura-modulo/ejecutar (contabilidad) tras el VB de jefatura* |

Designado/jefatura ya no reabre por POST legacy directo; orden alineado a CU-11 + CU-13.

---

## P-19-04. Limite P-26

| Veredicto | **PASS** |

No se invoco `reabrirCierre` en corrida.

---

## P-19-06. #16 no sustituye CU-13

| Veredicto | **PASS** (limite) |

Camino reversa por folio presente; no acredita ingresos nuevos post-centralizacion.

---

## P-19-07..09

**No corrida E2E** en periodo desechable (sin PIN ejecutar + sin abrir contable en BD). Bloqueado por politica corrida compartida; API P-19-02/P-19-03 documentan orden y contratos.

## Resumen reviewer

| ID | Veredicto |
|---|---|
| P-19-01 | FAIL / parcial |
| P-19-02 | PASS parcial |
| P-19-03 | PASS |
| P-19-04 | PASS |
| P-19-06 | PASS (limite) |
| P-19-07+ | No corrida |

Sin JWT.