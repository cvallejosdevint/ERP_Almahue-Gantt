# Recorrido de testing - sala 18/11/2026

Estados: sincronizado Drive 26/11/2026. HTML interactivo: [recorrido-testing/index.html](recorrido-testing/index.html).

Capturas con pins (todas las olas, 1536x960): `node ERP/qa-e2e/run-recorrido-olas-capturas.mjs` + `node ERP/qa-e2e/run-recorrido-ola-2-capturas.mjs` (si falta ola 2) + `node tools/build-recorrido-olas-html.mjs`. Manifest: `recorrido-testing/olas-capturas-manifest.json`.

Empresa **ALMAHUE EXPORT SPA**. Front `http://localhost:5174`. No emitir DTE ni cerrar mes salvo caso explicito en plan.

## Ola 1 - Ola 1 - Bugs sala

Script sugerido: `ERP/qa-e2e/run-ajustes-sala-2026-11-18.mjs`. Plan: [plan-pruebas.md](plan-pruebas.md).

| # | Estado | Prueba | Ruta rapida |
| :---: | :--- | :--- | :--- |
| 1 | testeado y listo | P-01 | Login > modal periodo (Fran y Mari, contextos distintos) |
| 2 | testeado y listo | P-02 | Contratistas (menu Fran sin Parametrizacion) |
| 3 | testeado y listo | P-03 | Contratistas > Ingreso diario |
| 4 | testeado y listo | P-04 | Contratistas > Ingreso diario (segundo registro) |
| 5 | testeado y listo | P-05 | Contratistas > Proformas |
| 6 | testeado y listo | P-06 | Contratistas > Auditoria |
| 7 | testeado y listo | P-07 | Contratistas > Reversa / PDF modificacion |
| 8 | testeado y listo | P-08 | Contratistas > Ir al documento |
| 9 | testeado y listo | P-09 | Contratistas > Ficha proforma |
| 10 | testeado y listo | P-21 | Compras > Orden de compra > Enviar aprobacion + bandeja Mari |
| 11 | testeado y listo | P-22 | Compras > OC nueva (aviso fecha vs periodo sesion) |
| 22 | testeado y listo | P-23 | Compras > Bandeja aprobacion OC (detalle linea) |
| 24 | testeado y listo | P-15 | Sesion idle / cierre pestanas ERP |
| 39 | testeado y listo | P-ORG-14 | Contratistas > Ingreso (un selector contratista) |
| 40 | testeado y listo | P-ORG-15 | Compras > Bandeja OC periodo activo |

Recorrido HTML: [recorrido-ola-1.html](recorrido-testing/recorrido-ola-1.html).

## Ola 2 - Ola 2 - Notas de cobro

Recorrido con capturas (26/11): [recorrido-ola-2.html](recorrido-testing/recorrido-ola-2.html). PNG en `recorrido-testing/evidencia/`. Regenerar: `node ERP/qa-e2e/run-recorrido-ola-2-capturas.mjs`.

Script sugerido: `ERP/qa-e2e/run-ncb-cadena-aprobacion.playwright.mjs`. Plan: [plan-pruebas.md](plan-pruebas.md).

| # | Estado | Prueba | Ruta rapida |
| :---: | :--- | :--- | :--- |
| 12 | testeado y listo | P-17 | Compras > Notas de cobro gasto directo |
| 13 | En QA | P-18 | Compras > Nota cobro (moneda por linea, TC, IVA peso) |
| 14 | testeado y listo | P-19 | Compras > Notas aprobacion + contabilizar al aprobar |
| 15 | testeado y listo | P-20 | Compras > Nota embarcador |
| 42 | testeado y listo | P-ORG-17 | Compras > Nota embarcador total y orden facturas |

Recorrido HTML: [recorrido-ola-2.html](recorrido-testing/recorrido-ola-2.html).

## Ola 3 - Ola 3 - Cierre y reapertura

Script sugerido: `ERP/qa-e2e/run-validacion-item-17-20-trazabilidad.mjs`. Plan: [plan-pruebas.md](plan-pruebas.md).

| # | Estado | Prueba | Ruta rapida |
| :---: | :--- | :--- | :--- |
| 16 | testeado y listo | P-10 | Contratistas e Insumos > Cierre modulo (UI reapertura) |
| 17 | testeado y listo | P-11 | Traspaso reapertura (usuario > jefatura > contabilidad) |
| 18 | testeado y listo | P-12 | Compras / Ventas / Tesoreria con mes contable cerrado |
| 19 | testeado y listo | P-13 (limite) | Contabilidad > dos aperturas (limite documentado) |
| 20 | testeado y listo | P-14 | Contabilidad > notificaciones e icono auditoria |
| 41 | testeado y listo | P-ORG-16 | Insumos > Reapertura jefatura |

Recorrido HTML: [recorrido-ola-3.html](recorrido-testing/recorrido-ola-3.html).

## Ola 4 - Ola 4 - COMEX / inventario

Script sugerido: `ERP/qa-e2e/run-ajustes-sala-2026-11-18.mjs (P-16, P-27 limite)`. Plan: [plan-pruebas.md](plan-pruebas.md).

| # | Estado | Prueba | Ruta rapida |
| :---: | :--- | :--- | :--- |
| 21 | testeado y listo | P-16 | Ventas > OV exportacion paso 1 COMEX |
| 25 | Pendiente de dato | P-27 / dato cliente | Ventas > OV exportacion (definicion stock - espera Agustin) |

Recorrido HTML: [recorrido-ola-4.html](recorrido-testing/recorrido-ola-4.html).

## Ola 5 - Ola 5 - Subcuentas y lineas OC

Script sugerido: `ERP/qa-e2e/run-items-42-43-44.mjs`. Plan: [plan-pruebas.md](plan-pruebas.md).

| # | Estado | Prueba | Ruta rapida |
| :---: | :--- | :--- | :--- |
| 23 | testeado y listo | P-24 | Parametrizacion > Plan de cuentas + subcuentas |
| 43 | testeado y listo | P-ORG-18 | Compras > OC wizard dos elementos costo |
| 44 | testeado y listo | P-ORG-19 | Compras OC insumos subcuenta + Contratistas labor |

Recorrido HTML: [recorrido-ola-5.html](recorrido-testing/recorrido-ola-5.html).

## Ola 6 - Ola 6 - Organigrama y escalas

Script sugerido: `ERP/qa-e2e/run-p-org-01-13.playwright.mjs`. Plan: [plan-pruebas.md](../organigrama-escalas-2026-11-18/plan-pruebas.md).

| # | Estado | Prueba | Ruta rapida |
| :---: | :--- | :--- | :--- |
| 26 | testeado y listo | P-ORG-01 | Admin > Escalas / primer eslabon OC OR |
| 27 | testeado y listo | P-ORG-02 | Admin > Organigrama ramas jerarquicas |
| 28 | testeado y listo | P-ORG-03 | Admin > Organigrama areas |
| 29 | testeado y listo | P-ORG-04 | Admin > Usuario tab topes por modulo |
| 30 | testeado y listo | P-ORG-05 | Admin > Topes titular y backup |
| 31 | testeado y listo | P-ORG-06 | Compras > Cadena por monto OC |
| 32 | testeado y listo | P-ORG-07 | Contratistas > Proforma a jefe (no paralelo) |
| 33 | testeado y listo | P-ORG-08 | Enviar aprobacion > selector destinatario |
| 34 | testeado y listo | P-ORG-09 | Admin > Ramas por modulo |
| 35 | testeado y listo | P-ORG-10 | Admin > Roles Fran vs Sigrid |
| 36 | testeado y listo | P-ORG-11 | Admin > Vista organigrama informativa |
| 37 | testeado y listo | P-ORG-12 | Admin > Arbol cargos sin personas |
| 38 | testeado y listo | P-ORG-13 | Admin > Organigrama PDF + parametrizacion |

Recorrido HTML: [recorrido-ola-6.html](recorrido-testing/recorrido-ola-6.html).
