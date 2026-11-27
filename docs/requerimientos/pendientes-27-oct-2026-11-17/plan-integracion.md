# Plan de integración: pendientes 27/10 (CU-01 a CU-15)

Fecha: 2026-11-17. Fuente de los casos: `casos-de-uso.md` (CU-01 a CU-15). Este documento dice dónde encaja cada caso en el flujo que el ERP ya tiene. No redefine pantallas ni propone código.

Empresa de prueba: ALMAHUE EXPORT SPA. No se emite DTE de venta ni se llama al SII. Las notas de cobro y las boletas de honorarios no son DTE GoSocket de factura. Tenant siempre `empresaId`.

Cortes vigentes (no reabrir): cadena de aprobación solo OC Compras (D4); cotización no es arranque de compras (D11); no venta bajo costo (D16); Emitir solo FACTURA/NC/ND/GUIA; Libro de ventas: cuentas al contabilizar, no en OV; recepción OC no mueve stock. Ningún CU de este paquete pide tocar esos cortes.

## Ancla: qué hace el flujo hoy

Cuatro bloques ya existen en código. Ninguno está cerrado contra la transcripción al 100%.

| Bloque | Dónde está | Qué deja |
|---|---|---|
| Balance 8 columnas | Front `Balance8ColumnasPage` (`/contabilidad/balance-8-columnas`). API `GET balance-8-columnas?periodo=YYYY-MM` en `contabilidad.controller.ts` > `getBalance8Columnas`. Lee `getMayor` + `getLibroDiario` del periodo. | Ocho columnas (sumas, saldos, inventario, resultado). Acumulado: activo/pasivo desde apertura; resultado desde 1 de enero del año del periodo. El corte real es **fin de mes** del `periodo`, no un día. Los inputs `fechaDesde` / `fechaHasta` de la UI casi no cambian el cálculo (`fechaHasta` solo recorta a `YYYY-MM`). |
| Notas de cobro | Front `NotasCobroPage` (`/compras/notas-cobro`). API `compras/notas-cobro` (`notas-cobro.controller.ts` / `notas-cobro.service.ts`). Prisma `NotaCobro`, `NotaCobroFactura`, `NotaCobroLinea`; enums `TipoNotaCobro` (`EMBARCADOR` / `GASTO_DIRECTO`) y `EstadoNotaCobro` (`BORRADOR` / `CONTABILIZADA` / `PAGADA` / `ANULADA`). Flag `RegistroCompra.bloqueadaNotaCobro`. Migraciones `20261027220000_notas_cobro_embarcador_asoex` y `20261027233000_nota_cobro_lineas`. | Dos tipos. Embarcador: calce de facturas, asiento debe proveedores originales (auxiliar RUT) / haber embarcador, bloqueo de pago de esas facturas en `tesoreria.service.ts` (`assertDocumentosCalceOperable` y aging con `bloqueadaNotaCobro: false`). Asoex: gasto contra proveedor, sin lista de facturas. Duplicado por `@@unique([empresaId, numero])`. Excel de entrada: API `prevalidar-archivo` / `prevalidar-excel` **sin UI**. Listado: `DataTable` `enableExport` (CSV/Excel de la **lista**, no PDF de detalle). Tesorería **no** arma un documento por pagar de la nota: `NotaCobro` no entra a aging ni a `createPago`. El estado `PAGADA` existe y no hay camino que lo escriba. |
| Reversa de proforma | Front `SolicitudesReversaPage` (`/contabilidad/reversas`), panel `ProformaReversaProtocoloPanel`. Backend `solicitud-reversa-edicion.service.ts` + `contratistas.service.ts`. Prisma `SolicitudReversaEdicion`. | Solicitud con motivo y dos VºBº (contratistas y contabilidad). Periodo contratista cerrado no se reabre (`msgCierreCtrRequiereDobleVb`). Tras ambos VºBº se habilita edición; `syncAsientoTraspasoDesdeProformas` reescribe **las líneas del asiento de cierre** (comentario 05/11: sin asiento de ajuste nuevo). Quedan restos de lenguaje `APROBADA_REAPERTURA` y `requiereComprobanteAjuste` en el panel. |
| Activo fijo | Front maestro `/activo-fijo/maestro`, alta `AltaActivoFijoDialog`, parametrización `/catalogos/activo-fijo`, reportes `/activo-fijo/reportes`, traspaso `/activo-fijo/traspaso`. API `activo-fijo/*`. Prisma `ActivoFijo` (`ordenCompraId`, `registroCompraId`), familias con `cuentaActivoId` / `cuentaDepAcumId` / `cuentaGastoDepId`. OC wizard: tipo `ACTIVO_FIJO`. | Alta exige OC tipo AF `RECEPCIONADA` (`crearActivo` + `altaActivoDesdeOc`). Sin factura: `nroFactura = PENDIENTE` (aviso de UI no está como C9). Cuentas TAF viven en la familia, no en un tab del plan de cuentas. Hay un panel extra `ParametrizacionCuentasCierrePanel` en reportes que guarda defaults en `localStorage`. Gráfico consolidado en reportes: barras de bruto / dep. acumulada / valor libro, no la cuota mensual. Sigue el mini gráfico por ficha. |

Honorarios: modal `RegistroBoletaHonorariosModal` (tipos 1001/1002/1003) entra por `createRegistro` del libro de compras (`tipoDte: HONORARIOS`). `reglas-sala.ts` `altaBoletaHonorarios` exige rendición para **cualquier** honorario. El 1002 está mezclado con notaría. El 1003 en UI no es retención 3% préstamo solidario.

Auditoría: pantallas `/contratistas/auditoria` (`contratistas:audit`), `/insumos/auditoria` (cualquier `insumos:read`), `/contabilidad/auditoria` (`contabilidad:read`). Activo fijo: historial de ficha (`ActivoFijoHistorialPanel`), **sin** pantalla de módulo ni permiso `activo-fijo:audit`.

Tipo de contrato: modelo `TipoContratoContratista` y API `tipos-contrato-contratista` siguen. Parametrización `/catalogos/contratista` **ya no** tiene tab de tipos (`tab=tipos` redirige a labores). El id se rellena por `useTipoContratoOperativoId` (default interno). No reponer mantenedor.

## CU-01. Verificar el balance de 8 columnas acumulativo del 1 de enero al corte (#13)

- Origen: consulta de contabilidad. No nace un documento. Entra por `GET /api/v1/balance-8-columnas?periodo=YYYY-MM` (tenant `empresaId` / `X-Empresa-Id`).
- Módulo: contabilidad. Cadena dicha: libro diario > libro mayor > balance > resultado y situación. El balance ya alimenta `previewCierreAnual`. No toca DTE, tesorería ni inventario. Solo asientos **centralizados** (si contratistas o bodega no cerraron, no entran: eso ya es el filtro de `getLibroDiario`).
- Entra: fecha de corte (ejemplo: mediados de noviembre). Implícito: desde el 1 de enero del mismo año.
- Sale hoy: filas con las ocho columnas (`sumasDebe`, `sumasHaber`, `saldoDeudor`, `saldoAcreedor`, `inventarioDeudor` / activo, `inventarioAcreedor` / pasivo, `resultadoDeudor` / pérdida, `resultadoAcreedor` / ganancia) + fila de resultado del ejercicio. Totales cuadran en `totales`. El `hasta` del JSON es el código de periodo (`YYYY-MM`), no el día pedido.
- Sale en el caso: el mismo informe, pero el corte es el **día** consultado (1-ene a esa fecha), no el último día del mes. No inventar un rango mensual suelto ni cruzar años (la UI ya bloquea año cruzado).
- Conservar: ocho columnas, acumulado 1-ene (resultado) / apertura (inventario), exclusión de lo no centralizado, export Excel y PDF de página, `PageHeader` + `CollapsibleLibroSection` + `KpiStatCard` + `DataTable` (`enableExport`).
- Cambiar (verificación, no greenfield): que `fechaHasta` (y, si se deja, un solo corte) llegue al backend y recorte movimientos a ese día. Quitar o no usar `fechaDesde` como rango libre (el caso no pide “desde abril”). Filtros de periodo/fecha en `filterBarExtra`, no en `toolbarExtra`. Botón export de página `outline` en el `PageHeader` (hoy el Excel está `secondary`).
- No tocar: D4, D11, D16, Emitir, Libro de ventas, cadena de OC, stock.

## CU-02. Verificar la nota de cobro Asoex / exentos como gasto directo (#14)

- Origen: documento del proveedor Asoex (comisión / cuota). No es DTE SII. Entra por `POST compras/notas-cobro/directa` (`CreateNotaCobroDirectaDto`). Tipo Prisma `GASTO_DIRECTO`.
- Módulo: compras (`/compras/notas-cobro`). Contabilidad: asiento `origen: NOTA_COBRO:{id}`, tipo `TRASPASO`, debe gasto (líneas o `cuentaGastoId`) / haber proveedores (auxiliar RUT Asoex). Tesorería: la nota queda por pagar **en el caso**; hoy no hay aging de `NotaCobro`. Inventario: no. Aprobaciones OC: no.
- Entra: proveedor Asoex ya existente, número de nota, cuenta de gasto (comisión comité), monto. Sin lista de facturas de terceros.
- Sale hoy: `NotaCobro` `BORRADOR` con `lineasGasto`; al contabilizar, asiento gasto / proveedor. El modal de alta es un **wizard de 3 pasos** (`WIZARD_STEPS`) y permite tipear razón social / RUT además del `SearchableSelect` (alta libre de texto).
- Sale en el caso: misma modalidad, distinta de OPB. Beneficiario **solo seleccionable**. Queda pendiente de pago como una factura más (hacia el embarcador/Asoex, no hacia terceros).
- Conservar: separación `GASTO_DIRECTO` vs `EMBARCADOR`; asiento sin calce N facturas; unique de número por empresa; contabilizar como segundo acto.
- Cambiar: quitar wizard extra (un `Modal` C4/C5 + `FormGrid` + `FormSection`). Beneficiario obligatorio desde maestro (`SearchableSelect`), sin inputs libres de RUT. Cablear tesorería (ver CU-06: el documento pagable es la nota).
- No tocar: cadena OC, Emitir, Libro de ventas, D16. No mezclar con el asiento OPB.

## CU-03. Calce de nota de cobro por selección de facturas, con filtro de proveedor (#15)

- Origen: nota OPB + facturas ya en libro de compras. Entra por `POST compras/notas-cobro/embarcador`. Elegibles: `GET compras/notas-cobro/facturas-elegibles?search=`.
- Módulo: compras, **una pantalla** `/compras/notas-cobro` (no un wizard). Guardar = `BORRADOR`. Contabilizar = CU-06. Aprobaciones OC: no. DTE: no se emite. Inventario: no.
- Entra: número de nota (lo tipea el usuario), embarcador, facturas pinchadas. Filtro por proveedor (28/10). Opcional PDF de respaldo (sala 27/10); **no hay campo de adjunto** en `NotaCobro`.
- Sale hoy: lista de elegibles (`bloqueadaNotaCobro: false`, no anuladas), checkboxes, suma vs monto esperado (tolerancia 1). Filtro = texto “factura o emisor”, no combo de proveedor. Embarcador = razón social y RUT libres; el DTO admite `proveedorId` y el modal **no lo manda**. Unique evita duplicado de número.
- Sale en el caso: filtro de proveedor (maestro) y pinchar. Si no cuadra el monto, no pasa. Checklist visible y total de seleccionadas.
- Conservar: camino principal = seleccionar en pantalla; borrador vs contabilizar; unique de número; no cadena de OC.
- Cambiar: `SearchableSelect` de embarcador (existente). Filtro de facturas por `proveedorId` (query del API, no solo `search`). Modal C4 denso (`FormGrid` + lista `DataTable` de elegibles), sin wizard. Adjunto PDF: o se deja fuera (no hay modelo) o un campo de respaldo en la misma ficha; no un segundo módulo.
- Diseño: listado ya usa C1 `PageHeader`, C3 `DataTable`, C7 `Badge`, C10 `OrigenCadenaVer` del asiento. KPI: envolver en C2 `CollapsibleLibroSection`. Acciones de fila: C8 `RowActions` (hoy botones sueltos). Click fila = detalle (ya); contabilizar = `primary`; anular = `danger`.
- No tocar: D11 (no nace cotización), Libro de ventas, Emitir.

## CU-04. Excel de entrada opcional para el calce; no es el único camino (#15)

- Origen: planilla del embarcador (correo). Entra por `POST compras/notas-cobro/prevalidar-archivo` (multipart) o `prevalidar-excel` (JSON de ítems).
- Módulo: el mismo modal de CU-03. No es un wizard de carga ni un menú nuevo.
- Entra: archivo con números de factura (y montos). Prevalidación: existen en libro, no bloqueadas, suma = monto de la nota.
- Sale hoy: el servicio arma `encontradas` / `noEncontradas` / `esValido`. La UI de `NotasCobroPage` **no llama** esas APIs; el texto dice “Sin carga masiva”.
- Sale en el caso: atajo opcional. Si no cuadra, no se crea. El camino de 10 facturas sigue siendo pinchar (CU-03).
- Conservar: prevalidación estricta en backend; no reemplazar la selección.
- Cambiar: un control de archivo en el mismo modal (`outline`, no primario). Si `esValido`, rellenar la selección; si no, mostrar `noEncontradas` (C9: mensaje + sin crear). No exigir Excel.
- No tocar: D11, D4, inventario.

## CU-05. Exportar el detalle de la nota de cobro a Excel y PDF (#15)

- Origen: una nota ya armada (borrador o contabilizada). `GET compras/notas-cobro/:id` ya trae `facturasAsociadas`.
- Módulo: la misma ficha de detalle en `/compras/notas-cobro`. No un segundo módulo.
- Entra: la nota seleccionada.
- Sale hoy: `DataTable enableExport` del **listado**. No hay PDF/Excel del **detalle** (facturas, auxiliares, montos).
- Sale en el caso: archivo Excel y PDF con el detalle de las facturas de esa nota.
- Conservar: un objeto, un detalle.
- Cambiar: en el modal de detalle, botones `outline` Excel y PDF (detalle: folio, auxiliar RUT, proveedor, monto). Listado: dejar `enableExport`. Diseño: export de página en `PageHeader` `outline`; PDF de documento en `RowActions` con icono distinto al de editar.
- No tocar: billing-gateway / GoSocket.

## CU-06. Asiento OPB: debe proveedores originales / haber embarcador; esas facturas no se pagan (#18)

- Origen: contabilizar la nota embarcador (`POST compras/notas-cobro/:id/contabilizar`).
- Módulo: compras + contabilidad + tesorería. Inventario: no. Cadena OC: no.
- Entra: las mismas del CU-03 más el proveedor embarcador.
- Sale hoy (asiento): por cada factura, debe cuenta proveedores (`buscarCuentaProveedores`, código `2-1-01*` o nombre Proveedor) con `auxiliar` RUT del emisor original y `nroRef` folio; haber la misma cuenta con auxiliar del embarcador y `tipoRef: NCB`. Marca `bloqueadaNotaCobro` + `notaCobroNumero`. Tesorería rechaza pagar esas facturas y las saca del aging.
- Sale hoy (hueco): la **nota** no es un `RegistroCompra` ni un `documentoAging`. Tesorería no puede pagar la nota. `EstadoNotaCobro.PAGADA` no se escribe. La anulación (PIN + AdminConcepto Compras) sí genera asiento de reverso y desbloquea facturas; eso no es el pago.
- Sale en el caso: tesorería paga la nota; las facturas calzadas quedan no pagables. Si la nota llega repetida, unique de número.
- Conservar: asiento de compensación; bloqueo de facturas; no usar este asiento para Asoex; sin cadena de aprobación.
- Cambiar: documento por pagar = la nota contabilizada (aging / calce de pago por número de nota, no por las facturas). Al pagar, estado `PAGADA`. Asoex (CU-02) usa el mismo “pagar la nota”, sin bloqueo de terceros.
- Riesgo de flujo: si solo se bloquean facturas y no nace la deuda de la nota, tesorería se queda sin qué pagar. Si se deja la factura original en aging, se paga dos veces (proveedor y embarcador).
- No tocar: asiento `PAGO:{id}` (ciclo tesorería 21/08: pago = calce + CC, sin asiento de pago). No reabrir DTE de venta.

## CU-07. Reversa de proforma con solicitud previa; mes cerrado no se reabre; se corrige la línea, sin asiento de ajuste (#16)

- Origen: corrección de proforma ya pasada (cuartel / centro de costo). Entra por solicitudes (`SolicitudReversaEdicion`) y VºBº en `/contabilidad/reversas` y contratistas.
- Módulo: contratistas (proforma) + contabilidad (líneas del asiento de cierre `PeriodoCierreContratista.asientoId`). Tesorería: no, salvo que la factura asociada se desvincule. DTE: no. Inventario: no. Cadena OC: no (el PIN de aprobaciones de OC no es este caso; 10/11 ya cerró que no hay PIN del solicitante como tercer candado).
- Entra: proforma, motivo, dos vistos buenos, detalle de lo que se cambia.
- Sale hoy: periodo cerrado bloquea operación con mensaje de solicitar reversa (cubre el hueco del 13/11: ya no es un callejón sin solicitud). Con ambos VºBº, `edicionHabilitada`; `syncAsientoTraspasoDesdeProformas` pisa líneas del comprobante de cierre. Estado de proforma `REVERSADA` (migración `20261029110000_proforma_estado_reversada`). Historial en auditoría contratistas / contabilidad (`EDICION_EN_REAPERTURA`, `MODIFICACION_POST_CIERRE`).
- Sale en el caso: mes cerrado = cerrado. Sin botón reabrir. Sin comprobante “ajuste”. La proforma reversada no parece un pendiente común. Si hay factura, contabilidad la desvincula.
- Conservar: solicitud + dos VºBº; no reabrir periodo; sync de líneas; `reversaAutoTrasAmbosVb` (sin PIN del solicitante).
- Cambiar: alinear copy (`APROBADA_REAPERTURA`, “reabrir”, `requiereComprobanteAjuste`) para que no contradiga el 05/11. Periodo **contable** cerrado: hoy `assertPeriodoOperable` sigue bloqueando contratistas aunque la solicitud exista (`El período contable … está cerrado; Contratistas no puede operar ni traspasar`) - el caso pide corregir la línea igual, sin reabrir el módulo. Reportería de mayores: no debe nacer el par reversa + re-centralización (evitar `RECENTRALIZAR_POST_CIERRE` como asiento nuevo).
- Diseño: `/contabilidad/reversas` ya C1+C3+C8. Historial: modal propio (`HistorialDocumentoModal` / timeline), no embebido. Estados: dos `Badge` si conviven estado de solicitud y de proforma.
- No tocar: D4 (no es cadena OC), asiento de ajuste (no reponerlo), Reu5.

## CU-08. Activo fijo solo desde OC tipo Activo Fijo recepcionada; sin alta libre; aviso si no hay factura (#17)

- Origen: OC tipo `ACTIVO_FIJO` en estado `RECEPCIONADA`. Factura, si existe, en libro de compras (`registroCompraId`). Entra por `POST activo-fijo/activos` (`CrearActivoFijoDto.ordenCompraId` obligatorio).
- Módulo: compras (wizard OC, tipo Activo Fijo) + AF maestro (`/activo-fijo/maestro`, `AltaActivoFijoDialog`) + libro de compras (asociación). Recepción OC **no mueve stock** (corte vigente). Inventario de insumos: no. DTE venta: no. Tesorería: no.
- Entra: OC AF recepcionada. Opcional: factura ya calzada.
- Sale hoy: rechazo `sin_oc` / `tipo_distinto` / `no_recepcionada`. Con factura: no superar el neto ya usado en otros activos. Sin factura: alta con `nroFactura = PENDIENTE`. Selector de orígenes mezcla facturas (`buscarActivoFijoFacturas`) y OC; el caso pide selector de **OC tipo AF recepcionadas**, no lista suelta de facturas. Aviso C9 de “OC sin factura” no está explícito.
- Sale en el caso: ficha ligada a esa OC. Advertencia si no hay factura (no bloquea). Estados visibles: recepcionado vs facturado. Sin alta al solo aprobar la OC.
- Conservar: gate OC recepcionada; tipo `ACTIVO_FIJO` en el wizard de OC; no gatillar maestro al aprobar.
- Cambiar: alta = selector de OC AF recepcionadas (C4). Factura opcional + aviso C9. Quitar camino de “elegir solo factura” como origen. No reponer alta libre (05/11 pisa la hipótesis del 27/10).
- No tocar: D4 (la OC madre sí pasa cadena; el maestro AF no). Recepción no mueve stock.

## CU-09. Asiento de cierre de contratistas: gasto agrupado por centro de costo; facturas por recibir con auxiliar RUT (#19)

- Origen: cierre / traspaso en `/contratistas/traspaso`. Código: `contratistas.service.ts` (bloque ~5739) al centralizar.
- Módulo: contratistas + contabilidad. Tesorería: no paga este asiento (es provisión FPR). DTE: no. Inventario: no.
- Entra: proformas `DEFINITIVA` / `ENVIADA_CONTRATISTA` / `FACTURADA` del periodo (cuenta, centro de costo, RUT).
- Sale hoy: debe = una línea por `centroCostoId` (misma cuenta de gasto, distinto CC, glosa `MO contratista · {CC}`). Haber = una línea por contratista, `auxiliar` RUT, glosa `Facturas por recibir contratista · {razón}`. El 10/11 muestra también labor en pantalla; el asiento **no** parte el gasto por labor.
- Sale en el caso: lo mismo. No una línea de gasto por proforma. FPR con auxiliar obligatorio (si `normalizeRut` deja vacío, es el hueco a verificar).
- Conservar: agrupado por CC en el debe; auxiliar RUT en el haber; cuentas de cierre en parametrización contratistas (`cuentas-cierre`), no un tab TAF del plan de cuentas.
- Cambiar: verificación de auxiliar vacío (fail-closed). No inventar “una línea por labor” como requisito.
- Riesgo de flujo: FPR sin RUT = no se ve qué factura tiene que llegar.
- No tocar: D4, proformas sin bandeja PIN de OC.

## CU-10. Auditoría por módulo; la jefatura ve solo el suyo (#20)

- Origen: eventos de alta, edición, reversa, cierre. No hay documento comercial.
- Módulo: cada módulo operativo. Hoy: contratistas (`AuditoriaContratista`, permiso `contratistas:audit`), insumos (`GET insumos/auditoria`, sin permiso `:audit` propio), contabilidad (`GET contabilidad/auditoria`, `contabilidad:read`). AF: movimientos + `ActivoFijoHistorialPanel` en la ficha, sin listado de módulo.
- Entra: diffs antes/después.
- Sale hoy: listados C1+C3+modal detalle (`AuditoriaAntesDespues`). Contratistas sí acota por `contratistas:audit`. Insumos y contabilidad se ven con el `read` del módulo (cualquier lector, no solo jefatura). No hay `activo-fijo:audit`. Ver auditoría no debería dar `admin:*`.
- Sale en el caso: un historial por módulo (contratistas, insumos, AF, contabilidad). Jefatura de área = solo el suyo. Analista, si acaso, solo el suyo. Gerencia / jefe de contabilidad parametrizan. Sin borrar / mover / agregar por ver el historial.
- Conservar: pantallas dentro del módulo (no un mega-módulo). `AuditoriaAntesDespues`. Historial de documentos en modal aparte (regla diseño).
- Cambiar: pantalla AF `/activo-fijo/auditoria` (C1+C3+C8, `enableExport`). Permiso de lectura de auditoría por módulo (`*:audit`) **sin** `admin:*`. Insumos: no abrir la auditoría a todo `insumos:read`. No visibilidad cruzada.
- No tocar: workflows-admin legacy, D4.

## CU-11. Tipo documento boletas de honorarios 1001, 1002 y 1003 (#21)

- Origen: boleta de honorarios **recibida**. Entra por libro de compras (`createRegistro`) + modal `RegistroBoletaHonorariosModal`. No es emisión GoSocket / no es FACTURA 33.
- Módulo: compras (registro) + tesorería (por pagar el líquido). Contabilidad: asiento de compra cuando se contabiliza el registro. Inventario: no. Emitir DTE: no (regla `no_emite`).
- Entra: tipo 1001 / 1002 / 1003, emisor, monto, retención según código.
- Sale hoy: combo de tres códigos. Labels: 1001 retención 14,5%; 1002 “exenta / notarial”; 1003 “prestación de terceros” con 14,5%. `altaBoletaHonorarios` exige rendición para **todos** si `tipoDte` contiene HONOR. Gate extra solo si `tipoDteSii === '1002'`.
- Sale en el caso: 1001 electrónica con retención; 1002 electrónica exenta / sin retención; 1003 retención 3% (préstamo solidario). Tres códigos seleccionables. No mezclar con notaría (CU-12).
- Conservar: registro en compras, no emitir SII; códigos 1001/1002/1003.
- Cambiar: labels y tasas según el caso. 1001/1003 **no** exigen rendición. 1002 de honorarios = sin retención, no “regla notarial”. Diseño: C5 (pocos campos), `FormGrid` 2 cols, sin wizard.
- No tocar: Emitir, GoSocket factura, CU-12 como el mismo combo.

## CU-12. Boletas de notaría / exentas: ingresar solo si hay rendición (#22)

- Origen: boleta chica de notaría / firmatrix / timbre (exenta) que pagó el abogado, más comprobante de que alguien de la empresa la rindió.
- Módulo: libro de compras (mismo `createRegistro`). No hay modelo `Rendicion`. El gate hoy está **pegado al 1002**.
- Entra: boleta + rendición (quién pagó / número + respaldo). Sin rendición: no hay alta.
- Sale hoy: 1002 exige `numeroRendicion` y `comprobanteAdjunto`. Honorarios 1001 también chocan con `altaBoletaHonorarios` (rendición genérica).
- Sale en el caso: gate de rendición **solo** para este gasto legal chico. La prestación del abogado (honorario con retención, CU-11) sí se ingresa sin este gate. Sin módulo de rendiciones y sin wizard.
- Conservar: fail-closed si no hay rendición en el caso notaría.
- Cambiar: separar el tipo/flag de notaría-exenta del 1002 de honorarios. Campos de rendición en la misma ficha C5 (`afterField` muted, no sidebar). No crear CRUD de rendiciones.
- No tocar: tesorería como módulo de rendiciones; DTE venta.

## CU-13. Cuentas TAF (activo, depreciación, gasto) en la parametrización de AF, no pestaña del plan de cuentas (#23)

- Origen: parametrización. Entra por `PUT activo-fijo/familias/:id` (`cuentaActivoId`, `cuentaDepAcumId`, `cuentaGastoDepId`).
- Módulo: `/catalogos/activo-fijo` (familias). El cierre / traspaso AF (`preview` / `POST activo-fijo/traspaso`) usa esas cuentas por familia. Plan de cuentas: no hay tab TAF (no reabrir).
- Entra: las tres cuentas TAF.
- Sale hoy: en la familia (más cuenta de baja). `ParametrizacionCuentasCierrePanel` en reportes duplica las tres en `localStorage` y puede rellenar familias vacías.
- Sale en el caso: las tres en parametrización AF “arriba”, no tab. MJ 05/11: no falta otro campo.
- Conservar: cuentas en familia AF; asiento de depreciación las usa; no tab en plan de cuentas.
- Cambiar: una sola fuente (parametrización AF / familia). El panel de `localStorage` o se alinea a esa fuente o se quita para no tener TAF en dos sitios. Diseño: C4 (`FormSection` en ficha de familia), `MockListPage` `viewFirst`.
- No tocar: plan de cuentas (tabs/dimensiones actuales).

## CU-14. Omitir tipo de contrato en contratistas (#24)

- Origen: rastro de código. No hay documento.
- Módulo: contratistas. Parametrización ya omite el tab (`parseTab`: `tipos` > labores). Flujo operativo: actividad / labor > ingreso diario > proforma, con `tipoContratoId` default interno (`useTipoContratoOperativoId`).
- Entra: no se pide tipo de contrato al digitar.
- Sale hoy: el campo no está en el mantenedor visible. Sigue el modelo Prisma, tarifas y FKs. Algunas pantallas aún leen el id (proformas, tarifas, `RegistroCompraContabilizarModal` etiqueta “Tipo de contrato”).
- Sale en el caso: pantallas de contratistas sin ese campo. No reponer mantenedor.
- Conservar: default interno para no romper cuentas de cierre / FKs.
- Cambiar: quitar restos de UI (labels, filtros, columnas) que muestren tipo de contrato al operador. No borrar el modelo en este paquete (eso sería migración de datos, no el pedido).
- No tocar: labores, ingreso diario, proformas.

## CU-15. Gráfico de depreciación lineal consolidada mensual, no por activo (#25)

- Origen: reportería AF. Datos: cuotas (`serieDepreciacion` / `ActivoFijoDepreciacionLinea`).
- Módulo: `/activo-fijo/reportes` (`ActivoFijoPages.tsx`, bloque “Gráfico Consolidado General de Depreciación Mensual”).
- Entra: cuota del mes de todos los activos.
- Sale hoy: consolidado por mes **y** toggle “por categoría”. Series: valor bruto, depreciación **acumulada**, valor libro. Se calcula `depreciacionMensual` y no es la barra principal. Mini gráfico por ficha (`AltaActivoFijoDialog` / detalle) sigue.
- Sale en el caso: un gráfico general de **cuota mensual** consolidada (salto cuando entra un bien). Lineal. Detalle al pasar el mouse. Sin wizard. Sin gráfico plano por ficha.
- Conservar: ubicación en reportes AF, no en la ficha como único gráfico.
- Cambiar: serie principal = depreciación del mes (suma de cuotas). Quitar o no usar el gráfico por activo en la ficha. Tooltip. C2 `CollapsibleLibroSection` ya envuelve el bloque.
- No tocar: método lineal, alta OC (CU-08), TAF (CU-13) salvo leer las cuotas.

## Dependencias

```
CU-14 omitir tipo de contrato (UI) - no bloquea al resto

CU-01 verificar corte diario del balance - independiente

Notas de cobro:
  CU-03 calce por selección + filtro proveedor
    > CU-04 Excel opcional (mismo modal; no único camino)
    > CU-05 export detalle Excel/PDF
    > CU-02 Asoex (mismo listado, otro tipo, sin facturas)
    > CU-06 asiento OPB + bloquear facturas + tesorería paga la NOTA
        (sin CU-06 tesorería el ciclo OPB/Asoex no cierra)

CU-09 cierre contratistas (gasto por CC, FPR con RUT)
    > CU-07 reversa: edita esas líneas; no reabre; no asiento de ajuste

CU-08 AF solo OC recepcionada
    > CU-13 TAF en parametrización AF (asiento de depreciación)
    > CU-15 gráfico consolidado mensual

CU-11 códigos 1001/1002/1003 (honorarios)
    > CU-12 gate de rendición aparte (notaría), no sobre 1002 de honorarios

CU-10 auditoría por módulo (AF faltante; permisos :audit)
    - se alimenta de eventos de CU-07, CU-08 y cierres; no bloquea el resto
```

CU-04 no bloquea CU-03. CU-02 no usa el calce de CU-03. CU-11 y CU-12 no se unen en un solo código.

## Qué no se automatiza / no se toca

- D4, D11, D16, wizard Emitir, Libro de ventas (cuentas en contabilizar).
- Cadena de aprobación sobre la nota de cobro, la proforma o el AF maestro.
- Módulo de rendiciones (CU-12 es un gate).
- Mantenedor de tipo de contrato (CU-14).
- Tab TAF en plan de cuentas (CU-13).
- Asiento de ajuste y reapertura de periodo (CU-07; 05/11 pisa 27/10 y 03/11).
- Alta libre de AF y alta con OC solo aprobada (CU-08; 05/11).
- Excel como único ingreso de notas (CU-04 es opcional).
- Honorarios 1001/1002/1003 como DTE GoSocket de factura.
- Recepción OC que mueva stock.
- `prisma migrate deploy` a producción / QA local a ciegas (hueco Prisma vigente).

## Dónde el caso choca con el código actual

| | Caso de la sala | Código hoy |
|---|---|---|
| Corte del balance | Día de consulta, 1-ene a ese día | Periodo `YYYY-MM` (fin de mes). `fechaDesde` no filtra |
| Excel notas | Atajo opcional | API sí, UI no (texto “sin carga masiva”) |
| Filtro proveedor OPB | Combo de proveedor | Texto libre factura/emisor |
| Embarcador / Asoex | Solo seleccionable | RUT/nombre tipeables; Asoex en wizard 3 pasos |
| Pago OPB | Tesorería paga la **nota** | Bloquea facturas; la nota no entra a aging/pago |
| Reversa mes cerrado | Editar línea del cierre, sin asiento de ajuste | Sync de líneas sí; copy “reapertura” / `requiereComprobanteAjuste`; periodo **contable** cerrado aún bloquea |
| AF origen | OC AF recepcionada | Gate OC sí; también se ofrecen facturas como origen |
| AF sin factura | Aviso, alta igual | `PENDIENTE` sin aviso C9 |
| TAF | Parametrización AF | Familias sí; panel extra `localStorage` en reportes |
| Honorarios 1003 | Retención 3% | 14,5% y otro nombre |
| 1002 vs notaría | Honorarios sin retención vs gate notaría | El 1002 es “exenta/notarial” y todos los HONOR piden rendición |
| Auditoría AF | Pantalla del módulo, solo jefatura | Solo historial de ficha; insumos/contabilidad con `:read` |
| Gráfico AF | Cuota mensual consolidada | Bruto / acum / neto; sigue el gráfico por ficha |

## Orden de integración propuesto

1. CU-14. Confirmar UI sin tipo de contrato; no reponer tab. Deja limpio contratistas antes de tocar cierre/reversa.
2. CU-01. Verificar (y, si falta, recortar al día) el balance 8 columnas. Independiente.
3. CU-03 + CU-02 juntos en `/compras/notas-cobro`. Una pantalla, dos tipos. Filtro proveedor, beneficiario seleccionable, sin wizard Asoex. Diseño C1-C5-C8.
4. CU-04 sobre el mismo modal (Excel opcional). CU-05 export de detalle.
5. CU-06. Cerrar tesorería: pagar la nota, no las facturas calzadas. Aging de la nota. Esto desbloquea el ciclo OPB/Asoex.
6. CU-09. Verificar agrupado CC + auxiliar RUT (casi cubierto). Fail-closed si FPR sin RUT.
7. CU-07. Sobre el asiento de CU-09: solicitud, dos VºBº, línea sin asiento de ajuste, periodo contable cerrado no reabre.
8. CU-08. Selector solo OC AF recepcionada + aviso sin factura.
9. CU-13. TAF solo en parametrización AF (familia). Quitar duplicado `localStorage`.
10. CU-15. Gráfico de cuota mensual consolidada.
11. CU-11 y CU-12. Separar códigos de honorarios del gate de notaría.
12. CU-10 al final (eventos de reversa y AF ya existen): pantalla AF + permisos `:audit` por módulo.

## Riesgos de flujo

- Tesorería paga la **nota**, no las facturas calzadas. Si el aging sigue listando `RegistroCompra` bloqueadas, se paga al proveedor original. Si la nota no entra a aging, el embarcador/Asoex no se paga.
- FPR auxiliar RUT: sin RUT en el haber del cierre de contratistas, el libro no dice qué factura tiene que llegar (CU-09).
- Bloqueo de pago de facturas calzadas: `bloqueadaNotaCobro` tiene que cubrirse en `createPago`, calce de cartola y aging. Un solo camino suelto reabre el pago doble.
- Reversa + periodo contable cerrado: si se deja el bloqueo actual, el 13/11 se repite (“periodo cerrado”) y no se puede corregir la línea.
- Honorarios vs notaría: unificar 1002 con rendición deja fuera las boletas 1002 reales y carga notaría “por si acaso” (pasivo eterno que Fran descartó).
