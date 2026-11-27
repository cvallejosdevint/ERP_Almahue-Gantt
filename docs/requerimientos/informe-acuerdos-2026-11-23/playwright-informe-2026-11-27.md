# Playwright: informe acuerdos 23/11 (27/11/2026)

Entorno: `http://localhost:5174`, `admin@almahue.local`, **ALMAHUE EXPORT SPA**, periodo **2026-08** (modal Confirmar). Sin emitir DTE ni pulsar Sincronizar.

Script repetible: `ERP/qa-e2e/run-informe-acuerdos-p04-p06.mjs`. Salida JSON: [`playwright-results-p04-p06.json`](playwright-results-p04-p06.json).

## Resumen corrida noche 27/11

| ID | Resultado | Evidencia |
|---|---|---|
| P-01 | PASA (parcial) | `evidencia-p01-traspaso-paso2.png` |
| P-02 | PASA (parcial) | `pw-p20-p02-libro-guias.png` - Facturar deshabilitado en no venta |
| P-03 | PASA | `evidencia-p03-libro-ventas-playwright.png`, `pw-p03-p20-libro-guias.png` |
| P-04 | PASA (parcial) | Gate Facturar (mismo captura P-02). Wizard paso 3 pendiente |
| P-05 | BLOQUEO | Sin guia con acuse legal en BD |
| P-06 | PASA (parcial) | `pw-p06-sync-modal.png` - rango 2026-08-01 a 2026-08-31 |
| P-14 | PASA | `pw-p14-ov-stock-selector.png` |
| P-20 | PASA | Columna/filtro tipo traslado en Emitidas |
| P-17 a P-19 | BLOQUEO | GD-2026-110 es no venta; falta guia constituye venta para wizard |
| P-22 | NO EJECUTADA | Falta wizard GUIA paso 3 (tipo venta + copy $1) |

## Hallazgos

1. **Emitidas:** 1 guia `GD-2026-110`, **Traslado no venta** > accion Facturar inactiva (cubre #4 parcial).
2. **Recibidas:** pestana con datos; en corrida MCP previa **403** `GET guias-despacho-recibidas` (revisar permiso pantalla Ventas).
3. **Sync compras:** modal acota al mes de sesion; con **admin** las fechas son editables (pendiente operador sin `admin:write`).
4. **Periodo:** login fuerza modal; en headless conviene clic **Confirmar 2026-08** antes de cada modulo.

## Retest 27/11 tarde (QA runner)

Script: `ERP/qa-e2e/run-informe-acuerdos-p04-p06.mjs`. JSON: `playwright-results-2026-10.json` + `playwright-results-p04-p06.json`.

| Hallazgo | Resultado |
|---|---|
| Selector cliente Emitir GUIA | **Corregido en script**: `SearchableSelect` usa `button` `Buscar cliente…` + `Escribe para filtrar`, no `input[placeholder]`. |
| `P04_facturar_deshabilitado_nv: false` | **Falso positivo de asercion**: el boton deshabilitado se llama `Facturar (solo constituye venta)` (`aria-label`). Producto OK: `isDisabled=true` en `GD-INFORME-NV-01`. |
| Wizard GUIA paso 3 (`Tipo de traslado`) | **Parcial**: paso 1 cliente OK (`pw-p04-guia-paso3.png`). `validateStep(2)` exige precio > 0; `MontoInput` no avanza con `fill` simple - pendiente `pressSequentially` / blur. |
| P-02 `origen=guia` | PASS URL wizard factura desde `GD-INFORME-V-01`. |
| P-14 stock selector OV | PASS (`P14_stock_en_opcion: true`). |
| Stack | Ultima corrida: front `5174` cayo a mitad (P-06 `ERR_CONNECTION_REFUSED`); API caida al cierre. No levantar servicios duplicados si agente principal reinicia stack. |

## Pendiente Playwright

- P-04/P-22: wizard GUIA paso 3 - completar precio unitario (`MontoInput`) y llegar a combo **Tipo de traslado**.
- P-02/P-17-P-19: misma base con guia **constituye venta** (ind 1 o 9) ya en BD, abrir Facturar y **Cancelar** sin emitir.
- P-06: login como operador compras sin `admin:write` (fechas readonly).
- P-24 / P-06: mismos operadores.

## Corrida P-10 y exploratorio #24 (27/11 madrugada, mes **2026-10**, modo real)

Script: `ERP/qa-e2e/run-informe-p10-p24.mjs`. Seed: `ERP/erp_back/scripts/seed-informe-p10-p24.mjs` (escribe `informe-p10-seed.json`).

| ID | Resultado | Evidencia |
|---|---|---|
| P-10 | PASA (parcial) | `pw-p10-stock-negativo.png` (actual **-3** en `BOD-NEG-INF`). `pw-p10-movimiento.png` |
| P-24 | No pase (exploratorio) | `pw-p24-oc-sin-grupo.png` reproduce demo `sin_grupo`. **P-24 real:** Fran en organigrama emisor, sin menu Aprobaciones, con Estado de OC - pendiente #16 |

Salida JSON: [`playwright-results-p10-p24-2026-10.json`](playwright-results-p10-p24-2026-10.json).