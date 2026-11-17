# Plan recorrido CTR → Compras → Contabilidad (mayo 2026)

**Entorno:** local `http://localhost:5174` · API `http://localhost:3001/api/v1`  
**Empresa:** `EMP-EXPORT` (ALMAHUE EXPORT SPA)  
**Periodo objetivo:** `2026-05` (mayo) - mes nuevo (no reusar abril 2026)  
**Ejecucion:** Playwright desde el front (login UI por operador)  
**Regla:** admin solo en prep (periodo / organigrama / VºBº / maestros).  
**PIN:** `4821` · passwords operadores `demo123`

Resultados: `docs/qa/resultados/2026-11-11-recorrido-ctr-compras-conta-mayo/`  
Script: `ERP/qa-e2e/run-recorrido-mayo-2026.playwright.mjs`  
Prep: `ERP/qa-e2e/prep-recorrido-mayo-2026.mjs`

---

## Matriz (todo lo PASS + FAIL/parcial de abril)

| ID | Cuenta | Accion | Esperado |
|---|---|---|---|
| PREP-01 | admin | Periodo `2026-05` ABIERTO + activo | OK |
| PREP-02 | admin | Cargos CTR/ADM + VºBº Bruno/Clara | OK |
| PREP-03 | admin | Maestros labor/actividad/tarifa/contratista mayo | OK |
| CTR-01 | Paula | 3 ingresos mayo (07/08/09) | listados |
| CTR-02 | Paula | Editar cantidad de uno | monto recalcula |
| CTR-03 | Paula | Eliminar uno | sale del listado |
| CTR-04 | Paula | Proformas A/B/C BORRADOR | OK |
| CTR-05 | Paula | Editar C | BORRADOR actualizado |
| CTR-06 | Paula | Eliminar C | no listada |
| CTR-07 | Bruno | A/B → DEFINITIVA sin cadena | DEFINITIVA (fix abril) |
| CMP-01 | Elena | Alta factura `90526` | aparece |
| CMP-02 | Elena | Asociar A+B (N:1) | saldo cubierto (fix parcial) |
| CMP-04 | Elena | Contabilizar | CONTABILIZADA + asiento (fix parcial) |
| CON-01 | Clara | Ver asiento en Diario | visible |
| CTR-09 | Bruno | Cerrar traspaso `2026-05` | cerrado |
| REV-01/02/03 | Paula→Bruno→Clara | Ciclo VºBº reversa | edicion habilitada |
| NEG-01 | Elena | No crea proforma | 403 / sin accion |
| NEG-02 | Paula | No contabiliza libro | sin accion / 403 |
| CFG-! | admin | `!` stoppers CTR | grupos legacy / roles / cuentas |

---

## Datos mayo

| Dato | Valor |
|---|---|
| Contratista | `CTR-MAY26` · RUT `76.900.526-K` · Servicios Agricolas Mayo SpA |
| Labor | codigo `0526` |
| Fechas ingreso | `2026-05-07`, `2026-05-08`, `2026-05-09` |
| PF-A / PF-B / PF-C | `PF-MAY26-A` 135000 · `PF-MAY26-B` 120000 · `PF-MAY26-C` 45000 |
| Factura | folio `90526` · total 238000 · fecha `2026-05-15` |
