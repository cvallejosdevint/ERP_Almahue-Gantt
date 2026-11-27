# Trazabilidad reapertura CU-11 / CU-14 (corrida front)

Fecha: 2026-11-25T13:45:15 (local)
Build API: dist tras `npm run build` en erp_back. Front: Vite :5174 (dev, HMR con fixes UI).
Empresa: EMP-EXPORT · Periodo modulo / solicitud: **2026-09**

## Enlaces para revisar en el ERP

| Paso | URL |
|---|---|
| Traspaso contratistas | http://localhost:5174/contratistas/traspaso?periodo=2026-09 |
| Auditoria cierre (query) | http://localhost:5174/contratistas/auditoria?entidad=PERIODO&entidadId=cmww40c710002p8tyxou7e7vo |
| Periodos contables | http://localhost:5174/contabilidad/periodos-contables |
| Insumos auditoria | http://localhost:5174/insumos/auditoria |

## Rutas auditoria (submodulo Contratistas)

- Listado: http://localhost:5174/contratistas/auditoria
- Cierre filtrado: http://localhost:5174/contratistas/auditoria?entidad=PERIODO&entidadId=cmww40c710002p8tyxou7e7vo

## Cronologia corrida

| # | Paso | Detalle |
|---|---|---|
| 1 | ENV | API db=ok · front http://localhost:5174 |
| 2 | SETUP | Clara como 2º VB contabilidad HTTP 200 |
| 3 | CU-11 | Paula solicitud HTTP 400 id=n/a |
| 4 | UI | Traspaso: solicitar visible=false, icono ciclo=false. evidencia/traz-01-traspaso-post-ejecutar.png |
| 5 | CU-14 | cierreId=cmww40c710002p8tyxou7e7vo · eventosCicloReapertura=1 · moduloCerrado=false |
| 6 | AUDITORIA | URL http://localhost:5174/contratistas/auditoria?entidad=PERIODO&entidadId=cmww40c710002p8tyxou7e7vo · menciona reapertura=true |

## Capturas

- **Traspaso contratistas:** evidencia/traz-01-traspaso-post-ejecutar.png
- **Auditoria cierre (query):** evidencia/traz-05-auditoria-cierre.png

## Scripts relacionados

- `ERP/qa-e2e/run-validacion-item-17-retest.mjs`
- `ERP/qa-e2e/run-validacion-item-18-playwright.mjs`

No incluye JWT.

## Resultado ciclo CU-11 (ejecutar real, periodo 2026-09)

| Campo | Valor |
|---|---|
| Solicitud | `cmww5ttq10008ycty8712ni7q` · estado **EJECUTADA** |
| VB jefatura | Bruno (`U-EX-BRUNO`) |
| Ejecuto contabilidad | Clara (`U-EX-CLARA`) · PIN 4821 |
| Cierre contratistas | `cmww40c710002p8tyxou7e7vo` · **abierto** tras reapertura |
| `eventosCicloReapertura` (API) | 1 evento |
| Auditoria filtrada (UI) | Muestra **Reapertura** (captura `traz-05-auditoria-cierre.png`) |

Re-ejecutar corrida UI: `SKIP_TRAZ_SUB=1 node ERP/qa-e2e/run-validacion-item-17-20-trazabilidad.mjs` (API y Vite en :3001 / :5174).