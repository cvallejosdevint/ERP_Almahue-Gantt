# Contraste de codigo: pendientes 27/10 (CU-01 a CU-15)

Fecha: 2026-11-17. Fuentes: `casos-de-uso.md` (CU-01 a CU-15), `plan-integracion.md`, `plan-pruebas.md`. Criterio: skill `almahue-criterio-contraste` (flujo de terreno, sin wizard extra, sin cadena de OC fuera de Compras). Diseno: skill `almahue-diseno`. Este archivo contrasta ese plan con el codigo leido ese dia. No propone un parche. El agente que sigue ejecuta las pruebas del comportamiento actual contra esta lectura.

Cortes vigentes (no reabrir): D4 cadena solo OC Compras; D11 cotizacion no es arranque; D16 no venta bajo costo; Emitir solo FACTURA/NC/ND/GUIA; Libro de ventas asigna cuentas al contabilizar. Ningun CU de este paquete pide tocarlos.

Alrededor del 27/10 (migraciones `20261027*` / `20261028*` / `20261029*`):

- `20261027220000_notas_cobro_embarcador_asoex` y `20261027233000_nota_cobro_lineas`: nace `NotaCobro` (tipos `EMBARCADOR` / `GASTO_DIRECTO`, estados `BORRADOR` / `CONTABILIZADA` / `PAGADA` / `ANULADA`), `NotaCobroFactura`, `NotaCobroLinea`, flag `RegistroCompra.bloqueadaNotaCobro`. Antes de esas migraciones el modulo de notas no existia.
- `20261029110000_proforma_estado_reversada`: enum `REVERSADA`. La solicitud de reversa (`SolicitudReversaEdicion`) llega despues (`20261103130000`).
- Activo fijo ya estaba (`20261020220000_modulo_activo_fijo`, cuentas TAF en familia). Balance 8 columnas ya estaba en contabilidad (no hay migracion 27/10 de corte diario). Honorarios `tipoDte` ya venia de `20261014220000`.
- No hay migracion `20261028*` de este paquete. Lo que el 28/10 afina (filtro proveedor, Excel opcional, export detalle) no se ve como schema nuevo.

Un wizard de 3 pasos en Asoex, un Excel obligatorio, una cadena de aprobacion sobre la nota / la proforma / el maestro AF, o pagar las facturas calzadas en vez de la nota, es fallo aunque la API responda 200.

## 1. Veredicto por pieza

| Pieza | Veredicto | CU | Por que |
|---|---|---|---|
| `GET balance-8-columnas?periodo=YYYY-MM`, `getBalance8Columnas` (ocho columnas, `desde` 1-ene, `hasta` = codigo de periodo) | CONSERVAR las ocho columnas y el acumulado 1-ene / apertura | CU-01 | Es el informe pedido. El `hasta` hoy es el mes, no el dia. |
| Inputs UI `fechaDesde` / `fechaHasta` en `Balance8ColumnasPage` (`fechaHasta` recorta a `YYYY-MM`; `fechaDesde` no filtra el API) | CAMBIAR | CU-01 | La sala pide corte diario (1-ene a esa fecha). Un rango libre "desde abril" no se pidio. |
| Export Excel/PDF del balance; C1 `PageHeader` + C2 + C3 | CONSERVAR el objeto; CAMBIAR variante Excel (`secondary`) y fechas en `toolbarExtra` | CU-01 | Diseno: export de pagina `outline`; filtros en `filterBarExtra`. |
| `getLibroDiario` / `getMayor` solo asientos `CONTABILIZADO` (sin origen `REVERSA:`) | CONSERVAR | CU-01 | Lo no centralizado no entra. No inventar el cierre. |
| Enum `TipoNotaCobro` `GASTO_DIRECTO` vs `EMBARCADOR`; `POST …/directa` vs `…/embarcador` | CONSERVAR | CU-02, CU-03 | Separacion de modalidades (~2% Asoex vs 98% OPB). |
| Asiento Asoex `origen: NOTA_COBRO:{id}`, debe gasto / haber proveedores, auxiliar RUT | CONSERVAR el asiento | CU-02 | Es el gasto directo. No mezclar con el calce N facturas. |
| Modal Asoex `WIZARD_STEPS` (3 pasos) + RUT / razon libres | CAMBIAR | CU-02 | Viola criterio operativo: wizard extra y alta libre de texto. 28/10: beneficiario solo seleccionable. |
| Unique `@@unique([empresaId, numero])` | CONSERVAR | CU-03, CU-06 | Evita nota repetida de logistica. |
| `BORRADOR` vs `CONTABILIZADA` (guardar no contabiliza) | CONSERVAR | CU-03 | Logistica arma; contabilizar es segundo acto. Sin cadena OC. |
| `getFacturasElegiblesParaNotaCobro` (search texto, `bloqueadaNotaCobro: false`) | CAMBIAR el filtro | CU-03 | La sala pide combo `proveedorId`. El pinchar se conserva. |
| Modal embarcador: Inputs razon/RUT libres; el DTO exige `proveedorId` y la UI **no lo manda** | CAMBIAR | CU-03 | Solo seleccionable. El POST sin `proveedorId` choca con el DTO. |
| Validacion suma vs monto (tolerancia 1) en UI y `createNotaCobroEmbarcador` | CONSERVAR | CU-03, CU-04 | Si no cuadra, no crea. |
| KPI sueltos (no C2); acciones fila botones "Contabilizar"/"Anular" (no C8) | CAMBIAR diseno | CU-03, CU-05 | Una pantalla, si; no cumple C2/C8. No es wizard OPB. |
| `prevalidar-archivo` / `prevalidar-excel` (`encontradas` / `noEncontradas` / `esValido`) | CONSERVAR el backend | CU-04 | Prevalidacion estricta. |
| Texto UI "Sin carga masiva"; `NotasCobroPage` no llama esas APIs | CAMBIAR | CU-04 | Excel = atajo opcional en el mismo modal, no unico camino ni menu nuevo. El indice "sin Excel" no gana. |
| `DataTable enableExport` del **listado** de notas | CONSERVAR el listado | CU-05 | No acredita el export de **detalle**. |
| Excel/PDF del detalle (`facturasAsociadas`, auxiliares, montos) | CAMBIAR (no existe) | CU-05 | 28/10: "todo siempre PDF y Excel" del detalle. |
| Asiento OPB: debe proveedores originales (auxiliar RUT, nroRef folio) / haber embarcador `tipoRef: NCB` | CONSERVAR | CU-06 | "No le debo al que emitio, sino al que pago". |
| `bloqueadaNotaCobro` + rechazo en `assertDocumentosCalceOperable` y aging `bloqueadaNotaCobro: false` | CONSERVAR el bloqueo | CU-06 | Las facturas calzadas no se pagan. **No basta**. |
| `EstadoNotaCobro.PAGADA`; aging / `createPago` de `NotaCobro` | CAMBIAR | CU-02, CU-06 | El estado existe desde el 27/10. Nadie lo escribe. Tesoreria no arma documento por pagar de la nota. |
| Anular nota (PIN + asiento reverso + desbloqueo) | CONSERVAR como anular; NO USAR COMO PAGO | CU-06 | Desbloquear no es pagar al embarcador. |
| `SolicitudReversaEdicion` + dos VºBº + `reversaAutoTrasAmbosVb` + estado proforma `REVERSADA` | CONSERVAR | CU-07 | Protocolo 27/10. Sin PIN del solicitante (10/11). Sin cadena OC. |
| `syncAsientoTraspasoDesdeProformas` (pisa lineas del asiento de cierre) | CONSERVAR el mecanismo | CU-07 | 05/11: se edita la linea, sin asiento de ajuste nuevo. |
| Copy / enum `APROBADA_REAPERTURA`, `requiereComprobanteAjuste`, texto "comprobante de ajuste" | CAMBIAR | CU-07 | El 05/11 piso el asiento de ajuste. El copy contradice la sala. |
| `assertPeriodoOperable`: periodo **contable** `CERRADO` bloquea aunque haya solicitud (`Contratistas no puede operar ni traspasar`) | CAMBIAR | CU-07 | Hueco 13/11. Mes cerrado = cerrado, pero se corrige la linea. No reabrir el modulo. |
| Accion historial `RECENTRALIZAR_POST_CIERRE` | CAMBIAR si nace asiento nuevo | CU-07 | Reporteria no debe ver par reversa + re-centralizacion. El nombre no acredita el 05/11. |
| `altaActivoDesdeOc` / `crearActivo`: `ordenCompraId` obligatorio; rechazo `sin_oc` / `tipo_distinto` / `no_recepcionada` | CONSERVAR el gate | CU-08 | 05/11: sin alta libre; no al solo aprobar. Recepcion OC no mueve stock (corte). |
| Selector alta AF: `buscarActivoFijoFacturas` (grupo Libro de compras) + OC | CAMBIAR | CU-08 | La sala pide selector de OC tipo AF `RECEPCIONADA`, no lista suelta de facturas. |
| Alta sin factura: `nroFactura = PENDIENTE` sin aviso C9 | CAMBIAR el aviso | CU-08 | El alta puede pasar. La sala pide aviso, no silencio. |
| Cierre contratistas: debe agrupado por `centroCostoId`; haber por contratista con `auxiliar: normalizeRut(rut)` | CONSERVAR el agrupado | CU-09 | No una linea por proforma ni por labor. |
| Fail-closed si `normalizeRut` deja `''` | CAMBIAR (hueco) | CU-09 | Sin RUT el libro no dice que factura tiene que llegar. |
| `/contratistas/auditoria` + `contratistas:audit` | CONSERVAR | CU-10 | Jefatura de area, no `admin:*`. |
| `GET insumos/auditoria` con `insumos:read`; `GET contabilidad/auditoria` sin `:audit` (handler sin permiso de lectura acotado) | CAMBIAR | CU-10 | Cualquier lector del modulo ve auditoria. MJ: no nota de administrador; jefatura solo la suya. |
| Catalogo AF sin pantalla Auditoria; solo `ActivoFijoHistorialPanel` en la ficha | CAMBIAR | CU-10 | Historial de un bien no es auditoria del modulo. |
| Combo honorarios 1001/1002/1003 en `RegistroBoletaHonorariosModal`; `createRegistro` `tipoDte: HONORARIOS`; `no_emite` | CONSERVAR los tres codigos y no emitir SII | CU-11 | No es GoSocket factura. No tocar Emitir. |
| Labels/tasas: 1001 14,5%; 1002 "exenta / notarial"; 1003 "prestacion de terceros" 14,5% | CAMBIAR | CU-11 | 1002 = BH sin retencion; 1003 = retencion 3% prestamo solidario. |
| `altaBoletaHonorarios` exige rendicion a **cualquier** HONOR; gate extra `tipoDteSii === '1002'` | CAMBIAR | CU-11, CU-12 | Une honorarios con notaria. 1001/1003 no piden rendicion. |
| Gate rendicion (`numeroRendicion` + comprobante) | CONSERVAR el fail-closed **solo** para notaria/exenta | CU-12 | Fran: sin rendicion no se carga (pasivo eterno). Sin CRUD de rendiciones. |
| Familia AF: `cuentaActivoId` / `cuentaDepAcumId` / `cuentaGastoDepId`; asiento de depreciacion las usa; plan de cuentas sin tab TAF | CONSERVAR | CU-13 | 05/11: parametrizacion AF, no tab. |
| `ParametrizacionCuentasCierrePanel` en reportes (`localStorage` `erp-af-cuentas-cierre-default`) | CAMBIAR | CU-13 | Segunda fuente. Puede rellenar familias vacias. |
| `parseTab`: `tab=tipos` > labores; `useTipoContratoOperativoId` default interno; API `tipos-contrato-contratista` sigue | CONSERVAR el omitir tab y el default interno | CU-14 | No reponer mantenedor. No borrar Prisma en este paquete. |
| Label `TIPO_CONTRATO: 'Tipo de contrato'` en `RegistroCompraContabilizarModal`; `tipoContratoId` en proformas | CAMBIAR restos de UI | CU-14 | El operador no debe ver ni elegir tipo de contrato. |
| Ubicacion grafico en `/activo-fijo/reportes` + C2; tooltip Recharts | CONSERVAR ubicacion | CU-15 | No un wizard. |
| Series barras bruto / dep. acumulada / valor libro; `depreciacionMensual` calculada y **no** pintada; toggle categoria; mini grafico por ficha (`ActivoFijoHistorialPanel` / `serieSim`) | CAMBIAR | CU-15 | La sala pide cuota mensual consolidada (salto al entrar un bien), no grafico plano por activo. |

## 2. Que se conserva del trabajo del 27/10

Se conserva el **objeto** notas de cobro (dos tipos, unique de numero, borrador vs contabilizar, asiento OPB y asiento Asoex, bloqueo de facturas calzadas) y el **informe** de 8 columnas. No se conserva el wizard Asoex, el beneficiario tipeable, ni el hueco de tesoreria.

- Listado `/compras/notas-cobro` con badges embarcador vs Asoex, click fila = detalle, unique de numero.
- Calce por checks sobre facturas del libro (camino principal de pinchar).
- Compensacion OPB en el asiento `NOTA_COBRO:{id}` y flag `bloqueadaNotaCobro`.
- Gate AF: el maestro no nace sin OC tipo `ACTIVO_FIJO` `RECEPCIONADA`.
- Cuentas TAF en la familia (catalogo AF), no en un tab del plan de cuentas.
- Protocolo de reversa: solicitud + dos VºBº + estado `REVERSADA` + sync de lineas del cierre.
- Tab de tipo de contrato redirigido a labores.
- Tres codigos 1001/1002/1003 seleccionables (los labels y el gate no).

Mostrar el combo 1001/1002/1003 o el CSV del listado de notas no acredita CU-11 ni CU-05.

## 3. Que hay que cambiar

Sin sobre-ingenieria: una pantalla de notas, un modal denso, Excel opcional, tesoreria paga la **nota**, corte diario del balance, selector de OC AF, cuota mensual en el grafico, honorarios separados de notaria.

- CU-01. `fechaHasta` (un corte) llega al backend y recorta movimientos a ese dia. No usar `fechaDesde` como rango libre.
- CU-02 / CU-03. Quitar wizard Asoex. Beneficiario / embarcador = `SearchableSelect` del maestro. Filtro de elegibles por `proveedorId`.
- CU-04. Control de archivo `outline` en el mismo modal OPB. Si `esValido`, rellena checks. Si no, C9 y no crea.
- CU-05. Excel y PDF del detalle en la ficha (`outline`); PDF de documento en `RowActions` (icono distinto al lapiz).
- CU-06 / pago de CU-02. Aging y calce de pago de la nota contabilizada. Al pagar, `PAGADA`. Las facturas siguen bloqueadas. No asiento `PAGO:{id}` (ciclo tesoreria 21/08).
- CU-07. Copy sin "reabrir" / sin comprobante de ajuste. Periodo contable cerrado: corregir la linea, no reabrir. No asiento nuevo de ajuste.
- CU-08. Selector solo OC AF recepcionadas. Aviso C9 si no hay factura. No reponer alta libre (05/11 pisa 27/10 [28:22]).
- CU-09. Fail-closed si FPR sin RUT. No una linea de gasto por labor.
- CU-10. Pantalla `/activo-fijo/auditoria`. Permiso `*:audit` por modulo, sin `admin:*`. Insumos y contabilidad no se abren con solo `:read`.
- CU-11 / CU-12. Labels y tasas reales. Rendicion solo notaria/exenta, no pegada al 1002 de honorarios. Sin modulo de rendiciones.
- CU-13. Una sola fuente TAF (familia / parametrizacion AF). Quitar o alinear el panel `localStorage`.
- CU-14. Quitar etiquetas "Tipo de contrato" al operador. Default interno se queda.
- CU-15. Serie principal = suma de cuotas del mes. Sacar el grafico plano de la ficha como vista unica.

No agregar cadena de aprobacion a la nota, a la proforma ni al maestro AF (D4). No wizard de carga obligatorio. No tab TAF en plan de cuentas.

## 4. Pruebas de hoy

Siguen validas para lo que dicen. No cubren corte diario, tesoreria de la nota, ni 1003 al 3%.

| Prueba | Veredicto | Que cubre | Que no cubre |
|---|---|---|---|
| `contabilidad.service.spec.ts` `getBalance8Columnas` | CONSERVAR | Ocho columnas y totales con `periodo` mes. | Corte al dia 15. `fechaHasta` del front. |
| Specs de `altaBoletaHonorarios` (`reglas-sala.spec.ts`) | CONSERVAR como regla **hoy** | HONOR sin rendidor = `sin_rendidor`; emitir = `no_emite`. | El caso de sala: 1001/1003 **sin** rendicion. Un pase de este spec no es P-20. |
| `contratistas.service.spec.ts` cierre MO por CC | CONSERVAR | Debe agrupado por centro de costo. | Fail-closed RUT vacio. |
| Specs de `altaActivoDesdeOc` | CONSERVAR el gate | Rechazo sin OC / tipo distinto / no recepcionada. | Selector de facturas en UI; aviso C9. |

No hay spec de `contabilizarNotaCobro` que escriba `PAGADA` ni de aging de `NotaCobro`. El prevalidar Excel no tiene UI de pagina.

## 5. Hechos del codigo que el ejecutor no debe tomar por pase

- Cuadratura del balance al ultimo dia del mes con las ocho columnas visibles.
- `fechaDesde` / `fechaHasta` pintados en la UI.
- CSV/Excel del **listado** de notas (`enableExport`).
- Texto "Sin carga masiva" o 200 de `prevalidar-excel` en Postman.
- Wizard de 3 pasos que deja un `GASTO_DIRECTO` con RUT tipeado.
- `bloqueadaNotaCobro` sin la nota en aging: el embarcador/Asoex queda sin que pagar.
- Copy "Autorizada · En edicion" / `APROBADA_REAPERTURA` / "comprobante de ajuste".
- `nroFactura = PENDIENTE` sin C9.
- Combo 1001/1002/1003 con 1003 al 14,5% o 1002 "notarial".
- Historial de un activo como si fuera auditoria del modulo AF.
- Tab de tipos redirigido si el modal de contabilizar sigue diciendo "Tipo de contrato".
- Grafico consolidado de valor libro / acumulada.

## 6. P-01 a P-25: sala frente al codigo de hoy

"Cumple" solo si el comportamiento actual es el de la columna esperada de `plan-pruebas.md`.

| ID | CU | Esperado de la sala | Comportamiento actual | Juicio | Archivo y funcion |
|---|---|---|---|---|---|
| P-01 | CU-01 | Balance 1-ene > dia de corte, ocho columnas, cuadrado. Un asiento del dia siguiente no entra. | `GET balance-8-columnas?periodo=YYYY-MM`. `hasta` = codigo de periodo. `fechaHasta` se recorta a `YYYY-MM`. Excel de pagina `secondary`. Fechas en `toolbarExtra`. | no cumple | `contabilidad.service.ts`: `getBalance8Columnas`. `Balance8ColumnasPage.tsx`. Controller query solo `periodo`. |
| P-02 | CU-01 | Lo no centralizado no aparece. | `getLibroDiario` filtra asientos no `CONTABILIZADO`. Conservar exclusion. El corte sigue siendo fin de mes. | parcial | `contabilidad.service.ts`: `getLibroDiario`, `asientosParaReporte` |
| P-03 | CU-02 | Asoex `GASTO_DIRECTO`, asiento gasto / proveedor, sin facturas, un modal sin wizard. | Tipo y asiento separados. Modal `WIZARD_STEPS` 3 pasos. RUT/razon libres. Nota no entra a tesoreria. | no cumple | `notas-cobro.service.ts`: `createNotaCobroDirecta`, `contabilizarNotaCobro`. `NotasCobroPage.tsx`: `CrearNotaDirectaModal` |
| P-04 | CU-02 | Beneficiario solo seleccionable. Tesoreria paga la nota. `PAGADA`. | `SearchableSelect` opcional + inputs libres. `CreateNotaCobroDirectaDto.proveedorId` opcional. Sin `documentoAging` de `NotaCobro`. | no cumple | DTO directa. Tesoreria aging solo `RegistroCompra` / DTE venta. |
| P-05 | CU-03 | Filtro proveedor maestro; pinchar; embarcador seleccionable; borrador. | Search "factura o emisor". Embarcador tipeable. UI no manda `proveedorId` (DTO lo exige). Checks y suma si. KPI no C2. Acciones sueltas. | no cumple | `getFacturasElegiblesParaNotaCobro`. `CrearNotaEmbarcadorModal` |
| P-06 | CU-03 | Suma distinta: no crea / no contabiliza. Facturas siguen pagables. | Tolerancia 1 en UI y servicio. Conservar el rechazo por monto. | parcial | `createNotaCobroEmbarcador` (validar que el rechazo sea por monto) |
| P-07 | CU-04 | Excel atajo en el mismo modal; 10 facturas se pinchan. | Pinchar existe. API prevalidar **sin UI**. Texto "Sin carga masiva". | no cumple | `notas-cobro.controller.ts`: `prevalidar-archivo`. `NotasCobroPage.tsx` |
| P-08 | CU-04 | Planilla mala: `noEncontradas`, no crea, C9. | El servicio arma `esValido`. La UI no llama. | no cumple | `prevalidarExcel` |
| P-09 | CU-05 | Excel y PDF del detalle (facturas, RUT, montos). | `GET :id` trae `facturasAsociadas`. Solo `enableExport` de listado. | no cumple | `NotasCobroPage.tsx` detalle; `getNotaCobroById` |
| P-10 | CU-06 | Asiento debe proveedores originales / haber embarcador. Sin cadena OC. | Ese asiento ya se arma al contabilizar embarcador. Conservar. | cumple | `contabilizarNotaCobro` rama `EMBARCADOR` |
| P-11 | CU-06 | Tesoreria paga la **nota**. Facturas no pagables. | Bloqueo de facturas si. Nota no es aging. `PAGADA` no se escribe. | no cumple | `tesoreria.service.ts`: `assertDocumentosCalceOperable`, rebuild aging. `EstadoNotaCobro` |
| P-12 | CU-06 | Numero repetido rechaza. | Unique empresa+numero en create embarcador y directa. | cumple | `createNotaCobroEmbarcador`, `createNotaCobroDirecta` |
| P-13 | CU-07 | Solicitud + dos VºBº; proforma `REVERSADA`; sin PIN solicitante. | Protocolo y `reversaAutoTrasAmbosVb` existen. Copy `APROBADA_REAPERTURA` / ajuste. | parcial | `solicitud-reversa-edicion.service.ts`. `ProformaReversaProtocoloPanel.tsx` |
| P-14 | CU-07 | Periodo cerrado: linea del mismo asiento; sin reabrir; sin asiento ajuste. | Sync de lineas si. Periodo **contable** cerrado bloquea (`assertPeriodoOperable`). Flag `requiereComprobanteAjuste`. Historial `RECENTRALIZAR_POST_CIERRE`. | no cumple | `contratistas.service.ts`: `assertPeriodoOperable`. `syncAsientoTraspasoDesdeProformas` |
| P-15 | CU-08 | Alta solo OC AF `RECEPCIONADA`. | Gate backend si. Selector mezcla facturas (`buscarActivoFijoFacturas`) y OC. | no cumple | `activo-fijo.service.ts`: `crearActivo`. `AltaActivoFijoDialog.tsx` |
| P-16 | CU-08 | Sin alta libre; OC solo aprobada rechaza; aviso C9 si no hay factura. | `ordenCompraId` obligatorio. `PENDIENTE` sin C9. | no cumple | `altaActivoDesdeOc`. Dialog alta |
| P-17 | CU-09 | Debe: una linea por CC. No por proforma ni por labor. | Agrupado por `centroCostoId`. Conservar. | cumple | `contratistas.service.ts` cierre ~5739 |
| P-18 | CU-09 | Haber FPR con auxiliar RUT; vacio no pasa. | Escribe `normalizeRut`. No hay fail-closed si queda `''`. | parcial | mismas lineas haber del cierre |
| P-19 | CU-10 | Auditoria por modulo; jefatura solo la suya; AF tiene listado. | Contratistas `:audit` si. Insumos `:read`. Contabilidad handler sin `:audit`. AF: ficha, sin ruta de modulo (catalogo sin pantalla Auditoria). | no cumple | controllers auditoria; `pantallas-permisos.ts`; `ActivoFijoHistorialPanel` |
| P-20 | CU-11 | 1001 con retencion; 1002 sin retencion; 1003 al 3%. | Combo tres codigos. 1003 al 14,5% "terceros". `altaBoletaHonorarios` pide rendicion a todo HONOR. | no cumple | `RegistroBoletaHonorariosModal.tsx`. `compras.service.ts` `createRegistro` |
| P-21 | CU-12 | Notaria/exenta solo con rendicion, misma ficha, sin CRUD. | Gate pegado a 1002. 1001 tambien choca con rendicion generica. | no cumple | `altaBoletaHonorarios`; `tipoDteSii === '1002'` |
| P-22 | CU-11/12 | 1002 honorarios **sin** rendicion; notaria sigue P-21. | 1002 = "regla notarial". | no cumple | mismo modal y `createRegistro` |
| P-23 | CU-13 | Tres cuentas en parametrizacion AF; no tab plan; una fuente. | Familia si. Plan sin tab TAF. Panel `localStorage` en reportes duplica. | parcial | `ParametrizacionActivoFijoPage.tsx`. `ParametrizacionCuentasCierrePanel` |
| P-24 | CU-14 | Operador no ve tipo de contrato. | Tab omitido. Default interno. Label "Tipo de contrato" en contabilizar compra. `tipoContratoId` en proformas. | parcial | `ParametrizacionContratistasPage.parseTab`. `RegistroCompraContabilizarModal` |
| P-25 | CU-15 | Grafico cuota mensual consolidada; no por ficha. | Barras bruto / acum / neto. `depreciacionMensual` no es serie. Mini grafico por ficha. Toggle categoria. | no cumple | `ActivoFijoPages.tsx` grafico. `AltaActivoFijoDialog` `serieSim` |

## 7. Criterio operativo (skill contraste)

| Riesgo de la IA | Que haria mal | Dictamen |
|---|---|---|
| Wizard Asoex de 3 pasos | Mas friccion para un gasto del 2% | CAMBIAR: un modal C4/C5. |
| Excel como unico camino | Niega el pinchar que el cliente prefiere | CAMBIAR: atajo opcional. |
| Cadena de OC sobre la nota / AF maestro / reversa | Simetria teorica Compras-Ventas / aprobaciones | No reabrir D4. |
| Asiento de ajuste + reabrir mes | "Mayor lindo" vs linea | 05/11 gana. |
| Alta AF sin OC o por factura suelta | Canal 2 que el equipo ofrecio el 27/10 | 05/11 lo descarto. |
| Unificar 1002 con notaria | Gate de rendicion sobre BH reales | Separar CU-11 y CU-12. |
| Mega-modulo de auditoria o `admin:*` para ver | Poderes extra | Historial **dentro** de cada modulo, permiso `:audit`. |
| Grafico por activo (plano) | Literal "lineal" leido como ficha | Consolidado mensual de cuotas. |
| Tab TAF en plan de cuentas | "Pestanita" del 27/10 | 05/11: arriba en AF, no tab. |

Diseno (no es P-26 aparte): wizard Asoex, acciones sueltas en notas, Excel `secondary` en balance, KPI de notas sin C2, C9 ausente en AF sin factura. El pase de negocio no perdona el wizard si la sala pidio una pantalla.

## 8. Orden de lectura para quien ejecute

1. P-24. UI sin tipo de contrato. No reponer tab.
2. P-01 y P-02. Anotar `hasta` del JSON. Fin de mes = fallo de P-01.
3. P-05, P-06, P-03, P-04. Pinchar + filtro; no calza; Asoex; beneficiario. Wizard 3 pasos = fallo P-03.
4. P-07, P-08, P-09. Excel opcional y detalle. CSV de listado no acredita P-09.
5. P-10, P-11, P-12. Asiento OPB (P-10 puede pasar). Sin P-11 el ciclo no cierra.
6. P-17 y P-18. Cierre CC + RUT.
7. P-13 y P-14. Copy "reabrir"/ajuste o periodo contable bloqueando = fallo P-14.
8. P-15 y P-16. Selector de facturas o silencio `PENDIENTE` = fallo.
9. P-23 y P-25. `localStorage` no acredita TAF. Barras de valor libro no acreditan P-25.
10. P-20, P-21, P-22. 1003 al 14,5% o 1002 con rendicion = fallo.
11. P-19 al final. Historial de ficha AF no acredita.

## 9. Tabla final CU vs informe

| #informe | CU | CONSERVAR/CAMBIAR | Motivo corto |
|---|---|---|---|
| #13 | CU-01 | CAMBIAR | Ocho columnas si; corte es fin de mes, no el dia. |
| #14 | CU-02 | CAMBIAR | Tipo y asiento Asoex si; wizard, RUT libre, nota no se paga. |
| #15 | CU-03 | CAMBIAR | Pinchar y unique si; falta filtro proveedor y embarcador solo maestro. |
| #15 | CU-04 | CAMBIAR | API Excel sin boton; texto "sin carga masiva". |
| #15 | CU-05 | CAMBIAR | Export de listado no es detalle Excel/PDF. |
| #18 | CU-06 | CAMBIAR | Asiento OPB y bloqueo si; tesoreria no paga la nota (`PAGADA` muerto). |
| #16 | CU-07 | CAMBIAR | Protocolo y sync de linea si; copy reapertura/ajuste; periodo contable bloquea. |
| #17 | CU-08 | CAMBIAR | Gate OC recepcionada si; selector mezcla facturas; sin aviso C9. |
| #19 | CU-09 | CONSERVAR | Gasto por CC y FPR con RUT ya salen; solo hueco RUT vacio. |
| #20 | CU-10 | CAMBIAR | Contratistas `:audit` si; insumos/conta con `:read`; AF sin pantalla de modulo. |
| #21 | CU-11 | CAMBIAR | Tres codigos si; tasas/labels y rendicion generica no son la sala. |
| #22 | CU-12 | CAMBIAR | Gate rendicion pegado al 1002, no a notaria aparte. |
| #23 | CU-13 | CAMBIAR | TAF en familia y sin tab plan si; panel `localStorage` duplica. |
| #24 | CU-14 | CAMBIAR | Tab omitido; resto de etiqueta "Tipo de contrato" al operador. |
| #25 | CU-15 | CAMBIAR | Grafico en reportes si; serie = bruto/acum/neto, no cuota mensual; sigue ficha. |
