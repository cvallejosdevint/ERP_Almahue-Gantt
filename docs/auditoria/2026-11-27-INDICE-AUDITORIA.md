# Indice auditoria PM - 27/11/2026

Rama: `qa/roles-organigrama-testeados-2026-11`. **Sin deploy** a `45.7.229.46`.

## Oleadas

| Oleada | Entregable | Estado |
|---|---|---|
| 0 Backup | Commits respaldo | OK |
| 1 Cumplimiento 18-23 | [`2026-11-27-cumplimiento-acuerdos-18-23.md`](2026-11-27-cumplimiento-acuerdos-18-23.md) | OK |
| 2 Submodulos | [`2026-11-27-consistencia-submodulos.md`](2026-11-27-consistencia-submodulos.md) | OK |
| 3 UI visual | [`2026-11-27-ui-visual.md`](2026-11-27-ui-visual.md) + [`evidencia-ui-2026-11-27/`](evidencia-ui-2026-11-27/) | OK (capturas reutilizadas) |
| 4 Dependencias | [`2026-11-27-dependencias-node.md`](2026-11-27-dependencias-node.md) | OK |
| 5 Seguridad | [`2026-11-27-seguridad-completa.md`](2026-11-27-seguridad-completa.md) | OK + fix Critical |
| 6 Consolidado | Este indice + `docs/indice.md` | OK |

## Commits SHA

| Repo | Commit | Mensaje |
|---|---|---|
| Monorepo (ERP_Almahue-Gantt) | `6d1e46daea9337d259d4c70f7fe7912abda7c173` | chore: respaldo pre-auditoria 2026-11-27 |
| erp_back | `d321fde863721957a56f66d12013971f049965e2` | fix(audit): acotar monedas parametrizacion por tenant JWT |
| erp_back (cierre) | `b6319e3` | fix(audit): seguridad sync GoSocket, historial y PIN |
| erp_back (respaldo) | `5e88ea32ac92a8463ad0a44bfafb81469cad5ec7` | chore: respaldo pre-auditoria 2026-11-27 |
| erp_front | `94db03961f59bf935c36ce3371045bb8ddb650dc` | chore: respaldo pre-auditoria 2026-11-27 |
| erp_front (cierre) | `9262aa5` | fix(audit): sync GoSocket UI y accesibilidad modales |

Pendiente monorepo: commit docs auditoria + puntero submodule back (post este indice).

## Fixes codigo aplicados

1. **C1 tenant monedas** (`monedas.service` / `controller` + tests).
2. **Iteracion cierre 27/11 noche:** sync GoSocket API, historial RBAC, PIN rate limit, F0 en apply-migraciones, UI sync/labels. Ver [`2026-11-27-iteracion-cierre.md`](2026-11-27-iteracion-cierre.md).

## Exclusiones usuario

- 18/11 **#25**
- 23/11 **#9**, **#23**

## Proximos pasos recomendados

1. Commit/push monorepo con carpeta `docs/auditoria/` y submodule `ERP/erp_back` en `d321fde`.
2. Levantar API local y cerrar PARCIALES #1 #6 #10 #17-19 (23/11) y #13 (18/11).
3. Cliente: datos #16 #24 organigrama.
4. `npm audit` remediacion en branch deps.
5. Playwright full page con skill `almahue-antes-despues` para UI-01.

## Informes

- [Cumplimiento acuerdos](2026-11-27-cumplimiento-acuerdos-18-23.md)
- [Consistencia submodulos](2026-11-27-consistencia-submodulos.md)
- [UI visual](2026-11-27-ui-visual.md)
- [Dependencias Node](2026-11-27-dependencias-node.md)
- [Seguridad](2026-11-27-seguridad-completa.md)