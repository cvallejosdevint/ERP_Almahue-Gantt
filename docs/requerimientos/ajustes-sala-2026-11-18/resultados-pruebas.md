# Resultados de pruebas: ajustes de sala 18/11/2026

Fecha: 2026-11-18. Lectura: `plan-pruebas.md` (P-01 a P-28), `contraste-codigo.md`, `casos-de-uso.md`.

Empresa: **ALMAHUE EXPORT SPA** (`EMP-EXPORT`). Front `http://localhost:5174`. API `http://localhost:3001/api/v1` (`db=ok`). Playwright, viewport 1600x900, captura de pagina completa. No se achico la ventana.

No se emitio DTE (ni 33/34/52/56/61 ni 110). No se llamo al SII. No se pago. No se cerro ni reabrio el mes. No se corrio `prisma migrate deploy`. No se pulso Contabilizar. No se llamo `reabrirCierre`. No se esperaron 20 min de idle. No se marco Todos para "hacer pasar" un caso. No se cargo temporada para destrabar P-03. No se recargo con F5 para P-04.

Cuenta de sala AFRAN **no existe** en el seed holding local. Analogos holding (clave `demo123`, Modo real, chip 2026-11): Paula Mendez (contratistas / digitadora), Elena Rojas (compras), Valentina Diaz (OV), Natalia Bravo (jefatura / Mari), Hugo Saez (cierre bodega), Irene Soto (tesoreria). Periodo de sesion observado: noviembre 2026. El flag `almahue-erp-periodo-prompted` se anoto por contexto Playwright (no se borro el `localStorage` de una sesion de trabajo ajena).

Un pase es solo la columna **Resultado esperado (sala)**. Jest que confirma el codigo de hoy **no** acredita P-01 a P-24.

Capturas: `docs/requerimientos/ajustes-sala-2026-11-18/evidencia/`.

## 1. Comandos

Directorio Jest: `E:\source\repos\Almahue\ERP\erp_back`. Front node test: `ERP/erp_front`. Playwright: `ERP/qa-e2e/run-ajustes-sala-2026-11-18.mjs`.

### 1.1. Temporada catalogo y OV

```
npx jest --runInBand --testPathPattern="temporada-catalogo.util.spec|comercial-ov.spec" --verbose
```

```
Test Suites: 2 passed, 2 total
Tests:       23 passed, 23 total
```

`temporada-catalogo.util.spec.ts`: PASS (exige codigo del maestro 26/27; no cubre que Fran ingrese sin catalogo). `comercial-ov.spec.ts`: PASS (D16, confirmar OV, lookup). **No** cubre COMEX en el paso 1 (P-16).

### 1.2. Jerarquia `padreId` (P-24)

```
npx jest --runInBand --testPathPattern="contabilidad.service.spec" --testNamePattern="bulkCuentas|padre|nivel" --verbose
```

```
Tests: 29 skipped, 6 passed, 35 total
```

Cubre cuenta hija / `padreId` / nivel. **No** hay entidad Subcuenta ni N subcuentas en una linea de OC.

### 1.3. COMEX / EXPORTACION (P-16 / P-27)

```
npx jest --runInBand --testPathPattern="comercial.service.spec" --testNamePattern="COMEX|EXPORTACION" --verbose
```

```
Tests: 45 skipped, 4 passed, 49 total
```

Incluye `rechaza emitir EXPORTACION sin COMEX minimo antes de GoSocket`. Eso es emision 110, **fuera** de esta corrida (P-27). No cubre que el bloque viva en el paso 1.

### 1.4. Ingreso diario / periodo cerrado contratistas

```
npx jest --runInBand --testPathPattern="contratistas.service.spec" --testNamePattern="ingreso|temporada|periodo cerrado|reabrir|capturar" --verbose
```

```
Tests: 1 failed, 26 skipped, 8 passed, 35 total
```

Fallo: `guarda snapshot de la tarifa vigente al capturar un ingreso` - `prisma.temporada.findMany` no esta en el mock (`resolveIngresoUbicacion`). Confirma que el alta **pasa por el catalogo Temporada**. No se corrigio el spec. El 400 *No hay temporadas...* sigue siendo el codigo de hoy; un 400 **no** es pase de P-03.

`periodo cerrado sin solicitud autorizada no reabre el periodo y pide solicitar reversa`: PASS. Es el #16, no CU-10/CU-13.

### 1.5. Aviso fecha vs sesion (P-22)

```
node --experimental-strip-types --test src/lib/aviso-fecha-periodo.node.spec.ts
```

7 tests, todos pasaron. El modo `cierre` habla de *no se va a guardar* (mes cerrado). **No** cubre un mensaje al **enviar** OC de "fuera del mes de trabajo".

### 1.6. Lo que no hay spec

- Idle / ultima pestana (P-15): no hay spec. `JWT_EXPIRES_IN` default `8h` en `auth.module.ts`.
- `assertPeriodoAbiertoParaFecha` en `compras.service.spec.ts`: sin coincidencias.
- `abrirPeriodoContable` / `reabrirCierre`: sin spec que nombre esos metodos.
- Notas de cobro / `contabilizarNotaCobro`: **0** archivos `*.spec.ts`.
- Bandeja de nota de cobro: no hay spec.
- Subcuenta: no hay spec.

## 2. P-01 a P-28

Todos = no marcado, salvo donde se dice. Operador y URL en cada fila.

| ID | Resultado que pidio la sala | Resultado del codigo / pantalla actual | Veredicto |
|---|---|---|---|
| P-01 | Al iniciar, el selector de mes sale igual a Fran y a Mari. Si cierran sesion, vuelve a preguntar. | Contextos distintos. Paula y Natalia, ALMAHUE EXPORT SPA, `/login`. Tras "Mas tarde" el flag `almahue-erp-periodo-prompted` queda en `1`. Relogin de Natalia **sin** limpiar storage: el modal no sale. `logout` no limpia el flag. El modal no mira el rol; el hueco es el navegador. | Falla |
| P-02 | El rol de Fran no ve Parametrizacion de contratistas. Contratista va al panel operativo. | Paula (`pmendez@almahuexport.cl`), menu. Grupo Parametrizacion visible; child Contratista (`/catalogos/contratista`) aparece al expandir (evidencia en bandeja y en Valentina). ROL-CTR local trae `contratistas:read` y `contratistas:catalogs`. | Falla |
| P-03 | Ingreso de labores sin 400 de temporadas y sin anio 2026 suelto. | `/contratistas/ingreso-diario`. Titulo "Ingreso diario de labores". Chip T2026 / Noviembre. No se cargo corte para destrabar. No se guardo. Jest: el create llama `temporada.findMany`. Combo / sesion con 2026 suelto. | Falla |
| P-04 | El segundo Nuevo ingreso abre en blanco, sin F5. | El clic Nuevo no dejo el formulario medible (solo buscador del listado). No se uso F5. El codigo (`MockListPage` + primer maestro) sigue sin nacer vacio. No acredita el caso. | Falla |
| P-05 | Lo reciente arriba, sin ordenar a mano ni bajar al final. | `/contratistas/aprobaciones`. Lista vacia ("No hay aprobaciones pendientes"). Subtitulo de bandeja: "Proforma, Labor y Reversa". El API desc no acredita: la bandeja reordena `emitidoAt` asc. | Falla |
| P-06 | En auditoria, "reversa" pasa a "modificada" (flujo nuevo). | `/contratistas/auditoria`: 0 eventos. La bandeja de aprobaciones sigue diciendo **Reversa**. `auditoria-format.ts` mapea `REVERSAR` > Reversa. Un `SOLICITUD_REVERSA` del #16 no se uso para pasar el caso. | Falla |
| P-07 | PDF / detalle con campos y montos antes / despues. | `/contratistas/proformas` sin folio modificado. No se imprimio PDF "para evidencia". El print actual es una linea con el total. | Falla |
| P-08 | "Ir al documento" abre esa proforma sin marcar Todos. | 0 vinculos "Ir al documento". Check Todos no se marco. Los listados siguen con `PeriodoVistaToggle`. | Falla |
| P-09 | Indicio de modificacion en la ficha; no recorrer auditoria fila a fila. | Ficha / listado de proformas sin icono de modificacion. Reloj de trazabilidad no visible como indicio de ficha. | Falla |
| P-10 | UI de estado y reapertura de **modulo** (contratistas e insumos), sin ejecutar cierre. | `/contratistas/traspaso`: "Cierre contratistas: Abierto", Centralizar Contratistas, camino #16. No hay "solicitar reapertura de modulo". `/insumos/cierre` (Hugo): "Cerrar mes"; informa cierre, sin solicitud de modulo. No se llamo `reabrirCierre`. | Falla |
| P-11 | Usuario solicita; jefatura primer VB + motivo; contabilidad ejecuta. Sin abrir el mes. | No hay boton de solicitar reapertura de modulo. El POST de solicitud sigue exigiendo proforma. `reabrirCierre` es ejecucion directa (no se invoco). | Falla |
| P-12 | Compra, venta y tesoreria: se mira, no se ingresa si el mes contable cerro (gris). Sin candado propio. | No hay periodo `CERRADO` en la corrida (no se cerro uno). Wizard OC y OV operables (`pointer: auto`, `opacity: 1`). Tesoreria `/tesoreria/cartolas` (Irene) Importar visible. AvisoFechaPeriodo no pone gris. Un 400 solo en OC no se vio y no acreditaria ventas/tesoreria. | Falla |
| P-13 | Limite: no correr dos aperturas / recálculo / dos cierres. Anotar hueco. | No se abrio periodo, no Traspaso real, no `reabrirCierre`. Codigo: `abrirPeriodoContable` si `CERRADO` manda a reversas; `reabrirCierre` anula el asiento y al cerrar crea otro. Recálculo no atado. El ciclo de sala **no** esta. | Falla |
| P-14 | Aviso a contabilidad e icono post-cierre a auditoria de **ese** cierre. Sin disparar re-cierre. | Campana de Natalia: sin texto de reapertura / "ya puedes cerrar el contable". Icono post-cierre del #16 no se uso como sustituto. | Falla |
| P-15 | Idle ~20 min y cero pestanas > login. No copiar Agrosoft. No esperar 20 min aqui. | Sesion `erp.session` sin listener de idle ni de ultima pestana. Tope de token 8 h. Agrosoft por modulo inactivo no esta (correcto en ese subpunto). JWT vivo no es pase. | Falla |
| P-16 | Indicador exportacion + bloque COMEX en el **paso 1**. Sin 110. | `/comercial/ordenes-venta/nueva`, Valentina. Paso 1 "Datos generales y receptor": Indicador de venta = Venta. No hay Datos COMEX ahi. Menu "Importar COMEX" / "Emitir DTE" no se uso. Ver COMEX mas adelante no acredita. | Falla |
| P-17 | Cabecera Proveedor y Glosa; lineas cuenta / CC / precio; sin descripcion gemela ni cantidad. | Elena, `/compras/notas-cobro`, alta gasto directo (no se guardo para foto). Labels **Beneficiario** y **Observacion**. Linea: Descripcion *, Cantidad * = 1, Cuenta, Centro de costo, Precio. No es codigo 61. | Falla |
| P-18 | TC del dia informativo; moneda **por linea**; IVA en peso al TC del documento; tres monedas al aprobar. | Un selector Moneda en cabecera (CLP). 0 selects de moneda en la linea. Sin TC de documento distinto del de hoy. No se contabilizo. | Falla |
| P-19 | Fran genera; no contabiliza. Al aprobar se contabiliza. Hay bandeja. | Alta `Guardar borrador`. Sin bandeja de nota de cobro. Sin cadena. El POST `:id/contabilizar` desde `BORRADOR` sigue en codigo (no se pulso). | Falla |
| P-20 | Linea de imputacion **fija** visible (debe proveedores / haber quien pago); totalizado = seleccionado; pasa por P-19. | Alta embarcador no mostro linea fija. El asiento OPB del 27/10 al POST no se ejecuto y no acredita la pantalla ni la aprobacion. | Falla |
| P-21 | Fran envia OC; Mari ve la noti y el folio **sin** Todos. | No se envio una OC nueva (evita PIN / foto). Natalia en `/compras/aprobaciones`, sesion 2026-11, Todos **sin** marcar: "Sin aprobaciones en 2026-11. Marca Todos en esta pantalla para ver otros meses." El upsert existe; el cruce con el filtro no. | Falla |
| P-22 | Mensaje al **enviar** si la fecha no es el mes de sesion. | Wizard `/compras/ordenes/nueva`. El spec de aviso compara fecha vs codigo; modo cierre habla de mes cerrado. Enviar no exige mensaje "fuera del mes de trabajo". Noviembre abierto + descalce de sesion no se acredito. | Falla |
| P-23 | Detalle de aprobacion: cuenta, centro de costo, elemento de costo. Sin aprobar para foto. | `/compras/aprobaciones` vacia; no se abrio tabla de lineas. El wizard de alta no acredita el resumen. Codigo de bandeja: descripcion, cantidad, precio, total. | Falla |
| P-24 | Subcuentas de gestion bajo la cuenta; linea OC con cuenta + subcuenta(s). | `/catalogos/plan-cuentas` (Natalia): categorias / NIV / checks. Botones Nueva categoria, no "Agregar subcuentas". Jest `padreId` no es subcuenta de gestion. | Falla |
| P-25 | Limite: corregir la linea (#16) no acredita reapertura 18/11. | Traspaso = centralizar / reversa de folio. No se ejecuto reversa. Anotar: el #16 esta; el camino de movimientos nuevos no. | Pasa |
| P-26 | Limite: anular el asiento de cierre no acredita actualizarlo. No llamar `reabrirCierre`. | No se llamo. Efecto documentado: anula + asiento nuevo. Hueco de CU-13 anotado. | Pasa |
| P-27 | Limite: COMEX se juzga en el wizard; no emitir 110. | Se miro el wizard (paso 1 y avance). Cero clic en Emitir DTE. Cero CAF / GoSocket. COMEX en paso posterior se anota en P-16, no como pase de producto. | Pasa |
| P-28 | Limite: contabilizar el borrador no acredita aprobar. No pulsar Contabilizar con Fran. | No se pulso. El momento del asiento sigue siendo el POST desde `BORRADOR`. Un asiento OPB correcto del 27/10 no se busco. | Pasa |

## 3. Cierre

Conteo contra la sala: **4 Pasa** (P-25, P-26, P-27, P-28, limites de corrida), **24 Falla** (P-01 a P-24), **0 Bloqueo**.

El stack respondio (`db=ok`, front 200). Los Jest que pasaron describen el as-is (catalogo temporada, `padreId`, COMEX al emitir, aviso de mes cerrado). Eso no implementa lo pedido el 18/11.

No se corrigio ningun bug de producto.
