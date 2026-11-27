# Resultados de pruebas: pendientes 27/10 (CU-01 a CU-15)

Fecha: 2026-11-17. Lectura: `plan-pruebas.md` (P-01 a P-25), `contraste-codigo.md`, `casos-de-uso.md`.

Empresa: ALMAHUE EXPORT SPA (`EMP-EXPORT`). Usuario: `admin@almahue.local`. Front `http://localhost:5174` (200). API `http://localhost:3001/api/v1` health `db=ok`.

No se emitio DTE, no se llamo al SII, no se toco billing-gateway, no se corrio `prisma migrate deploy`, no se toco produccion. Quedo un borrador de nota `P12-QA-1711` (id `cmwl7hswl000zz8ty8jmrlh9b`, estado `BORRADOR`, sin asiento) para probar el unique.

El veredicto es contra la columna "Resultado esperado (sala)". Un 200, un wizard que guarda o un Excel de listado no acreditan el caso.

## 1. Comandos

### 1.1. Stack

```
GET http://localhost:3001/api/v1/health
GET http://localhost:5174
POST http://localhost:3001/api/v1/auth/login  { admin@almahue.local }
```

Health: `{"status":"ok","db":"ok"}`. Front 200. Login: empresa `ALMAHUE EXPORT SPA`, `empresaId=EMP-EXPORT`. Header `X-Empresa-Id: EMP-EXPORT` en todas las llamadas.

No hay plugin Playwright en esta sesion. Las pantallas se leyeron en el front (`erp_front`) y se contrastaron con GET/POST reales. Eso no es BLOQUEADO: el stack respondio.

### 1.2. Llamadas de esta corrida

| ID | Metodo | Resultado vivo |
|---|---|---|
| P-01 | `GET balance-8-columnas?periodo=2026-11` | 200. `desde=2026-01-01`, `hasta=2026-11` (codigo de mes, no dia 15). |
| P-01 extra | `GET ...?periodo=2026-11&fechaHasta=2026-11-15` | El controller solo acepta `periodo`. El query extra no recorta. |
| P-02 | `GET libro-diario?periodo=2026-11` | 200. `asientos=0`, `cuadrado=true`. El mayor/balance del anio sigue leyendo solo `CONTABILIZADO` sin origen `REVERSA:`. |
| P-05 | `GET compras/notas-cobro/facturas-elegibles` | 200. Lista de `RegistroCompra` con search de texto; sin query `proveedorId`. |
| P-06 | `POST compras/notas-cobro/embarcador` monto 1.000.000 vs factura 100.000 | 400: `El monto total (1000000) no coincide con la suma de las facturas (100000)`. No nacio documento. |
| P-08 | `POST compras/notas-cobro/prevalidar-excel` folio `FOLIO-INEXISTENTE-QA` | 201 `esValido=false`, `noEncontradas[0].motivo=Factura no existe en el Libro de Compras`. La UI de `NotasCobroPage` no llama este endpoint. |
| P-09 | `GET compras/notas-cobro/:id` de `P12-QA-1711` | 200 con `facturasAsociadas`. Sin boton Excel/PDF de ese detalle. |
| P-11 | `GET documentos-aging` | 200. 11 filas (`POR_PAGAR=10`, `POR_COBRAR=1`). Claves: `registroCompraId`, sin `notaCobroId`. |
| P-12 | `POST embarcador` numero `P12-QA-1711` y el mismo otra vez | 201 `BORRADOR` y luego 400 `Ya existe una Nota de Cobro con el numero P12-QA-1711 en esta empresa`. |
| P-16 | `POST activo-fijo/activos` sin OC valida | 400: `El activo fijo solo se crea desde una orden de compra de activo fijo ya recepcionada.` |
| P-19 | `GET activo-fijo/auditoria` | 404. `GET insumos/auditoria` 200 con `insumos:read`. `GET contabilidad/auditoria` 200 (handler sin `:audit`). `GET contratistas/auditoria` 200. |
| P-20 / P-21 / P-22 | `POST registros-compra` `tipoDte=HONORARIOS` 1001, 1003 y 1002 sin rendicion | 400 los tres: `La boleta de honorarios se registra cuando alguien la rindio.` |
| P-23 | `GET activo-fijo/familias` | 200. Familia "Maquinarias y equipos": `cuentaActivoId/cuentaDepAcumId/cuentaGastoDepId` = null. |
| P-25 | `GET activo-fijo/traspaso?periodoYm=2026-11` | 200. `total=1944` (cuotas 833+1111). El grafico de reportes no usa esa serie como barra principal. |

Listado de notas al cierre: solo `P12-QA-1711` `BORRADOR`. No se contabilizo esa nota. No se pago nada.

## 2. P-01 a P-25

### P-01. Corte diario del balance de 8 columnas (CU-01)

- URL: `/contabilidad/balance-8-columnas`. Usuario admin. Sin billing/SII.
- Sala: acumulado 1-ene > dia pedido (ej. 15/11); un asiento del 16/11 no entra; ocho columnas cuadradas.
- Hoy: `GET balance-8-columnas?periodo=2026-11` devolvio `hasta: "2026-11"`. En UI, `fechaHasta` se recorta con `fechaHasta.slice(0, 7)` y el API no tiene query de dia. Excel de pagina `variant="secondary"`. Las ocho columnas (`sumasDebe` … `resultadoAcreedor`) si salen; eso no acredita el corte diario.
- Diseno: `PageHeader` si; export Excel `secondary` (la sala pide `outline`); filtros de fecha en toolbar, no `filterBarExtra`.
- **FALLA.** El `hasta` es fin de mes.

### P-02. Lo no centralizado no entra al balance (CU-01)

- Sala: movimientos de un modulo sin centralizar no aparecen.
- Hoy: `asientosParaReporte` deja solo `CONTABILIZADO` y descarta origen `REVERSA:`. `GET libro-diario?periodo=2026-11` vino vacio (`asientos=0`). El corte sigue siendo de mes (eso es P-01); este P pide exclusion, no el dia.
- **PASA.** La exclusion de lo no centralizado esta en el API.

### P-03. Nota Asoex / gasto directo, sin lista de facturas (CU-02)

- URL: `/compras/notas-cobro`.
- Sala: `GASTO_DIRECTO`, asiento debe gasto / haber Asoex, sin facturas, un modal sin wizard.
- Hoy: tipo y `POST …/directa` separados de embarcador (conservar). Modal `CrearNotaDirectaModal` con `WIZARD_STEPS` de 3 pasos. Inputs libres de razon social y RUT (`proveedorId` opcional). Tesoreria no ve la nota (P-04/P-11).
- Diseno: wizard extra = fallo de sala aunque el POST de 200 existiera.
- **FALLA.**

### P-04. Beneficiario solo seleccionable; tesoreria paga la nota Asoex (CU-02)

- Sala: `SearchableSelect` del maestro; aging de la nota; al pagar, `PAGADA`.
- Hoy: hay `SearchableSelect` **opcional** mas inputs libres. DTO `proveedorId?` + `proveedorNombre` / `proveedorRut` obligatorios. `GET documentos-aging` no trae `NotaCobro`. `EstadoNotaCobro.PAGADA` solo se lee para impedir anular; nadie lo escribe.
- **FALLA.**

### P-05. Calce pinchando facturas, con filtro de proveedor (CU-03)

- Sala: combo `proveedorId`; embarcador solo seleccionable; pinchar; guardar `BORRADOR`.
- Hoy: pinchar y suma si (conservar). Filtro UI: placeholder "Filtrar por factura o emisor...". Embarcador: `Input` razon + RUT. `createNotaCobroEmbarcador` del front **no manda** `proveedorId` (el DTO lo exige: el POST de UI choca). KPI sueltos, botones Contabilizar/Anular sueltos (no `RowActions`).
- **FALLA.** El pinchar no acredita el filtro ni el embarcador maestro.

### P-06. Suma que no calza: no crea / no contabiliza (CU-03)

- Entrada viva: numero `P06-QA-1711-A`, monto 1.000.000, factura 64 por 100.000.
- Sala: no nace `CONTABILIZADA`; si hay borrador, no se contabiliza.
- Hoy: 400 por monto. UI tambien corta con tolerancia 1 antes del POST. El create de embarcador no pone `bloqueadaNotaCobro` (eso es al contabilizar), asi que un intento fallido no deja facturas bloqueadas.
- **PASA.** El rechazo es por monto, no por otro error.

### P-07. Excel opcional; el camino corto sigue siendo pinchar (CU-04)

- Sala: pinchar basta; archivo `outline` en el mismo modal.
- Hoy: pinchar existe. Texto "Calce 1 a 1: marque cada factura del Libro de Compras. Sin carga masiva." `NotasCobroPage` no llama `prevalidar-archivo` / `prevalidar-excel`.
- **FALLA.** El texto "sin carga masiva" y la API en Postman no acreditan el atajo.

### P-08. Excel con factura inexistente o suma distinta: rechazo (CU-04)

- Entrada viva: folio `FOLIO-INEXISTENTE-QA`.
- Sala: ver `noEncontradas`, no crear, aviso C9.
- Hoy: el servicio arma `esValido` / `noEncontradas` (201 en esta corrida). La UI no sube archivo ni muestra C9.
- **FALLA.** Un 201 de prevalidar sin pantalla no es el caso.

### P-09. Export Excel y PDF del detalle de la nota (CU-05)

- Sala: Excel y PDF del **detalle** (facturas, RUT, montos).
- Hoy: `GET :id` trae `facturasAsociadas` (visto en `P12-QA-1711`). Listado: `DataTable enableExport` CSV/Excel. Sin boton `outline` de detalle ni PDF en `RowActions`.
- **FALLA.** El Excel del listado no acredita.

### P-10. Asiento OPB: debe proveedores originales / haber embarcador (CU-06)

- Sala: debe cuenta proveedores, auxiliar RUT emisor, nroRef folio; haber mismo, auxiliar embarcador, `tipoRef: NCB`. Sin cadena OC.
- Hoy: `contabilizarNotaCobro` rama `EMBARCADOR` arma exactamente eso y `origen: NOTA_COBRO:{id}`. Esta corrida no contabilizo `P12-QA-1711` (se dejo `BORRADOR` a proposito). Sin bandeja OC.
- **PASA.** El asiento pedido ya esta en el servicio. No se uso el asiento de anular.

### P-11. Tesoreria paga la nota; las facturas calzadas no se pagan (CU-06)

- Sala: facturas bloqueadas; la **nota** sale en aging; al pagar, `PAGADA`.
- Hoy: `assertDocumentosCalceOperable` rechaza `bloqueadaNotaCobro`. `syncDocumentosAging` toma `registroCompra` con `bloqueadaNotaCobro: false`. Aging vivo: 11 documentos, todos con `registroCompraId` o venta; cero notas. `PAGADA` no se escribe en `notas-cobro.service.ts`.
- **FALLA.** Bloquear facturas sin nota pagable deja al embarcador sin que pagar.

### P-12. Numero de nota repetido: no duplica (CU-06)

- Entrada viva: segundo POST con `P12-QA-1711`.
- Sala: unique `empresaId` + `numero`.
- Hoy: 400 `Ya existe una Nota de Cobro con el numero P12-QA-1711 en esta empresa`. El unique corre antes de bloquear facturas.
- **PASA.**

### P-13. Solicitud de reversa, dos VºBº, proforma reversada (CU-07)

- Sala: solicitud + dos VºBº, sin PIN del solicitante; proforma `REVERSADA`; copy que no hable de reabrir.
- Hoy: `SolicitudReversaEdicion`, `reversaAutoTrasAmbosVb()`, estado `REVERSADA` y auditoria viva de Clara/Bruno sobre `PF-MAY26-A1886`. Copy y estados `APROBADA_REAPERTURA`, `requiereComprobanteAjuste`. Auditoria: "reapertura autorizada".
- **FALLA.** El protocolo existe; el copy de reapertura contradice la sala.

### P-14. Periodo cerrado: se corrige la linea, sin asiento de ajuste ni reabrir (CU-07)

- Sala: mes cerrado = cerrado; se edita la linea del mismo asiento de cierre; sin reabrir; sin comprobante de ajuste.
- Hoy: `syncAsientoTraspasoDesdeProformas` pisa lineas (conservar mecanismo). `assertPeriodoOperable`: si el periodo **contable** esta `CERRADO`, `ConflictException` "El período contable … está cerrado; Contratistas no puede operar ni traspasar". Flag `requiereComprobanteAjuste`.
- **FALLA.** El hueco del 13/11 sigue: no se corrige la linea con el periodo contable cerrado.

### P-15. Alta de AF solo desde OC tipo AF recepcionada (CU-08)

- URL: `/activo-fijo/maestro`.
- Sala: selector **solo** OC tipo AF `RECEPCIONADA`.
- Hoy: `crearActivo` + `altaActivoDesdeOc` rechazan `sin_oc` / `tipo_distinto` / `no_recepcionada` (POST con `OC-NO-EXISTE` = 400). Selector: `buscarActivoFijoFacturas` (`GET activo-fijo/facturas` vivo, `origen: COMPRAS`) **mas** OC.
- **FALLA.** El gate backend no acredita el selector de facturas.

### P-16. Sin alta libre; OC solo aprobada rechaza; aviso C9 si no hay factura (CU-08)

- Sala: sin canal 2; OC solo `APROBADO` no crea; alta sin factura **pasa con aviso C9**.
- Hoy: `ordenCompraId` obligatorio en DTO. Alta sin OC valida = 400. `nroFactura = PENDIENTE` si no hay factura. No hay `PageAviso` C9 (mensaje + boton misma fila) para "la factura puede tardarse".
- **FALLA.** Ver `PENDIENTE` no es el aviso.

### P-17. Cierre contratistas: gasto agrupado por centro de costo (CU-09)

- Sala: si hay dos CC, dos lineas de debe. No una por proforma ni por labor.
- Hoy: `contratistas.service.ts` ~5739 `GROUP BY centroCostoId`, glosa `MO contratista · {CC}`. Haber por contratista. No se cerro un mes en esta corrida (evita mutar periodos). Tesoreria no paga este asiento (provision FPR).
- **PASA.**

### P-18. Facturas por recibir con auxiliar RUT (CU-09)

- Sala: haber FPR con `auxiliar` RUT; vacio no pasa.
- Hoy: `auxiliar: normalizeRut(gc.rut)`. `normalizeRut` solo saca puntos/guion; si el RUT queda `''` el cierre igual arma la linea. No hay fail-closed.
- **FALLA.** Ver razon social en la glosa sin RUT no acredita.

### P-19. Auditoria por modulo; la jefatura ve solo el suyo (CU-10)

- Sala: cada modulo con `:audit`; AF tiene listado; ver no escribe; no `admin:*` para mirar.
- Hoy:
  - Contratistas: `/contratistas/auditoria` + `contratistas:audit` (conservar).
  - Insumos: `GET insumos/auditoria` con `insumos:read` (200 en esta sesion admin).
  - Contabilidad: `GET contabilidad/auditoria` **sin** `@RequirePermissions('contabilidad:audit')`.
  - AF: `GET activo-fijo/auditoria` 404. No hay ruta en `App.tsx`. Solo historial de ficha.
- **FALLA.** El historial de un activo no es auditoria del modulo.

### P-20. Boletas de honorarios 1001, 1002 y 1003 (CU-11)

- URL: modal honorarios (libro de compras). `no_emite`. No GoSocket.
- Sala: 1001 con retencion; 1002 electronica exenta / sin retencion; 1003 retencion **3%** prestamo solidario. 1001 y 1003 **no** exigen rendicion de notaria.
- Hoy: combo tres codigos. Labels: 1001 14,5%; 1002 "Exenta / Notarial"; 1003 "Prestacion de Servicios de Terceros" **14,5%**. `POST registros-compra` 1001 y 1003 sin rendicion = 400 `La boleta de honorarios se registra cuando alguien la rindio.`
- **FALLA.** Tres numeros en el combo no acreditan tasas ni el gate.

### P-21. Notaria / exenta solo con rendicion (CU-12)

- Sala: fail-closed **solo** para el gasto legal chico, misma ficha, sin CRUD de rendiciones.
- Hoy: gate pegado a HONOR (todos) y extra `tipoDteSii === '1002'`. El POST 1002 sin rendicion choco primero con el gate generico de honorarios. No hay tipo/flag de notaria aparte.
- **FALLA.** Cargar notaria como 1002 no es el caso. Tampoco exigir rendicion al honorario.

### P-22. El 1002 de honorarios no usa el gate de notaria (CU-11 / CU-12)

- Sala: BH 1002 real **sin** rendicion; notaria sigue P-21.
- Hoy: 1002 = "regla notarial". El mismo POST sin `numeroRendicion` falla.
- **FALLA.**

### P-23. Cuentas TAF en parametrizacion AF, no tab del plan de cuentas (CU-13)

- Sala: tres cuentas arriba en la familia; plan de cuentas **sin** tab TAF; una sola fuente; el cierre usa esas cuentas.
- Hoy: campos `cuentaActivoId` / `cuentaDepAcumId` / `cuentaGastoDepId` en familia. Plan de cuentas sin pestana TAF (conservar). Familias vivas de EXPORT: las tres cuentas **null**. Reportes: `ParametrizacionCuentasCierrePanel` guarda `localStorage` `erp-af-cuentas-cierre-default`.
- **FALLA.** `localStorage` no acredita TAF. El panel extra no esta "arriba" de parametrizacion.

### P-24. Tipo de contrato omitido en pantallas de contratistas (CU-14)

- Sala: el operador no ve campo / columna / etiqueta "Tipo de contrato". Tab omitido. Prisma puede quedar.
- Hoy: `parseTab`: `tab=tipos` redirige a labores (conservar). `useTipoContratoOperativoId` rellena default interno. Label `TIPO_CONTRATO: 'Tipo de contrato'` en `RegistroCompraContabilizarModal`. Restos en proformas / tarifas / auditoria.
- **FALLA.** El tab redirigido no basta si el operador sigue leyendo "Tipo de contrato" al contabilizar.

### P-25. Grafico de cuota mensual consolidada, no por ficha (CU-15)

- URL: `/activo-fijo/reportes`.
- Sala: serie principal = suma de **cuotas del mes**; no bruto / acum / valor libro; no mini grafico plano por ficha; tooltip si.
- Hoy: barras `valorBruto`, `depreciacionAcumulada`, `valorLibroNeto`. Se calcula `depreciacionMensual` y **no** se pinta. Toggle "Por categoria / familia". Mini grafico `serieSim` en `AltaActivoFijoDialog` / historial de ficha. Tooltip Recharts si. Traspaso vivo 2026-11: cuotas 833 + 1111 = 1944 (dato que el grafico no usa como serie principal).
- Diseno: C2 envuelve el bloque (conservar ubicacion).
- **FALLA.**

## 3. Diseno (anotado en el P, sin P-26)

| Check | Que se vio |
|---|---|
| C1 `PageHeader` | Balance y notas tienen titulo. Export Excel del balance `secondary`. |
| Export `outline` | PDF del balance `outline`. Excel de notas = CSV de listado. Sin PDF de detalle de nota. |
| C2 totales | Balance usa `KpiStatCard` / seccion colapsable. Notas: KPI sueltos, no envueltos como pide C2. |
| C8 `RowActions` | Notas: botones sueltos Contabilizar / Anular. |
| Sin wizard extra | Asoex: `WIZARD_STEPS` 3 pasos. Honorarios: un modal (bien) pero labels/gates mal. AF: un dialog, selector mezcla facturas. |
| C9 | Ausente en AF sin factura y en Excel invalido. |
| Click = detalle | Notas: hay modal de detalle aparte de editar. |
| C7 `Badge` | Estados de nota en el listado. Reversa: copy `APROBADA_REAPERTURA` mezcla "reabrir". |
| C10 Origen | Asiento de nota usa `origen: NOTA_COBRO:{id}` al contabilizar. |

El wizard de Asoex y las acciones sueltas no abren un P extra; ya tumbaron P-03 / P-05.

## 4. Tabla

| P-xx | CU | Resultado | Evidencia |
|---|---|---|---|
| P-01 | CU-01 | FALLA | `GET balance-8-columnas?periodo=2026-11` > `hasta=2026-11`. UI recorta `fechaHasta` a `YYYY-MM`. |
| P-02 | CU-01 | PASA | `asientosParaReporte` solo `CONTABILIZADO` sin `REVERSA:`. `libro-diario` 2026-11 vacio. |
| P-03 | CU-02 | FALLA | `WIZARD_STEPS` 3 pasos + RUT/razon libres en `NotasCobroPage.tsx`. |
| P-04 | CU-02 | FALLA | `proveedorId` opcional; aging sin `NotaCobro`; `PAGADA` no se escribe. |
| P-05 | CU-03 | FALLA | Filtro "factura o emisor"; embarcador tipeable; UI no manda `proveedorId`. |
| P-06 | CU-03 | PASA | POST 400 por monto 1.000.000 vs 100.000. No nacio nota. |
| P-07 | CU-04 | FALLA | Texto "Sin carga masiva". UI no llama `prevalidar-*`. |
| P-08 | CU-04 | FALLA | API `esValido=false` / `noEncontradas`. Sin C9 ni control de archivo. |
| P-09 | CU-05 | FALLA | `GET :id` trae facturas. Solo `enableExport` del listado. |
| P-10 | CU-06 | PASA | `contabilizarNotaCobro` EMBARCADOR: debe RUT original / haber `tipoRef: NCB`. |
| P-11 | CU-06 | FALLA | Aging 11 filas, cero notas. `PAGADA` muerto. |
| P-12 | CU-06 | PASA | Segundo POST `P12-QA-1711` = 400 unique empresa+numero. |
| P-13 | CU-07 | FALLA | Protocolo y dos VºBº si; copy `APROBADA_REAPERTURA` / "reapertura autorizada". |
| P-14 | CU-07 | FALLA | `assertPeriodoOperable` bloquea periodo contable `CERRADO`. `requiereComprobanteAjuste`. |
| P-15 | CU-08 | FALLA | Gate `altaActivoDesdeOc` si. Selector `GET activo-fijo/facturas` mezcla libro. |
| P-16 | CU-08 | FALLA | Sin OC = 400. Alta con `nroFactura=PENDIENTE` sin aviso C9. |
| P-17 | CU-09 | PASA | Debe agrupado por `centroCostoId` (~5739). |
| P-18 | CU-09 | FALLA | Haber escribe `normalizeRut`; vacio no corta el cierre. |
| P-19 | CU-10 | FALLA | AF auditoria 404. Insumos `:read`. Contabilidad handler sin `:audit`. |
| P-20 | CU-11 | FALLA | 1003 al 14,5% "terceros". 1001/1003 POST sin rendicion = 400. |
| P-21 | CU-12 | FALLA | Gate de rendicion en todo HONOR y en 1002, no tipo notaria aparte. |
| P-22 | CU-11 / CU-12 | FALLA | 1002 honorarios sin rendicion = 400. |
| P-23 | CU-13 | FALLA | Plan sin tab TAF. Familias con cuentas null. Panel `localStorage` en reportes. |
| P-24 | CU-14 | FALLA | Tab `tipos` > labores. Label "Tipo de contrato" en contabilizar compra. |
| P-25 | CU-15 | FALLA | Barras bruto / acum / valor libro. `depreciacionMensual` calculada y no pintada. Mini grafico por ficha. |

## 5. Cierre

Conteo contra la sala: **5 PASA** (P-02, P-06, P-10, P-12, P-17), **20 FALLA**, **0 BLOQUEADO**.

Lo que ya cubre terreno (ocho columnas, pinchar facturas, asiento OPB, unique de numero, agrupado por CC, gate AF recepcionada, tab tipos omitido) no alcanza para el paquete: el corte del balance es de mes, tesoreria no paga la nota, Asoex sigue en wizard, Excel/PDF de detalle no existen, honorarios y notaria estan unidos, y el grafico de AF no muestra la cuota mensual.
