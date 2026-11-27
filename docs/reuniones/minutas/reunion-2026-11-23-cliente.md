# Reunion Almahue - 23/11/2026 (Minuta)

| Parametro | Detalle |
|---|---|
| **Fecha** | 23/11/2026 (lunes), grabacion tarde `17:19` (02:17:10) |
| **Tema anunciado** | Insumos y activos fijos (plan sala) |
| **Fuente video** | `Screen Recording 2026-11-23 171925.mp4` |
| **Copia workspace** | `docs/reuniones/medios/screen-recordings/` (gitignored) |
| **Transcripcion** | [`transcripcion-2026-11-23-reunion.md`](../transcripciones/transcripcion-2026-11-23-reunion.md) |
| **Modelo STT** | faster-whisper `large-v3` cuda float16 + lexico ERP |
| **Apuntes cliente (Excel)** | Filas 40-50 "LUNES 23/11 insumos y activos fijos" (integrados abajo) |
| **Paquete analisis** | [`reunion-cliente-2026-11-23`](../../requerimientos/reunion-cliente-2026-11-23/) (63 CU) |

**Sala:** Maria Jesus (MJ), Francisca (Fran / AFRAN), Mario (cierre: notas de cobro, modales). Carlos conducen demo; **hipotesis** si no confirma el cliente. Agustin citado (parametrizacion ALM / AlmaWeb, stock ficticio).

**Nota:** Si esta minuta y la transcripcion chocan, **gana la transcripcion**. Grabacion `205155` (noche) **no es esta sala** (clase ajena); no formar parte de esta minuta.

---

## 0. Parametrizacion multiempresa `[00:13 - 04:29]`

* Correcciones del documento del cliente: punto sobre parametrizacion "transversal" entre ALM y AlmaWeb. MJ: la integracion fue pensada **sin cruce de BD**; cruzar cambios en vivo es riesgoso. `[01:10]`, `[02:06]`
* Acuerdo: **exportar / importar / duplicar** maestros (clientes, centros de costo, articulos) hacia la otra empresa; **no** espejo automatico ni sync bidireccional silencioso. `[02:32]`, `[03:20]`
* Fran observa articulos que parecen replicarse entre empresas; deben quedar **aislados por tenant** salvo copia voluntaria. `[03:31]`
* Futuro: consultar bodegas de la contraparte (solo lectura), sin mezclar movimientos. `[04:09]`

---

## 1. Guias de despacho y facturacion interempresa `[05:08 - 30:18]`

* Caso vivo: ALM emite guia, AlmaWeb recepciona, consume; **no aparece** la guia al facturar (ni referencia ni boton Facturar). `[05:08]`, `[11:48]`, `[12:17]`
* Pedido: facturar **desde la guia** con el mismo asistente de 3 pasos que OV, datos precargados; **no** encadenar obligatoriamente OV > guia > factura. `[12:34]`, `[15:08]`
* Guia aceptada = correcta; correcciones por **anular y reemitir** nuevo folio, no editar post-aceptacion. `[15:37]`, `[16:28]`
* Varias guias pueden alimentar **una factura**; al consolidar, **sumar** misma linea de material, no repetir 4 veces (match codigo + nombre). `[17:20]`, `[02:09:50]`
* **Libro de guias** aparte del libro de ventas; en ventas solo DTE de venta; en guias emitidas, boton **Facturar**. `[20:06]`, `[20:23]`, `[25:30]`
* Emitir guias desde **Ventas** y desde **Insumos** (bodega agricola/material); mismos datos en backend, vistas por modulo. `[17:51]`, `[21:27]`
* En **Insumos**: ver guias del modulo por defecto; en **Ventas**, libro consolidado con opcion **todos** (como bandeja). `[24:09]`, `[25:02]`
* **Tipo de traslado**: constituye venta vs traslado que **no** es venta (bins, totes, precio simbolico); solo las de venta muestran Facturar. `[26:20]`, `[30:02]`
* Guias recibidas: marca de **sin asociar** (sin entrada ni factura). `[25:46]`
* **Facturar sin bloquear** por falta de acuse del receptor (puede quedar advertencia). `[48:55]`
* Clic afuera del modal no debe tirar datos (Fran; Mario refuerza en insumos). `[57:35]`, `[01:55:12]`

**Excel fila 41-42 (cliente):** sincronizar libros; al recepcionar guia, si se puede facturar depende del **tipo de traslado** (coincide CU-10 / CU-11).

---

## 2. Sincronizacion, libros y fechas de sesion `[06:21 - 14:24]`, `[01:49:45]`

* Al login, **preguntar mes de trabajo** de forma consistente (no solo a algunos usuarios). `[06:21]`
* **Sincronizar** compras/ventas GoSocket acotado al **mes de la sesion** (ej. septiembre), no todo el historial. `[10:28]` (**Excel fila 41**)
* Ingreso por guia: etiqueta **bodega destino** (no origen). `[11:13]`
* Flujo guia recibida: **acuse DTE primero**; despues resto de acciones. `[45:24]`
* Libro de guias visible para **toda la empresa**, no solo quien emitio. `[47:46]`
* Fecha de emision respeta **mes de trabajo** al cerrar periodos (septiembre vs noviembre en pantalla/SII). `[13:05]`, `[14:03]`
* OV: calendario acotado al mes de sesion; sin tipo referencia en OV **nueva**. `[01:27:25]`, `[01:27:56]`

---

## 3. Ventas y exportacion `[08:37 - 08:54]`, `[01:27:02 - 01:45:19]`

* Al elegir item en OV, ver **total de existencias** (stock). `[08:37]` (**Excel fila 40**)
* Quitar exportacion debe **limpiar** bloque Comex huerfano. `[01:28:15]`
* NC/ND: referenciar documento del sistema o manual si falta en GoSocket; NC hereda lineas y solo ajusta montos. `[01:29:29]`, `[01:30:00]`
* Exportacion: tipo de cambio del dia, calculo CLP/USD; bug: tipo DTE 33 afecta cuando corresponde exenta/exportacion (rechazo en vivo). `[01:32:54]`, `[01:44:49]`
* **Tipos de bultos editables** en venta exportacion. `[01:27:40]` (**Excel fila 46-47**)

---

## 4. Maestro de articulos e insumos `[32:02 - 46:25]`

* Campos del maestro en **MAYUSCULAS** (convencion uniforme). `[32:02]` (**Excel fila 43**)
* Creador: mostrar **nombre**, no correo (criterio transversal). `[32:20]`
* **Codigo automatico** por familia/subfamilia (correlativo; usuario no digita). `[33:07]`, `[37:39]` (**Excel fila 44**)
* Alta articulo **no mueve stock**; existencia solo con guia / movimiento. `[38:25]`
* Al recepcionar guia, preguntar si **incluye** carga a bodega. `[39:01]`
* Trazabilidad: por articulo, ver guias asociadas; seccion bodegas en ficha **informativa**. `[40:28]`, `[41:24]`
* Excepcion: consumos packing/manual/receta **sin** guia. `[42:02]`
* OC modulo insumos: **aprueba gerencia**; recepcion jefe o solicitante (no aprobar en jefe de area). `[43:46]`
* Escalas **por modulo** (insumos vs compras); bandejas **no** se mueven de menu. `[44:42]`, `[46:11]`
* **Bodega especial AlmaWeb**: stock negativo permitido solo ahi (cajas vendidas antes de factura ALM fin de mes); cuadre y cierre a cero. `[52:55]`, `[55:56]`
* Movimientos ficticios entre bodegas con respaldo de **guia** donde aplique. `[52:20]`

---

## 5. Activos fijos `[01:14:06 - 01:16:36]`

* Familias desde parametrizacion de activo; ingreso al maestro tras **OC de activo fijo** aprobada (compra interempresa: OC, venta contraparte, factura). Fran recorre flujo en sala.

---

## 6. Compras, notas de cobro, reporteria `[01:23:59 - 02:14:19]`

* **Importar comprobantes**: pantalla lista, **esperan** plantilla Excel real del cliente. `[01:23:59]`
* Notas de cobro: **contabilizar solo despues de aprobacion** (no desde borrador). `[01:54:26]`
* Mario: modal anular nota de cobro - quitar franja roja fea; motivo sin exponer claves; **PIN 4 digitos** con mensaje claro. `[01:55:08]`
* **Reapertura de meses** contables: cliente mantiene pedido (en desarrollo). `[01:15:33]`
* **Reporteria OC**: titulo debe ser **estado global de OC** (no solo pendientes recepcion); columnas solicitante, aprobador, CC, codigo OC; filtros proveedor, estado, solicitante. `[02:01:18]`, `[02:02:52]` (**Excel filas 49-50**)
* Informe **match OC con factura**; mayor con referencia a OC; varias OC insumos a una factura. `[02:05:43]`, `[02:07:55]`, `[02:08:40]`
* Quitar informe redundante de recepciones; fusionar segun matrices que enviara MJ. `[02:01:02]`, `[02:05:16]`
* **Todos los libros**: opcion ver **emitidos de todos** (filas cliente). `[~fila 45]` - alinea libro de guias y consolidacion por empresa.
* Compras - emitir factura / fechas en listado vs detalle: **revisar coherencia fecha emision** en pantalla compras. (**Excel filas 48-49**)

---

## 7. Carga de datos y siguientes pasos `[02:13:31 - 02:17:05]`

* Proxima etapa: cargar **maestros reales** (despues de dormex/prueba) y **usuarios** con organigrama (correo, area, cargo, topes). `[02:13:31]`, `[02:14:19]`
* Depurar BD de prueba salvo usuarios; cliente envia Excel / matrices reporteria.

---

## Tabla Excel cliente (23/11) vs transcripcion

| Fila | Modulo | Pedido Excel | Transcripcion |
|---|---|---|---|
| 40 | Ventas / OV | Ver total existencias al elegir item | `[08:37]` |
| 41 | Compras-ventas | Sincronizar libros (mes sesion) | `[10:28]` |
| 42 | Libro guias | Recepcionar: facturar segun tipo | `[30:02]`, tipo traslado |
| 43 | Maestro articulos | Campos en mayusculas | `[32:02]` |
| 44 | Nuevo articulo | Codigo automatico | `[33:07]` |
| 45 | Todos libros | Ver emitidos de todos | libro guias / `[25:02]` |
| 46-47 | OV exportacion | Tipos bultos editables | `[01:27:40]` |
| 48 | Compras emitir factura | Revisar fecha emision | `[13:05]`, `[01:49:45]` |
| 49-50 | Compras reporteria | Fechas y columnas OC (solicitante, aprobador, proveedor, codigo) | `[02:02:52]`, `[02:04:34]` |

---

## Acuerdos (cliente)

| # | Acuerdo | Minuto |
|---|---|---|
| A1 | Duplicar/importar parametrizacion; sin sync cruzado automatico | `[02:32]`, `[03:20]` |
| A2 | Facturar DTE desde guia emitida (libro de guias) | `[12:17]`, `[20:23]` |
| A3 | Libro de ventas sin guias; libro de guias emitidas/recibidas | `[20:06]` |
| A4 | Tipo traslado: solo "constituye venta" habilita Facturar | `[30:02]` |
| A5 | Guias aceptadas no se editan; anular y reemitir | `[16:28]` |
| A6 | Sincronizar GoSocket acotado al mes de sesion | `[10:28]` |
| A7 | Fechas documento coherentes con periodo de trabajo | `[13:05]` |
| A8 | Maestro articulo: mayusculas, codigo automatico, sin stock en alta | `[32:02]`, `[38:25]` |
| A9 | OC insumos: aprueba gerencia; recepcion operador/jefe | `[43:46]` |
| A10 | Bodega especial AlmaWeb con negativo controlado | `[52:55]` |
| A11 | Modales: no cerrar ni perder datos con clic fuera | `[57:35]` |
| A12 | Notas de cobro: contabilizar tras aprobacion; PIN 4 digitos UX | `[01:54:26]`, `[01:55:08]` |
| A13 | Reporteria OC unificada con estados y match factura | `[02:01:18]`, `[02:07:55]` |
| A14 | Carga maestros reales y usuarios por organigrama (proximo hito) | `[02:13:31]` |

### Segunda pasada (transcripcion) - acuerdos que faltaban en tabla o matriz informe

Releida la transcripcion completa frente a secciones 0-7 y A1-A14. Lo siguiente **si esta en sala** (MJ / Fran / Mario) y antes solo estaba suelto en prosa o no figuraba.

| # | Acuerdo | Minuto | Nota |
|---|---|---|---|
| A15 | Al facturar desde guia: **cantidad fija** en traslado; en wizard solo **monto/precio** editable (resto heredado). | `[49:49]`, `[50:06]` | Fran confirma regla traslado vs factura. |
| A16 | Varias guias > una factura: **referencias DTE en cabecera** (todas las guias), no una referencia por linea de detalle. | `[02:10:19]`, `[02:10:32]` | Fran: "No irían por línea de detalle". |
| A17 | Consolidar lineas al facturar varias guias: match **codigo + nombre**; **doble check** y override si tipeo externo distinto. | `[02:10:43]`, `[02:11:34]` | Complementa A5 / consolidacion en §1. |
| A18 | Libro de guias: columna **tipo de traslado** y **filtro** (constituye venta vs no venta). | `[28:54]`, `[29:14]`, `[30:02]` | MJ: filtro dinamico sin pantalla nueva. |
| A19 | Codigo de articulo **no editable** (ni al crear); correlativo por familia/subfamilia; **familia/subfamilia** con numeracion propia heredada. | `[34:45]`, `[37:48]` | Fran rechaza edicion manual por duplicidad. |
| A20 | Guia que **constituye venta** puede llevar monto simbolico y luego **ajustar monto** al liquidar (bins/totes). | `[21:50]`, `[22:32]` | Distinto de guia traslado no venta (sin Facturar). |
| A21 | AlmaWeb: facturacion de venta opera desde **insumos/movimiento bodega** (vision Agustin, MJ alinea). | `[51:03]`, `[51:36]` | Arquitectura operativa interempresa. |
| A22 | Parametrizacion: usuario debe poder estar en **grupo de emision** OC aunque no este en aprobacion Compras. | `[01:18:13]` | Caso activo fijo en vivo (Fran emisor). |

**En prosa ya cubierto; sin fila propia antes:** libro guias emitidas+recibidas por pestaña `[45:19]`; acuse DTE antes de resto de acciones `[45:34]`; creador con **nombre** no correo `[32:20]`; purga BD de prueba salvo usuarios `[02:13:42]`; tabla usuarios con **tope de aprobacion** `[02:15:44]`; pruebas con **dos usuarios reales** en paralelo `[02:14:59]`.

**Duda en sala sin cierre explicito (no promover a acuerdo):** si recepcion fisica de OC insumos es gate obligatorio antes de liberar stock `[43:36]` (Fran pregunta; no hay "si" claro de MJ).

**Hipotesis / demo (Carlos):** orden de menu insumos (aprobaciones abajo) `[46:11]`; PDF asiento notas de cobro `[01:59:13]`; escalas compras rotas hasta deploy organigrama `[01:20:25]` - anotar en QA, no en acuerdos formales.

## Fuera de alcance de esta minuta (reglas vigentes)

* **D4:** sin cadena de aprobacion en OV comercial.
* **D11:** OC como documento de arranque en Compras (sin CRUD cotizacion).

## Enlaces

* Google Doc (mismo estilo que informe unificado: cabecera azul, leyenda de estados, matriz y detalle #1-#24): https://docs.google.com/document/d/1sxuFUMKhksyvdE6wHgWlbWOI6_wRAs6IFbzBEcbV7ic/edit
* Fuente HTML local: [`_informe_23_11.html`](_informe_23_11.html) (`tools/generate_informe_minuta_23_11_html.py` + `tools/_upload_minuta_23_11_drive.py`)
* Drive local sesion: `G:\Mi unidad\ERP ALMHAUE\Sesiones\Semana 19 - 2026-11-23 a 2026-11-29\2026-11-23 Reunion cliente - tarde\`
* QA muestreo: [`resultados-pruebas.md`](../../requerimientos/reunion-cliente-2026-11-23/resultados-pruebas.md)