# Implementacion ola items #17 a #20 (sala 18/11)

Fecha inicio: 2026-11-25. Fuente: `validacion-items-17-20-codigo-delta.md`.

## Subagentes (uno por item)

| Item | Agente | Alcance |
|---|---|---|
| #17 CU-11 | [Fase A cadena](5682ea72-b496-4e76-924c-fd70441fb473) | Estados solicitud, VB jefatura, contabilidad ejecuta, gate `reabrir*` |
| #18 CU-12 | [Fase B gris](f9c18abb-ada0-4f08-944a-88cfe119f84f) | `useModoConsultaPeriodo`, overlay gris, assert C/V/T |
| #19 CU-13 | [Fase C ciclo](b80226cf-b707-45b7-9eb8-3232afa82ee9) | Reapertura contable ciclo, asiento actualizado, recalculo |
| #20 CU-14 | [Fase D audit/noti](3081f415-7f4e-4fb9-9110-a1450256a025) | Noti contabilidad, icono > auditoria, `eventosCicloReapertura` |

## Criterios de aceptacion (usuario)

- Reaperturas visibles en **auditoria** del cierre (no solo en notificaciones).
- Aprobar / ejecutar con cuenta **no admin** (Paula solicita, designado VB jefatura, contabilidad ejecuta).
- **Notificaciones** y **estados** de solicitud alineados a CU-11 y CU-14.
- Flujo con **mes contable cerrado** (CU-13: dos aperturas, dos cierres) sin mezclar tramite #16 proforma.

## Post-codigo (pendiente al merge)

1. ~~`migrate deploy` + `generate`~~ (hecho en integracion 25/11 - sin migraciones pendientes).
2. En curso: [almahue-db](3c9f38c2-2697-4a6f-b299-9bb2ffd52f7c), [almahue-security](eb659e70-d251-413f-ae4a-b52cf5823879).
3. En curso: [QA retest P-17..P-20](6df90eb4-0bf1-48c7-9c72-0cccb838605b).

## Estado

| Fase | Codigo | QA |
|---|---|---|
| A #17 | **listo** ([Fase A cadena](5682ea72-b496-4e76-924c-fd70441fb473)) - jest 6/6 | [Retest QA](6df90eb4-0bf1-48c7-9c72-0cccb838605b): API PASS; UI P-17-01 FAIL (chip periodo; fix `?periodo=` en Traspaso) |
| B #18 | **listo** ([Fase B gris](f9c18abb-ada0-4f08-944a-88cfe119f84f)) - node spec 13 OK | Retest parcial; overlay afinado en `FormularioModoConsulta` |
| C #19 | **listo** ([Fase C ciclo](b80226cf-b707-45b7-9eb8-3232afa82ee9)) - spec CU-13 PASS | legacy reabrir 403; ciclo E2E pendiente desechable |
| D #20 | **listo** ([Fase D audit/noti](3081f415-7f4e-4fb9-9110-a1450256a025)) | P-20-03 PASS codigo; icono/campana tras ejecutar con PIN |

## Siguiente (integracion)

1. `cd ERP/erp_back && npx prisma migrate deploy && npx prisma generate` (`20261125120000_reapertura_modulo_cadena_cu11` + `20261125120500_cu13_ciclo_reapertura`).
2. Un solo proceso API :3001; retest Playwright P-17..P-20.
3. Revisar `almahue-db` + `almahue-security` sobre cadena y notificaciones CU-14.

## Revisiones post-codigo

| Agente | Veredicto |
|---|---|
| [almahue-db](3c9f38c2-2697-4a6f-b299-9bb2ffd52f7c) | **Sin Critical**; migrate 173/173; columnas CU-11/CU-13 OK. Warnings: sin FK en `solicitudReaperturaModuloId`, `estado` TEXT sin CHECK, DDL CU-13 duplica CU-11 (IF NOT EXISTS). |
| [almahue-security](eb659e70-d251-413f-ae4a-b52cf5823879) | **Sin Critical**. **High #2 corregido** en codigo: `ejecutar` y `reabrir-ciclo-modulo` solo con `PENDIENTE_EJECUCION` + `vbJefaturaUsuarioId`. **High #1** (bypass `admin:write` en cadena): deliberado para operacion; no negocio sala en cuenta no-admin. |

**API local:** tras `forwardRef` en modulos Compras/Contratistas/Tesoreria, `nest build` + `node dist/main.js`; health `db=ok` (:3001). Los shells `162534`-`162537` fallaron por ciclo Nest antes del rebuild; el proceso vigente responde health.

## Notas D sobre A/C

- `vb-jefatura` notifica contabilidad con tipos **CU-14** (`REAPERTURA_MODULO_CONTABILIDAD`), no `REAPERTURA_MODULO_PENDIENTE` al designado.
- Ejecutar modulo requiere `cicloContableReabierto` cuando el mes contable estaba cerrado (orden: reabrir ciclo en Periodos > luego Abrir modulo).
- Icono **Ciclo reapertura** en traspaso/bodega y columna **Cierre CTR** en periodos contables > auditoria `PERIODO`.