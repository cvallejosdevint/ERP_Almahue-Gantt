# Catalogo de objetos reutilizables (C1-C10)

Fecha: 2026-12-01. Programacion orientada a objetos visuales: **una clase de control por problema**. No hay C11. Si falta algo, es **extension de un C existente**.

Implementacion de referencia: `ERP/erp_front/src/components/`.

## Principio

| Pregunta | Respuesta |
|---|---|
| Ya hay un C que cubre el caso? | Usarlo. No copiar JSX. |
| Falta un prop? | Extender ese C (p. ej. `PageHeader.action`, `DataTable.filterBarExtra`). |
| Es un compositor? | `MockListPage` arma C1+C3+C4/C5+C8. Wizards arman C1 + pasos + C4. |
| Es un color/banner nuevo? | No. C7 o C9. |

## Catalogo cerrado

| ID | Problema | Objeto | API / props clave | No es |
|---|---|---|---|---|
| C1 | Shell de pagina | `PageHeader` | `title`, `subtitle`, `breadcrumbs`, `action` (export outline, primario al final) | h1 suelto, toolbar propia |
| C2 | Totales de solo lectura | `CollapsibleLibroSection` + `KpiStatCard` | `defaultOpen` en el total principal; una fila de cards | Banner, parrafo, KPI suelto arriba del titulo |
| C3 | Lista | `DataTable` | `filterBarExtra`, `toolbarExtra`, `enableExport`, thead `erp-thead-sticky` | `<table>` HTML, segunda barra Buscar |
| C4 | Ficha densa | `Modal` size `lg`/`xl`/`wide` + `FormGrid` 2-3 + `FormSection` + `PageTabs` | >= 5 campos; tabs bajo titulo; footer hint + ghost + primary | Modal wide con 2 campos |
| C5 | Ficha corta | `Modal` + `FormGrid` 1-2 | < 4 campos visibles; `resolveFormCols` | Forzar 3 cols |
| C6 | Seccion de form | `FormSection` | Titulo + borde surface; `formColSpan` full | Divs sueltos "grupo" |
| C7 | Estado | `Badge` | `tone`; texto centrado | `span` emerald/amber |
| C8 | Acciones de fila | `RowActions` + `RowActionIcons` | Una columna; iconos unicos; `AccionConNombre` | Botones texto, segunda columna lapiz |
| C9 | Aviso + accion | `PageAviso` | Mensaje izq, boton der; `tone` muted/danger | Cajas `bg-*-50` |
| C10 | Origen / vinculo | `DocumentoRefLink`, `OrigenCadenaCell`, `RelacionadosVer` | Columna Origen; historial en `HistorialDocumentoModal` | Boton "ver OC" duplicado en Acciones; historial embebido |

## Extensiones (no son IDs nuevos)

Mapear gaps al C padre.

| Gap visto en inventario | Extension de | Como |
|---|---|---|
| Tabs en ficha (Plan de cuentas) | C4 / C6 | `PageTabs` **dentro** del modal, no otra categoria |
| Wizard (OC, Emitir, OA) | C1 + C4 | `PageHeader` + pasos; lineas en `FormGrid` o `DataTable` interno; no tabla HTML si es lista |
| Totales editables (descuento Emitir) | ya documentado | `CollapsibleRightPanel` (no C2) |
| Historial / timeline | C10 | `HistorialDocumentoModal` / `EntityTraceTimeline`; tab Historial solo en `FichaContraparteModal` |
| Adjuntos e items del documento | C4 | Mismos bloques en detalle y edicion; `AdjuntosDocumentoSection` en `formExtra` **below** |
| Cabecera ficha solo lectura | C4 | `FichaCampo` + `FichaCampos` (misma tipografia que `Field`) |
| Trigger select / input | C4/C5 | `control-tokens.ts` (`CONTROL_TRIGGER`, `DROPDOWN_PANEL`) |
| Busqueda de catalogo | C3 | busqueda nativa DataTable; `SearchableSelect` en campos |
| Filtro periodo global | C1 contexto | `PeriodoContableSelector` en Topbar; no repetir en pagina |
| Error de query | C9 | `QueryErrorAlert` |
| Import Excel catalogo | C3 / C8 | `CatalogExcelImport` como accion de pagina outline |
| Compositor CRUD | C1-C8 | `MockListPage`: `viewFirst=true`, `formExtraPlacement=below`, `enableExport=true`, `formSize=lg` |
| PIN / cadena aprobacion | C4 | `AprobacionPinBloque` + `AprobacionDetalleLayout` (ficha densa de bandeja) |

## Prohibido como "nuevo control"

- Banner de color a todo el ancho.
- Pastilla `bg-emerald-600` custom.
- Segunda barra con boton Buscar.
- `formExtra` `sidebar` para un aviso de RUT o un historial (deja columna blanca).
- Iconos sueltos sin `RowActions` en listas C3.

## API minima que Composer debe respetar

### C1 PageHeader

```tsx
<PageHeader
  breadcrumbs={['Compras', 'Ordenes']}
  title="Ordenes de compra"
  subtitle="..."
  action={<><Button variant="outline">Excel</Button><Button>Nueva</Button></>}
/>
```

### C2

Cuerpo = solo `KpiStatCard`. Titulo del collapsible en mayusculas; cifra principal a la derecha.

### C3

Filtros de negocio en `filterBarExtra`. Chips de vista (moneda, ver totales) en `toolbarExtra`. `enableExport` en listados.

### C4 / C5

`resolveFormCols(preferred, visibleCount)`. `formExtraPlacement="below"` salvo panel denso util (stock por bodega).

### C8

`RowActionIcons.editar`, `.eliminar`, `.trazabilidad`, `.pdf`, etc. No reutilizar el lapiz para "items".

## Relacion con archivos de plan

- Tokens: `normalizacion-ui-2026-12-01-estilo-actual.md`
- Donde falla: `normalizacion-ui-2026-12-01-inventario.md`
- Orden de trabajo: `normalizacion-ui-2026-12-01-plan.md`
