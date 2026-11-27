# Validacion item #17 - Resultados Playwright + API (retest CU-11)

| Campo | Valor |
|---|---|
| Fecha corrida | 2026-11-25 |
| Agente | QA TI (almahue-qa-runner retest ola CU-11..14) |
| Plan | [validacion-item-17-plan-pruebas.md](validacion-item-17-plan-pruebas.md) |
| Front | http://localhost:5174 |
| API | http://127.0.0.1:3001/api/v1 (db=ok) |
| Empresa | EMP-EXPORT |
| Commit erp_back | 587ac1e |
| Commit erp_front | 9243fad |
| Designado CTR (BD) | U-EX-BRUNO (fixture SQL) |
| Periodo CTR cerrado usado | 2026-09 |

## Resumen ejecutivo

| ID | Veredicto | Usuario |
|---|---|---|
| P-17-01 | **FAIL** | pmendez@almahuexport.cl |
| P-17-02 | **BLOCKED** | pmendez@almahuexport.cl |
| P-17-07 | **BLOCKED** | blagos@almahuexport.cl |
| P-17-04 | **FAIL** | blagos@almahuexport.cl |
| P-17-05 | **PASS parcial** | cvidal@almahuexport.cl |
| P-17-11 | **FAIL** | blagos@almahuexport.cl / cvidal@almahuexport.cl |

Conteos: **1 PASS**, **3 FAIL**, **2 BLOCKED**

## Detalle casos

### P-17-01

| Campo | Valor |
|---|---|
| Usuario | pmendez@almahuexport.cl |
| Veredicto | FAIL |

Solicitar=false, Reabrir mes=false, Realizar=false. Captura evidencia/p17-01-traspaso-solicitar.png. Periodo UI aprox 2026-09.

---

### P-17-02

| Campo | Valor |
|---|---|
| Usuario | pmendez@almahuexport.cl |
| Veredicto | BLOCKED |

POST solicitud periodo=2026-08 -> HTTP 409. estado=undefined. id=n/a.

---

### P-17-07

| Campo | Valor |
|---|---|
| Usuario | blagos@almahuexport.cl |
| Veredicto | BLOCKED |

Designado BD=U-EX-BRUNO (fixture SQL). POST 400. UI solicitar=false realizar=false reabrir=false. evidencia/p17-07-bruno-vb-jefatura.png

---

### P-17-04

| Campo | Valor |
|---|---|
| Usuario | blagos@almahuexport.cl |
| Veredicto | FAIL |

POST vb-jefatura -> HTTP 409. estado=undefined. Sin reabrirCierre ejecutado.

---

### P-17-05

| Campo | Valor |
|---|---|
| Usuario | cvidal@almahuexport.cl |
| Veredicto | PASS parcial |

GET solicitud estado=PENDIENTE_EJECUCION. POST ejecutar (sin confirmar ciclo) HTTP 400. Mensaje: pin must match /^\d{4}$/ regular expression

---

### P-17-11

| Campo | Valor |
|---|---|
| Usuario | blagos@almahuexport.cl / cvidal@almahuexport.cl |
| Veredicto | FAIL |

Bruno texto relevante=false. Clara CU-14=false. evidencia/p17-11-campana-bruno.png evidencia/p17-11-campana-clara.png

---

## Handoff almahue-qa-reviewer

- PASS: P-17-05
- FAIL: P-17-01, P-17-04, P-17-11
- BLOCKED: P-17-02, P-17-07

Sin JWT en este archivo.