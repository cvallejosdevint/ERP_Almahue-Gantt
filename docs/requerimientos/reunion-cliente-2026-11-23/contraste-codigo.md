# Contraste con codigo: reunion cliente 2026-11-23 (tarde)

Fecha: 2026-11-24. Fuentes: [`casos-de-uso.md`](casos-de-uso.md), [`plan-integracion.md`](plan-integracion.md), [`plan-pruebas.md`](plan-pruebas.md). Lectura en `ERP/erp_back` y `ERP/erp_front`. **Sin parches**, sin implementacion en este paso.

Empresa de lectura: ALMAHUE EXPORT SPA y contraparte AlmaWeb / ALM (local).

## Choques de paquete (mantener en codigo)

| Regla | Veredicto en contraste |
|---|---|
| **D4** | No restaurar cadena PIN en OV ni `/comercial/aprobaciones`. |
| **D11** | No restaurar CRUD cotizacion ni atajo cotiz > OC. |
| **Multiempresa** | No sync bidireccional ni BD compartida; duplicar/import explicito. |

---

## Tabla por pieza

| Pieza (ruta / simbolo) | Que hace hoy | Que deberia para la sala (CU) | Veredicto | CU |
|---|---|---|---|---|
| Filtro `empresaId` en servicios (`resolveOperationalEmpresa`, Prisma por tenant) | Cada maestro y documento queda en la empresa del header `X-Empresa-Id`. | Aislamiento total; replica solo por accion voluntaria. | **CONSERVAR** | CU-02 |
| Alta maestros sin export/import cross-tenant (`admin`, `insumos.createInsumo`) | Alta solo en tenant activo; no hay boton duplicar ni import entre empresas. | Boton duplicar o flujo exportar/importar por maestro. | **CAMBIAR** | CU-01 |
| `insumos.getBodegas` / stock por tenant | Solo bodegas de la empresa operativa. | Vista solo lectura opcional de bodegas contraparte (futuro). | **CAMBIAR** | CU-03 |
| Constante `TIPOS_LIBRO_VENTAS_DTE` (`comercial.service.ts`, incluye `GUIA`) | Libro de ventas lista guias con mismos tipos que facturas/NC/ND. | Libro ventas = FACTURA/NC/ND; guias solo en libro de guias. | **CAMBIAR** | CU-07 |
| `getDocumentos({ libro: true })` acciones contabilizar sobre GUIA | Guia en libro ventas ofrece contabilizar como factura. | Sin contabilizar guias en libro ventas; ciclo guia > facturar desde libro guias. | **CAMBIAR** | CU-07 |
| `GuiasDespachoPage` + `getGuiasDespacho` | Listado emitidas: historial, emitir nueva; sin **Facturar** ni multi-accion. | Emitidas con facturar, PDF, estado; simetria con recibidas. | **CAMBIAR** | CU-04, CU-06, CU-09, CU-11 |
| `GuiasInsumosRecibidasPage` + API `guias-despacho-recibidas` | Recibidas GoSocket/manual, sync, recepcion bodega; sin libro emitidas simetrico en Insumos. | Dos mundos (Ventas/Insumos) con misma entidad guia; filtros modulo/todos. | **CAMBIAR** | CU-06, CU-08, CU-09 |
| Emision GUIA Ventas (`EmitirDocumentoPage`, `comercial.service` tipo `GUIA`) | Wizard DTE compartido; proyeccion `GuiaDespacho`. | Conservar emision; agregar `tipoTraslado` obligatorio y filtro en libro. | **CAMBIAR** | CU-08, CU-10 |
| Emision guia DTE 52 Insumos (`devolucion-proveedor`, packing, salidas) | Punto distinto a Ventas; mismo backend DTE 52 en casos operativos. | Dos puntos de emision claros; no mezclar formularios. | **CONSERVAR** | CU-08 |
| Campo `tipoTraslado` (manual/sync recibidas, DTO insumos) | Presente en carga manual y auditoria; no uniforme en emision Ventas ni columna libro emitidas. | Obligatorio al emitir; visible y filtrable; solo constituye venta muestra **Facturar**. | **CAMBIAR** | CU-10, CU-11 |
| Facturar desde guia (`GuiasDespachoPage` / servicio comercial) | No existe ruta `guiaId` > factura; factura nace de OV `CONFIRMADA` en Emitir. | **Facturar** en emitidas abre wizard con precarga; sin gate recepcion obligatorio. | **CAMBIAR** | CU-04, CU-05, CU-16 |
| Wizard `EmitirDocumentoPage` (3 pasos FACTURA/NC/ND/GUIA) | UX compartida; precios editables en emision; sin herencia desde guia ni multi-guia. | Reutilizar misma cascara; agregar precarga desde guia(s), cantidad validada y multi-referencia. | **CAMBIAR** | CU-05, CU-13, CU-14, CU-15, CU-17 |
| Consolidacion lineas multi-guia (`comercial.service` lineas factura) | Lineas desde OV o wizard manual; sin merge por codigo/nombre. | Sumar cantidades mismo material; alerta desalineacion; fusion manual. | **CAMBIAR** | CU-13, CU-14, CU-15 |
| Estados guia recibida + eventos GoSocket (`insumos.service`, `recibo-sii`) | Acuse/rechazo en backend; recepcion bloqueada sin acuse salvo bypass temporal. | Post-aceptacion sin edicion; correccion = anular + nueva guia folio nuevo. | **CAMBIAR** (flujo UI unificado) | CU-12 |
| `MSG_GUIA_SIN_ACUSE` + `guiaTieneAcuseDte` | Backend exige acuse antes de recepcion (mensaje evento 30). | Secuencia UI: acuse primero; demas acciones segun estado legal DTE. | **CONSERVAR** (regla) | CU-21 |
| UI acciones guia recibida antes de acuse | Botones pueden mostrarse antes de acuse segun pantalla. | Deshabilitar recepcion/entrada hasta acuse. | **CAMBIAR** | CU-21 |
| Indicador guia recibida sin entrada/factura | Estados parciales sin marca dedicada. | Marca **sin asociar** en libro recibidas. | **CAMBIAR** | CU-18 |
| Recepcion / `ENTRADA_PROVEEDOR` etiquetas bodega | Logica destino en movimiento; etiquetas UI pueden confundir origen/destino. | Etiqueta y validacion **bodega destino** al ingresar por guia. | **CAMBIAR** | CU-20 |
| Pregunta stock al aceptar guia (insumos) | Confirmacion mueve stock sin dialogo incluye/no incluye existencias. | Pregunta explicita al recepcionar. | **CAMBIAR** | CU-32 |
| Filtro `creadoPorId` en `getDocumentos` libro (`comercial.service`) | Usuario normal ve solo documentos propios (+ legado null); admin local ve todos. | Libro guias (y ventas donde aplique) por empresa, no por emisor. | **CAMBIAR** | CU-22 |
| `rangoSyncPeriodo` (`SincronizarComprasGoSocketModal.tsx`) | Default sync compras = mes `periodoCodigo` de sesion. | Misma regla acotada a mes de trabajo (compras; paridad ventas si hay sync). | **CONSERVAR** | CU-19 |
| Sync GoSocket ventas / guias (front insumos `syncGuiasDespachoGoSocket`) | Rango manual en modal; no atado igual que compras en todos los flujos. | Default mes de sesion coherente con compras. | **CAMBIAR** | CU-19 |
| `readPeriodoPrompted` + `PeriodoSetupModal` (`appSettings.ts`) | Flag por usuario puede saltar repregunta del mes. | Regla unica por usuario-empresa al ingresar. | **CAMBIAR** | CU-25 |
| `usePeriodoVista` + `PeriodoVistaToggle` | Filtra grillas por mes de sesion; no acota emision DTE al guardar fecha. | Fecha emitida/PDF/DTE alineada al periodo elegido, no solo "hoy" servidor. | **CAMBIAR** | CU-23 |
| `buildCanonicalFromDocumento` `fechaEmision: d.fecha` | Payload DTE usa fecha del documento en BD. | Coherente si el formulario persiste fecha de sesion; hoy falla cuando UI guarda fecha distinta al periodo. | **CONSERVAR** (builder) | CU-23 |
| Campos `createdAt` / digitacion en UI comercial | Modelo tiene timestamps; pantallas muestran una sola fecha operativa. | Mostrar digitacion vs emision donde aplique. | **CAMBIAR** | CU-24 |
| Date picker `OrdenVentaPage` | Permite fechas fuera del mes de sesion sin bloqueo fuerte. | Picker acotado al periodo o advertencia explícita. | **CAMBIAR** | CU-26 |
| `createInsumo` con `dto.stock` (`insumos.service.ts`) | Alta puede fijar stock inicial en maestro. | Maestro sin movimiento de existencias; stock solo guia/movimiento. | **CAMBIAR** | CU-31 |
| Normalizacion mayusculas maestro insumo | Sin transformacion sistematica en alta/edicion. | Nombres y campos acordados en MAYUSCULAS. | **CAMBIAR** | CU-27 |
| Columna creador listados insumos | Alterna correo y nombre segun join/auditoria. | Nombre de usuario uniforme; correo solo fallback. | **CAMBIAR** | CU-28 |
| Codigo articulo `UpsertInsumoDto.codigo` manual | Usuario digita codigo al crear. | Correlativo automatico por subfamilia/familia; no editable en creacion. | **CAMBIAR** | CU-29, CU-30 |
| Parametrizacion familias/subfamilias | Codigos familia manuales; no herencia automatica al articulo. | Correlativos alineados parametrizacion y alta. | **CAMBIAR** | CU-30 |
| `InsumoStockDistribucionPanel` / seccion bodegas ficha | Muestra distribucion; riesgo de leerse como stock operativo. | Solo informativo; stock real en movimientos por bodega (ajustar copy/UX). | **CAMBIAR** | CU-34 |
| Trazabilidad `HistorialDocumentoModal` / auditoria insumo | Historial por documento; sin listado consolidado guias por articulo en ficha. | Reporte o detalle guias vinculadas por articulo. | **CAMBIAR** | CU-33 |
| `createMovimiento` tipos consumo/receta/manual (`insumos.service`) | Salidas sin guia permitidas en operacion agricola. | Mantener excepcion; traslados comerciales con guia. | **CONSERVAR** | CU-35 |
| `moduloCadenaDeTipo` + `approval-engine` (`compras.service`, `cadena-organigrama.ts`) | OC `INSUMOS` resuelve modulo Insumos; motor separable por `GrupoAprobacion.modulo`. | Gerencia aprueba OC insumos; escalas no compartidas donde organigrama difiere. | **CONSERVAR** (motor) | CU-36, CU-37 |
| Seed/parametrizacion escalas y membresias actuales | Puede no reflejar gerencia vs jefe de area como en sala. | Ajustar grupos/escalas y permisos botones recepcion. | **CAMBIAR** | CU-36, CU-37 |
| `Sidebar.tsx` rutas `/compras/aprobaciones`, `/insumos/aprobaciones`, recepciones | Bandejas globales por modulo; no solo bajo submenu operativo insumos. | Fran: no mover; visibilidad por permiso/ticket. | **CONSERVAR** | CU-38 |
| `applyStockDelta` (`stock-bodega.util.ts`) | Rechaza cantidad negativa en cualquier bodega. | Flag bodega especial AlmaWeb: negativo solo productos acordados; cierre a cero fin de mes. | **CAMBIAR** | CU-39 |
| Movimientos traslado interbodega / interempresa | Trazabilidad parcial segun tipo; guia no siempre enlazada. | Preferir guia en traslados ficticios/interempresa. | **CAMBIAR** | CU-40 |
| `Modal` + `useBackdropDismiss` (`modal.tsx`) | Clic en overlay cierra y descarta borrador. | Cerrar solo X/Cancelar/Guardar; no perder datos. | **CAMBIAR** | CU-41 |
| Campos referencia DTE en nueva OV (`OrdenVentaPage` / helpers OV) | Referencia visible en flujo OV inicial. | Ocultar o deshabilitar en OV nueva (no es referencia a otro DTE). | **CAMBIAR** | CU-42 |
| Bloque COMEX `indicadorVenta` OV/Emitir | Al quitar exportacion pueden quedar campos COMEX visibles. | Reset dependientes al cambiar tipo/condicion venta. | **CAMBIAR** | CU-43 |
| `nc-nd-referencia.util` + selector Emitir NC/ND | Referencia a documentos ERP; modo manual acotado. | Selector documento existente + referencia manual para bordes. | **CAMBIAR** | CU-44 |
| Precarga NC desde factura propia (Emitir) | Hereda lineas; edicion puede ser mas amplia que regla NC. | Herencia completa; editar solo monto/cantidad ajustada. | **CAMBIAR** | CU-45 |
| Calculo TC / CLP-USD lineas exportacion (OV/COMEX) | Campos COMEX y moneda; fallos reportados en sala. | TC del dia; calculo automatico editable en lineas. | **CAMBIAR** | CU-46 |
| `mapTipoDte` (`canonical-builder.ts` + specs) | Mapeo 33/34/110/52 segun `indicadorVenta`; tests cubren exportacion/exento. | Conservar funcion; corregir persistencia UI de `indicadorVenta` antes del envio. | **CAMBIAR** | CU-47 |
| Stock en selector linea OV/guia ventas | `getInsumoStockBodegas` al validar splits en Emitir; sin indicador permanente en selector OV. | Mostrar disponible por bodega al elegir producto en linea. | **CAMBIAR** | CU-48 |
| Modulo activo fijo + OC `ACTIVO_FIJO` (`compras.service` tipo) | Flujo compra/recepcion parcial segun implementacion AF. | Sin alta libre; origen parametrizacion + OC activo aprobada. | **CAMBIAR** | CU-49 |
| Reapertura periodos (`periodoContable`, contabilidad) | Cierre/reversa en codigo; reapertura controlada incompleta en UI. | Apertura periodos segun reglas contables ya acordadas. | **CAMBIAR** | CU-50 |
| `NotasCobroService.contabilizarNotaCobro` | Exige `BORRADOR`; valida cadena parcial (emisor no contabiliza). | Gate duro: aprobacion multimodulo antes de contabilizar. | **CAMBIAR** | CU-51 |
| Modal anulacion notas de cobro / PIN | UX reportada: banner, motivo sensible, PIN confuso. | Motivo texto; PIN 4 digitos claro. | **CAMBIAR** | CU-52 |
| Pantalla importar comprobantes compras | Maqueta sin formato definitivo cliente. | UI preparada sin prometer automatizacion hasta plantilla Fran. | **CONSERVAR** | CU-53 |
| `ReporteOcPendientesRecepcionPage` (`reporteria`, clave `oc-pend-recep`) | Titulo y enfoque pendientes recepcion; no ciclo completo OC. | Titulo y filtros = todos los estados OC operacion diaria. | **CAMBIAR** | CU-54, CU-55 |
| Toolbar/columnas reporte OC | Filtros parciales; faltan solicitante, aprobador, centro, etc. | Columnas y filtros pedidos en sala. | **CAMBIAR** | CU-55 |
| `vincular-oc` libro compras vs reporteria | Cruce OC-factura en dos pantallas/informes. | Reporte unificado match OC-factura contabilizada; N OC : 1 factura insumos. | **CAMBIAR** | CU-56, CU-58 |
| Libro mayor / asientos compras | Linea mayor sin referencia OC origen. | Columna o enlace OC en lineas desde compras. | **CAMBIAR** | CU-57 |
| Entrada reporteria recepciones duplicada (`ReporteriaPages`) | Informe recepciones redundante con operacion diaria. | Quitar o sustituir por informes fusionados. | **CAMBIAR** | CU-59 |
| Fusion informes por matrices cliente | Reporteria modular basica; sin diseno sin archivos MJ/Fran. | Backlog explicito; no implementar matrices sin entrega. | **NO USAR PARA ESTE CASO** | CU-60 |
| Proceso carga maestros reales / import masivo post-fixes | Demo fixtures y alta manual; proceso no cerrado. | Operacion acordada tras correcciones; no feature unica aun. | **CAMBIAR** (cuando fixes CU-27 a CU-30 listos) | CU-61 |
| Altas usuarios organigrama (`UsuariosPage`) | QA con cuentas compartidas; campos genericos. | Datos desde tabla area/cargo que enviara Fran. | **CAMBIAR** (datos/ops, no un modulo nuevo) | CU-62 |
| Escenario QA cruzado dos equipos | Multiempresa local existe; plan escrito no en repo producto. | Documento QA escenario emisor/receptor (no codigo ERP). | **NO USAR PARA ESTE CASO** (artefacto proceso) | CU-63 |
| `workflows-admin` (legacy API/UI) | Motor viejo de workflows; distinto de grupos/escalas. | No mezclar con cadena organigrama actual. | **NO USAR PARA ESTE CASO** | (transversal) |
| Cadena aprobacion Orden de venta (`AprobacionOv`, flag comercial) | Eliminada en codigo local (D4). | Sala 23/11 confirma sin PIN comercial en OV. | **NO USAR PARA ESTE CASO** | (D4) |
| CRUD / menu Cotizaciones > NP > factura | Suprimido (D11); OC es arranque compras. | No restaurar; cotiz solo referencia en OC. | **NO USAR PARA ESTE CASO** | (D11) |
| Sync bidireccional silencioso entre empresas | No existe (y sala lo rechaza). | Solo duplicar/import explicito. | **NO USAR PARA ESTE CASO** | CU-01 |

---

## Resumen por veredicto

| Veredicto | Cantidad de filas |
|---|---|
| **CONSERVAR** | 9 |
| **CAMBIAR** | 51 |
| **NO USAR PARA ESTE CASO** | 6 |
| **Total filas** | 66 |

Notas al recuento:

- Una misma pieza puede atender varios CU (columna CU).
- Cada fila lleva un solo veredicto; piezas reutilizables (wizard Emitir, `mapTipoDte`, motor aprobaciones) se marcan **CAMBIAR** cuando falta comportamiento de sala; reglas ya correctas (acuse DTE, tenant, D4/D11) van en **CONSERVAR** o **NO USAR**.

## Cobertura CU-01 a CU-63

Todos los casos del paquete aparecen en al menos una fila de la tabla. Los CU de operacion pura (**CU-63**) y backlog sin insumos del cliente (**CU-60**) se marcan **NO USAR PARA ESTE CASO** hasta contar con artefactos externos (matrices, escenario QA escrito).

## Modulos mas impactados (solo lectura, sin orden de implementacion)

| Modulo | Filas CAMBIAR predominantes |
|---|---|
| comercial + billing | guias, libro ventas, facturar desde guia, fechas DTE, OV/COMEX, NC/ND |
| insumos + stock | recepcion guias, maestro, bodega especial, traslados |
| compras + notas-cobro | sync periodo, OC insumos roles, contabilizar nota |
| reporteria + contabilidad | OC, match factura, mayor |
| front shell | periodo sesion, modales, sidebar (conservar ubicacion) |
| admin | duplicar maestros, usuarios (datos) |

**Ruta de salida:** `docs/requerimientos/reunion-cliente-2026-11-23/contraste-codigo.md`