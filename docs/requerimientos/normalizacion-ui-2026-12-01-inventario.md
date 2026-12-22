# Inventario UI 2026-12-01

Mapa: `App.tsx` (rutas) + `Sidebar.tsx` (menu) + `src/features/*` / `src/pages/*`. Matriz 2026-11-04 queda como historico; **estos conteos son los vigentes**.

Leyenda de desviacion:

| Codigo | Significado | C |
|---|---|---|
| D-PH | Sin `PageHeader` (o h1 custom) | C1 |
| D-TOT | Totales mal puestos / no C2 / wrap | C2 |
| D-HTML | `<table>` donde deberia C3 | C3 |
| D-FIL | Filtros fuera de `filterBarExtra` | C3 |
| D-EXP | Lista sin Excel/PDF | C3 |
| D-MOD | Modal aireado o wide vacio | C4/C5 |
| D-SIDE | `formExtra` sidebar vacio / historial embebido | C4 |
| D-BDG | Pastilla o color de estado custom | C7 |
| D-RA | Acciones no `RowActions` / iconos repetidos | C8 |
| D-BAN | Banner sky/amber/emerald | C9 |
| D-BTN | `Button` con `bg-emerald-*` u otro custom | botones |
| D-CLK | Click de fila abre edicion | click=detalle |
| D-ORI | Origen repetido en acciones | C10 |

83 archivos `*Page*.tsx` / `*Pages.tsx`. 62 importan `PageHeader` (varios CRUD van por `MockListPage`, que ya incluye C1: **no es D-PH**). 47 con `DataTable`. 18 con `<table>`. 24 con `RowActions`. 18 con `filterBarExtra`. Banners `bg-*-50` en archivos pagina: 2 (`AsientosPage`, `PresupuestosPage`). `MockListPage` default: `viewFirst=true`, `formExtraPlacement=below`, `enableExport=true`, `formSize=lg`.

## 0. Rutas vs menu vs codigo

### Menu (`Sidebar.tsx`) - un modulo, un nivel (reporteria anidada permitida)

Panel operativo `/`. Admin (7). Parametrizacion (18). Contratistas (7 + 3 reportes). Ventas (6 + 2 reportes). Compras (5 + 2 reportes). Insumos / Bodega (16). Activo fijo (5). Contabilidad (periodos, asientos, reversas, presupuestos, 6 reportes). Tesoreria (7).

### Redirects (no son pantallas)

`/compras/cotizaciones` y `/comercial/cotizaciones` > `/compras/ordenes`. `/admin/aprobaciones` > organigrama. `/workflow/*`, `/reportes/*` > `/`. Varios alias insumos/contratistas.

### Codigo presente, fuera de menu o residual

| Archivo | Nota |
|---|---|
| `LoginPage` | Fuera del shell; C1 no aplica |
| `PerfilPage`, `NotificacionesPage`, `MisSolicitudesPage` | Topbar, no Sidebar |
| `AnticiposProductoresPage`, `WorkflowPage`, `ReportesEjecutivoPage` | Residual / no menu; no reabrir producto |
| `IngresoLaborDiarioMasivoPage`, `TarifasContratistaNivel1Page` | Cubiertos por redirect o no linkeados |
| `OrdenesInsumosPage` | Listado OC insumos usa `ComprasPages` `ambito=insumos` |
| `HonorariosPage` | Ruta catalogo factor-honorarios |

## 1. Por modulo (menu > pantalla > elementos > desviaciones)

Elementos tipicos de lista: C1 titulo/migas/acciones, C2 KPI, C3 buscador+filtros+columnas+export+paginacion, C7 estado, C8 acciones, C10 origen, modal C4/C5, aviso C9.

### 1.1 Panel y sesion

| Ruta | Archivo | Elementos | Desv |
|---|---|---|---|
| `/login` | `LoginPage` | Modal/form Field+Input | C1 N/A |
| `/` | `DashboardPage` | PageHeader, KPI tokens, DataTable | OK F8 2026-12-01: C1; tablas dashboard con `tableKey`; D-RA en KPIs (sin export global) |
| `/perfil` | `PerfilPage` | PageHeader, form C5 | OK F8 2026-12-01: sin fondo banner; texto PIN sin raya larga |
| `/notificaciones` | `NotificacionesPage` | PageHeader, form | - |
| `/mis-solicitudes` | `MisSolicitudesPage` | PageHeader, Badge | - |

### 1.2 Administracion

| Ruta | Archivo | Elementos | Desv |
|---|---|---|---|
| `/admin/empresas` | `EmpresasPage` | MockList | OK F8 + 2026-12-21: C1 C3 export viewFirst trio; consulta `wide` (MockList); hint plantilla docs (comuna/logo no duplicados en esta ficha). Alta/edicion sigue `formSize=lg`. |
| `/admin/usuarios` | `UsuariosPage` | MockList, `formExtra` below | OK 2026-12-21: D-CLK y D-DET mutacion en consulta CERRADOS (click fila = ficha lectura, sin boton Agregar rol; Editar datos si aparece). Rol principal solo en Roles. Subtitle/bajada quitado. `formSize=wide`. |
| `/admin/organigrama` | `OrganigramaPage` | custom red | OK F8 + 2026-12-21: excepcion grafico; sin banner *-50; atajo persistente de cargo CERRADO (diagrama sin `onNombrar`; cargo se nombra en Usuarios > Editar datos). |
| `/admin/aprobaciones` | `CadenasAprobacionPage` | C1 C4 C5 PageTabs | OK P0 2026-12-21: C1 sin bajada; detalle cadena C4 (`FichaCampos`, solicitantes+lista, gerencia Si/No, topes por moneda); click eslabon = consulta nodo (no form); NodoModal consulta/editar; motivos click=detalle lg + Editar datos; D4 sin OV. Grafo lineal/ramas no tocado. |
| `/admin/vb-reversa` | `VbReversaParamPage` | form param | C4/C5 |
| `/admin/roles` | `RolesPage` | C1, DT, Modal, RA | OK F8 + 2026-12-21: D-CLK celdas ya no abren edicion (`onRowClick` > ficha). D-DET nombre/matriz lectura (`FichaCampo` + checks bloqueados). Residual **D-FIL**: Input Buscar propio encima del DataTable (la grilla ya tiene busqueda). |
| `/admin/configuracion-correos` | `ConfiguracionSmtpPage` | PageHeader tabs | OK F8 checklist: C1 C5; sin banner *-50; sin cambio de flujo |
| `/admin/plantilla-documentos` | `PlantillaDocumentosPage` | tabs + preview | OK F8 checklist C1 C4 tabs; densidad custom justificada (preview print) |

### 1.3 Parametrizacion (primer lote Composer)

Patron: `MockListPage` = C1+C3+C5. Ficha corta. Pedido: click=detalle, Acciones Activar/Desactivar + Editar datos + Eliminar.

| Ruta | Archivo | Desv |
|---|---|---|
| `/catalogos/monedas` | `pages/parametrizacion/MonedasPage` (custom, App ya no usa Mock de CatalogosPages para esta ruta) | OK F1 2026-12-01: click=detalle, trio, export, C2; custom justificado (BCCH) |
| `/catalogos/unidades` | `CatalogosPages` MockList | trio AD/Ed/Del |
| `/catalogos/familias` | `FamiliasCatalogoPage` MockList | trio familias+subfamilias (2026-12-01) |
| `/catalogos/temporadas` | `TemporadasPage` MockList | OK F1 + 2026-12-21: MockList trio + export + click=detalle; subtitle/bajada quitado |
| `/catalogos/bancos` | `BancosPage` custom | OK F1 + 2026-12-21: detalle `FichaCampo` `wide` + bloque cuentas para transferencias; trio; export |
| `/catalogos/centros-costo` | `CatalogosPages` | trio + 2026-12-21: `vigenciaHasta` en ficha; `formExtra` cuentas asociadas (`FichaItemsTable`) |
| `/catalogos/elementos-costo` | `ContabilidadPages` Honorarios/elementos | trio |
| `/catalogos/areas-negocio` | `AreasNegocioPage` MockList | trio |
| `/catalogos/conceptos-flujo` | `ConceptosFlujoPage` | trio |
| `/catalogos/codigos-financieros` | `CodigosFinancierosPage` | trio |
| `/catalogos/tipos-documento` | `CatalogosPages` | trio |
| `/catalogos/plan-cuentas` | `PlanCuentasPage` | **ref C4 buena**; D-PH (shell propio); D-HTML arbol (excepcion); D-CLK OK 2026-12-01 click nodo=detalle; 2026-12-21: ficha `FichaCampo` + `PageTabs`; flags del arbol no mutan en consulta (`PlanFlagCheckbox` disabled) |
| `/catalogos/factor-honorarios` | `HonorariosPage` | OK F1 2026-12-01: MockList export + click detalle (sin AD; solo histórico) |
| `/catalogos/indicadores-bc` | `IndicadoresBCPage` | OK F1 2026-12-01: C1+C2+C3 filtros en barra; tokens (sin CRUD fila) |
| `/catalogos/proveedores` | `CatalogosPages` + ficha | click detalle OK; C4 `FichaContraparteModal` |
| `/catalogos/productores` | `ProductoresPage` | click detalle OK |
| `/catalogos/contratista` | `ParametrizacionContratistasPage` | OK F1 2026-12-01: MockList trio + export por tab |
| `/catalogos/activo-fijo` | `ParametrizacionActivoFijoPage` | OK F1 2026-12-01: MockList trio + export por tab |

### 1.4 Contratistas

| Ruta | Archivo | Desv |
|---|---|---|
| `/contratistas` | `ContratistasPages` listado | OK F2 2026-12-01 parcial: viewFirst, trio AD (toggle), export, historial modal; sin C2 |
| `/contratistas/ingreso-diario` | `IngresoLaborDiarioPage` | OK F2 2026-12-01: MockList C1+C2, formColumns 2 (C5), formExtra below, export |
| `/contratistas/tarifas` | `TarifasContratistaNivel1Page` | OK F2 2026-12-01: filtros en barra, export, formCols 2 |
| reporteria ccosto / produccion | `ReporteriaPages` | OK F2 2026-12-01: C1+C2+C3 export y filterBarExtra (sin cambio codigo esta tanda) |
| `/contratistas/proformas` | `ProformasContratistaNivel1Page` | OK F2 2026-12-01: items DataTable en ficha + adjuntos; viewOnly |
| `/contratistas/aprobaciones` | `AprobacionesContratistasPage` | OK F2 2026-12-01: export, RowActions, lineas proforma en DataTable (detalle modal) |
| `/contratistas/auditoria` | `AuditoriaContratistasPage` | OK F2 2026-12-01: C2 KpiStatCard, export, RowActions ver/JSON, filtros en barra |
| `/contratistas/traspaso` | `ContratistasPages` | OK F2 2026-12-01 parcial: KPI montos atajo > listas resumen; sin banner blue-50 re-centralizacion |
| `/contratistas/reporte-ingresos` | `ReporteContratistasIngresoPage` | OK F2 2026-12-01: semanas 2a fila KpiStatCard; calendario total/dia text-sm; arbol sin flecha unicode |

### 1.5 Ventas

| Ruta | Archivo | Desv |
|---|---|---|
| `/comercial/ordenes-venta` | `OrdenVentaPage` | OK parcial 2026-12-01 t2: ficha `DocumentoVentaPreviewModal` completa; click carga detalle API; Editar datos en BORRADOR. |
| `/comercial/emitir` | `EmitirDocumentoPage` | Parcial: wizard C4 paso 2 OK; picker solo OV (sin guias, reun. facturar guia). D-169 ref OC oculta en OV nueva OK; stock combo agregado solo modo OV (`ins.stock`), no en GUIA. |
| `/comercial/libro` | `ComercialPages` Libro | OK parcial t2: click fila abre ficha; Contabilizar en pie ficha. `BillingSiiStatus` compartido. Contab modal `full` C4. |
| `/comercial/comex-import` | `ComexImportPage` | Parcial C1 C2 C3: alert() errores; sin MockList; TC USD manual OK reun. |
| `/comercial/guias-despacho` | `GuiasDespachoPage` | OK parcial t2: Badge estado/SII; click emitida = preview (PDF en acciones). Facturar+multi OK 189. D-188 acuse UI (depende partner). |
| `/comercial/clientes` | `ComercialPages` ClientesPage` | Parcial: MockList viewFirst C5; breadcrumb `Comercial` vs menu Ventas (D-MENU). |
| reportes SII / cliente-producto | `ReporteriaPages` | OK C1 C2 C3 export `BotonesExportarReporteria`; sin click fila detalle (D-RA reportes). |

### 1.6 Compras

| Ruta | Archivo | Desv |
|---|---|---|
| `/compras/ordenes` | `ComprasPages` | OK 2026-12-01 + 2026-12-21: ficha clic = cabecera alineada wizard (depto, moneda, afecto, pago, TC, totales IVA); items+adjuntos; modal full C4; adjuntos no mutan en consulta (`canWrite=false`, sin Adjuntar); lineas con cuenta primero |
| `/compras/aprobaciones` | `ComprasPages` | OK 2026-12-01: `OcAprobacionDetalleContent` cabecera OC alineada ficha ordenes; modal full |
| `/compras/registro` | `ComprasPages` libro | OK 2026-12-01: contabilizar modal xl folio SII; col. contabilizacion; lineas OC DataTable en detalle |
| `/compras/ordenes/nueva` `/:id/editar` | `OrdenCompraWizardPage` | OK 2026-12-01: `CollapsibleRightPanel` defaultWidth 248 (no 420); C4 densidad |
| `/compras/recepciones` | `RecepcionesComprasPage` + `RecepcionesOcPage` en `ComprasPages` | OK 2026-12-01: ficha recepcion xl con OC enlace, lineas DataTable, adjuntos; formulario recepcion con `OcDetalleEnRecepcion` |
| `/compras/notas-cobro` | `NotasCobroPage` | OK 2026-12-01: sin contabilizar borrador (solo aprobar+PIN); anular PIN/motivo C9; detalle full + PDF asiento; embarcador facturas DataTable |
| reportes OC | `ReporteriaPages` | OK 2026-12-01 reunion: titulo Estado de OC, columnas solicitante/aprobador/CC, export; D-RA en KPI solo pendiente (aceptado) |
| `/catalogos/proveedores` | `FichaProveedoresPage` | OK revisado: click fila ficha lectura `FichaContraparteModal`; editar aparte |

### 1.7 Insumos / Bodega

| Ruta | Archivo | Desv |
|---|---|---|
| maestro / bodegas | `InsumosPages` MockList | OK F5 2026-12-01: `enableExport` maestro y bodegas; stock en ficha `InsumoStockDistribucionPanel`; P-11 backdrop OK (`formExtra` ~L258) |
| packings | `PackingsPage` | OK F5: MockList C1 + `tableKey` + export (`PageAviso` flujo, no D-BAN) |
| stock | `StockMantenedorPage` | OK F5: C1 C2 C3 export click producto |
| movimientos | `InsumosPages` | OK F5 2026-12-01 parcial: D-DET resuelto (viewFirst, sin modal `dl`); etiqueta **Bodega destino** entrada proveedor `[11:13]`; col. **Bodega**; export + filtros barra |
| devoluciones | `DevolucionesProveedorPage` | OK F5 2026-12-01: D-DET un modal `xl` (ficha = wizard solo lectura: proveedor, guia origen, lineas bodega/articulo/cant/precio, transporte 52, NC) |
| OA / consumo / recetas | `OrdenesAplicacionPage` | OK F5 2026-12-01: D-DET 4 listas (click fila = mismo modal edicion con `disabled`; sin modales `dl` paralelos) |
| cierre | `CierreBodegaPage` | OK F5: resumen export; mapeo y modal cierre DataTable; historial `CierreMesHistorialTable` |
| ordenes insumos | `OrdenesInsumosPage` | OK F5: detalle OC lineas + adjuntos DataTable |
| recepciones / guias | `RecepcionesInsumosPage`, `GuiasInsumosRecibidasPage` | OK F5 2026-12-01: listados C3; D-DET guias fisica/traspaso ficha ampliada (traspaso = modal emision DTE 52 lectura); electronica `GuiaRecibidaDetalleModal`; D-TAB modal asociar |
| auditoria | `AuditoriaInsumosPage` | OK F5: C1 C2 C3 export filterBarExtra click detalle |
| (producto) transversal ALM / AlmaWeb | - | Pendiente: maestro por tenant, sin sync articulos `[01:10]` 23/11 |

### 1.8 Activo fijo

| Ruta | Archivo | Desv |
|---|---|---|
| maestro | `ActivoFijoPages` | OK F8 2026-12-01 checklist: C1 C2 C3 export `tableKey` click fila detalle; sin banner *-50 |
| parametrizacion | `ParametrizacionActivoFijoPage` | OK F1 (trio export) |
| traspaso / reporte | `ActivoFijoPages` | OK F8: export tablas; D-RA reportes |

### 1.9 Contabilidad

| Ruta | Archivo | Desv |
|---|---|---|
| periodos | `PeriodosContablesPage` | OK F7 + 2026-12-21: C3 export; acciones RowActions; click fila abre ficha (`FichaCampos`); historial C10 modal propio (footer + acciones); link ciclo token warning |
| asientos | `AsientosPage` | OK F7 2026-12-01: listado + modal comprobante lineas DataTable denso; C9 sin blue/amber-50; banda totales bajo grilla |
| reversas | `SolicitudesReversaPage` | OK F8 2026-12-01: C1 C2 C3 C8 export; guion ASCII en modal |
| traspaso contratistas | `CentralizacionMasivaPage` | OK F8 2026-12-01: C3 export preview; select moneda token warning (sin amber suelto) |
| presupuestos | `PresupuestosPage` | OK F7 2026-12-01: listado C3 export; tokens success/danger/warning; D-RA |
| auditoria | `AuditoriaContabilidadPage` | OK F7 2026-12-01: C2 KpiStatCard; C3 export; RowActions ver + click fila |
| libros / EEFF / balance | `LibroDiarioMayorPages`, `EstadosFinancierosPage`, `Balance8ColumnasPage` | OK F7 C1 C2 C3; **D-345 cerrado 2026-12-01**: columna Origen C10 + OC en diario, modal movs en mayor; `OrigenLineaContableCell` |
| modales TC / cierre anual | `RevaluacionTcModal`, `CierreAnualModal` | OK F0 2026-12-01 tokens (sin emerald/sky) |

### 1.10 Tesoreria

| Ruta | Archivo | Desv |
|---|---|---|
| cartolas | `CartolaBancariaPage` | C1 C2 C3 export OK. **D-TES-01 cerrado 2026-12-01:** detalle movs `DataTable` + modal contabilizar. Import en titulo. |
| conciliacion | `TesoreriaPages` `ConciliacionPage` | C3 export; modal movs DataTable OK. **D-TES-02:** KPIs MockListPage = cajas custom, no `CollapsibleLibroSection`+`KpiStatCard`. **D-TES-04:** banco en form hardcode (no parametrizacion). |
| pagos | `TesoreriaPages` `PagosPage` | MockListPage C3 export; overlays deeplink OK. **D-TES-05 cerrado 2026-12-01:** historial TC en modal `tesoreria.pago-tc-historial`. **D-TES-06:** columna Dif. TC `text-emerald-500` residual. |
| flujo | `FlujoCajaPage` | C1 C2 C3 export; moneda chip + check en toolbar OK. **D-TES-07:** `text-[11px]` en aviso sin monedas. Sin PDF listado (solo Excel titulo). |
| compromisos | `CompromisosAnticiposPage` | C1 C2 C3 C8 export; filtros en `filterBarExtra` OK. **D-TES-08:** varias celdas `text-[11px]`; modal Historial (overlay) separado OK. |
| nominas / aging | `NominasAgingPage` | C1 C2 C3 C8 export. **D-TES-09 cerrado 2026-12-01:** filtros en `filterBarExtra`. **D-TES-10 cerrado:** `RowActionItem[]`. |
| estado cuenta | `CuentasCorrientesPage` | Kardex + calces OK. **D-TES-11 cerrado 2026-12-01:** filtros en `filterBarExtra`. **D-TES-12 cerrado:** modal bancario banco/moneda (API `por-rut`). |
| (legacy) | `AnticiposProductoresPage` | Fuera de menu (`/tesoreria/anticipos` redirige a Pagos). MockListPage antiguo; mismos `—` y sin export. |
| lib | `tipo-cambio.ts` | **D-TES-13 cerrado 2026-12-01:** guard `isMonedaTcCode`. |

## 2. Residual honesto (post F0-F8, 2026-12-01)

No es 100% C1-C10 en todo el ERP. Queda concentrado en:

1. **Tablas HTML densas** (riesgo edicion): `GuiasInsumosRecibidasPage` modal asociar; wizards `OrdenesAplicacionPage` OA/receta (4 tablas); arbol `PlanCuentasPage` (excepcion documentada); NC cobro / proformas items si aun hay `<table>`.
2. **COMEX / Emitir** residual de lineas o pasos no migrados (revisar antes de nueva tanda).
3. **Export PDF** en reporteria y algunos modales (Excel C3 muchas veces ya OK).
4. **Catalogos custom** sin trio AD/Ed/Del cableado (pantallas fuera MockList).
4b. **Roles `/admin/roles` D-FIL residual:** Input Buscar propio encima del DataTable (la tabla ya tiene busqueda). No se unifico en esta tanda.
5. **Plantilla documentos / SMTP**: shell OK; no se unifico FormGrid en toda la ficha (bajo impacto).
6. **Dashboard**: tablas embebidas sin export (D-RA aceptado); KPI con componente `KPI` (no CollapsibleLibroSection).
7. **Notificaciones / mis-solicitudes**: sin tanda UI.
8. **DteTracker / modales billing**: tokens sueltos posibles (fuera alcance F8).

## 3. Que ya esta bien (no rehacer)

- Tokens Inter + paleta verde/bordo.
- `Button` rounded-full 5 variantes.
- `MockListPage` defaults C1/C3/C5/export/viewFirst/below.
- `FormGrid` + `resolveFormCols` + `FormSection`.
- `PageAviso`, `HistorialDocumentoModal`, `FichaContraparteModal` tab historial.
- Plan de cuentas como **referencia C4**.
- Menu un nivel Ventas (OV, COMEX, Emitir, Libro, Guias, Clientes).
- Limpieza masiva de banners 04/11: la matriz vieja **sobreestima** Ban/Btn.

## 4. Como actualizar este inventario

Desde `ERP/erp_front`, contar en `features`+`pages`: PageHeader, DataTable, `<table`, Badge, RowActions, `bg-amber-50|bg-sky-50|bg-emerald-50`, `bg-emerald-[456]`, filterBarExtra, enableExport. Tras cada fase Composer, marcar Desv resuelta aqui (no solo en chat).
