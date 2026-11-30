# Matriz de cumplimiento local (informe 23/11)

Fecha actualizacion: 2026-11-30 (2a pasada #22 cerrado; #1 #19 #24 ya listos). Fuente codigo: rama local WIP. Canon local para Google Doc CONTROL EJECUTIVO (resumen y celdas Estado): https://docs.google.com/document/d/1sxuFUMKhksyvdE6wHgWlbWOI6_wRAs6IFbzBEcbV7ic

Validacion item a item: [`validacion-matriz-2026-11-27.md`](validacion-matriz-2026-11-27.md). Pruebas: [`resultados-pruebas.md`](resultados-pruebas.md).

## Convencion de estados

<table border="0" cellpadding="4" cellspacing="4">
<tr>
<td bgcolor="#D4E6F1"><b>En QA</b></td>
<td bgcolor="#D5F5E3"><b>testeado y listo</b></td>
<td bgcolor="#FCF3CF"><b>Codeado sin revision</b></td>
<td bgcolor="#FADBD8"><b>Pendiente de codigo</b></td>
<td bgcolor="#E8DAEF"><b>Pendiente de dato</b></td>
</tr>
</table>

## Resumen por estado

**Total: 24**

| Estado | Cantidad | % |
|---|---|---|
| En QA | 1 | 4% |
| testeado y listo | 19 | 79% |
| Codeado sin revision | 0 | 0% |
| Pendiente de codigo | 1 | 4% |
| Pendiente de dato | 3 | 13% |

## Matriz (24 filas)

<table border="1" cellpadding="4" cellspacing="0" width="100%" style="border-collapse:collapse;font-size:9pt">
<tr>
<td bgcolor="#5D6D7E" align="center"><b>N</b></td>
<td bgcolor="#5D6D7E" align="center"><b>Dia</b></td>
<td bgcolor="#5D6D7E" align="center"><b>Acuerdo</b></td>
<td bgcolor="#5D6D7E" align="center"><b>Solicitante</b></td>
<td bgcolor="#5D6D7E" align="center"><b>Modulo</b></td>
<td bgcolor="#5D6D7E" align="center"><b>Estado</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">1</td>
<td align="center">23/11</td>
<td>Duplicar o importar parametrizacion entre empresas; sin sync cruzado. Evidencia: F0 `apply-migraciones` OK; POST `admin/maestros/traspasar` 201 centrosCosto (`playwright-results-p01.json`); Jest `traspasar` PASS.</td>
<td>MJ / Fran</td>
<td>Admin</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">2</td>
<td align="center">23/11</td>
<td>Facturar DTE desde guia emitida; wizard OV precargado. Evidencia: seeds `GD-INFORME-V-*`, Playwright `origen=guia` (27/11 noche).</td>
<td>Fran</td>
<td>Ventas / Guias</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">3</td>
<td align="center">23/11</td>
<td>Libro ventas sin guias; libro guias emitidas/recibidas; Facturar en emitidas. Evidencia: P-03 PASA, sync recibidas.</td>
<td>Fran / MJ</td>
<td>Ventas</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">4</td>
<td align="center">23/11</td>
<td>Tipo traslado: solo constituye venta habilita Facturar. Evidencia: `guia-constituye-venta`, gate libro, Playwright paso 3 label `Tipo de traslado` (`P04_tipo_traslado: true`, 28/11).</td>
<td>MJ</td>
<td>Guias</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">5</td>
<td align="center">23/11</td>
<td>Guia aceptada no se edita; anular y reemitir. Evidencia: `GD-INFORME-ACEPT-01` sin Editar, Anular visible (Playwright 27/11 noche).</td>
<td>Fran</td>
<td>Guias</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">6</td>
<td align="center">23/11</td>
<td>Sync GoSocket acotado al mes de sesion. Evidencia: modal readonly operador, API `gosocket-sync-period` + `periodoYm` (compras y guias); Playwright Desde/Hasta 2026-10-01..31 (28/11).</td>
<td>Fran</td>
<td>Compras / Ventas</td>
<td bgcolor="#D4E6F1" align="center"><b>En QA</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">7</td>
<td align="center">23/11</td>
<td>Fechas de emision alineadas al mes de sesion. Evidencia: periodo login, `boundsDiasPeriodoYm`.</td>
<td>Fran / MJ</td>
<td>Periodo</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">8</td>
<td align="center">23/11</td>
<td>Maestro: MAYUSCULAS, codigo auto, alta sin stock. Evidencia: `createInsumo` Jest PASA.</td>
<td>Fran / MJ</td>
<td>Insumos</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">9</td>
<td align="center">23/11</td>
<td>OC insumos: aprueba gerencia; recepcion solicitante/jefe. Evidencia: escalas bloqueadas sin organigrama Fran (#16).</td>
<td>Fran</td>
<td>Insumos / Aprob.</td>
<td bgcolor="#E8DAEF" align="center"><b>Pendiente de dato</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">10</td>
<td align="center">23/11</td>
<td>Bodega AlmaWeb: stock negativo controlado; cierre a cero al calzar. Evidencia: `permiteStockNegativo`, Playwright movimiento + saldo -3 UI (`P10_PASS: true`, 28/11); sin calce auto fin mes.</td>
<td>MJ</td>
<td>Insumos</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">11</td>
<td align="center">23/11</td>
<td>Modales: clic fuera no cierra. Evidencia: `dismissOnBackdrop` default false, spec PASA.</td>
<td>Mario / Fran</td>
<td>UI</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">12</td>
<td align="center">23/11</td>
<td>Notas de cobro: PIN 4 digitos y gate aprobacion. Evidencia: `notas-cobro.aprobacion` PASA.</td>
<td>Mario / Fran</td>
<td>Compras</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">13</td>
<td align="center">23/11</td>
<td>Reporteria OC: estados y columnas; match OC-factura. Evidencia: `/compras/reporte-oc-pendientes` PASA.</td>
<td>Fran / MJ</td>
<td>Reporteria</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">14</td>
<td align="center">23/11</td>
<td>OV export: stock en selector. Evidencia: `labelInsumoSelector`, Playwright P-14 PASA.</td>
<td>Fran</td>
<td>Ventas</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">15</td>
<td align="center">23/11</td>
<td>Activo fijo desde OC aprobada. Evidencia: gate `ACTIVO_FIJO`, P-15 PASA.</td>
<td>Fran</td>
<td>Activo fijo</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">16</td>
<td align="center">23/11</td>
<td>Carga maestros reales y usuarios (correo, area, cargo, topes). Evidencia: cliente no entrega archivos.</td>
<td>MJ / Fran</td>
<td>Admin</td>
<td bgcolor="#E8DAEF" align="center"><b>Pendiente de dato</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">17</td>
<td align="center">23/11</td>
<td>Facturar guia: cantidad fija; solo precio editable. Evidencia: Jest + wizard multi-guia `origen=guia` 2 guias, copy cantidad (`P17_cantidad_bloqueada: true`, 28/11).</td>
<td>Fran</td>
<td>Ventas / Guias</td>
<td bgcolor="#D4E6F1" align="center"><b>En QA</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">18</td>
<td align="center">23/11</td>
<td>Varias guias: referencias DTE en cabecera. Evidencia: Jest canonical; multi-guia `GD-INFORME-V-01/02` conserva URL con 2 ids (28/11).</td>
<td>Fran</td>
<td>DTE</td>
<td bgcolor="#D4E6F1" align="center"><b>En QA</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">19</td>
<td align="center">23/11</td>
<td>Consolidar lineas multi-guia; override tipeo. Evidencia: seed conflicto V-01/V-02; `parseStoredLineas` lee `codigo`; E2E `P19_PASS` checkbox Unir por tipeo (`playwright-results-p19-p22-only.json`, `pw-p19-unir-tipeo.png`).</td>
<td>Fran</td>
<td>Ventas</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">20</td>
<td align="center">23/11</td>
<td>Libro guias: columna y filtro tipo traslado. Evidencia: Playwright P-20 PASA.</td>
<td>MJ / Fran</td>
<td>Guias</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">21</td>
<td align="center">23/11</td>
<td>Codigo no editable; correlativo familia. Evidencia: P-21 PASA.</td>
<td>Fran</td>
<td>Insumos</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">22</td>
<td align="center">23/11</td>
<td>Monto simbolico guia constituye venta. Evidencia: `P22_PASS` ind 1, aviso 1 CLP, precio `1` al volver paso 2 (`playwright-results-p19-p22-only.json`, `pw-p22-guia-precio-simbolico.png`). Sin emitir DTE.</td>
<td>MJ / Fran</td>
<td>Guias</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">23</td>
<td align="center">23/11</td>
<td>AlmaWeb: ventas/facturacion desde insumos. Evidencia: sin modulo; vision MJ/Agustin pendiente.</td>
<td>MJ</td>
<td>Insumos / Ventas</td>
<td bgcolor="#FADBD8" align="center"><b>Pendiente de codigo</b></td>
</tr>
<tr>
<td align="center" bgcolor="#F4F6F7">24</td>
<td align="center">23/11</td>
<td>Emisor OC sin bandeja Compras; si seguimiento estados OC. Evidencia: `fca.vasquez@almahuexport.cl` sin submenú Aprobaciones, `Enviar a aprobacion` habilitado (`P24_PASS`, `pw-p24-fran-emisor.png`).</td>
<td>Fran</td>
<td>Compras / Org</td>
<td bgcolor="#D5F5E3" align="center"><b>testeado y listo</b></td>
</tr>
</table>

## Nota sync (GDoc)

Canon local: este archivo es la fuente para `tools/_repair_gdoc_matriz_23_11.py` y MCP Google Docs (Dia, Solicitante, Estado en dicts; Acuerdo/Modulo parseados de la tabla HTML). Prohibido `replace_table` / recrear la matriz 25x6 en el Doc; solo columnas insertadas, texto celda a celda y shading.