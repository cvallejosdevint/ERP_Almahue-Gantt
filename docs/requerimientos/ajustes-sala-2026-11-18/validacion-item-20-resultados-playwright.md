# Validacion item #20 - retest CU-14 (P-20-01..06)

Fecha corrida: 2026-11-25 (retest post ola notificaciones). Empresa `EMP-EXPORT`. Periodo inspeccion UI: `2026-11`.

Script: `ERP/qa-e2e/run-validacion-item-20-p20.mjs`.

Restricciones: no `reabrirCierre`, no `traspasoCierre` ejecutado.

## Matriz

| ID | Veredicto | Usuario | Evidencia |
| --- | --- | --- | --- |
| P-20-03 | **PASS** | (lectura codigo) | `reabrirCierre` usa `upsertCu14ModuloReabierto` (notificacion contabilidad en codigo) |
| P-20-04 | **PASS** | (lectura codigo) | `traspasoCierre` con upserts CU-14; copy explicito *cerrar contable* aun limitado |
| P-20-01 | **FAIL** | cvidal@almahuexport.cl | Sin evento reapertura en corrida: campana sin copy CU-14 observable |
| P-20-02 | **PASS** | Clara + Bruno | Control negativo: tipos campana = CU-11/NCB, no confundir con CU-14 |
| P-20-05 | **FAIL** | Bruno (API) | `modificacionesPostCierre` sigue camino #16 |
| P-20-06 | **FAIL** | Bruno | Sin icono cierre > auditoria en Traspaso |

## Capturas

- `evidencia/p20-01-campana-clara.png`
- `evidencia/p20-02-campana-bruno.png`
- `evidencia/p20-06-traspaso-bruno.png`

## Resumen reviewer

- PASS: 3 (P-20-02, P-20-03, P-20-04)
- FAIL: 3 (P-20-01, P-20-05, P-20-06)
- E2E ciclo P-20-13: no corrida (limite)

**Producto CU-14:** parcial en backend (hooks notificacion); UI icono auditoria y avisos campana sin evento real siguen en **FAIL** en corrida sin re-cierre.

Sin JWT.