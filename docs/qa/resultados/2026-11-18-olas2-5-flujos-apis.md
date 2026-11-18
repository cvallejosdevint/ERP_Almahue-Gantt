# Olas 2-5 - flujos y front vs back (2026-11-18)

**Entorno:** codigo local. Un gap no detuvo la ola siguiente. Sin JWT.

## Conteo

| Ola | PASS codigo | FAIL | BLOCKED live | GAP |
|---|---|---|---|---|
| 2 Compras | 6 | 0 | 4 | 1 |
| 3 Insumos+CTR | 5 | 0 | 4 | 1 |
| 4 Tesoreria+conta | 5 | 0 | 3 | 1 |
| 5 AF+reportes | 4 | 0 | 3 | 1 |

## Ola 2 Compras + OC

| Flujo | Resultado | Nota |
|---|---|---|
| OC wizard correlativo | PASS codigo | `allocateOcNumero` vigente |
| Enviar a aprobacion | BLOCKED live | requiere seed + front |
| Recepcion antes factura | PASS codigo | menu entre Aprobaciones y Libro |
| Libro sin Contabilizar huerfano | PASS codigo | #34 |
| Cotiz CRUD | PASS | redirect a ordenes |
| APIs viejas cotiz | PASS | no hay menu cotizaciones |

## Ola 3 Insumos + CTR

| Flujo | Resultado | Nota |
|---|---|---|
| Guia > stock | PASS codigo | confirmacion fisica |
| Consumo packing | PASS codigo | baja al aprobar |
| Ingreso diario | BLOCKED live | usar Fran/Diego |
| Proforma sin cadena OV | PASS | OV eliminada a proposito |
| Cadena OV bandeja | PASS | 0 rutas `/comercial/aprobaciones` |

## Ola 4 Tesoreria + contabilidad

| Flujo | Resultado | Nota |
|---|---|---|
| Asiento cartola | PASS codigo | `CARTOLA:{id}` |
| Pago sin asiento PAGO | PASS codigo | ciclo 21/08 |
| Mayor sin ANULADO | PASS codigo | `asientosParaReporte` CONTABILIZADO |
| Carga masiva atomica | GAP | #9 En QA, no se cierra |
| Cartola duplicados | GAP | #26 En QA |

## Ola 5 AF + reportes

| Flujo | Resultado | Nota |
|---|---|---|
| Alta AF solo OC | PASS codigo | sin alta libre |
| ER mensual vs ESF corte | PASS codigo | util + spec febrero |
| TAF en plan cuentas | GAP | #23 En QA |
| Excel/PDF institucional | PASS codigo | PageHeader outline |

## APIs huerfanas / deprecadas

| API / ruta | Estado |
|---|---|
| `GET/POST /workflows-admin` | legacy DK-G8, no usar en QA organigrama |
| `/compras/cotizaciones` `/comercial/cotizaciones` | redirect front |
| `buscarReceptor` | eliminado de Emitir |
| Cadena OV / `AprobacionOv` | eliminada (D4) |
| `historial` | autenticado sin permiso de modulo |
| billing-gateway GoSocket | fuera de campana (no SII live) |

## Front = back

Pantallas testeadas bajo `services/real/api.ts`. Mock solo demo store. No se completo Playwright end to end (BLOCKED entorno). Siguiente: `almahue-qa-runner` con operadores de `2026-11-18-usuarios-organigrama.md`.
