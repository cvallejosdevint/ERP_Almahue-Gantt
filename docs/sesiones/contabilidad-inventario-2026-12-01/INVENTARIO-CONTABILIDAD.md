# Inventario Contabilidad (exhaustivo)

Fecha: 2026-12-01. Skill `almahue-diseno`. Transcripcion cliente 23/11 (`[02:05:43]` mayor sin OC). Capturas 1536x960 en esta carpeta. Sin HTML de sesion. `tsc --noEmit` en `ERP/erp_front`: OK.

## Resumen ejecutivo

| ID | Hallazgo |
|---|---|
| D-345 / CU-57 | **DEUDA:** Libro mayor y libro diario no exponen OC ni columna Origen en la grilla; API si envia `origen` en `getLibroDiario`. Asientos listan cadena de origen pero comprobante no muestra folio OC cuando origen es `COMPRA:` o `RC:`. |
| D-CONTA-01 | Libro diario: celdas vacias usan rayita unicode `—` (`LibroDiarioMayorPages.tsx`); convencion docs pide `-`. |
| D-CONTA-02 | Residual `text-[11px]` en varias pantallas (asientos comprobante, reversas, auditoria). Matriz tipografia pide `text-sm` en cuerpo de tabla. |
| D-CONTA-03 | `CentralizacionMasivaPage` existe en codigo; menu `contabilidad/centralizacion` redirige a `contratistas/traspaso` (captura traspaso). |
| OK | Shell C1, totales C2, DataTable C3 + export en listados revisados; comprobante asiento = ficha densa con lineas + adjuntos + bloques 1-2-3; plan cuentas detalle/edición mismo modal (`editReadOnly`). |

## Pantallas y capturas

| Pantalla | Ruta | PNG | Checklist diseno |
|---|---|---|---|
| Plan de cuentas | `/catalogos/plan-cuentas` | `despues-plan-cuentas.png`, `despues-plan-cuentas-detalle.png` | C1 OK; arbol = excepcion documentada; detalle = mismo modal que editar (tabs + `CuentaAsociadosPanel`); export en header |
| Asientos | `/contabilidad/asientos` | `despues-asientos-lista.png`, `despues-asientos-comprobante.png` (+ `-marcado`) | C2 totales; C3 export; columna Origen/cadena; comprobante con lineas DataTable densa, TC, adjuntos; **no se pulso Contabilizar** |
| Periodos | `/contabilidad/periodos` | `despues-periodos.png` | C3; RowActions; modales ciclo/revaluacion sin contabilizar |
| Auditoria | `/contabilidad/auditoria` | `despues-auditoria.png` | C2 KpiStatCard; export; RowActions ver |
| Presupuestos | `/presupuestos` | `despues-presupuestos.png` | C3 export; modulo presupuesto (permiso pantalla propia) |
| Libro diario | `/contabilidad/libro-diario` | `despues-libro-diario.png` | C1-C3; filtros en toolbarExtra; **sin columna Origen/OC** (D-345) |
| Libro mayor | `/contabilidad/mayor` | `despues-mayor.png`, `despues-mayor-filtros.png`, `despues-mayor-marcado.png` | Agregado por cuenta; **sin drill movimientos ni OC** (overlay marca hueco CU-57) |
| Balance 8 columnas | `/contabilidad/balance-8-columnas` | `despues-balance-8-columnas.png` | C3; D-RA reporte |
| EEFF resultado | `/contabilidad/estado-resultados` | `despues-estado-resultados.png` | C1-C3; D-RA |
| EEFF situacion | `/contabilidad/situacion-financiera` | `despues-situacion-financiera.png` | C1-C3; D-RA |
| Reversas | `/contabilidad/reversas` | `despues-reversas.png` | C1-C2-C3-C8; bandeja solicitudes |
| Centralizacion (menu) | redirect > `/contratistas/traspaso` | `despues-centralizacion-traspaso.png` | Traspaso contratistas: atajos CollapsibleLibroSection; no `CentralizacionMasivaPage` en ruta publica |

## Item 345: mayor sin OC

**Pedido (23/11):** en el mayor, al ver movimientos de compras contabilizadas, debe poder verse la OC asociada (match OC-factura).

**Codigo hoy:**

- Backend `getLibroDiario` copia `origen` del asiento en cada linea (`contabilidad.service.ts` ~3848-3865). `infoDocumentoDeAsientos` resuelve tipo/numero documento desde `COMPRA:` y `registroCompra`, pero **no** enriquece con `ordenCompra.numero`.
- Front `LibroDiarioPage` / `MayorPage`: columnas sin `origen`, sin `ocNumero`, sin enlace `DocumentoRefLink`.
- `AsientosPage` comprobante: muestra `origen` texto (`COMPRA:...` / `RC:...`) pero no desglosa OC.

**Cambio esperado (CU-57):** columna Origen en diario y/o drill de movimientos en mayor con enlace OC cuando `registroCompra.ocId` o cadena `COMPRA:` lo permita; alinear con libro compras.

## Ficha detalle = editar

| Entidad | Detalle | Edicion | Paridad |
|---|---|---|---|
| Cuenta | `openEdit(row, false)` readOnly | `openEdit(row, true)` o Editar en footer | Mismo modal tabs (general, flags, asociados, subcuentas) |
| Asiento BORRADOR | Click fila > comprobante | Boton Editar datos > wizard | Mismas lineas en wizard y comprobante |
| Asiento CONTABILIZADO | Comprobante solo lectura | Sin edicion de montos (glosa/comentario reglas backend) | N/A operativo |

## Overlays

- `despues-mayor-marcado.png`: recuadro en zona de columnas de la grilla donde faltaria OC/Origen (DEUDA D-345).
- `despues-asientos-comprobante-marcado.png`: recuadro sobre ficha comprobante (referencia C4 densa OK).

## Pruebas

- Playwright local, login demo, sin Confirmar periodo destructivo.
- No Contabilizar, Guardar comentario ni Anular en capturas (comprobante abierto en solo lectura).

## Siguiente tanda sugerida

1. API: extender linea diario/mayor con `ocNumero?`, `ocId?`, `documentoRef?`.
2. UI: columna Origen en libro diario; en mayor, fila expandible con movimientos + enlace OC.
3. Comprobante: bloque OC cuando origen compra tenga `ocId`.
4. Limpieza tipografia `—` > `-` y `text-[11px]` residual en tablas.