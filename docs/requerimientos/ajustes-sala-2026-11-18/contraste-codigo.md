# Contraste de código: ajustes de sala 18/11/2026

Fecha: 2026-11-18. Fuentes: `casos-de-uso.md` (CU-01 a CU-24), `plan-integracion.md`, `plan-pruebas.md`. Este archivo contrasta ese plan con el código leído ese día. No propone un parche. El agente que sigue ejecuta las pruebas del comportamiento actual contra esta lectura.

Un 200 de `reabrirCierre`, un POST `:id/contabilizar` desde `BORRADOR`, un COMEX en el paso 3, un check **Todos** o un JWT vivo a las 8 h no acreditan el caso de la sala.

Carlos en la sala es hipotesis. Gana la transcripcion (Mari / Fran). El unificado #16 del 27/10 (corregir linea de proforma ya centralizada, sin reabrir por eso) sigue en su camino. Este paquete agrega reapertura de modulo para **movimientos nuevos**.

Empresa de lectura: ALMAHUE EXPORT SPA, local. No se emite DTE, no se paga, no se cierra el mes y no se corre `prisma migrate deploy`.

## 1. Veredicto por pieza

| Pieza | Veredicto | CU | Por qué |
|---|---|---|---|
| `PeriodoSetupModal` + `getPeriodosContables` | CONSERVAR | CU-01 | Es el selector de mes de trabajo. El modal no mira el rol. Sirve para Fran, Mari y el resto. No es un DTE. |
| Flag `localStorage` `almahue-erp-periodo-prompted` (`readPeriodoPrompted` / `writePeriodoPrompted`) | CAMBIAR | CU-01, CU-15 | Si ya es `1` (confirmar o Mas tarde), el siguiente login en esa maquina no pregunta. Mari y Fran en el mismo navegador no reciben el mismo trato. `logout` no lo limpia. |
| `AppSettingsProvider`: abre el modal si el usuario y la empresa estan listos y el flag no es `1` | CONSERVAR el gancho de post-login | CU-01 | El hueco no es el rol; es el flag por navegador. |
| Grupo de menu Contratistas (`/contratistas`, ingreso, proformas, aprobaciones, traspaso) | CONSERVAR | CU-02 | Es el panel operativo. Mari: al apretar Contratista deberia ir ahi, no a parametrizar. |
| Child Parametrizacion > Contratista (`/catalogos/contratista`, alias `/contratistas/parametrizacion`) con `anyOf` `contratistas:read` / `catalogos:read` / `contratistas:catalogs` | CAMBIAR | CU-02 | Con el rol de Fran (`contratistas:read`) el item aparece. No se pide un permiso nuevo; sobra esa entrada para analista / digitadora (Reu2). |
| `ParametrizacionContratistasPage` y el maestro `Temporada` | CONSERVAR para quien parametriza | CU-02, CU-03 | El corte 26/27 vive ahi (11/10). Fran no lo carga. Quitar el item del rol de Fran no borra el catalogo. |
| `createIngresoLaborDiario` > `resolveIngresoUbicacion`: 400 si el catalogo `Temporada` esta vacio | CAMBIAR | CU-03 | El texto (*No hay temporadas en Parametrizacion. Cargue el corte...*) no describe el hueco de Fran y bloquea el ingreso. |
| Combo temporada: `temporadaPreferida` y, si no hay corte, `defaultValue` = `periodoContable.temporada` (anio de sesion, hoy 2026) | CAMBIAR | CU-03 | El 2026 suelto no es una temporada. El corte no es el anio del mes de trabajo. |
| Cargar una temporada en parametrizacion "para destrabar" | NO USAR PARA ESTE CASO | CU-03 | Atajo de sala. No es el diseno. No acredita P-03. |
| `MockListPage.openCreate` + `initialValues` al abrir el alta | CONSERVAR el abrir/cerrar | CU-04 | Al guardar se cierra el modal (`setFormOpen(false)`) y el siguiente Nuevo arma valores iniciales. Recargar la pagina no es el camino. |
| Efecto de combos en `MockListPage`: si el valor no calza, pone `defaultValue` o el **primer** maestro | CAMBIAR | CU-04 | El segundo ingreso puede nacer con contratista (y otros selects) del primer option. `formValues` del alta anterior sigue hasta el nuevo `openCreate`. |
| Recargar (F5) para "limpiar" el segundo ingreso | NO USAR PARA ESTE CASO | CU-04 | Puede parecer pase. Es fallo del caso. |
| API `proformaContratista` `orderBy` `periodo desc`, `numero desc` | CONSERVAR | CU-05 | El listado de proformas ya trae lo reciente primero. |
| `AprobacionesContratistasPage`: reordena `tsEmision(emitidoAt)` **ascendente** | CAMBIAR | CU-05 | La pantalla que veian (bandeja). Lo nuevo queda abajo. Fran busca al final. |
| Ordenar a mano, filtrar o scrollear al final | NO USAR PARA ESTE CASO | CU-05 | No acredita P-05. |
| Rastro `auditoriaContratista` (no borrar historial) | CONSERVAR | CU-06 | Mari pide cambiar el nombre, no el rastro. |
| `auditoria-format.ts` `REVERSAR` > Reversa; tipo de fila `'Reversa'`; acciones `REVERSAR` / `REVERSA` / `SOLICITUD_REVERSA` | CAMBIAR para el flujo nuevo | CU-06 | El 18/11 es modificacion mandada junto con la aprobacion [26:10], no una reversa aparte. |
| Registro `SOLICITUD_REVERSA` del unificado #16 | CONSERVAR como reversa de ese camino | CU-06, P-25 | Sigue siendo reversa de linea. No se usa para "pasar" CU-06. |
| `printProformaContratista`: una linea con el total | CAMBIAR | CU-07 | No muestra campos ni montos antes/despues. El total (505 en sala) puede salir dos veces. |
| `SolicitudReversaEdicion.modificaciones` (JSON) | CONSERVAR el deposito | CU-07 | Guarda el recorte. La UI de Traspaso lo usa post-cierre del #16; no es el PDF de aprobacion. |
| `ProformaTrazabilidadModal` / reloj (`EntityTraceTimeline`) | CAMBIAR el contenido | CU-07, CU-09 | El visor existe. Hoy: "solicitud de la reversa" sin montos. La sala pide antes/despues para aprobar sin ir a ciegas. |
| `PeriodoVistaToggle` / `usePeriodoVista` en listados | CONSERVAR como filtro de lista | CU-08, CU-21 | Filtra por mes de sesion salvo Todos. No es el vinculo ni la noti. |
| "Ir al documento" que cae al listado filtrado | CAMBIAR | CU-08 | Sesion septiembre vs folio noviembre: no aparece hasta Todos. Mari lo vive. El vinculo tiene que abrir **esa** proforma. |
| Marcar Todos para hallar el folio | NO USAR PARA ESTE CASO | CU-08, CU-21 | Atajo. No acredita P-08 ni P-21. |
| Ficha de proforma (sin icono de modificacion) | CAMBIAR | CU-09 | No hay rastro en la ficha. Obliga auditoria detalle por detalle. Mari: "Si" al indicio [24:41] [25:13]. |
| Recorrer auditoria fila a fila como camino feliz | NO USAR PARA ESTE CASO | CU-09 | Distinto del icono post-cierre de CU-14. |
| `PeriodoCierreContratista` + Traspaso (cierre aparte de contratistas) | CONSERVAR el candado de modulo | CU-10, CU-12 | Reu4 as-is. Compra / venta / tesoreria no tienen este cierre. |
| `CierreBodega` (insumos se cierran aparte) | CONSERVAR el candado de modulo | CU-10 | Misma regla. UI: si `cerrado`, informa quien/cuando/asiento; no ofrece solicitud de modulo. |
| UI Traspaso = solicitud de reversa atada a **proformas** | NO USAR PARA ESTE CASO como reapertura de modulo | CU-10, CU-11, P-25 | Es el #16. Mari pide espacio de estado (fecha, motivo, abierto/cerrado) y camino para **cargar** faltantes. |
| `reabrirCierre` / `reabrirCierreBodega`: ejecucion directa, anula el asiento, exige contable no `CERRADO` | CAMBIAR el significado | CU-10, CU-11, CU-13 | Existe API. No es el flujo de dos vistos. Anular el comprobante no es "actualizarlo" al re-cerrar. Un 200 no acredita P-10 ni P-13 (P-26). |
| `crearSolicitudReapertura` / `SolicitudReversaEdicionService.crear`: exige proforma (`Proforma no encontrada para la solicitud`) | CAMBIAR | CU-11 | El POST se llama reapertura y es tramite de reversa de folio. El usuario normal no tiene **solicitar reapertura de modulo**. |
| Vistos `aprobarVbContratistas` / `aprobarVbContabilidad`; al segundo visto, si hay `proformaId`, auto-`reversarProforma` | CONSERVAR el patron de dos vistos **del #16** | CU-11, P-25 | No es el VB de jefatura + ejecucion de contabilidad sobre el **modulo**. El jefe no "tiene el control del modulo" [38:15]. |
| `abrirPeriodoContable` si `CERRADO`: *Un periodo cerrado no se reabre...* y manda a reversas | CAMBIAR para el ciclo de CU-13 | CU-13 | Ese texto es el #16. La sala, si el contable tambien esta cerrado, abre contable y despues el modulo [44:43]. |
| 409 de `reabrirCierre` cuando el contable esta `CERRADO` (*Primero debe reabrirse el período contable*) | CONSERVAR el orden de candados | CU-13 | Encaja con "no basta abrir solo contratistas". No ejecuta la apertura contable. |
| Al reabrir: anular asiento de traspaso + reversa; al cerrar otra vez: asiento **nuevo** | CAMBIAR | CU-13 | Mari: el asiento de centralizacion se **modifica** con las proformas nuevas [36:43]. No asiento de ajuste aparte (eso sigue #16 de una linea). |
| Recalculo de saldos del periodo siguiente atado a este re-cierre | CAMBIAR | CU-13 | `runCentralizacion` existe en contabilidad. No esta colgado de este ciclo de modulo. |
| Asiento de ajuste para una sola proforma ya incluida | NO USAR PARA ESTE CASO | CU-13, P-26 | Piso 05/11. Sigue prohibido. |
| `NotificacionesService.upsert` (ya usado en OC y proforma) | CONSERVAR el mecanismo | CU-14, CU-21 | Sirve para avisar a un `userId`. Hoy no hay tipo de reapertura de modulo ni de "ya puedes cerrar el contable". |
| Aviso *Modificada post-cierre* colgado de `SolicitudReversaEdicion` | NO USAR PARA ESTE CASO | CU-14 | Es el #16 (linea). No es el ciclo ingresos nuevos > re-cierre. No es el indicio de ficha de proforma (CU-09). |
| Sello permanente del periodo | CONSERVAR la ausencia | CU-14 | Mari no lo quiere [46:50]. No inventar el flag. |
| `assertPeriodoAbiertoParaFecha` al crear/editar OC (400 si el mes esta `CERRADO`) | CONSERVAR el gate de OC | CU-12 | Sin cierre propio de compras. Un 400 solo no pone la pantalla gris de Agrosoft [42:55]. |
| Wizard comercial / tesoreria sin el mismo assert | CAMBIAR | CU-12 | Se puede operar hasta que el asiento choque. La sala: se mira, no se guarda (gris). |
| Cierre particular de compra / venta / tesoreria | CONSERVAR que **no** exista | CU-12 | Mari: esos tres se atan al mes contable [39:51]. No copiar Traspaso ahi. |
| Pantalla gris de consulta (as-is Agrosoft) | CAMBIAR | CU-12 | `AvisoFechaPeriodo` avisa; no deshabilita el alta como el comprobante gris. |
| `JWT_EXPIRES_IN` default `8h`; sesion `erp.session` | CONSERVAR como tope de token | CU-15 | No es cierre por inactividad ni por cero pestanas. |
| Listener de idle (~20 min Mari) y de ultima pestana del ERP | CAMBIAR | CU-15 | No hay `visibilitychange` ni canal entre pestanas. Carlos habla de una hora: hipotesis. El numero queda a definir; el caso es que **existan** los dos ganchos. |
| Bloqueo por modulo inactivo de Agrosoft | CONSERVAR que **no** se copie | CU-15 | Mari se queja de eso [42:34]. Correcto que no este. La falta de idle sigue siendo hueco. |
| Indicador de venta (incluye Exportacion) en el **paso 1** de `EmitirDocumentoPage` modo OV | CONSERVAR | CU-16 | Al elegir `EXPORTACION` llama `applyComexDefaults`. En sala el paso 1 no lo mostraba [58:39]; en codigo local el combo **si** esta en el paso 1. |
| Bloque **Datos COMEX / exportacion** en el **paso 3** (`step === 3`), solo si ya eligio EXPORTACION | CAMBIAR | CU-16 | Mari pide marcar exportacion **y** cargar COMEX en el paso 1 [01:00:40]. Ver COMEX en el paso 3 no acredita P-16. |
| Guardar OV confirma stock; facturar = Emitir DTE desde OV `CONFIRMADA` | CONSERVAR | CU-16 | Analista Comex arma la OV; el jefe factura. No hay menu aparte. |
| Hipotesis de Carlos: emitir 110 saltandose la OV | NO USAR PARA ESTE CASO | CU-16, P-27 | Mari la corta [58:00]. No se emite 110 en este paquete. |
| Check de empresa "maneja inventario" / #25 | NO USAR PARA ESTE CASO | (pendiente) | Hipotesis Carlos. MJ pide vuelta con Agustin. No hay CU. |
| Tipo `GASTO_DIRECTO` y asiento del 27/10 | CONSERVAR | CU-17 | Excel "nueva nota de credito" = este alta, no NC SII 61. El caso es la pantalla. |
| Labels Beneficiario / Observacion; linea exige descripcion (si no, copia glosa); cantidad default 1 y `> 0` | CAMBIAR | CU-17 | Sala: proveedor, glosa; sin descripcion gemela; sin cantidad (servicios). Quedan cuenta, CC y precio. |
| Alta NC codigo 61 | NO USAR PARA ESTE CASO | CU-17 | No mezclar el rotulo Excel. |
| Selector de moneda en **cabecera**; `contabilizarNotaCobro` en esa moneda | CAMBIAR | CU-18 | Sala: TC del dia informativo; moneda **por linea**; contabilizacion USD + CLP + CNY; IVA siempre en peso al TC del **documento**. |
| IVA/TC del libro de compras como sustituto | NO USAR PARA ESTE CASO | CU-18 | Mari: la nota de gasto no es el libro [01:13:37]. |
| Alta nota `BORRADOR` | CONSERVAR | CU-19 | Fran genera. |
| POST `:id/contabilizar` desde `BORRADOR` con `compras:write` | CAMBIAR | CU-19, P-28 | El 27/10 (sin cadena / segundo acto) queda **acotado**. Fran no contabiliza directo [01:16:29]. Al aprobar se contabiliza solo [01:17:58]. Un 200 de ese POST es fallo de P-19. |
| `AprobacionOc` / bandeja de OC reutilizada como cadena de nota de cobro | NO USAR PARA ESTE CASO | CU-19 | Hoy no hay bandeja de nota. El organigrama real no esta cerrado en esta sala; no se rediseña aca. |
| Asiento embarcador al contabilizar: debe por factura (auxiliar RUT proveedor) / haber embarcador | CONSERVAR el dibujo del 27/10 | CU-20 | Confirma [01:41:50]. Nace hoy en el POST, no al aprobar (CU-19). |
| Alta embarcador: facturas pinchadas, sin linea de imputacion **fija** visible | CAMBIAR la pantalla | CU-20 | La linea fija (debe proveedores / haber quien pago) tiene que verse en el alta. Totalizado = seleccionado. |
| Trio cuenta / CC / elemento en embarcador | NO USAR PARA ESTE CASO | CU-20 | Eso es gasto directo (CU-17) y detalle OC (CU-23). El Excel mezcla pantallas. |
| `notificarPasoPendiente` (`OC_PENDIENTE`, upsert por `aprobadorId`, `href` `?open=`) | CONSERVAR el upsert | CU-21 | La fila existe. En sala "aqui no me llego" [02:17:40]; con Todos a veces si. |
| Bandeja `AprobacionesOcPage` + `periodoVista.filter` por fecha de OC | CAMBIAR el cruce con la noti | CU-21 | El href abre el detalle si la fila esta en la lista filtrada. Sesion septiembre vs OC noviembre: sin Todos no se ve. La cadena Mario o Mari o Lupe **no se cierra**. |
| Primer eslabon actual (Mario / Mari / Lupe) | CONSERVAR | CU-21 | Organigrama pendiente de dato de Mari. No hay CU de rediseno. |
| `AvisoFechaPeriodo` modo `cierre` **bajo la fecha** del wizard OC | CAMBIAR el momento y el texto | CU-22 | Compara `aaaa-mm` de la fecha con el codigo de sesion. Noviembre abierto + sesion septiembre: dice que si ese mes esta **cerrado** no se guarda. No es "estas enviando fuera del mes de trabajo". Enviar no exige un mensaje propio. |
| Aviso de mes **cerrado** como sustituto del descalce sesion vs fecha | NO USAR PARA ESTE CASO | CU-22 | P-12 / gate de periodo CERRADO es otro hecho. |
| IDs `cuentaContableId`, `centroCostoId`, `elementoCostoId` en lineas de OC (wizard los pide) | CONSERVAR | CU-23 | Los datos estan. Verlos en el alta no acredita el resumen de aprobacion. |
| Tabla de lineas en `AprobacionesOcPage`: insumo, cantidad, precio, total; distribucion CC si hay prorrateo | CAMBIAR | CU-23 | Faltan cuenta, centro de costo y elemento de costo. Sin rotulo "area de negocio" (Mari se corrige): eso se conserva. |
| Orden aprobar y despues recepcion | CONSERVAR | CU-23 | Mari confirma el orden actual [02:22:00]; no lo invierte. |
| `CuentaContable` jerarquia `padreId` / `nivel` / `noImputable` y flags de cheque | CONSERVAR la cuenta que agrupa y la lista de cheque | CU-24 | Una cuenta hija imputable **no** es subcuenta de gestion. No reconfigurar el cheque por subcuenta. |
| Entidad Subcuenta colgada de la cuenta; boton agregar subcuentas; N subcuentas por linea de OC | CAMBIAR | CU-24 | No existe. Hoy el desglose se parece al articulo (flete insumo / flete admin). Balance por cuenta; gestion por subcuenta. Una subcuenta no se comparte entre cuentas. |
| Articulo de la linea como "subcuenta" | NO USAR PARA ESTE CASO | CU-24 | Mari: no inflar 20 cuentas Fletes. |
| `workflows-admin` legacy | NO USAR PARA ESTE CASO | todos | No mezclar con grupos / escalas. El organigrama pendiente no se cierra aqui. |
| Emision DTE / GoSocket / CAF / billing-gateway | NO USAR PARA ESTE CASO | CU-16, P-27 | COMEX se juzga en el wizard de OV. Cero 110. |
| Invoice de exportacion recibido | NO USAR PARA ESTE CASO | CU-16 | Hecho operativo [01:01:03]. No alta. |
| Filtro por subcuenta en detalle de OC | NO USAR PARA ESTE CASO | (seccion 3) | Carlos pregunta; Mari no cierra. |
| Reu5 (expiracion de periodo, interno) | NO USAR PARA ESTE CASO | - | No hubo cliente. |

## 2. Que se conserva

- El selector de mes existe y no es privilegio de rol. El catalogo de periodos (`PeriodoContable`) sigue alimentandolo.
- Contratistas operativo (ingreso, proformas, bandeja, traspaso) y el maestro de temporadas para quien **si** parametriza.
- El listado API de proformas ya ordena reciente primero. El rastro de auditoria no se borra.
- Contratistas e insumos se cierran aparte del mes contable. Compra, venta y tesoreria **no** tienen ese candado: eso es CU-12, no un cuarto cierre.
- El 409 "primero el periodo contable" al reabrir el modulo.
- El mecanismo de campana (`NotificacionesService.upsert`) y el upsert de OC al enviarla.
- El indicador Exportacion en el paso 1 del wizard de OV; guardar OV y facturar el jefe desde la OV. Reu6 (nota de venta / OV) no se reabre para inventar otro documento.
- Notas de cobro como documento propio (`GASTO_DIRECTO` / `EMBARCADOR`), no NC 61. El asiento OPB del 27/10 (debe proveedores / haber embarcador) se confirma.
- Alta de nota en `BORRADOR`. Datos de imputacion ya guardados en lineas de OC.
- Primer eslabon de OC el de hoy. Sin rediseno de organigrama.
- El #16 del 27/10 (linea, dos vistos, sin asiento de ajuste, sin reabrir por esa correccion) sigue para **editar** lo ya centralizado.
- No copiar el bloqueo por modulo inactivo de Agrosoft. No sello permanente del periodo.

Mostrar COMEX en el paso 3, ver Parametrizacion con Fran, o usar Traspaso como "reapertura" no acredita los casos.

## 3. Que hay que cambiar

La sesion pregunta el mes **a todos** cada vez que inician, no una vez por navegador. Al cerrar por idle o por cero pestanas (CU-15), vuelve a preguntar (el flag de hoy no se limpia en `logout`).

El rol de Fran no entra a Parametrizacion de contratistas. El ingreso diario no se bloquea por catalogo vacio ni ofrece 2026 suelto. El segundo alta nace en blanco. La bandeja pone lo reciente arriba. El flujo nuevo se lee "modificada" (no "reversa"), con antes/despues, indicio en la ficha e "Ir al documento" sin Todos.

Reapertura de **modulo** (contratistas e insumos) es distinta de `SolicitudReversaEdicion` de un folio. Usuario solicita; jefatura primer VB + motivo; contabilidad abre y cierra. Si el mes contable tambien esta cerrado: dos aperturas, movimientos nuevos, asiento de cierre **actualizado**, recalculo, dos cierres, avisos e icono a la auditoria de ese cierre. Ejecutar `reabrirCierre` que anula el asiento es el fallo de P-26.

Compra / venta / tesoreria: gris / no guardar si el mes contable cerro. Sin candado propio.

OV de exportacion: COMEX junto al indicador en el **paso 1**. No emitir 110 aqui.

Notas de cobro: titulos y lineas de gasto; moneda por linea y tres monedas / IVA CLP al TC del documento; linea fija de embarcador; **aprobacion** y asiento al aprobar (acota 27/10).

OC: mensaje al **enviar** si la fecha no es el mes de sesion; noti y bandeja sin depender de Todos; cuenta / CC / elemento visibles al aprobar.

Plan de cuentas: subcuentas de gestion bajo la cuenta, no inflar el balance ni reusar el articulo.

## 4. Pruebas de hoy

Siguen validas para lo que dicen. Un pase de esas specs no es un pase de P-01 a P-24.

| Prueba | Veredicto | Que cubre | Que no cubre |
|---|---|---|---|
| `aviso-fecha-periodo` / `useAvisoFechaPeriodo` (si hay spec de mensaje) | CONSERVAR | Compara fecha vs codigo de sesion; modo `cierre` habla de mes cerrado. | El acto de **enviar** OC. El texto "fuera del mes de trabajo". |
| `contabilidad.service.spec.ts` jerarquia `padreId` | CONSERVAR | Alta de cuenta hija, nivel, no tocar cheque al crear hija. | Entidad Subcuenta. N subcuentas en una linea de OC. |
| `emitir-ov-helpers` / wizard OV | CONSERVAR | Indicador, COMEX, mapeo 110. | Que el bloque COMEX este en el paso 1. No emite 110 (P-27). |
| Specs de `createIngresoLaborDiario` / temporada (si existen) | CONSERVAR | 400 con catalogo vacio es el codigo de hoy. | CU-03 pide que Fran **pueda** ingresar. Un 400 no es pase de P-03. |
| Specs de `reabrirCierre` / `abrirPeriodoContable` | CONSERVAR | 409 si contable cerrado; *Un periodo cerrado no se reabre*. | CU-13 pide reabrir el contable para el ciclo y actualizar el asiento. |
| Specs de `notas-cobro` contabilizar embarcador | CONSERVAR el dibujo debe/haber | Asiento OPB del 27/10. | Aprobacion + asiento al aprobar (CU-19). Linea fija en el alta (CU-20). |
| `compras.service.spec.ts` `assertPeriodoAbiertoParaFecha` | CONSERVAR | OC no se emite en mes CERRADO. | Gris de ventas y tesoreria (CU-12). |

No hay spec de idle / ultima pestana. No hay spec de bandeja de nota de cobro. No hay spec de subcuenta.

## 5. Hechos del codigo que el ejecutor no debe tomar por pase

- El modal de periodo sale si el flag no esta en `1`. Si Fran lo ve y Mari no, es el hueco de CU-01.
- Parametrizacion > Contratista con `contratistas:read` no acredita CU-02.
- Cargar el corte 26/27 para que desaparezca el 400 no acredita CU-03.
- F5 en el segundo ingreso no acredita CU-04.
- API `periodo desc` no acredita la bandeja si esta reordena ascendente.
- Seguir leyendo "Reversa" no acredita CU-06. Un PDF que solo repite el total no acredita CU-07.
- Todos para "Ir al documento" o para la bandeja de OC no acredita CU-08 ni CU-21.
- Auditoria fila a fila no acredita CU-09. El icono post-cierre del #16 no acredita CU-14.
- `SolicitudReversaEdicion` atada a folio, o `reabrirCierre` que anula, no acreditan CU-10 / CU-13.
- Un 400 solo en OC no acredita tesoreria ni ventas (CU-12).
- JWT 8 h no es idle ni ultima pestana.
- Indicador Exportacion en paso 1 **si** COMEX sigue en paso 3 no acredita CU-16. Emitir 110 para "hacer aparecer" el bloque esta prohibido en la corrida.
- Beneficiario / Observacion / cantidad 1 no acreditan CU-17. Moneda de cabecera no acredita CU-18. Contabilizar el borrador no acredita CU-19.
- `AvisoFechaPeriodo` bajo la fecha que habla de mes cerrado no acredita CU-22 cuando noviembre esta abierto.
- Tabla de aprobacion con descripcion / cantidad / precio / total no acredita CU-23.
- `padreId` o el articulo no acreditan CU-24.

## 6. P-01 a P-28: sala frente al codigo de hoy

"Cumple" solo si el comportamiento actual es el de la columna esperada de `plan-pruebas.md`.

| ID | CU | Esperado de la sala | Comportamiento actual | Juicio | Archivo y funcion |
|---|---|---|---|---|---|
| P-01 | CU-01 | Pregunta el mes a todos al iniciar. | Modal si `almahue-erp-periodo-prompted` no es `1`. No mira rol. Flag por navegador; logout no lo limpia. | no cumple | `appSettings.ts`, `AppSettingsProvider.tsx`, `PeriodoSetupModal` |
| P-02 | CU-02 | Fran sin Parametrizacion de contratistas. Contratista va al panel operativo. | Child `/catalogos/contratista` con `contratistas:read`. Grupo Contratistas tambien con ese permiso. | no cumple | `Sidebar.tsx`, `pantallas-permisos.ts`, `App.tsx` (alias) |
| P-03 | CU-03 | Ingresa labores. Sin 400 de temporadas. Sin 2026 suelto. | Catalogo vacio > 400. Combo: corte o anio de sesion. | no cumple | `contratistas.service.ts` `resolveIngresoUbicacion`; `IngresoLaborDiarioPage.tsx` |
| P-04 | CU-04 | Segundo alta en blanco, sin F5. | `openCreate` arma iniciales; el efecto de select pone el primer maestro. | no cumple | `MockListPage.tsx` |
| P-05 | CU-05 | Reciente arriba. | API desc; bandeja reordena `emitidoAt` asc. | no cumple | `AprobacionesContratistasPage.tsx`; listado API `orderBy` periodo/numero desc |
| P-06 | CU-06 | Rotulo modificada (flujo nuevo). | Tipo Reversa; `REVERSAR` > Reversa. | no cumple | `auditoria-format.ts`, `AprobacionesContratistasPage.tsx` |
| P-07 | CU-07 | Antes/despues de campos y montos. | PDF: una linea con el total. Trazabilidad sin montos. | no cumple | `contratistas-proforma-print.ts`, `ProformaTrazabilidadModal.tsx` |
| P-08 | CU-08 | Ir al documento abre esa proforma sin Todos. | Listados con `PeriodoVistaToggle`. | no cumple | listados contratistas + `usePeriodoVista` |
| P-09 | CU-09 | Indicio en la ficha; historial con montos. | Sin rastro en ficha. | no cumple | ficha proforma; `ProformaTrazabilidadModal.tsx` |
| P-10 | CU-10 | UI de estado y reapertura de modulo (sin ejecutar cierre). | Traspaso = #16. Insumos: cerrado informa; sin solicitud de modulo. API `reabrirCierre` existe y anula. | no cumple | Traspaso; `CierreBodegaPage.tsx`; `reabrirCierre` / `reabrirCierreBodega` |
| P-11 | CU-11 | Solicitar / VB jefe / contabilidad ejecuta (sin abrir el mes). | POST exige proforma. `reabrirCierre` es ejecucion directa. Vistos del #16 auto-reversan folio. | no cumple | `solicitud-reversa-edicion.service.ts` `crear`; `aprobarVbContabilidadSolicitud` |
| P-12 | CU-12 | Sin candado propio; gris / no guardar si el contable cerro. | OC 400. Comercial aviso. Tesoreria sin `assertPeriodoAbierto`. Sin gris Agrosoft. | no cumple | `compras.service.ts` `assertPeriodoAbiertoParaFecha`; tesoreria; wizard comercial |
| P-13 | CU-13 | Limite: no correr el ciclo. Anotar hueco. | `abrirPeriodoContable` niega CERRADO. `reabrirCierre` anula y crea otro asiento. Recalculo no atado. | no cumple (anotar; no ejecutar) | `contabilidad.service.ts` `abrirPeriodoContable`; `reabrirCierre` |
| P-14 | CU-14 | Aviso a contabilidad e icono a auditoria del cierre. | Campana de OC/proforma. Icono post-cierre = #16. | no cumple | `NotificacionesService`; Traspaso post-cierre |
| P-15 | CU-15 | Idle ~20 min y cero pestanas > login. No copiar Agrosoft. | JWT 8 h. Sin listeners. Agrosoft no copiado. | no cumple | `auth.module.ts`; `AuthProvider.tsx` |
| P-16 | CU-16 | Indicador + COMEX en paso 1. Sin 110. | Indicador en paso 1. COMEX en paso 3. | no cumple | `EmitirDocumentoPage.tsx` (`step === 1` vs `step === 3`) |
| P-17 | CU-17 | Proveedor, glosa; sin descripcion ni cantidad. | Beneficiario, Observacion, descripcion, cantidad. | no cumple | `NotasCobroPage.tsx`; `createNotaCobroDirecta` |
| P-18 | CU-18 | TC informativo; moneda por linea; IVA CLP al TC del documento; tres monedas al aprobar. | Moneda de cabecera; asiento en esa moneda. | no cumple | `NotasCobroPage.tsx`; `contabilizarNotaCobro` |
| P-19 | CU-19 | Fran no contabiliza; al aprobar se contabiliza. | POST contabilizar desde BORRADOR. Sin bandeja. | no cumple | `notas-cobro.service.ts` / controller `:id/contabilizar` |
| P-20 | CU-20 | Linea fija visible; totalizado = seleccionado; pasa por P-19. | Asiento OPB al POST. Alta sin linea fija. | parcial | `contabilizarNotaCobro` (dibujo); alta embarcador (UI) |
| P-21 | CU-21 | Mari recibe noti y ve el folio sin Todos. | Upsert al aprobador. Bandeja filtra por mes. `?open=` no cambia Todos. | no cumple | `notificarPasoPendiente`; `AprobacionesOcPage` |
| P-22 | CU-22 | Mensaje al enviar si la fecha no es el mes de sesion. | Aviso bajo la fecha; texto de mes cerrado. Enviar sin mensaje propio. | no cumple | `AvisoFechaPeriodo`; `mensajeAvisoFechaPeriodo`; `OrdenCompraWizardPage.tsx` |
| P-23 | CU-23 | Cuenta, CC y elemento en el detalle de aprobacion. | Tabla: descripcion, cantidad, precio, total. IDs en backend. | no cumple | `ComprasPages.tsx` `AprobacionesOcPage` |
| P-24 | CU-24 | Subcuentas bajo la cuenta; linea con cuenta + subcuenta(s). | Solo `CuentaContable` + articulo. | no cumple | plan de cuentas; lineas de OC |
| P-25 | limite | #16 sigue para la linea; no acredita reapertura 18/11. | `crear` exige proforma; front ataja 404 a `accion=reversar`. | cumple como limite (el #16 esta; el 18/11 no) | `solicitud-reversa-edicion.service.ts`; Traspaso |
| P-26 | limite | Anular el asiento no acredita actualizarlo. No llamar `reabrirCierre`. | Documentado: anula + asiento nuevo. | cumple como limite (hueco anotado) | `reabrirCierre` |
| P-27 | limite | COMEX en wizard; no emitir 110. | COMEX en paso 3. Facturar = Emitir DTE, no usado. | cumple como limite | `EmitirDocumentoPage.tsx` |
| P-28 | limite | Contabilizar el borrador no acredita aprobar. No pulsar Contabilizar con Fran. | El boton/POST existe. | cumple como limite | `NotasCobroPage.tsx` `contabilizarId` |

P-20 es **parcial**: el debe/haber del 27/10 esta en el asiento; faltan la linea fija en pantalla y CU-19. P-25 a P-28 "cumplen" como **limites de corrida** (anotar el hueco, no ejecutar el atajo), no como pase de producto.

## 7. Orden de lectura para quien ejecute

1. P-01. Contextos distintos Fran / Mari. Anotar el flag `almahue-erp-periodo-prompted`. No borrar `localStorage` de una sesion ajena.
2. P-02, P-03, P-04, P-05. No cargar temporada para destrabar. No F5. No ordenar la bandeja a mano.
3. P-06, P-07, P-09, P-08. Modificacion: nombre, detalle, ficha, vinculo. Sin Todos.
4. P-12. Gris de compra / venta / tesoreria **antes** de hablar de reapertura.
5. P-10, P-11, P-14, P-25. Solo UI / roles / campana. P-13 y P-26 se **anotan**; no `reabrirCierre`, no `abrirPeriodoContable`, no Traspaso real.
6. P-15. Contrastar ausencia de ganchos. No idle de 20 min en la corrida compartida.
7. P-16 y P-27. Wizard OV paso 1. Cero DTE. COMEX en paso 3 = fallo de P-16, no pase.
8. P-17, P-18, P-20, P-19, P-28. Notas: pantalla, moneda, embarcador, luego aprobacion. Facturas del libro ya existentes. No Contabilizar con Fran.
9. P-22, P-21, P-23. OC: mensaje al enviar, noti de Mari sin Todos, imputacion en el detalle.
10. P-24 al final. Subcuentas. Sin filtro que Mari no cerro. Sin organigrama nuevo.

Inventario de Almahue Export (#25), organigrama pendiente, horas en trato, cache F12 y Reu5 no entran.
