# Informe arquitectura - Ola A organigrama

Fecha: 2026-11-23. Origen: subagente [Arquitectura Ola A](c0832976-5bed-4a79-adb1-e5a4276c8f83). Matriz: [`matriz-ola-a-dolor-entrega.md`](matriz-ola-a-dolor-entrega.md).

**Alcance Ola A:** motor de cadena + envio/PIN/bandeja en OC Compras, OC Insumos, orden de aplicacion (envio sin auto-cierre; stock al aprobar en A+C), proformas/bandeja Contratistas.

**Fuera:** VB reversa, notas de cobro (Ola C), consumo packing (Ola C), OV Ventas (D4), organigrama-sync / PDF completo (Ola B).

## 1. Superficies Nest y front

### Backend

| Pieza | Archivos | Rol Ola A |
| :--- | :--- | :--- |
| Motor compartido | `aprobaciones/approval-engine.ts`, `cadena-organigrama.ts`, `aprobacion-cadena.util.ts`, `suplencia-aprobacion.ts` | Preview corta, grupo por `ramaDocumentoId`, G17, escala monto |
| Compras | `compras.service.ts`, `compras.controller.ts` | `persistirFilasPaso`, notificaciones, preview, bandeja, PIN |
| Contratistas | `contratistas.service.ts` | Proforma: paridad OR con OC |
| Insumos | `orden-aplicacion.service.ts` | Cadena Insumos, bandeja sin auto-cierre |
| Notificaciones | via `compras.service` | Un aviso por paso OR |

**No tocar en Ola A:** `notas-cobro.service.ts`, solicitud reversa, `workflows-admin`, Comercial, VB reversa controllers.

### Frontend

| Ruta | Pantalla |
| :--- | :--- |
| `/compras/ordenes*` | `OrdenCompraWizardPage.tsx`, helpers |
| `/compras/aprobaciones` | `ComprasPages.tsx`, detalle OC |
| `/insumos/ordenes*`, orden aplicacion | wizard insumos, `OrdenesAplicacionPage.tsx` |
| `/contratistas/proformas`, `/contratistas/aprobaciones` | proforma + bandeja |

Solo regresion: libro compras, tesoreria, `/admin/vb-reversa`, organigrama (Ola B).

## 2. Anti-patrones

- Critical: workflows-admin, mezclar VB reversa con `AprobacionOc`, auto-aprobar al enviar (G17).
- Warning: triple fila OR (G4), default area emisor (G3), preview inflada (G16), mezclar notas cobro en Ola A, relajar gates `ocNoAprobada`.

## 3. Orden seguro de cambios

1. Motor + specs (`approval-engine`, `cadena-organigrama`, `aprobacion-cadena.util`).
2. `compras.service` persistencia/notificaciones; **espejo inmediato** `contratistas.service`.
3. APIs preview-cadena estables.
4. DTO `ramaDocumentoId`, `destinatarioUsuarioId`, `empresaId`.
5. Front: types > api > helpers.
6. UI: wizard OC > bandeja compras > proforma > orden aplicacion.

Back verde en Jest de aprobaciones antes de front que dependa de nueva semantica.

## 4. Riesgos tesoreria / libro compras

- Critical: `APROBADO` sin cadena cerrada > aging/CC; respetar `assertOcParaRegistroCompra`, `ocPermiteContabilizarOPagar`.
- Warning: edicion monto rearma cadena; INSUMOS madre/hijas; crons libro compras.

Retest: factura en OC no aprobada destacada, contabilizar solo APROBADO+, sin pagos reales.

## Cierre Ola A (operador)

Preview Comex coherente, un aviso OR, bandeja sin «Todos», detalle imputacion, proforma al jefe. VB reversa y workflows-admin fuera del diff de esta ola.