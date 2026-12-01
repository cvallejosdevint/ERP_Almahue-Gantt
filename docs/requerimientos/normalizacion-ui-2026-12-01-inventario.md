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
| `/` | `DashboardPage` | DataTable, Badge; layout propio | D-PH, D-EXP, D-RA |
| `/perfil` | `PerfilPage` | PageHeader, form | OK forma |
| `/notificaciones` | `NotificacionesPage` | PageHeader, form | - |
| `/mis-solicitudes` | `MisSolicitudesPage` | PageHeader, Badge | - |

### 1.2 Administracion

| Ruta | Archivo | Elementos | Desv |
|---|---|---|---|
| `/admin/empresas` | `EmpresasPage` | MockList | revisar D-CLK trio AD/Ed/Del |
| `/admin/plantilla-documentos` | `PlantillaDocumentosPage` | C1, muchos Field, export | densidad C4 |
| `/admin/usuarios` | `UsuariosPage` | MockList, `formExtra` below | D-CLK historico; banner viejo matriz 04/11 limpio en archivo pagina |
| `/admin/organigrama` | `OrganigramaPage` | custom red | no forzar DataTable |
| `/admin/vb-reversa` | `VbReversaParamPage` | form param | C4/C5 |
| `/admin/roles` | `RolesPage` | C1, DT, Modal, RA | D-EXP si falta |
| `/admin/configuracion-correos` | `ConfiguracionSmtpPage` | C1, Field | C5 |

### 1.3 Parametrizacion (primer lote Composer)

Patron: `MockListPage` = C1+C3+C5. Ficha corta. Pedido: click=detalle, Acciones Activar/Desactivar + Editar datos + Eliminar.

| Ruta | Archivo | Desv |
|---|---|---|
| `/catalogos/monedas` | `pages/parametrizacion/MonedasPage` (custom, App ya no usa Mock de CatalogosPages para esta ruta) | D-CLK parcial (auditoria 04/11); C1+C2+C3+C8 presentes |
| `/catalogos/unidades` | `CatalogosPages` MockList | trio AD/Ed/Del |
| `/catalogos/familias` | `FamiliasCatalogoPage` MockList | idem |
| `/catalogos/temporadas` | `TemporadasPage` MockList | D-PH aparente (va por MockList) |
| `/catalogos/bancos` | `BancosPage` custom | D-CLK / AD en fila |
| `/catalogos/centros-costo` | `CatalogosPages` | trio |
| `/catalogos/elementos-costo` | `ContabilidadPages` Honorarios/elementos | trio |
| `/catalogos/areas-negocio` | `AreasNegocioPage` MockList | trio |
| `/catalogos/conceptos-flujo` | `ConceptosFlujoPage` | trio |
| `/catalogos/codigos-financieros` | `CodigosFinancierosPage` | trio |
| `/catalogos/tipos-documento` | `CatalogosPages` | trio |
| `/catalogos/plan-cuentas` | `PlanCuentasPage` | **ref C4 buena**; D-PH (shell propio); D-HTML arbol; D-BAN/D-BTN residuos; click nodo |
| `/catalogos/factor-honorarios` | `HonorariosPage` | C5 |
| `/catalogos/indicadores-bc` | `IndicadoresBCPage` | N/A click; residuos D-BAN/D-BTN en matriz vieja |
| `/catalogos/proveedores` | `CatalogosPages` + ficha | click detalle OK; C4 `FichaContraparteModal` |
| `/catalogos/productores` | `ProductoresPage` | click detalle OK |
| `/catalogos/contratista` | `ParametrizacionContratistasPage` | varios MockList; trio |
| `/catalogos/activo-fijo` | `ParametrizacionActivoFijoPage` | varios MockList; trio |

### 1.4 Contratistas

| Ruta | Archivo | Desv |
|---|---|---|
| `/contratistas` | `ContratistasPages` listado | `viewFirst`; C1+C3; revisar C2/C8 |
| `/contratistas/ingreso-diario` | `IngresoLaborDiarioPage` | D-PH; C2 si hay; formExtra; densidad C5 (ref mala historica Editar Ingreso) |
| `/contratistas/proformas` | `ProformasContratistaNivel1Page` | D-PH; D-HTML; formExtra below; items+adjuntos en ficha (regla skill) |
| `/contratistas/aprobaciones` | `AprobacionesContratistasPage` | D-HTML parcial; D-BAN/D-BTN residuos |
| `/contratistas/auditoria` | `AuditoriaContratistasPage` | D-EXP D-RA |
| `/contratistas/traspaso` | `ContratistasPages` | C2 atajos; D-BTN/D-BAN historicos |
| `/contratistas/reporte-ingresos` | `ReporteContratistasIngresoPage` | C2 semanas en **otra** fila (pedido); no KPI por dia; D-HTML dia |
| reportes ccosto / produccion | `ReporteriaPages` | D-EXP D-RA |

### 1.5 Ventas

| Ruta | Archivo | Desv |
|---|---|---|
| `/comercial/ordenes-venta` | `OrdenVentaPage` | C1 C2 C3 C8; D-BAN/D-BTN matriz 04/11 |
| `/comercial/emitir` | `EmitirDocumentoPage` | wizard; D-HTML; D-BAN; descuento = `CollapsibleRightPanel` no C2 |
| `/comercial/libro` | `ComercialPages` Libro | C3; D-HTML bloques; D-BAN; click=preview |
| `/comercial/guias-despacho` | `GuiasDespachoPage` | D-EXP |
| `/comercial/clientes` | `ComercialPages` | MockList / ficha; D-CLK si no viewFirst |
| `/comercial/comex-import` | `ComexImportPage` | D-HTML D-BAN D-BTN; cifras `text-emerald-700` |
| reportes SII / cliente-producto | `ReporteriaPages` | D-EXP D-RA |

### 1.6 Compras

| Ruta | Archivo | Desv |
|---|---|---|
| `/compras/ordenes` | `ComprasPages` | C1 C2 C3 C7 C8; D-HTML detalle; D-BAN; formExtra; wizard aparte |
| `/compras/ordenes/nueva` `/:id/editar` | `OrdenCompraWizardPage` | C1 + Field; no saltear (skill); densidad wizard |
| `/compras/aprobaciones` | `ComprasPages` | bandeja C4 PIN |
| `/compras/recepciones` | `RecepcionesComprasPage` | lista+detalle |
| `/compras/registro` | `ComprasPages` libro | filtros C3; dos badges estado vs contabilizacion |
| `/compras/notas-cobro` | `NotasCobroPage` | D-HTML D-BAN D-BTN D-RA |
| reportes OC | `ReporteriaPages` | D-EXP D-RA |

### 1.7 Insumos / Bodega

| Ruta | Archivo | Desv |
|---|---|---|
| maestro / bodegas | `InsumosPages` MockList | formExtra stock = **sidebar permitido** si denso |
| packings | `PackingsPage` | D-PH via MockList |
| stock | `StockMantenedorPage` | C1 C2 C3; D-EXP D-RA |
| movimientos | `InsumosPages` | detalle |
| devoluciones | `DevolucionesProveedorPage` | D-HTML |
| OA / consumo / recetas | `OrdenesAplicacionPage` | D-HTML parcial; C1 C2 C3 C8 |
| cierre | `CierreBodegaPage` | D-HTML D-EXP D-RA |
| ordenes insumos | `ComprasPages` ambito | igual OC |
| recepciones / guias | `RecepcionesInsumosPage`, `GuiasInsumosRecibidasPage` | D-HTML en guias; resto alineado |
| auditoria | `AuditoriaInsumosPage` | D-BAN D-BTN D-EXP D-RA (matriz) |

### 1.8 Activo fijo

`ActivoFijoPages`: C1 C2 C3; D-RA; D-HTML posible. Param en catalogos. Aprobaciones = `BandejaReaperturaMes`. Auditoria propia.

### 1.9 Contabilidad

| Ruta | Archivo | Desv |
|---|---|---|
| periodos | `PeriodosContablesPage` | D-BAN D-BTN D-RA D-EXP |
| asientos | `AsientosPage` | D-HTML D-RA; **D-BAN vigente** `bg-amber-50` |
| reversas | `SolicitudesReversaPage` | relativamente OK |
| presupuestos | `PresupuestosPage` | D-BAN D-BTN **vigente** `bg-emerald-600` barra; D-RA |
| libros / EEFF / balance | `LibroDiarioMayorPages`, `EstadosFinancierosPage`, `Balance8ColumnasPage` | C1 C2 C3; D-RA (reportes sin fila accion OK si no hay CRUD) |
| auditoria | `AuditoriaContabilidadPage` | D-BAN D-BTN D-EXP D-RA |
| modales TC / cierre anual | `RevaluacionTcModal`, `CierreAnualModal` | D-BTN emerald |

### 1.10 Tesoreria

| Ruta | Archivo | Desv |
|---|---|---|
| cartolas | `CartolaBancariaPage` | D-HTML preview; D-BAN D-BTN matriz |
| conciliacion / pagos | `TesoreriaPages` | D-PH archivo (paginas internas); D-BAN D-BTN |
| flujo | `FlujoCajaPage` | D-RA |
| compromisos | `CompromisosAnticiposPage` | alineado C1-C8 |
| nominas / aging | `NominasAgingPage` | D-RA |
| estado cuenta | `CuentasCorrientesPage` | D-HTML D-RA |

## 2. Top 10 desviaciones (impacto x repeticion)

1. **Tablas HTML en wizards y libros** (Emitir, COMEX, NC cobro, asientos, plan cuentas, proformas, OA, cartola, CC) - rompe C3 y export unico.
2. **Click fila = edicion** en catalogos MockList / bancos / plan cuentas / clientes - auditoria 04/11; `viewFirst` default ya true, falta cablear trio AD/Ed/Del y pantallas custom.
3. **Filtros fuera de `filterBarExtra`** (solo 18 archivos lo usan vs 47 DataTable).
4. **Export PDF/Excel incompleto** en reportes, auditorias, roles, bancos, guias, stock (pedido 22/10 y 28/10).
5. **Sin `RowActions`** en la mitad de listas con accion.
6. **Color emerald/amber suelto** en Presupuestos, Asientos, COMEX, Revaluacion TC, Cierre anual, DteTracker, RowActions tone success.
7. **Wizards densos mal (C4/C5)** Emitir, OC, ingreso diario: huecos, HTML, banners.
8. **C2 mal aplicado o ausente** (totales arriba, wrap, o KPI no collapsible).
9. **Historial / formExtra sidebar** (regla skill; sidebar solo stock denso).
10. **Shell inconsistente** Dashboard, Empresas/Usuarios (si no MockList header), Plan cuentas, ingreso diario, proformas, TesoreriaPages internas.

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
