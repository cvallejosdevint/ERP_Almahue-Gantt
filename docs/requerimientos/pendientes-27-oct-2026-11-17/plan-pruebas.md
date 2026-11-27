# Plan de pruebas: pendientes 27/10 (CU-01 a CU-15)

Fecha: 2026-11-17. Casos: `casos-de-uso.md` (CU-01 a CU-15). Encaje en el flujo actual: `plan-integracion.md`.

Este plan no se ejecuta aqui. No se emite DTE real, no se llama al SII y no se usa CAF. Notas de cobro y boletas de honorarios no son GoSocket. Cuando otro agente lo corra, la empresa es ALMAHUE EXPORT SPA, en local (front `http://localhost:5174`, API `http://localhost:3001/api/v1`). Tenant `empresaId`. No `prisma migrate deploy`.

Cada caso se lee contra lo que dijeron el cliente de contabilidad, Maria Jesus, Fran y Agustin (citado) en la sala. Un 200 de API, un badge verde o un Excel de **listado** no acreditan el caso si el dato de salida de la sala no sale.

## Como leer un resultado

Pasa solo la columna "Resultado esperado (sala)".

Estos hechos del codigo de hoy **no** son un pase:

- El balance de 8 columnas cuadra al **fin de mes** del `periodo=YYYY-MM`. La sala pide corte **diario** (1-ene a esa fecha).
- `fechaDesde` / `fechaHasta` visibles en la UI. `fechaHasta` solo recorta a `YYYY-MM`; `fechaDesde` casi no filtra. Eso no es el corte diario.
- Excel de **listado** (`DataTable enableExport`) en notas de cobro. No es el export de **detalle** (facturas, auxiliares, montos).
- Texto "Sin carga masiva" o API `prevalidar-excel` sin boton en el modal. No acredita CU-04 (atajo opcional en pantalla).
- Wizard de 3 pasos en Asoex. No es "una pantalla, sin wizard extra".
- Beneficiario tipeable (RUT / razon social libres). No es "solo seleccionable".
- `bloqueadaNotaCobro` en las facturas calzadas. Eso cubre "no pagar esas facturas" a medias: tesoreria **paga la nota**. Hoy `NotaCobro` no entra a aging ni a `createPago`; `PAGADA` no se escribe. Bloquear facturas sin deuda de la nota deja al embarcador / Asoex sin que pagar.
- Copy `APROBADA_REAPERTURA`, "reabrir" o `requiereComprobanteAjuste`. El 05/11 piso el asiento de ajuste: se edita la **linea** del cierre. Un asiento nuevo de ajuste o reabrir el modulo es fallo.
- Alta de AF con `nroFactura = PENDIENTE` sin aviso C9. El alta puede pasar; el caso pide **aviso** si la OC no tiene factura.
- Selector de origen de AF que mezcla **facturas**. El caso pide selector de **OC tipo AF recepcionadas**.
- Mini grafico por ficha (plano, misma cuota). El caso pide consolidado **mensual de cuotas**, no bruto / dep. acumulada / valor libro como serie principal.
- Combo 1001/1002/1003 visible. Labels y tasas de hoy (1003 al 14,5% "prestacion de terceros"; 1002 "exenta / notarial") no son el caso. Rendicion exigida a **todo** HONOR no acredita CU-11 ni CU-12.
- Tab de tipos de contrato redirigido a labores. Si el operador sigue viendo el campo / columna / etiqueta "Tipo de contrato", CU-14 no pasa.
- Historial de ficha de un activo. No es auditoria **del modulo** AF con permiso de jefatura.

Fuera de este plan, porque la sala no lo pidio o lo dejo cerrado en otro acuerdo:

- Cadena de aprobacion sobre la nota de cobro, la proforma o el maestro AF (D4 sigue solo OC Compras).
- Cotizacion como arranque de compras (D11).
- Modulo CRUD de rendiciones (CU-12 es un gate en la misma ficha).
- Mantenedor de tipo de contrato (CU-14: omitir, no borrar Prisma en este paquete).
- Tab TAF en el plan de cuentas (CU-13: parametrizacion AF).
- Reapertura de periodo y asiento de ajuste (05/11 pisa 27/10 y 03/11).
- Alta libre de AF u OC solo `APROBADO` (05/11).
- Honorarios / notas como DTE GoSocket de factura.
- Recepcion de OC que mueva stock.
- Una linea de gasto por labor en el asiento de cierre (el 10/11 lo mostro en pantalla; el pedido del 27/10 es agrupado por centro de costo).

## Armado comun

Salvo que el caso diga otra cosa:

1. Empresa ALMAHUE EXPORT SPA, sesion local. No Emitir DTE de venta. No evento a GoSocket. No CAF.
2. Contabilidad: periodos abiertos salvo P-14 (ahi el periodo **contable** y el de contratistas van **cerrados** a proposito).
3. Notas de cobro: proveedores ya en el maestro (Asoex, embarcador OPB, proveedores de las facturas a calzar). Numero de nota lo tipea el usuario; no reutilizar un `numero` ya usado en otro P.
4. Facturas de compra del calce: registros **manuales** del libro de compras (o ya sincronizados). No disparar SII.
5. AF: OC tipo `ACTIVO_FIJO` por el wizard de Compras, cadena D4 de esa OC, recepcion **sin** mover stock. El maestro no nace al aprobar.
6. Honorarios y notaria: `createRegistro` del libro. `tipoDte` honorarios / exenta. `no_emite`.
7. Diseno (skill `almahue-diseno`): en cada pantalla tocada anotar C1 `PageHeader` (export `outline` a la derecha del titulo), C3 `DataTable`, C8 `RowActions` (una columna, iconos distintos), sin wizard extra, C9 aviso = mensaje + boton en la misma fila. Click en fila = detalle, no edicion.

## Indice

| ID | CU | Que se hace |
|---|---|---|
| P-01 | CU-01 | Corte diario del balance de 8 columnas (1-ene a esa fecha) |
| P-02 | CU-01 | Lo no centralizado no entra al balance |
| P-03 | CU-02 | Nota Asoex / gasto directo, sin lista de facturas |
| P-04 | CU-02 | Beneficiario solo seleccionable; tesoreria paga la nota Asoex |
| P-05 | CU-03 | Calce pinchando facturas, con filtro de proveedor |
| P-06 | CU-03 | Suma que no calza: no crea / no contabiliza |
| P-07 | CU-04 | Excel opcional; el camino de 10 facturas sigue siendo pinchar |
| P-08 | CU-04 | Excel con factura inexistente o suma distinta: rechazo |
| P-09 | CU-05 | Export Excel y PDF del **detalle** de la nota |
| P-10 | CU-06 | Asiento OPB: debe proveedores originales / haber embarcador |
| P-11 | CU-06 | Tesoreria paga la **nota**; las facturas calzadas no se pagan |
| P-12 | CU-06 | Numero de nota repetido: no duplica |
| P-13 | CU-07 | Solicitud de reversa, dos VºBº, proforma reversada |
| P-14 | CU-07 | Periodo cerrado: se corrige la linea, sin asiento de ajuste ni reabrir |
| P-15 | CU-08 | Alta de AF solo desde OC tipo AF `RECEPCIONADA` |
| P-16 | CU-08 | Sin alta libre; OC solo aprobada rechaza; aviso C9 si no hay factura |
| P-17 | CU-09 | Cierre contratistas: gasto agrupado por centro de costo |
| P-18 | CU-09 | Facturas por recibir con auxiliar RUT; vacio no pasa |
| P-19 | CU-10 | Auditoria por modulo; la jefatura ve solo el suyo |
| P-20 | CU-11 | Boletas de honorarios 1001, 1002 y 1003 (codigos y retencion) |
| P-21 | CU-12 | Notaria / exenta solo con rendicion |
| P-22 | CU-11 / CU-12 | 1002 de honorarios no usa el gate de notaria |
| P-23 | CU-13 | Cuentas TAF en parametrizacion AF, no tab del plan de cuentas |
| P-24 | CU-14 | Tipo de contrato omitido en pantallas de contratistas |
| P-25 | CU-15 | Grafico de cuota mensual consolidada, no por ficha |

## P-01. Corte diario del balance de 8 columnas

- CU: CU-01 (#13, verificacion).
- Precondicion: ALMAHUE EXPORT SPA. Anio en curso con asientos centralizados antes y despues de un dia de corte (ejemplo de sala: mediados de noviembre). Libro diario y mayor del mismo tenant. No cruzar anios.
- Pasos:
  1. Contabilidad > Balance 8 columnas (`/contabilidad/balance-8-columnas`).
  2. Pedir el informe con fecha de corte **dia** (no solo mes). Ejemplo: 15 del mes en curso.
  3. Contrastar totales debe/haber, saldos, inventario (activo/pasivo/patrimonio) y resultado (perdida/ganancia).
  4. Anotar diseno: `PageHeader`, totales C2, filtros en `filterBarExtra`, export Excel/PDF `outline`.
- Entrada: fecha de corte diaria. Implicito: desde el 1 de enero del mismo anio.
- Salida esperada (sala): un balance acumulativo 1-ene > esa fecha, ocho columnas, cuadrado. No un rango mensual suelto.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Corte | 1 de enero hasta el dia pedido (ej. 15/11). Un asiento del 16/11 no entra. | `GET balance-8-columnas?periodo=YYYY-MM`. El `hasta` del JSON es el codigo de periodo. El corte real es **fin de mes**. `fechaHasta` se recorta a `YYYY-MM`. |
| Ocho columnas | Cuenta; sumas debe y haber; saldo deudor o acreedor; inventario activo/pasivo; resultado perdida/ganancia. | Las ocho columnas ya existen (`sumasDebe` … `resultadoAcreedor`) + fila de resultado del ejercicio. Eso **no** acredita el corte diario. |
| Origen | Cadena diario > mayor > balance. Solo lo centralizado. | Lee `getMayor` + `getLibroDiario` del periodo. Conservar. |
| Diseno | Filtro de periodo/fecha en la barra de la tabla. Export de pagina `outline` en el titulo. | Filtros pueden ir en `toolbarExtra`. Excel de pagina hoy `secondary`. |

**No acredita el caso:** cuadratura al 30/11 (o ultimo dia del mes) con las ocho columnas visibles.

## P-02. Lo no centralizado no entra al balance

- CU: CU-01, limite de sala [07:03] a [08:21].
- Precondicion: un modulo (contratistas o bodega) con movimientos del anio **sin** centralizar / sin cierre. Otro bloque ya centralizado en el mismo anio.
- Pasos:
  1. Dejar a proposito un cierre de contratistas o bodega pendiente.
  2. Pedir el balance al corte de P-01.
  3. Buscar cuentas de ese modulo no cerrado.
- Entrada: mismos parametros de P-01, mas el hueco de centralizacion.
- Salida esperada (sala): esos movimientos no aparecen. El balance no inventa el cierre.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Filas | Sin las cuentas de lo no centralizado. | `getLibroDiario` ya filtra lo no centralizado. Si el corte diario de P-01 sigue en fin de mes, este P solo verifica exclusion, no el dia. |
| Inventario / resultado | Siguen las reglas de apertura vs 1-ene, sobre lo que si entro. | Activo/pasivo desde apertura; resultado desde 1-ene del anio del periodo. Conservar. |

**No acredita el caso:** un 200 del endpoint con `periodo` de mes cerrado mezclado con un modulo que alguien cerro a mano para "que salga".

## P-03. Nota Asoex / gasto directo, sin lista de facturas

- CU: CU-02 (#14, verificacion).
- Precondicion: proveedor Asoex en el maestro. Cuenta de gasto comision comite usable. Sin facturas de terceros ligadas.
- Pasos:
  1. Compras > Notas de cobro (`/compras/notas-cobro`).
  2. Alta tipo gasto directo / Asoex. Elegir Asoex del maestro. Numero, cuenta, monto. Guardar borrador. Contabilizar (segundo acto).
  3. Abrir el asiento. Ir a tesoreria (el pago de esta nota se cierra en P-04).
  4. Diseno: un modal C4/C5, **sin** wizard de 3 pasos. KPI en C2. Acciones C8.
- Entrada: proveedor Asoex existente, numero de nota, cuenta de gasto, monto. Sin lista de facturas.
- Salida esperada (sala): asiento debe gasto / haber proveedor Asoex. Documento por pagar. Modalidad distinta de OPB (~2% del volumen). Exenta; no DTE SII.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Tipo | `GASTO_DIRECTO`, sin calce N facturas. | Enum `GASTO_DIRECTO` y `POST …/directa` ya separados de embarcador. Conservar la separacion. |
| Asiento | Debe gasto (comision comite) / haber proveedores, auxiliar RUT Asoex. Origen nota. | Al contabilizar: `origen: NOTA_COBRO:{id}`, debe gasto / haber proveedor. |
| Facturas | Ninguna asociada. | Sin `NotaCobroFactura` en este tipo. |
| UI | Una pantalla, beneficiario seleccionable, sin wizard extra. | Modal **wizard de 3 pasos** (`WIZARD_STEPS`). Permite tipear razon social / RUT (alta libre de texto). |
| Pago | Queda pendiente como una factura mas (hacia Asoex). | `NotaCobro` no entra a aging ni a `createPago`. Ver P-04. |

**No acredita el caso:** crear `GASTO_DIRECTO` por el wizard de 3 pasos con RUT tipeado. Tampoco un asiento OPB reutilizado.

## P-04. Beneficiario solo seleccionable; tesoreria paga la nota Asoex

- CU: CU-02 + el tramo de pago de CU-06 aplicado a Asoex.
- Precondicion: nota Asoex de P-03 `CONTABILIZADA`. Usuario de tesoreria. No usar las facturas de terceros (no hay).
- Pasos:
  1. Intentar tipear un RUT / razon que no esta en el maestro en el alta (otra nota, o el mismo modal). Debe fallar la seleccion.
  2. Tesoreria: buscar la **nota** (numero) en aging / calce de pago. Pagarla. No debe pedirse una factura de compra de Asoex inventada.
- Entrada: `proveedorId` del maestro. Pago por el monto de la nota.
- Salida esperada (sala): 28/10, beneficiario solo seleccionable [45:09]. Tesoreria paga ese documento.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Maestro | `SearchableSelect`. Sin inputs libres de RUT. | DTO admite datos libres; el modal los muestra. |
| Aging | La nota contabilizada aparece por pagar. Al pagar, estado `PAGADA`. | No hay `documentoAging` de `NotaCobro`. `EstadoNotaCobro.PAGADA` no se escribe. |
| Cadena OC | No corre. | Conservar: sin bandeja. |

**No acredita el caso:** pagar un `RegistroCompra` de Asoex "para simular". El documento pagable es la **nota**.

## P-05. Calce pinchando facturas, con filtro de proveedor

- CU: CU-03 (#15). El asiento y el no-pago estan en P-10 / P-11.
- Precondicion: embarcador OPB en el maestro. Al menos dos proveedores distintos con facturas de compra pendientes (no bloqueadas, no anuladas) en el libro. Montos que **sumen** el monto de la nota (tolerancia 1 peso del codigo, entrada exacta).
- Pasos:
  1. `/compras/notas-cobro`, tipo embarcador. Numero tipeado. Embarcador del maestro.
  2. Filtrar elegibles **por proveedor** (combo / `proveedorId`). Pinchar N facturas. Ver checklist y total.
  3. Guardar `BORRADOR`. No contabilizar aqui (eso es P-10).
  4. Diseno: un modal denso C4 + lista `DataTable` de elegibles. Sin wizard. Adjunto PDF opcional si existe campo; no un segundo modulo.
- Entrada: numero de nota, embarcador, facturas pinchadas filtradas por proveedor.
- Salida esperada (sala): nota con facturas ligadas; checklist; total de seleccionadas. Camino principal = pinchar. Sin alta de proveedor. Sin cadena de OC.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Filtro | Por proveedor del maestro (28/10 [53:31]). | Texto "factura o emisor", no combo `proveedorId`. |
| Embarcador | Solo seleccionable. | Razon social y RUT libres; el DTO admite `proveedorId` y el modal **no lo manda**. |
| Seleccion | Checkboxes, suma vs monto, si no cuadra no pasa (P-06). | Elegibles `bloqueadaNotaCobro: false`. Suma vs monto esperado (tolerancia 1). Conservar el pinchar. |
| Borrador | Guardar no contabiliza. Logistica puede armar ~400 filas. | `BORRADOR` vs `CONTABILIZADA`. Conservar. |
| Diseno | C1 + C3 + C8. KPI C2. Click fila = detalle. Contabilizar `primary`, anular `danger`. | Listado C1+C3+C7+C10. KPI no envuelto en C2. Acciones = botones sueltos, no `RowActions`. |

**No acredita el caso:** encontrar facturas con el search de texto libre. Tampoco un wizard "paso 2: elegir facturas".

## P-06. Suma que no calza: no crea / no contabiliza

- CU: CU-03 / CU-04, limite [21:50].
- Precondicion: mismas facturas pendientes que P-05. Monto de nota **distinto** de la suma pinchada (o falta una factura del detalle del embarcador).
- Pasos:
  1. Pinchar un subconjunto cuya suma no iguala el monto de la nota.
  2. Intentar guardar / contabilizar.
- Entrada: numero nuevo, monto 1.000.000, facturas que suman 900.000 (o al reves).
- Salida esperada (sala): no se crea / no se contabiliza.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Documento | No nace `CONTABILIZADA`. Borrador, si existe, no se contabiliza. | La suma se valida (tolerancia 1). Contrastar que el rechazo sea por monto, no por otro error. |
| Facturas | Siguen pagables (no `bloqueadaNotaCobro`) porque la nota no cerro. | Si un intento a medias dejo bloqueo, es fallo colateral. |

**No acredita el caso:** dejar la nota en `BORRADOR` con suma distinta y dar por bueno el "no contabilizo" si el usuario igual la puede mandar despues sin corregir.

## P-07. Excel opcional; el camino corto sigue siendo pinchar

- CU: CU-04 (#15).
- Precondicion: nota embarcador en armado (mismo modal que P-05). Un Excel del embarcador con numeros de factura **que ya existen** y suman el monto. Otro escenario: ~10 facturas, **sin** archivo.
- Pasos:
  1. Con 10 facturas: pinchar (CU-03). No debe haber un wizard de carga obligatorio.
  2. Con muchas: control de archivo `outline` en el **mismo** modal. Prevalidar. Si `esValido`, rellena la seleccion. Contabilizar no es este P.
- Entrada: archivo con numeros (y montos). O ninguna carga, solo checks.
- Salida esperada (sala): Excel = atajo. 28/10: "es mucho mejor ir seleccionando". El indice "sin carga Excel masiva" **no** gana.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Camino corto | Pinchar basta. No exigir Excel. | El pinchar existe. Conservar. |
| Atajo | Subir archivo, prevalidar, rellenar checks. | API `prevalidar-archivo` / `prevalidar-excel` **sin UI**. Texto "Sin carga masiva". |
| Diseno | Un control `outline`, no primario. C9 si falla (P-08). Sin menu nuevo. | Sin control. |

**No acredita el caso:** que el backend tenga `esValido` en Postman. Tampoco el export CSV del listado.

## P-08. Excel con factura inexistente o suma distinta: rechazo

- CU: CU-04, prevalidacion.
- Precondicion: archivo con un folio que **no** esta en el libro, o que ya esta `bloqueadaNotaCobro`, o cuya suma no iguala el monto de la nota.
- Pasos:
  1. Subir el archivo en el modal de embarcador.
  2. Leer `noEncontradas` / `esValido`.
- Entrada: planilla mala.
- Salida esperada (sala): no se crea / no se contabiliza. Se ven las que no existen.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Validacion | Todas recibidas, no bloqueadas, suma = nota. | El servicio arma `encontradas` / `noEncontradas` / `esValido`. La UI no llama. |
| Aviso | C9: mensaje + sin crear. | Sin C9 de carga. |

**No acredita el caso:** un 400 generico del POST de alta, sin mostrar que folio falto.

## P-09. Export Excel y PDF del detalle de la nota

- CU: CU-05 (#15, confirmado 28/10 [58:30]).
- Precondicion: una nota embarcador ya armada (borrador de P-05 o contabilizada de P-10). Otra Asoex de P-03 (detalle de lineas de gasto, no facturas ajenas).
- Pasos:
  1. Abrir el **detalle** (click en fila, no edicion).
  2. Exportar Excel y PDF con facturas / auxiliares / montos (OPB) o lineas de gasto (Asoex).
  3. En el listado, el Excel de pagina sigue existiendo: no lo uses como evidencia de este P.
- Entrada: la nota seleccionada.
- Salida esperada (sala): "todo siempre PDF y Excel" del detalle. No un segundo modulo.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Detalle | Archivo con facturas, auxiliares RUT, montos. | `GET :id` trae `facturasAsociadas`. No hay boton Excel/PDF de ese detalle. |
| Listado | Puede seguir con `enableExport`. | `DataTable enableExport` del listado (CSV/Excel), **no PDF de detalle**. |
| Diseno | Detalle: botones `outline`. PDF de documento en `RowActions` con icono distinto al lapiz. Pagina: export `outline` en `PageHeader`. | Acciones sueltas. Export de pagina no necesariamente `outline`. |

**No acredita el caso:** bajar el CSV del listado de notas. El 27/10 solo pidio **ver** el detalle; el export lo cierra el 28/10 sobre el mismo objeto.

## P-10. Asiento OPB: debe proveedores originales / haber embarcador

- CU: CU-06 (#18). Continua P-05.
- Precondicion: nota embarcador `BORRADOR` con N facturas de distintos proveedores, suma = monto. Embarcador del maestro. Sin cadena de OC.
- Pasos:
  1. Contabilizar (`POST …/:id/contabilizar`). Boton `primary`.
  2. Abrir el asiento (columna Origen / detalle).
  3. Anotar auxiliares RUT de cada debe y del haber.
- Entrada: las mismas de P-05 mas el embarcador.
- Salida esperada (sala): "no le debo la factura al proveedor que me la emitio, sino al que me la pago" [22:10].

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Debe | Cuenta proveedores, auxiliar RUT de cada emisor original, nroRef folio. | Por cada factura: debe `buscarCuentaProveedores` (`2-1-01*` / Proveedor), `auxiliar` RUT original. Conservar. |
| Haber | Misma cuenta, auxiliar embarcador, tipoRef nota. | Haber con auxiliar embarcador, `tipoRef: NCB`. Conservar. |
| Asoex | Este asiento **no** se usa. | `GASTO_DIRECTO` es otro camino (P-03). |
| Cadena | Sin aprobacion de OC. | Conservar. |

**No acredita el caso:** un asiento de compra de las facturas originales. Tampoco el asiento de anulación (PIN + AdminConcepto), que desbloquea: eso no es contabilizar OPB.

## P-11. Tesoreria paga la nota; las facturas calzadas no se pagan

- CU: CU-06 [40:21] [40:34]. Riesgo de flujo del plan de integracion.
- Precondicion: nota de P-10 `CONTABILIZADA`. Facturas con `bloqueadaNotaCobro`. Usuario tesoreria. Aging / pagos unificados (`PAGO_TOTAL` / calce). **No** asiento `PAGO:{id}` (ciclo 21/08).
- Pasos:
  1. Aging: las facturas calzadas **no** salen como pagables.
  2. Intentar `createPago` / calce de cartola sobre esos `RegistroCompra`. Debe rechazar.
  3. Aging: la **nota** si sale, por el monto de la nota, contra el embarcador.
  4. Pagar la nota. Estado `PAGADA`. Las facturas siguen no pagables.
- Entrada: id de la nota; ids de las facturas calzadas.
- Salida esperada (sala): tesoreria paga la nota de cobro, no esas facturas.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Facturas | Bloqueadas de cobro. No aging. Rechazo al pagar. | `assertDocumentosCalceOperable` + aging con `bloqueadaNotaCobro: false`. Conservar el bloqueo. **No** basta. |
| Nota | Documento por pagar. Al pagar, `PAGADA`. | `NotaCobro` no es `RegistroCompra` ni `documentoAging`. No hay camino que escriba `PAGADA`. |
| Doble pago | No se paga al proveedor original **y** al embarcador. | Si alguien saca el flag y deja la factura en aging, se paga dos veces. Si solo hay flag y no hay nota en aging, no se paga al embarcador. |

**No acredita el caso:** que las facturas desaparezcan del aging. Sin la nota pagable el ciclo OPB/Asoex no cierra. Anular la nota (desbloquea) no es pagar.

## P-12. Numero de nota repetido: no duplica

- CU: CU-06 [46:27] y 28/10 [45:53].
- Precondicion: numero ya usado en P-05 / P-03 en la misma empresa.
- Pasos:
  1. Intentar otra nota (embarcador o Asoex) con el mismo `numero`.
- Entrada: mismo `numero`, otro conjunto de facturas o monto.
- Salida esperada (sala): logistica no duplica el registro.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Unique | Rechazo por numero ya ingresado (`empresaId` + `numero`). | `@@unique([empresaId, numero])`. Conservar. |
| Facturas | No se vuelven a bloquear por una segunda nota. | Si el unique falla antes de bloquear, bien. Si un segundo POST pasa, fallo. |

**No acredita el caso:** dos notas con el mismo numero visual pero distinto id interno "porque el correlativo del ERP es otro". El numero lo tipea el usuario desde el papel.

## P-13. Solicitud de reversa, dos VºBº, proforma reversada

- CU: CU-07 (#16). El cierre del asiento esta en P-17; este P arma el protocolo.
- Precondicion: proforma ya `DEFINITIVA` / enviada, con error de cuartel o centro de costo. Opcional: factura asociada (entonces contabilidad desvincula). Periodo de contratistas **cerrado** (el hueco del 13/11). Sin PIN del solicitante como tercer candado (10/11 ya cerrado).
- Pasos:
  1. Pedir solicitud de reversa con motivo y detalle de lo que cambia (`/contabilidad/reversas` y panel de proforma).
  2. VºBº jefatura contratistas y VºBº jefatura contabilidad.
  3. Editar el dato (CC / cuartel). Ver estado de la proforma. Historial en modal propio, no embebido.
  4. Diseno: C1+C3+C8. Dos `Badge` si conviven estado de solicitud y de proforma.
- Entrada: proforma, motivo, dos vistos buenos.
- Salida esperada (sala): no es un pendiente comun; se distingue como reversada. La factura, si habia, se desvincula.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Protocolo | Solicitud + dos VºBº, sin PIN del solicitante. | `SolicitudReversaEdicion`. `reversaAutoTrasAmbosVb`. Conservar. |
| Proforma | Estado reversada, no un pendiente de aprobacion de OC. | `REVERSADA` (migracion `20261029110000_…`). Conservar. |
| Copy | No habla de reabrir el modulo. | Restos `APROBADA_REAPERTURA`, "reabrir", `requiereComprobanteAjuste`. |
| 13/11 | Periodo contratista cerrado **abre** la solicitud, no un callejón. | Mensaje de pedir reversa (`msgCierreCtrRequiereDobleVb`) cubre el hueco de contratistas. El periodo **contable** cerrado sigue en P-14. |

**No acredita el caso:** un 200 de "reapertura" o un comprobante de ajuste nuevo. Tampoco mandar la proforma a la bandeja de OC.

## P-14. Periodo cerrado: se corrige la linea, sin asiento de ajuste ni reabrir

- CU: CU-07. Piso 05/11 [05:53] a [06:39]. Confirma no reabrir 03/11 [31:06]. Hueco 13/11 [12:19].
- Precondicion: cierre de contratistas de P-17 ya hecho (asiento con lineas por CC). Periodo de contratistas **y** periodo **contable** cerrados. Solicitud de P-13 con ambos VºBº.
- Pasos:
  1. Buscar boton "reabrir modulo / reabrir mes". No debe existir (o no debe operar).
  2. Con edicion habilitada, corregir CC / cuartel de la proforma.
  3. Abrir el **mismo** comprobante de cierre. La linea cambio. No nacio otro asiento "ajuste" ni `RECENTRALIZAR_POST_CIERRE` como par reversa + re-centralizacion.
  4. Reporteria de mayores: sin ese par.
  5. Auditoria: quien, cuando, quien aprobo (alimenta P-19).
- Entrada: la misma proforma, periodo cerrado.
- Salida esperada (sala): mes cerrado = cerrado. Se edita la linea nomas. Historial en esa linea.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Linea | `syncAsientoTraspasoDesdeProformas` pisa lineas del asiento de cierre. | El sync existe (comentario 05/11). Conservar el mecanismo, no el copy. |
| Ajuste | No hay comprobante ajuste. | Flag / copy `requiereComprobanteAjuste`. |
| Periodo contable | Se corrige igual, sin reabrir. | `assertPeriodoOperable`: "El período contable … está cerrado; Contratistas no puede operar ni traspasar". Es el hueco a cubrir (el 13/11 se puede repetir). |
| Mayores | Sin par reversa + re-centralizacion. | Evitar `RECENTRALIZAR_POST_CIERRE` como asiento nuevo. |

**No acredita el caso:** reabrir el mes, pasar, y volver a cerrar. Tampoco un asiento de ajuste que "deja el mayor lindo". El 27/10 tarde [01:07:47] y el 03/11 [32:48] quedaron pisados.

## P-15. Alta de AF solo desde OC tipo AF recepcionada

- CU: CU-08 (#17). Agustin via MJ 27/10; cierre MJ 05/11 [02:20:28].
- Precondicion: OC Compras tipo `ACTIVO_FIJO`, cadena D4 corrida, estado `RECEPCIONADA` (recepcion **no** mueve stock). Familia AF con cuentas TAF (P-23 puede correr antes o despues).
- Pasos:
  1. `/activo-fijo/maestro`, alta. Selector **solo** OC tipo AF recepcionadas.
  2. Crear ficha ligada a esa OC.
  3. Estados visibles: recepcionado vs facturado (si hay factura en libro, asociar; si no, P-16).
- Entrada: `ordenCompraId` de esa OC. No una lista suelta de facturas.
- Salida esperada (sala): el maestro nace cuando llego el bien. No al solo aprobar.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Gate | OC tipo AF `RECEPCIONADA`. Rechazo `sin_oc` / `tipo_distinto` / `no_recepcionada`. | `crearActivo` + `altaActivoDesdeOc`. Conservar el gate. |
| Selector | OC AF recepcionadas. | Mezcla facturas (`buscarActivoFijoFacturas`) y OC. |
| Aprobada | OC `APROBADO` sin recepcion: no crea maestro. | Rechazo `no_recepcionada` si se manda esa OC. El selector no debe ofrecerla como origen valido. |
| Diseno | Modal C4, `viewFirst`, sin wizard extra de AF. | `AltaActivoFijoDialog`. |

**No acredita el caso:** elegir una factura del libro y que el activo quede creado "porque igual hay OC en algun lado". El 27/10 [28:22] (alta sin OC) lo descarto MJ el 05/11.

## P-16. Sin alta libre; OC solo aprobada rechaza; aviso C9 si no hay factura

- CU: CU-08, limites.
- Precondicion: (a) ninguna OC AF recepcionada a mano, o usuario intenta alta sin OC. (b) OC AF `APROBADO` sin recepcion. (c) OC AF `RECEPCIONADA` **sin** factura en libro.
- Pasos:
  1. Intentar alta libre (sin OC). Debe fallar.
  2. Intentar la OC solo aprobada. Debe fallar.
  3. Alta de la OC recepcionada sin factura: **pasa**, con aviso C9 (mensaje + no bloquea). `nroFactura` pendiente visible.
- Entrada: vacio / OC aprobada / OC recepcionada sin `registroCompraId`.
- Salida esperada (sala): factura "puede tardarse"; el sistema avisa [02:25:19]. No silencio.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Libre | No hay canal 2. | `ordenCompraId` obligatorio. Conservar. No reponer el canal que ofreció el equipo. |
| Sin factura | Aviso C9, alta igual, estado recepcionado vs no facturado. | Alta con `nroFactura = PENDIENTE`. **No** hay aviso C9. |
| Diseno | C9 = texto + boton/accion en la misma fila. No caja amber. | Silencio o texto suelto no C9. |

**No acredita el caso:** ver `PENDIENTE` en un campo. El caso es el **aviso**. Tampoco bloquear el alta "hasta que llegue la factura".

## P-17. Cierre contratistas: gasto agrupado por centro de costo

- CU: CU-09 (#19) [01:11:29].
- Precondicion: mes de contratistas con >= 20 proformas (o al menos 4) `DEFINITIVA` / enviada / facturada, **dos** centros de costo, misma cuenta de gasto. Traspaso `/contratistas/traspaso`. Parametrizacion cuentas de cierre de contratistas (no tab TAF).
- Pasos:
  1. Cerrar / centralizar.
  2. Abrir el asiento. Contar lineas del **debe**.
  3. El 10/11 mostro labor en pantalla: anotar el desglose de UI; **no** exigir una linea de asiento por labor.
- Entrada: proformas del periodo (cuenta, CC, RUT).
- Salida esperada (sala): si hay dos CC, dos lineas de gasto. No una linea por proforma.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Debe | Una linea por `centroCostoId`, glosa MO contratista · CC. | Bloque ~5739: agrupado por CC. Conservar. |
| Labor | Desglose de pantalla, no requisito de asiento. | El asiento **no** parte por labor. No inventar P que falle si no hay linea por labor. |
| Tesoreria | No paga este asiento (provision FPR). | Conservar. |

**No acredita el caso:** 20 lineas de debe (una por proforma) "porque se ve el detalle". Tampoco un agrupado solo por labor.

## P-18. Facturas por recibir con auxiliar RUT

- CU: CU-09 [01:13:23].
- Precondicion: mismo cierre de P-17. Al menos dos contratistas con RUT distinto. Un caso sucio: contratista sin RUT normalizable (si el maestro lo permite) para el fail-closed.
- Pasos:
  1. En el haber del asiento de P-17, cada linea FPR debe traer `auxiliar` RUT.
  2. Si `normalizeRut` deja vacio: el cierre no debe pasar en silencio.
- Entrada: RUT de cada contratista.
- Salida esperada (sala): "tienen que traer el auxiliar" para ver que factura tiene que llegar. CC en el haber "da lo mismo" [01:13:31].

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Haber | Una linea por contratista, `auxiliar` RUT, glosa FPR · razon. | Ya escribe `auxiliar` RUT. Verificar que no quede `''`. |
| Vacio | Fail-closed. | Hueco si `normalizeRut` vacia. Riesgo: el libro no dice que factura debe llegar. |

**No acredita el caso:** ver la razon social en la glosa sin RUT en `auxiliar`.

## P-19. Auditoria por modulo; la jefatura ve solo el suyo

- CU: CU-10 (#20). 27/10 [00:48] a [02:57]; permisos 05/11 [21:20].
- Precondicion: eventos de P-13/P-14 (reversa), P-15 (alta AF), un movimiento de insumos, un asiento de contabilidad. Cuatro usuarios: jefatura contratistas, jefatura insumos, jefatura AF, analista. Ninguno es `admin:*` salvo gerencia / jefe contabilidad de parametrizacion.
- Pasos:
  1. Cada jefatura abre la auditoria **de su modulo** (contratistas, insumos, AF, contabilidad). Ve usuario, fecha, antes/despues.
  2. La jefatura de contratistas **no** abre insumos / AF / contabilidad.
  3. Ver auditoria no habilita eliminar / mover / agregar.
  4. Analista: si acaso, solo lo suyo.
  5. Diseno: C1+C3+C8, `enableExport`. Historial de **documento** en modal aparte. Click fila = detalle `AuditoriaAntesDespues`.
- Entrada: eventos de alta, edicion, reversa, cierre.
- Salida esperada (sala): auditoria en todos los modulos; "tu y el jefe del area"; MJ no quiere nota de administrador para ver.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Contratistas | `/contratistas/auditoria`, permiso `contratistas:audit`. | Existe y acota. Conservar. |
| Insumos | Auditoria del modulo, no todo `insumos:read`. | `GET insumos/auditoria` con cualquier `insumos:read`. |
| Contabilidad | Solo jefatura / permiso `:audit`, no todo `contabilidad:read`. | `GET contabilidad/auditoria` con `contabilidad:read`. |
| AF | Pantalla `/activo-fijo/auditoria`, `activo-fijo:audit`. | Solo `ActivoFijoHistorialPanel` en la ficha. Sin listado de modulo. |
| admin:* | No se regala para "ver auditoria". | Ver no debe escribir. Conservar D4 / workflows-admin legacy fuera. |

**No acredita el caso:** abrir el historial de un activo y decir que AF ya tiene auditoria. Tampoco un mega-modulo que mezcle todo.

## P-20. Boletas de honorarios 1001, 1002 y 1003

- CU: CU-11 (#21) [54:16] [58:21].
- Precondicion: emisor (profesional) en maestro. Libro de compras. Modal honorarios C5, 2 columnas, sin wizard. No Emitir. No GoSocket.
- Pasos:
  1. Ingresar 1001: electronica **con** retencion. Registrar. Ver tipo y retencion.
  2. Ingresar 1002: electronica **exenta / sin retencion**. Registrar **sin** rendicion notarial (eso es P-22).
  3. Ingresar 1003: retencion **3%** prestamo solidario. Registrar.
- Entrada: tipo, emisor, monto, retencion segun codigo.
- Salida esperada (sala): tres codigos seleccionables. 1003 reafirmado [58:32]. No mezclar con notaria.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| 1001 | BH electronica con retencion (sala: con/sin retencion segun codigo). | Combo existe. Label retencion 14,5%. |
| 1002 | BH electronica exenta / sin retencion. | Label "exenta / notarial". Gate extra si `tipoDteSii === '1002'`. |
| 1003 | Retencion 3% prestamo solidario. | Label "prestacion de terceros" **14,5%**. |
| Rendicion | 1001 y 1003 **no** exigen rendicion de notaria. | `altaBoletaHonorarios` exige rendicion para **cualquier** HONOR. |

**No acredita el caso:** que el combo tenga tres numeros. Las tasas y el gate de rendicion de hoy contradicen la sala.

## P-21. Notaria / exenta solo con rendicion

- CU: CU-12 (#22). Fran [01:03:30].
- Precondicion: boleta chica notaria / firmatrix / timbre (exenta). Quien pago (RR.HH. u otro) y comprobante. Prestacion del abogado (honorario con retencion) **aparte**, ya cubierta en P-20 1001.
- Pasos:
  1. Intentar alta **sin** rendicion (sin numero / sin comprobante). Debe fallar.
  2. Alta **con** rendicion (quien pago + respaldo) en la **misma** ficha C5 (`afterField` muted, no sidebar, no CRUD).
  3. No wizard. No modulo Rendiciones.
- Entrada: boleta + rendicion. Sin rendicion: no hay alta.
- Salida esperada (sala): si se cargaran todas, pasivo eterno porque Almahue no las paga [01:04:52]. Solo se ingresan las rendidas.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Gate | Fail-closed sin rendicion, **solo** este gasto legal chico. | Gate pegado al **1002**. Honorarios 1001 tambien chocan con `altaBoletaHonorarios`. |
| Con rendicion | Registro contabilizable. | 1002 exige `numeroRendicion` y `comprobanteAdjunto`. |
| Libro vs portal | Cantidades pueden no calzar; totales de retencion si. | Anotar; no forzar un cruce SII. |

**No acredita el caso:** cargar la notaria como 1002 "porque es exenta". Tampoco exigir rendicion al honorario del abogado.

## P-22. El 1002 de honorarios no usa el gate de notaria

- CU: CU-11 y CU-12 juntos (no se unen en un solo codigo).
- Precondicion: boleta de honorarios electronica **sin retencion** (1002 real), sin rendicion de notaria.
- Pasos:
  1. Ingresar 1002 honorarios sin `numeroRendicion`.
  2. Debe pasar (P-20). La notaria sin rendicion de P-21 sigue fallando.
- Entrada: 1002 honorarios, emisor, monto, retencion 0.
- Salida esperada (sala): 1002 es un codigo de BH, no "regla notarial".

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| 1002 honorarios | Alta sin rendicion. | El 1002 esta mezclado con notaria; el gate extra pega a `1002`. |
| Notaria | Sigue P-21, tipo/flag **aparte**. | Unificar 1002 con rendicion deja fuera las BH 1002 reales y carga notaria "por si acaso". |

**No acredita el caso:** un solo combo 1002 que a veces pide rendicion segun un texto en el label.

## P-23. Cuentas TAF en parametrizacion AF, no tab del plan de cuentas

- CU: CU-13 (#23). 27/10 [01:08:56]; 05/11 MJ "que no sea un tab" [02:18:38].
- Precondicion: `/catalogos/activo-fijo` familias. Plan de cuentas abierto para **constatar que no hay tab TAF**. Un activo de P-15 para depreciar / preview de traspaso.
- Pasos:
  1. Parametrizacion AF: tres cuentas (activo, depreciacion acumulada, gasto de depreciacion) "arriba" en la familia (C4 `FormSection`). MJ: no falta otro campo.
  2. Plan de cuentas: no hay pestana TAF. No crearla.
  3. Preview / cierre AF: el asiento usa esas cuentas.
  4. Reportes: no debe haber una segunda fuente en `localStorage` que pise la familia.
- Entrada: las tres cuentas TAF.
- Salida esperada (sala): asociar las tres en AF. El cierre manda esas cuentas a contabilidad.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Familia | `cuentaActivoId` / `cuentaDepAcumId` / `cuentaGastoDepId`. | En la familia (+ cuenta de baja). Conservar. |
| Plan de cuentas | Sin tab TAF. | No hay tab. No reabrir. |
| Duplicado | Una sola fuente. | `ParametrizacionCuentasCierrePanel` en reportes guarda defaults en `localStorage` y puede rellenar familias vacias. |
| 27/10 "pestanita" | El 05/11 pisa: arriba, no tab. | El panel extra en reportes no es "arriba" de parametrizacion. |

**No acredita el caso:** que las tres cuentas existan en `localStorage` del browser. Tampoco un tab nuevo en el plan.

## P-24. Tipo de contrato omitido en pantallas de contratistas

- CU: CU-14 (#24). MJ [33:04]: "Si, no lo vamos a usar, el tipo de contrato."
- Precondicion: usuario operador de contratistas (no hace falta borrar Prisma). Flujo actividad / labor > ingreso diario > proforma.
- Pasos:
  1. Parametrizacion `/catalogos/contratista`: no hay tab tipos. `tab=tipos` no muestra mantenedor.
  2. Ingreso diario, proforma, tarifas, modal contabilizar compra: **sin** campo / columna / etiqueta "Tipo de contrato".
  3. Digitar un ingreso y una proforma **sin** que el operador elija tipo.
- Entrada: no se pide tipo de contrato.
- Salida esperada (sala): omitido. No reponer mantenedor.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Tab | No se usa. | `parseTab`: `tipos` redirige a labores. Conservar. |
| Operador | No ve el campo. | `useTipoContratoOperativoId` rellena un default interno. Restos: labels en proformas, tarifas, `RegistroCompraContabilizarModal` "Tipo de contrato". |
| Modelo | Puede quedar para FK / cuentas de cierre. | `TipoContratoContratista` + API siguen. No borrar en este paquete. |

**No acredita el caso:** que el tab este redirigido si el operador sigue eligiendo o leyendo "Tipo de contrato" al contabilizar.

## P-25. Grafico de cuota mensual consolidada, no por ficha

- CU: CU-15 (#25). 27/10 [24:36]; MJ 05/11 [02:18:10] "Esta bien, cierto? Si."
- Precondicion: varios activos en el maestro (P-15), depreciacion lineal, cuotas distintas de alta (un bien nuevo en un mes para ver el **salto**). `/activo-fijo/reportes`.
- Pasos:
  1. Abrir el bloque de grafico consolidado (C2 ya envuelve).
  2. Serie principal = suma de **cuotas del mes** (no bruto, no acumulada, no valor libro).
  3. Tooltip al pasar el mouse (05/11).
  4. Ficha de un activo: no debe ser el grafico plano "por activo" como unica vista (se saca de la ficha).
  5. Sin wizard. Sin toggle que deje el consolidado como accesorio.
- Entrada: cuotas de depreciacion del mes, todos los activos.
- Salida esperada (sala): grafico general mensual. Lineal. Sirve para ver el salto cuando entra un bien.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Serie | Depreciacion **del mes** consolidada. | Series: valor bruto, dep. **acumulada**, valor libro. Se calcula `depreciacionMensual` y **no** es la barra principal. |
| Por activo | No. Sale plano (misma cuota). | Mini grafico por ficha en `AltaActivoFijoDialog` / detalle sigue. |
| Categoria | La sala pide consolidado general. Un toggle "por categoria" no reemplaza la cuota. | Hay toggle por categoria. |
| Diseno | C2, sin wizard, tooltip. | C2 envuelve. Conservar ubicacion en reportes. |

**No acredita el caso:** un grafico consolidado de valor libro / acumulada. Tampoco el mini grafico plano de la ficha.

## Checks de diseno (anotar en la ejecucion)

Recorrer cada pantalla de este paquete en este orden (skill `almahue-diseno`). No dar por bueno un bloque solo porque ya es una tarjeta.

| Check | Donde | Pase | No es pase |
|---|---|---|---|
| C1 `PageHeader` | Balance, notas de cobro, reversas, maestro AF, reportes AF, auditorias | Titulo a la izquierda; export y botones a la derecha, misma fila; bajada no los baja | Export `secondary` / primario usado para Excel; filtros entre titulo y totales |
| Export `outline` | Listas y detalle de nota (P-09) | Excel/PDF blanco en el titulo; PDF de documento en `RowActions` | Unico Buscar custom; CSV de listado como si fuera detalle |
| C2 totales | Balance, notas (KPI), reportes AF | `CollapsibleLibroSection` + `KpiStatCard`, una fila, debajo del titulo | KPI suelto; segunda linea de tarjetas |
| C3 `DataTable` | Listas | `filterBarExtra` junto a busqueda; tipografia de cuerpo unica | Filtro arriba del titulo; periodo repetido |
| C8 `RowActions` | Notas, reversas, AF, auditoria | Una columna, iconos distintos, nombre al hover | Botones sueltos Editar/Contabilizar mezclados; dos columnas de acciones |
| Sin wizard extra | Asoex (P-03), calce (P-05), honorarios (P-20), notaria (P-21), AF (P-15) | Un `Modal` C4/C5 + `FormGrid` | `WIZARD_STEPS` de 3 pasos; wizard de carga Excel obligatorio |
| C9 avisos | AF sin factura (P-16); Excel invalido (P-08); notaria sin rendicion (P-21) | Mensaje a la izquierda, boton a la derecha, misma fila | Caja `bg-amber-50`; sidebar de aviso; silencio con `PENDIENTE` |
| Click = detalle | Todas las listas | Fila abre solo lectura; Editar datos aparte | Click abre el form editable |
| C7 `Badge` | Estados nota, solicitud, proforma, AF | Centrado; dos badges si conviven dos estados | Un texto mezclado "borrador / por pagar" |
| C10 Origen | Asiento de nota / cierre | Columna Origen, no boton duplicado en Acciones | Vinculo repetido |

## Orden sugerido cuando se ejecuten

1. P-24. UI sin tipo de contrato. No bloquea al resto.
2. P-01 y P-02. Balance (corte diario e exclusion). Independiente.
3. P-05, P-06, P-03, P-04. Notas: pinchar + filtro; no calza; Asoex; beneficiario.
4. P-07 y P-08. Excel opcional y rechazo. P-09 export de detalle.
5. P-10, P-11, P-12. Asiento OPB, tesoreria paga la **nota**, duplicado. Sin P-11 el ciclo no cierra.
6. P-17 y P-18. Cierre CC + FPR RUT.
7. P-13 y P-14. Reversa sobre ese asiento; periodo cerrado = linea.
8. P-15 y P-16. AF desde OC recepcionada; aviso sin factura.
9. P-23 y P-25. TAF y grafico de cuota.
10. P-20, P-21, P-22. Honorarios vs notaria (no unir en un codigo).
11. P-19 al final (ya hay eventos de reversa y AF).

## Que anotar en el informe de ejecucion

Por cada ID: empresa ALMAHUE EXPORT SPA; usuario; URL; ids (nota, facturas, asiento, proforma, OC, activo); estado final; si hubo llamada a billing-gateway / SII (debe ser ninguna); y la columna de sala vs hoy.

Reglas de fallo rapido (aunque la API de 200):

- P-01: el `hasta` es fin de mes.
- P-07: la UI dice "sin carga masiva" y no hay archivo.
- P-09: solo CSV del listado.
- P-11: las facturas estan bloqueadas **y** la nota no se puede pagar.
- P-14: mensaje de periodo contable cerrado sin editar la linea, o asiento de ajuste nuevo.
- P-16: alta `PENDIENTE` sin C9, o alta sin OC.
- P-20: 1003 al 14,5%.
- P-22: 1002 honorarios exige rendicion.
- P-25: barras de bruto / acumulada / valor libro como serie principal.

Diseno: si hay wizard extra en Asoex o acciones sueltas en notas, anotarlo en el P correspondiente; no abrir un P-26 de "pixel". El pase de negocio no perdona el wizard si la sala pidio una pantalla.
