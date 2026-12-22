# E2E post-huecos 22/12/2026

Local. ALMAHUE EXPORT SPA. Periodo 2026-08. `admin@almahue.local`. Playwright viewport 1536x960. Sin Emitir / Guardar / Pagar. Sin deploy prod. Sin seed urea. Sin cadena OV (D4). Sin CRUD cotizaciones (D11).

## Flujo

| Paso | Ruta | Resultado |
|---|---|---|
| OV listado | `/comercial/ordenes-venta` | PASS. 107 filas. Sin bandeja de aprobacion de OV. |
| Emitir NC | `/comercial/emitir?tipo=NC` | PASS. Titulo Nota de credito. Hay selector de origen. Sin error / NaN. |
| Emitir ND | `/comercial/emitir?tipo=ND` | PASS. Titulo Nota de debito. |
| OC listado | `/compras/ordenes` | PASS. 129 ordenes. Pendiente 71 / Borrador 13 / Aprobado 4. |
| Maestro local | `/insumos/maestro` | PASS. 2 SKU locales (EX-CEREZA-CAJ, EX-UREA-KG). No se cargo el maestro 179 de prod. |
| Cotizaciones | `/compras/cotizaciones` | PASS D11. Redirect a `/compras/ordenes`. |
| Aprobaciones comercial | `/comercial/aprobaciones` | PASS D4. Redirect a Libro de ventas. |

## Fixes de esta tanda (codigo local)

| Id | Test | E2E UI | Commit front |
|---|---|---|---|
| S-174 | PASS 80+ helpers | NC hereda texto/catalogo | `5443418750afe7d2d2a459b0ad046f4b65abb35e` |
| M-04 | PASS | P.UNIT 99.000 no 49.500 | `eb6fa1f57ed4c1c434a4d6f8a1d7d1a1731ed5d6` |
| S-175 | PASS titulo visor | Visor 112 · Nota de credito. Sello GoSocket sigue G-3 | `544c193e5310568bbc49608fc44facf416fbde4f` |
| M-03 | PASS 81 helpers | Ficha `$15,000.00` no `$15.000` | `6cab3fedb046c0e763b31c13bda550e93f02ba4f` |
| S-166 | PASS helper | OV export `$99,000.00` | `2064bfae6ec8fc22a5ebecd8e39096ffd04a6f75` |
| M-07 / C-2 | UI | Alta: Cuenta de existencia + hint consumo | `18d52c10c508de227c689d30af8a1872b932de58` |

## Alcance no implementado (sigue en el MD cruzado)

S-01, S-05, S-07, S-44 (alcance). S-10 / S-29 / S-35 / S-39 / S-43 abiertos, no de esta tanda.

## Sesiones antes/despues

- `docs/sesiones/nc-nd-hereda-articulo-2026-12-22/`
- `docs/sesiones/nc-nd-codref3-mitad-2026-12-22/`
- `docs/sesiones/nc-nd-pdf-titulo-2026-12-22/`
- `docs/sesiones/usd-se-muestra-pesos-2026-12-22/`
- `docs/sesiones/ov-listado-moneda-2026-12-22/`
- `docs/sesiones/cuenta-existencia-alta-2026-12-22/`
