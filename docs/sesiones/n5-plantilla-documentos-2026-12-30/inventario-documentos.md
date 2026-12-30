# N5 Inventario documentos internos (PDF / print / plantilla)

Fecha: 2026-12-30. Local only. PDF GoSocket (SII) no es plantilla ERP.

## UI que cambio

- Admin > Plantilla documentos (`/admin/plantilla-documentos`): dropdown de todos los tipos; preview dummy; **Guardar identidad** vs **Guardar [tipo]** (`plantillaDoc.porTipo`). Guia con bloque de traslado.
- Visor `DocumentoPreviewHost`: Imprimir pasa a `secondary`.
- Emitir DTE: preview de guia lleva chofer, patente, destino y fechas (resolucion 154).
- Skill `almahue-diseno`: patron C11 de documentos.

## Tipos internos (plantilla ERP)

| Tipo | Modulo | Ruta UI | Endpoint | Motor | Campos clave |
|---|---|---|---|---|---|
| OC | Compras | `/compras/ordenes` | front | documentoPrint | Folio OC, proveedor, lineas, watermark estado |
| ORDEN_VENTA | Ventas | `/comercial/ordenes-venta` | front | documentoPrint | Cliente, lineas, watermark |
| FACTURA / NC / ND / GUIA (borrador) | Ventas | `/comercial/emitir` | front | documentoPrint | Recuadro DTE, receptor, lineas. Guia: traslado, chofer, patente, destino, bultos |
| PROFORMA | Contratistas | `/contratistas/proformas` | front | documentoPrint | Periodo, contratista, lineas |
| MODIFICACION | Contratistas | visor proforma | front | documentoPrint | Antes / Propuesto |
| NOTA_COBRO | Compras | `/compras/notas-cobro` | front | documentoPrint | Embarcador o gasto directo |
| COMPROBANTE | Contabilidad | `/contabilidad/asientos` | front + `GET asientos/:id/pdf` (texto) | comprobante-print / pdfTexto | Cuentas, debe/haber |
| REPORTERIA | Varios | listados `enableExport`, labores, libros | front | reportePrint | Banda, tabla, KPI |
| COTIZACION | - | no hay CRUD (D11) | - | preview Admin | Dummy; referencia tipo/folio/fecha en OC |
| BOLETA | - | no se emite en wizard | - | preview Admin | Dummy |

## Excluidos (no plantilla ERP)

| Tipo | Ruta / API | Motor |
|---|---|---|
| DTE emitido 33/34/56/61/52 | `GET documentos/:id/dte/pdf` | GoSocket |
| Compra / guia recibida | `GET registros-compra/:id/dte/pdf`, `GET guias-despacho-recibidas/:id/pdf` | GoSocket compra |
| Adjuntos usuario | blob | archivo |
| Excel catalogos | parametrizacion | no es documento de negocio |

## Admin plantilla

- Dropdown: OC, OV, factura, NC, ND, guia, proforma, modificacion, nota de cobro, boleta, cotizacion (D11), comprobante, reporteria.
- Preview: datos dummy. Guia incluye traslado 6, packing Rengo, chofer, patentes, bultos.
- Guardar tipo escribe `porTipo[tipo]`. Guardar identidad no toca `porTipo`.
