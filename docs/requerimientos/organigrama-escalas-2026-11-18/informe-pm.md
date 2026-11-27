# Informe PM: sala 18/11 + organigrama MJ

Fecha: 2026-11-20.

## Hecho en codigo (Fase 2)

- Tope = Hasta del eslabon (`topeClp`). Un arbol = un modulo. `topesPorModulo` no se usa (cierre MJ 18/11, no informe #29).
- Cadena por monto (tests Comex: 1 visa dentro de tope; jefe + gerencia sobre tope).
- **23/11:** fix motor cadena cross-grupo (`escalaAId` + nodos legacy packing); QA `docs/qa/resultados/2026-11-23-p-org-cadena-comex.md`.
- Area del documento (`ramaDocumentoId`): Analista conta emite OC Comex > cadena Comex.
- Primer eslabon OR: una fila / una notificacion. Selector destinatario (#33). Proforma usa la misma rama (#32, MJ 18/11).
- UI organigrama vista simple: cargo, no lista de nombres. Ficha usuario muestra topes por modulo. Wizard OC: area + Enviar a.
- Write organigrama: `admin:write` / ROL Administrador (no exige email admin@). Local: MJ `mjrodriguez@almahuexport.cl` (`ROL-ADMIN-NEG`) operativa tras seed holding 23/11.

## Huecos reales

- Topes del PDF: no figuran cifras. No inventadas.
- ALM: tenant EMP-SERVICES existe; el correo no trae cajas ALM.
- #25: espera Agustin.
- Fase 3: **parcial** Comex/Comercial/Abastecimiento con nombres PDF (23/11). Pendiente GAF/Contratistas/backup. Informe `docs/qa/resultados/2026-11-23-fase3-pdf-organigrama.md`.
- Ola 2 #14: el emisor ya no contabiliza la nota; falta bandeja dedicada de notas (el visador usa Contabilizar).
- Ola 3 #16-#20 #41: reapertura toca schema; no se hizo migrate a ciegas.
- Ola 5 #23 #43 #44: Carlos se reservo UI; CU-24 no entra schema a ciegas.
- Playwright integral de P-ORG: no corrido (datos de organigrama no estan en front).

## Stoppers

| Id | Clase | Detalle |
|---|---|---|
| P-ORG-ADMIN | **Cerrado local 23/11** | Login MJ + área prueba OLA-B QA en `/admin/organigrama`. QA: `docs/qa/resultados/2026-11-23-ola-b-p-org-admin.md`. Siguiente: PDF real (`transcripcion-cajas.md`). |
| P-ORG-25 | **PASS local 23/11 tarde** | Regla 3b acotada (solo subarea mismo modulo COMPRAS). Carga nodos cross-modulo en cadena. RAMA-INS bajo DIR. Ver `docs/qa/resultados/2026-11-23-p-org-cadena-comex.md`. |
| P-ORG-21 / Fran | **PASS preview QA** | `ROL-CONTA` + compras en holding QA; cadena Comex correcta. Produccion: validar rol sala. |
| Comex paralelo | **hecho local** | `RAMA-COMEX` > `RAMA-DIR`. Checklist `checklist-comex-area-paralela-2026-11-23.md`. |
| alta usuarios MJ | **BLOCKED** | API usuarios solo `isSuperAdmin`; altas PDF hechas con `admin@`. |

## No se hizo

- Commit (el usuario no lo pidio).
- `migrate deploy` a produccion.
- Restaurar cadena OV.
- `workflows-admin`.
- Inventar gerencias ausentes del PDF.
