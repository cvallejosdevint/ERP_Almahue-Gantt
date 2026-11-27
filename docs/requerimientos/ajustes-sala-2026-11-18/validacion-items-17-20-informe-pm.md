# Informe PM - retest items #17 a #20 (ola CU-11..CU-14)

Fecha: 2026-11-25. Corrida: almahue-qa-runner tras migraciones `20261125120000_reapertura_modulo_cadena_cu11` y `20261125120500_cu13_ciclo_reapertura`.

## Veredicto resumido (post-implementacion)

| Item | Tema | Veredicto retest |
|---|---|---|
| #17 CU-11 | Solicitud > VB jefatura > contabilidad ejecuta | **Parcial PASS** - API cadena OK (P-17-02/04/05/07); UI Traspaso atada al chip periodo (P-17-01 FAIL) |
| #18 CU-12 | Gris mes contable CERRADO | **Parcial PASS** - periodo `2026-07` fixture; OV aviso + guardar off; overlay gris incompleto en `main` |
| #19 CU-13 | Orden reabrir contable > modulo | **Parcial PASS** - legacy `reabrir` 403; endpoint `reabrir-ciclo-modulo`; ciclo E2E no corrido |
| #20 CU-14 | Noti + icono auditoria | **Parcial** - codigo notifica en `reabrirCierre` (P-20-03 PASS); icono y campana sin evento (FAIL) |

## Evidencia y artefactos

| Item | Informe |
|---|---|
| #17 | [`validacion-item-17-resultados-playwright.md`](validacion-item-17-resultados-playwright.md) |
| #18 | [`validacion-item-18-resultados-playwright.md`](validacion-item-18-resultados-playwright.md) |
| #19 | [`validacion-item-19-resultados-playwright.md`](validacion-item-19-resultados-playwright.md) |
| #20 | [`validacion-item-20-resultados-playwright.md`](validacion-item-20-resultados-playwright.md) |

Capturas: `evidencia/p17-*`, `p18-*`, `p19-*`, `p20-*`.

Scripts: `ERP/qa-e2e/run-validacion-item-{17-retest,18-playwright,19-playwright,20-p20}.mjs`.

## Conteos globales (foco solicitud)

| | PASS | PASS parcial | FAIL | No corrida |
|---|---|---|---|---|
| #17 | 3 | 2 | 1 | - |
| #18 | 1 | 2 | 0 | P-18-06 |
| #19 | 2 | 1 | 1 | P-19-07+ |
| #20 | 3 | 0 | 3 | P-20-13 |

## Bloqueos entorno resueltos en corrida

1. API no arrancaba (dependencias circulares Nest tras ola): ajuste local `forwardRef` en modulos Contabilidad/Compras/Tesoreria/Comercial/Insumos (**sin commit**, solo desbloqueo QA).
2. Fixture BD: Bruno designado, cierres CTR 07-10, periodo contable `2026-07` CERRADO (`ERP/qa-e2e/tmp-fixtures-17-18.sql`).

## Recomendaciones PM

1. **#17:** Playwright debe fijar chip periodo (`2026-09`) antes de Traspaso; opcional seed documentado de cierre cerrado.
2. **#18:** Extender `FormularioModoConsulta` medicion a tesoreria; validar overlay en wrapper OC (P-18-04).
3. **#19:** E2E en BD desechable con solicitud `PENDIENTE_EJECUCION` + `reabrir-ciclo-modulo` + ejecutar (una sola vez por ambiente QA).
4. **#20:** Retest P-20-01/06 tras ejecutar `reapertura-modulo/ejecutar` con PIN en periodo desechable (fuera corrida compartida).

## Referencias

- Planes: `validacion-item-{17,18,19,20}-plan-pruebas.md`
- Convencion UI: `docs/requerimientos/convencion-ui-cierre-mes-vb-2026-11-25.md`
- Delta codigo: `validacion-items-17-20-codigo-delta.md`