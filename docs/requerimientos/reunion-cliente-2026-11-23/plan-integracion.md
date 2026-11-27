# Plan de integracion: reunion cliente 2026-11-23 (tarde)

Fecha: 2026-11-23. Fuente: [`casos-de-uso.md`](casos-de-uso.md) (CU-01 a CU-63). Este documento enlaza cada CU con el flujo **as-is** del codigo (`ERP/erp_back`, `ERP/erp_front`). **No implementa**, no commitea, no emite DTE, no paga, no cierra mes y no corre `prisma migrate deploy`.

Empresa de lectura: ALMAHUE EXPORT SPA y contraparte AlmaWeb / ALM (local). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`.

## Veredictos de choque (heredados del paquete)

- **D4:** sin cadena PIN en Orden de venta. Facturar no depende de aprobacion comercial.
- **D11:** arranque Compras = OC; este paquete no restaura cotizacion.
- **Multiempresa en vivo:** la sala acepta **duplicar / exportar-importar** entre empresas, no BD espejo ni sync bidireccional silencioso.

## Que no hay que reabrir en este plan

- `workflows-admin` legacy; motor de aprobaciones = `approval-engine.ts` + escalas/grupos.
- CRUD de cotizaciones ni atajo cotiz > OC.
- `prisma migrate deploy` en QA local (drift conocido).
- Emision SII live, pagos reales ni cierre de mes como prueba de este paquete.

## Anclas de codigo (lectura transversal)

| Tema | Donde entra hoy | Que deja el codigo hoy |
|---|---|---|
| Tenant | `resolveOperationalEmpresa` en servicios; header `X-Empresa-Id` + `AppSettingsProvider` | Casi todo filtra `empresaId`; cambio de empresa abre modal de periodo |
| Guia ventas (emitida) | `EmitirDocumentoPage` tipo GUIA; `DocumentoComercial` + proyeccion `GuiaDespacho` | Libro guias Ventas (`getGuiasDespacho` > `guiaDespacho`); sin accion Facturar en UI |
| Guia en libro ventas | `getDocumentos({ libro: true })` incluye tipo `GUIA` en `TIPOS_LIBRO_VENTAS_DTE` | Libro ventas mezcla GUIA con FACTURA/NC/ND y ofrece contabilizar |
| Guia insumos (recibida) | `GuiasInsumosRecibidasPage`, API `guias-despacho-recibidas` | Acuse DTE gate (`MSG_GUIA_SIN_ACUSE`); recepcion bodega; `tipoTraslado` en manual/sync |
| Guia insumos (emitida DTE 52) | `DevolucionProveedorService`, movimientos packing/salida (parcial) | No hay libro simetrico emitidas en Insumos como en Ventas |
| Facturar ventas | `EmitirDocumentoPage` / `comercial.service` facturar OV `CONFIRMADA` | No hay precarga desde guia ni multi-guia |
| Periodo sesion | `PeriodoSetupModal`, `readPeriodoContable`, `usePeriodoVista`, `PeriodoVistaToggle` | Filtro vista por mes; emision DTE usa `DocumentoComercial.fecha` > `canonical-builder` `fechaEmision` |
| Sync GoSocket compras | `SincronizarComprasGoSocketModal` + `rangoSyncPeriodo(periodoCodigo)` | Default rango = mes de sesion (no historial completo si hay periodo) |
| Aprobaciones modulo | `cadena-organigrama.ts`, `moduloCadenaDeTipo` en compras, escalas por `modulo` | OC `INSUMOS` usa modulo Insumos; escalas separables por parametrizacion |
| Modal UX | `Modal` + `useBackdropDismiss` | Clic en overlay cierra y descarta |
| Reporteria OC | `ReporteriaPages.tsx` reporte `oc-pend-recep` | Titulo "pendientes recepcion"; no match OC-factura unificado |

---

## Multiempresa y parametrizacion (CU-01 a CU-03)

### Superficies

| Capa | Piezas |
|---|---|
| Pantallas | Admin parametrizacion (`EmpresasPage`, cuentas, CC, maestros); `InsumosPages` alta articulo; selector empresa en `Topbar` |
| APIs | `admin.service`, `insumos.createInsumo`, catalogos por `empresaId` |
| Tablas | `Empresa`, `Insumo`, `CentroCosto`, `Cliente`, etc. con `empresaId` |

### CU-01. Duplicar parametrizacion hacia la otra empresa

| | |
|---|---|
| Entra hoy | Alta/edition maestro por empresa activa; sin flujo cross-tenant |
| Deja el codigo | Cada registro en BD de la empresa operativa; no hay boton duplicar ni import/export maestro entre tenants |
| Pide la sala | Accion explicita copiar maestros a contraparte |
| Depende de | CU-02 (aislamiento base); no sync en tiempo real |

### CU-02. Articulos no se replican solos

| | |
|---|---|
| Entra hoy | `insumos.createInsumo` con `empresaId` del header |
| Deja el codigo | Aislamiento por tenant en Prisma; replica cruzada no es comportamiento del servicio (sala pudo ver demo compartida o mismo usuario cambiando empresa) |
| Pide la sala | Solo copia voluntaria (CU-01) |
| Depende de | CU-01 |

### CU-03. Consultar bodegas de la otra empresa (futuro)

| | |
|---|---|
| Entra hoy | `insumos.getBodegas` solo `empresaId` operativa |
| Deja el codigo | Sin lectura cross-empresa ni enlace de coordinacion |
| Pide la sala | Vista solo lectura opcional; movimientos siguen en su tenant |
| Depende de | CU-01 (maestros alineados); sin mezclar stock |

---

## Guias y facturacion interempresa (CU-04 a CU-22)

### Superficies

| Capa | Piezas |
|---|---|
| Pantallas | `GuiasDespachoPage`, `ComercialPages` (libro ventas), `EmitirDocumentoPage`, `GuiasInsumosRecibidasPage`, `InsumosPages` movimientos |
| APIs | `comercial.service` (`getDocumentos`, `getGuiasDespacho`, emision, billing), `insumos.service` (`guias-despacho-recibidas`, recepcion, `crearGuiaManual`), `billing/canonical-builder`, `guia-resolucion-154` |
| Tablas | `DocumentoComercial`, `GuiaDespacho`, `GuiaDespachoRecibida`, `GuiaInsumoRecibida`, `MovimientoBodega` |

### CU-04. Facturar DTE desde guia emitida

| | |
|---|---|
| Entra hoy | Emision guia en Emitir; libro guias solo consulta + historial |
| Deja el codigo | Sin `Facturar` en `GuiasDespachoPage`; facturacion acoplada a OV confirmada en Emitir |
| Pide la sala | Desde emitidas, abrir mismo asistente con datos precargados |
| Depende de | CU-05, CU-11, CU-16, CU-17 |

### CU-05. Asistente desde guia = OV (tres pasos, editable)

| | |
|---|---|
| Entra hoy | `EmitirDocumentoPage` wizard compartido FACTURA/NC/ND/GUIA |
| Deja el codigo | Sin ruta deep-link `guiaId` > precarga factura |
| Pide la sala | Misma UX que OV; herencia lineas/receptor/fechas |
| Depende de | CU-04, CU-17, CU-32 (cantidades) |

### CU-06. Libro guias: recibidas y emitidas

| | |
|---|---|
| Entra hoy | Ventas: `GuiasDespachoPage` (proyeccion emitidas). Insumos: `GuiasInsumosRecibidasPage` (recibidas GoSocket/manual) |
| Deja el codigo | Asimetria: emisor no ve emitidas con acciones de factura en un libro unificado |
| Pide la sala | Dos listas claras; emitidas con facturar, PDF, estado |
| Depende de | CU-07, CU-09, CU-08 |

### CU-07. Sacar guias del libro de ventas

| | |
|---|---|
| Entra hoy | `getDocumentos` con `libro: true` filtra `TIPOS_LIBRO_VENTAS_DTE` incluye `GUIA` |
| Deja el codigo | GUIA aparece en libro ventas con acciones de contabilizar |
| Pide la sala | Libro ventas solo FACTURA/NC/ND; guias solo en libro guias |
| Depende de | CU-06 |

### CU-08. Emitir guias desde Ventas e Insumos

| | |
|---|---|
| Entra hoy | Ventas: Emitir GUIA. Insumos: salidas con DTE 52 en devoluciones/packing; recepcion contraparte en guias recibidas |
| Deja el codigo | Dos mundos UI; misma familia DTE 52 en backend insumos/comercial |
| Pide la sala | Dos puntos de emision; misma entidad guia; filtros por modulo |
| Depende de | CU-09, CU-10 |

### CU-09. Filtro modulo en listado guias

| | |
|---|---|
| Entra hoy | Insumos: solo pantalla recibidas. Ventas: libro guias desde `guiaDespacho` |
| Deja el codigo | Sin flag origen modulo ni toggle "todas" en Ventas |
| Pide la sala | Default por modulo en Insumos; Ventas consolidado con checkbox |
| Depende de | CU-06, CU-08 |

### CU-10. Tipo de traslado constituye venta vs no venta

| | |
|---|---|
| Entra hoy | Manual guia recibida: `tipoTraslado` en DTO y auditoria; constantes SII en front |
| Deja el codigo | Campo no obligatorio uniforme en emision Ventas; columna libro incompleta |
| Pide la sala | Obligatorio al emitir; filtrable en libro |
| Depende de | CU-11 |

### CU-11. Solo "constituye venta" muestra Facturar

| | |
|---|---|
| Entra hoy | Sin accion Facturar condicionada |
| Deja el codigo | N/A hasta CU-04 |
| Pide la sala | `Facturar` solo si traslado = venta |
| Depende de | CU-04, CU-10 |

### CU-12. Guia aceptada no se edita

| | |
|---|---|
| Entra hoy | Estados guia recibida; eventos GoSocket; devoluciones emiten nueva guia |
| Deja el codigo | Reglas parciales de acuse/rechazo; sin flujo UI anular + reemitir folio nuevo unificado |
| Pide la sala | Post-aceptacion: anular y nueva guia, no patch |
| Depende de | CU-21 |

### CU-13. Varias guias en una factura

| | |
|---|---|
| Entra hoy | Referencias DTE en `DocumentoComercial`; NC/ND referencia un origen |
| Deja el codigo | Sin seleccion multi-guia ni multiples referencias cabecera en factura desde guias |
| Pide la sala | N guias elegibles > 1 factura con referencias |
| Depende de | CU-04, CU-14 |

### CU-14. Consolidar lineas al facturar N guias

| | |
|---|---|
| Entra hoy | Lineas factura desde OV o wizard manual |
| Deja el codigo | Sin merge por codigo al armar desde varias guias |
| Pide la sala | Sumar cantidades mismo material |
| Depende de | CU-13, CU-15 |

### CU-15. Match codigo y nombre al consolidar

| | |
|---|---|
| Entra hoy | Recepcion guia alinea lineas a maestro insumo; validaciones parciales |
| Deja el codigo | Sin alerta formal al facturar multi-guia por desalineacion |
| Pide la sala | Alerta y fusion manual |
| Depende de | CU-14, recepcion insumos |

### CU-16. Facturar sin recepcion del receptor

| | |
|---|---|
| Entra hoy | Factura desde OV; guias recibidas independientes |
| Deja el codigo | No hay gate explicito recepcion > factura en emisor (hueco es no poder facturar desde guia) |
| Pide la sala | Guia emitida basta; recepcion opcional/advertencia |
| Depende de | CU-04 |

### CU-17. Cantidad heredada; precio editable

| | |
|---|---|
| Entra hoy | Emitir valida stock/cantidades en OV; precios editables en emision |
| Deja el codigo | Sin reglas cantidad bloqueada al venir de guia |
| Pide la sala | Cantidad fija/validada; precio editable en liquidacion |
| Depende de | CU-04, CU-05 |

### CU-18. Marca guias recepcionadas sin asociar

| | |
|---|---|
| Entra hoy | Estados guia + flags movimiento/factura en modelo parcial |
| Deja el codigo | Sin indicador "sin asociar" en libro recibidas |
| Pide la sala | Marca visual ingreso/factura pendiente |
| Depende de | CU-06, CU-20 |

### CU-19. Sync libros solo mes de sesion

| | |
|---|---|
| Entra hoy | `rangoSyncPeriodo` en modal compras; periodo en contexto app |
| Deja el codigo | Compras ya acota al mes de sesion si hay `periodoCodigo`; ventas/sync analogo revisar en comercial |
| Pide la sala | Misma regla compras y ventas |
| Depende de | CU-23, CU-25 |

### CU-20. Entrada proveedor: bodega destino

| | |
|---|---|
| Entra hoy | Recepcion guia / movimiento `ENTRADA_PROVEEDOR` en insumos |
| Deja el codigo | Etiquetas UI pueden mezclar origen/destino segun pantalla |
| Pide la sala | Campo y validacion por bodega destino |
| Depende de | CU-18, CU-32 |

### CU-21. Tras acuse DTE, demas acciones

| | |
|---|---|
| Entra hoy | `MSG_GUIA_SIN_ACUSE` bloquea recepcion; endpoints `recibo-sii`, eventos GoSocket |
| Deja el codigo | Secuencia backend; UI puede mostrar acciones antes del acuse |
| Pide la sala | Acuse primero; resto segun estado legal DTE |
| Depende de | CU-12 |

### CU-22. Libro guias transversal en empresa

| | |
|---|---|
| Entra hoy | Libro ventas: `getDocumentos` filtra por `creadoPorId` salvo admin local |
| Deja el codigo | Usuario normal ve solo propios (+ legado null) en libro ventas; guias heredan politica si pasan por mismo endpoint |
| Pide la sala | Listado por empresa, no por emisor |
| Depende de | CU-06 |

---

## Fechas, sesion de trabajo y DTE (CU-23 a CU-26)

### Superficies

| Capa | Piezas |
|---|---|
| Pantallas | `PeriodoSetupModal`, `Topbar`, `OrdenVentaPage`, `EmitirDocumentoPage`, `AvisoFechaPeriodo` |
| APIs | `createDocumento`/emision billing; `DocumentoComercial.fecha` |
| Estado | `appSettings` localStorage periodo por usuario |

### CU-23. Fecha emision respeta mes de trabajo

| | |
|---|---|
| Entra hoy | Usuario elige fecha en formulario; billing toma `d.fecha` |
| Deja el codigo | Si servidor/emision ignora sesion, DTE puede salir con fecha "hoy" |
| Pide la sala | Coherencia listados, PDF y envio con periodo activo |
| Depende de | CU-25, CU-26 |

### CU-24. Fecha digitacion vs emision visible

| | |
|---|---|
| Entra hoy | `createdAt`/`updatedAt` en modelo; no siempre expuestos en UI |
| Deja el codigo | Una sola fecha visible en muchas pantallas |
| Pide la sala | Ambas fechas donde aplique |
| Depende de | CU-23 |

### CU-25. Preguntar mes de trabajo consistente

| | |
|---|---|
| Entra hoy | Modal al login si `!readPeriodoPrompted(user.id)`; al cambiar empresa |
| Deja el codigo | Flag por usuario; puede no repetirse entre sesiones segun storage |
| Pide la sala | Regla unica por usuario-empresa |
| Depende de | CU-23 |

### CU-26. Calendario OV acotado al mes de sesion

| | |
|---|---|
| Entra hoy | `OrdenVentaPage` + `usePeriodoVista` en listados |
| Deja el codigo | Date picker OV puede permitir meses fuera sin advertencia fuerte |
| Pide la sala | Picker acotado o advertencia |
| Depende de | CU-23 |

---

## Modulo Insumos: maestro, bodega, ordenes (CU-27 a CU-41)

### Superficies

| Capa | Piezas |
|---|---|
| Pantallas | `InsumosPages`, `GuiasInsumosRecibidasPage`, `RecepcionesInsumosPage`, `DevolucionesProveedorPage`, parametrizacion familias |
| APIs | `insumos.service`, `solicitudes-insumo.service`, `packing.service`, stock `stock-bodega.util` |
| Tablas | `Insumo`, `StockInsumoBodega`, `Bodega`, `MovimientoBodega`, `SolicitudInsumo`, `OrdenCompra` tipo INSUMOS |

### CU-27. Maestro articulo en mayusculas

| | |
|---|---|
| Entra hoy | Formulario alta/edicion insumo |
| Deja el codigo | Sin normalizacion sistematica |
| Pide la sala | Mayusculas en campos acordados |
| Depende de | CU-61 (carga real) |

### CU-28. Creador: nombre, no correo

| | |
|---|---|
| Entra hoy | Auditoria y listados con `creadoPor` variable |
| Deja el codigo | Mezcla email/nombre entre modulos |
| Pide la sala | Nombre uniforme |
| Depende de | Transversal historial |

### CU-29. Codigo correlativo por subfamilia

| | |
|---|---|
| Entra hoy | Usuario ingresa `codigo` en `UpsertInsumoDto` |
| Deja el codigo | Sin `allocate` automatico por subfamilia |
| Pide la sala | Proximo codigo al abrir alta; sin edicion manual en creacion |
| Depende de | CU-30 |

### CU-30. Correlativo familia/subfamilia

| | |
|---|---|
| Entra hoy | Parametrizacion familias en admin/insumos |
| Deja el codigo | Codigos familia manual; no herencia automatica al articulo |
| Pide la sala | Correlativos alineados parametrizacion y alta |
| Depende de | CU-29 |

### CU-31. Alta articulo sin stock

| | |
|---|---|
| Entra hoy | `createInsumo` acepta `dto.stock` |
| Deja el codigo | Alta puede fijar stock inicial |
| Pide la sala | Existencias solo por guia/movimiento |
| Depende de | CU-32, CU-31 trazabilidad |

### CU-32. Al recepcionar guia, preguntar alta stock

| | |
|---|---|
| Entra hoy | Flujo confirmar guia > movimiento bodega |
| Deja el codigo | Sin pregunta explicita incluye/no incluye existencias |
| Pide la sala | Confirmacion al aceptar guia |
| Depende de | CU-20, CU-31 |

### CU-33. Trazabilidad guias por articulo

| | |
|---|---|
| Entra hoy | `HistorialDocumentoModal`, auditoria insumos, movimientos |
| Deja el codigo | Sin reporte consolidado guias por insumo en ficha |
| Pide la sala | Listado guias vinculadas por articulo |
| Depende de | CU-08, CU-18 |

### CU-34. Seccion bodegas en maestro solo informativa

| | |
|---|---|
| Entra hoy | `InsumoStockDistribucionPanel` / ficha |
| Deja el codigo | Puede confundirse con stock operativo |
| Pide la sala | Sin impacto en stock real |
| Depende de | CU-33 |

### CU-35. Consumo sin guia (excepcion)

| | |
|---|---|
| Entra hoy | `createMovimiento` tipos consumo/receta/manual |
| Deja el codigo | Salidas sin guia permitidas en operacion agricola |
| Pide la sala | Mantener excepcion; comercial con guia |
| Depende de | CU-08 |

### CU-36. OC insumos: gerencia aprueba; jefe recepciona

| | |
|---|---|
| Entra hoy | OC tipo `INSUMOS` + cadena modulo Insumos; recepciones OC |
| Deja el codigo | Roles segun seed/escalas; no siempre separa gerencia vs jefe area como pide sala |
| Pide la sala | Gerencia aprueba; recepcion sin aprobacion jefe area |
| Depende de | CU-37, paquete aprobaciones 20/11 |

### CU-37. Escalas distintas por modulo

| | |
|---|---|
| Entra hoy | `GrupoAprobacion.modulo` Compras vs Insumos; `moduloCadenaDeTipo` |
| Deja el codigo | Motor soporta modulo; parametrizacion puede compartir grupos si admin no separa |
| Pide la sala | Escalas no compartidas donde areas difieren |
| Depende de | CU-36, organigrama 18/11 |

### CU-38. Menu aprobaciones/recepciones sin mover

| | |
|---|---|
| Entra hoy | `Sidebar.tsx` rutas globales compras/aprobaciones |
| Deja el codigo | Bandejas fuera de submenu insumos |
| Pide la sala | Misma ubicacion; visibilidad por permiso |
| Depende de | CU-36, CU-37 |

### CU-39. Bodega AlmaWeb con negativo permitido

| | |
|---|---|
| Entra hoy | `applyStockDelta` valida stock; modelo `Bodega` |
| Deja el codigo | Sin flag bodega especial ni negativo acotado por producto |
| Pide la sala | Flag bodega; negativo solo productos acordados; cierre a cero |
| Depende de | CU-40, factura compra interempresa fin de mes |

### CU-40. Traslado ficticio con guia

| | |
|---|---|
| Entra hoy | Movimientos entre bodegas + guias DTE donde aplica devolucion/traslado |
| Deja el codigo | Trazabilidad parcial segun tipo movimiento |
| Pide la sala | Preferir guia en traslados interempresa/ficticios |
| Depende de | CU-08, CU-39 |

### CU-41. Modal: clic fuera no descarta

| | |
|---|---|
| Entra hoy | `Modal` usa `useBackdropDismiss` > cierra en clic overlay |
| Deja el codigo | Pierde borrador al clic afuera |
| Pide la sala | Cerrar solo X/Cancelar/Guardar |
| Depende de | Transversal modales insumos/compras |

---

## Ventas, Emitir DTE, exportacion (CU-42 a CU-48)

### Superficies

| Capa | Piezas |
|---|---|
| Pantallas | `OrdenVentaPage`, `EmitirDocumentoPage`, `ComexImportPage` |
| APIs | `comercial.service`, `nc-nd-referencia.util`, `canonical-builder.mapTipoDte`, `comex-importer` |

### CU-42. OV sin tipo referencia obligatorio

| | |
|---|---|
| Entra hoy | Wizard OV con campos referencia DTE |
| Deja el codigo | Referencia visible aun en OV nueva |
| Pide la sala | Ocultar/deshabilitar en OV inicial |
| Depende de | CU-43 |

### CU-43. Quitar exportacion limpia Comex

| | |
|---|---|
| Entra hoy | `indicadorVenta` y bloque COMEX en OV/Emitir |
| Deja el codigo | Cambiar tipo puede dejar campos huerfanos |
| Pide la sala | Reset dependientes al cambiar tipo venta |
| Depende de | CU-46, CU-47 |

### CU-44. NC/ND: documento existente o referencia manual

| | |
|---|---|
| Entra hoy | `nc-nd-referencia.util`; selector origen en Emitir |
| Deja el codigo | Modo manual acotado incompleto para docs fuera de GoSocket |
| Pide la sala | Selector + manual para bordes |
| Depende de | CU-45 |

### CU-45. NC propia: heredar; solo editar monto

| | |
|---|---|
| Entra hoy | Precarga desde factura origen en Emitir |
| Deja el codigo | Edicion de lineas puede ser mas amplia que regla NC |
| Pide la sala | Herencia completa; edicion restringida |
| Depende de | CU-44 |

### CU-46. Factura exportacion: TC y CLP/USD

| | |
|---|---|
| Entra hoy | Campos COMEX, moneda, lineas OV exportacion |
| Deja el codigo | Calculo TC/montos con fallos reportados en sala |
| Pide la sala | TC del dia; calculo automatico editable |
| Depende de | CU-43, CU-47 |

### CU-47. Tipo DTE respeta seleccion (no forzar 33)

| | |
|---|---|
| Entra hoy | `mapTipoDte(tipo, indicadorVenta)` en billing |
| Deja el codigo | Bug en vivo: exportacion/exenta salio 33 |
| Pide la sala | Payload = seleccion usuario |
| Depende de | CU-43, CU-46 |

### CU-48. Stock disponible al armar lineas

| | |
|---|---|
| Entra hoy | Emitir valida stock al confirmar split bodega; mensaje disponible en validacion |
| Deja el codigo | Sin indicador permanente en selector de linea OV/guia ventas |
| Pide la sala | Ver cantidad por bodega al elegir producto |
| Depende de | CU-04 (guia ventas), stock insumos |

---

## Compras, activos fijos, notas de cobro (CU-49 a CU-53)

### Superficies

| Capa | Piezas |
|---|---|
| Pantallas | `ComprasPages`, `NotasCobroPage`, `activo-fijo/*`, import comprobantes si ruta existe |
| APIs | `compras.service`, `notas-cobro.service`, modulo activo fijo |

### CU-49. Activo fijo desde parametrizacion y OC activo

| | |
|---|---|
| Entra hoy | `ActivoFijoPages`, OC tipo `ACTIVO_FIJO`, parametrizacion AF |
| Deja el codigo | Flujo OC > aprobacion > recepcion parcial segun implementacion AF |
| Pide la sala | Sin alta libre; compra aprobada origina activo |
| Depende de | CU-37, compras multimodulo |

### CU-50. Reapertura meses contables

| | |
|---|---|
| Entra hoy | `periodoContable`, cierres, DTO reversa con motivo |
| Deja el codigo | Reapertura controlada en desarrollo/paquetes contables previos |
| Pide la sala | Apertura periodos segun reglas ya acordadas |
| Depende de | CU-23, contabilidad |

### CU-51. Notas de cobro: contabilizar tras aprobacion

| | |
|---|---|
| Entra hoy | `contabilizarNotaCobro` exige `BORRADOR` |
| Deja el codigo | No valida cadena aprobacion previa como gate duro |
| Pide la sala | Aprobacion antes de contabilizar |
| Depende de | Paquete aprobaciones multimodulo |

### CU-52. Anulacion: UX motivo y PIN 4 digitos

| | |
|---|---|
| Entra hoy | Modales anulacion notas de cobro / PIN aprobaciones |
| Deja el codigo | UI con mensaje superior, motivo sensible, PIN confuso |
| Pide la sala | Motivo texto; PIN 4 digitos claro |
| Depende de | CU-51 |

### CU-53. Importar comprobantes (maqueta)

| | |
|---|---|
| Entra hoy | Pantalla import si existe en compras |
| Deja el codigo | Sin formato definitivo cliente |
| Pide la sala | UI preparada; automatizacion pendiente plantilla Fran |
| Depende de | CU-61, CU-60 backlog |

---

## Reporteria compras y fusion informes (CU-54 a CU-60)

### Superficies

| Capa | Piezas |
|---|---|
| Pantallas | `ReporteriaPages.tsx`, submenu compras reporteria |
| APIs | `reporteria.service`, joins OC/registro compra/contabilidad |

### CU-54. Reporte OC: titulo y todos los estados

| | |
|---|---|
| Entra hoy | Informe `oc-pend-recep` / tablas reporteria |
| Deja el codigo | Titulo enfocado pendientes recepcion; no refleja ciclo completo |
| Pide la sala | Titulo y filtros = estado global OC |
| Depende de | CU-55 |

### CU-55. Filtros reporte OC

| | |
|---|---|
| Entra hoy | Filtros parciales en toolbar reporteria |
| Deja el codigo | Faltan solicitante, aprobador, CC, etc. |
| Pide la sala | Columnas y filtros operacion diaria |
| Depende de | CU-54, CU-56 |

### CU-56. Match OC - factura en reporte

| | |
|---|---|
| Entra hoy | Libro compras `vincular-oc`; dos informes separados |
| Deja el codigo | Sin vista unificada OC-factura contabilizada |
| Pide la sala | Reporte cruce |
| Depende de | CU-57, CU-58 |

### CU-57. Mayor con referencia OC

| | |
|---|---|
| Entra hoy | Libro mayor / asientos desde compras |
| Deja el codigo | Linea mayor sin enlace OC origen |
| Pide la sala | Columna o enlace OC |
| Depende de | CU-56 |

### CU-58. Varias OC insumos a una factura

| | |
|---|---|
| Entra hoy | Registro compra puede vincular OC; insumos N OC concepto en sala |
| Deja el codigo | Relacion N:1 no visible en reportes unificados |
| Pide la sala | Match multi-OC en compras/insumos |
| Depende de | CU-56, CU-58 insumos |

### CU-59. Quitar informe redundante recepciones

| | |
|---|---|
| Entra hoy | Menu reporteria duplica recepciones |
| Deja el codigo | Pantalla sin valor agregado |
| Pide la sala | Sustituir por informes fusionados |
| Depende de | CU-54 a CU-58 |

### CU-60. Fusion informes por modulo (backlog)

| | |
|---|---|
| Entra hoy | Reporteria modular basica |
| Deja el codigo | Matrices cliente pendientes |
| Pide la sala | Backlog por modulo; **Pendiente entrega** archivos MJ/Fran |
| Depende de | CU-54 a CU-59 |

---

## Operacion, datos maestros y QA (CU-61 a CU-63)

### CU-61. Carga maestros datos reales

| | |
|---|---|
| Entra hoy | Alta manual/import limitado; modo demo fixtures |
| Deja el codigo | Proceso carga masiva no cerrado post-correcciones |
| Pide la sala | Carga acordada tras fixes longitud/caracteres |
| Depende de | CU-27 a CU-30, CU-01 |

### CU-62. Usuarios reales por organigrama

| | |
|---|---|
| Entra hoy | `UsuariosPage` admin |
| Deja el codigo | QA con cuentas compartidas |
| Pide la sala | Altas desde tabla area/cargo que enviara Fran |
| Depende de | CU-37, CU-63 |

### CU-63. Pruebas cruzadas dos equipos

| | |
|---|---|
| Entra hoy | Multiempresa en local; flujos guia/OC separados por tenant |
| Deja el codigo | Escenario QA no documentado como plan |
| Pide la sala | Escenario emisor/receptor acordado (no implementacion aqui) |
| Depende de | CU-01 a CU-22, CU-62 |

---

## Modulos y capas tocados (resumen)

| Modulo / capa | CUs principales |
|---|---|
| **admin** | CU-01 a CU-03, CU-62, CU-27 a CU-30 |
| **insumos** (+ stock bodega) | CU-02, CU-08 a CU-10, CU-18, CU-20, CU-27 a CU-41, CU-58 |
| **comercial** (+ billing DTE) | CU-04 a CU-07, CU-11 a CU-17, CU-22, CU-23 a CU-26, CU-42 a CU-48 |
| **compras** (+ sync GoSocket) | CU-19, CU-36, CU-49, CU-51 a CU-53, CU-54 a CU-59 |
| **aprobaciones** / organigrama | CU-36 a CU-38, CU-51 |
| **contabilidad** | CU-19, CU-23, CU-50, CU-57 |
| **reporteria** | CU-54 a CU-60, CU-56 a CU-58 |
| **activo-fijo** | CU-49 |
| **historial / trazabilidad** | CU-12, CU-18, CU-28, CU-33 |
| **Front shell** (`AppSettingsProvider`, `Modal`, `Sidebar`) | CU-25, CU-41, CU-38 |
| **Prisma** (`DocumentoComercial`, `GuiaDespacho`, `GuiaDespachoRecibida`, `Insumo`, `Bodega`, `OrdenCompra`, …) | CU-04 a CU-22, CU-29 a CU-40 |

**Ruta de salida:** `docs/requerimientos/reunion-cliente-2026-11-23/plan-integracion.md`

**Casos cubiertos:** 63 (CU-01 a CU-63).