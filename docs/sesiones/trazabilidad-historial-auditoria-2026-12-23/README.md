# Trazabilidad historial / auditoria - 23/12/2026

Local `localhost:5174`, admin@almahue.local, periodo 2026-08. Sin Guardar / Pagar / Contabilizar.

Informe: `docs/qa/resultados/2026-12-23-trazabilidad-modulos.md`.

## Capturas

| Archivo | Que muestra |
|---|---|
| `bitacora-admin.png` | Administracion > Bitacora. 500 eventos HistorialDocumento, filtros modulo / usuario / fecha. |
| `compras-auditoria.png` | Compras > Auditoria. 242 eventos ORDEN_COMPRA (CREAR, ENVIAR, APROBAR, ANULAR). |
| `comercial-auditoria.png` | Ventas > Auditoria. 304 eventos DOCUMENTO (CREAR, CONFIRMAR, EDITAR, EMITIR). |
| `tesoreria-auditoria.png` | Tesoreria > Auditoria. Vacia hasta el proximo alta de pago o cartola (el modulo estaba mudo). |
| `oc-historial.png` | Compras > OC. Accion Historial en cada fila. |
| `oc-historial-modal.png` | Historial de OC-2026-0135: CREAR + ENVIAR, actor y detalle. Mismo hecho que la auditoria del modulo. |

G-3 PDF partner no es trazabilidad de item.
