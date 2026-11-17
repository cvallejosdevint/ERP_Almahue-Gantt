# Cierre 2026-11-16 - Organigrama, modales y escala desde

## Evidencia reunion

| Fecha | Fuente | Minuto | Tema |
|---|---|---|---|
| 2026-11-10 | `docs/reuniones/transcripciones/transcripcion-2026-11-10-reunion.md` | [06:44]-[06:51] | Eliminar eslabon / jefatura duplicada en organigrama |
| 2026-11-10 | misma | [01:50:46]-[01:53:06] | **Cancelar** en modal de edicion para poder usar confirmacion de eliminar (rama amarilla contratistas) |
| 2026-11-10 | misma | [01:53:03] | Boton eliminar abajito en pie del modal de eslabon |
| 2026-11-10 | misma | [17:06] | «Queda el mensaje atras» al confirmar eliminar (fix E7) |
| 2026-11-13 | `transcripcion-2026-11-13-reunion.md` | [37:18] | Mismo patron: aviso detras de la ventana (referencia al dia anterior) |

## Corregido en codigo (2026-11-16)

### Modales apilados (global)

- `ERP/erp_front/src/components/ui/modal.tsx`: portal a `document.body` + pila `modal-stack` (z-index por capa).
- Aplica a **todas** las pantallas que usan `Modal` (confirmaciones sobre edicion, organigrama, compras, etc.).
- Prueba manual: organigrama > editar eslabon > Eliminar > el dialogo **Eliminar Eslabon** queda visible encima sin cerrar el modal padre.
- E2E referencia: `ERP/erp_front/e2e/test-modal-avisos-sistema.mjs` (caso eslabon).

### Topes Desde (UI + motor)

- UI: `topes-desde-escala.ts` + pestana Aprobacion y topes (desde informativo, primer peldaño = 1).
- Back: `topesDesdePorMoneda` en cargo > `montoMin` en `loadNodosEscala` > `buildCadenaDesdeGrupo` omite eslabones si `monto < piso`.
- Tras guardar cargos, `syncOrganigramaToEscalas` refresca nodos (ya existente).

### Matriz moneda

- Ver auditoria previa: `aprobaciones_escalas` en listado de topes (BRL excluido si solo Indicadores BC).

## Pendiente / seguimiento

- Multimoneda en motor: `montoMinUsd` / `montoMinCny` en nodo (hoy solo piso CLP).
- Simulador organigrama: textos de motivo en `simularAprobacion` (revisar coherencia con piso).
- Google Doc cliente (`14guwdS-lEtpr9ttd4Mmyh4wVF-AaNklY`): fila **E7** + detalle SEMANA 4 actualizados 16/11 (**testeado y listo**).

## Checklist QA rapido

- [ ] Editar eslabon R3.2 > Eliminar > confirmar sin cancelar modal padre primero
- [ ] Eliminar rama con cargos (segundo modal sobre primero)
- [ ] Simular 1,5M CLP con peldaños 1M / 2M sube al segundo eslabon
- [ ] Guardar cargo re-sincroniza y persisten `topesDesdePorMoneda`