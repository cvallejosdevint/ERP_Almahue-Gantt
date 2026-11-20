# Plan de integración: ajustes de sala 18/11/2026

Fecha: 2026-11-18. Fuente de los casos: `casos-de-uso.md` (CU-01 a CU-24). Este documento dice dónde encaja cada caso en el flujo que el ERP ya tiene. No redefine pantallas ni propone código.

Empresa de lectura: ALMAHUE EXPORT SPA, local (`http://localhost:5174`, API `http://localhost:3001/api/v1`). No se emite DTE, no se paga, no se cierra el mes y no se corre `prisma migrate deploy`.

Carlos y Sergio en sala son hipótesis. Gana la transcripción (Mari / Fran). El unificado #16 del 27/10 (corregir línea de proforma ya centralizada, sin reabrir por eso) sigue en su camino. Este paquete agrega reapertura de módulo para **movimientos nuevos**.

## Ancla: qué hace el flujo hoy

Cuatro candados de tiempo conviven. No son el mismo objeto.

| Pieza | Dónde está | Qué deja |
|---|---|---|
| Periodo de sesión | Front: `PeriodoSetupModal` + `localStorage` `almahue-erp-periodo-prompted` / `almahue-erp-periodo-contable`. API: `PeriodoContable` (código `aaaa-mm`, `estado` ABIERTO/CERRADO, `activo`). | El banner y el check **Todos** (`usePeriodoVista`) filtran listados. El modal se pide si el flag de prompted no está en `1`. El flag no es por usuario. |
| Cierre de contratistas | `PeriodoCierreContratista` + Traspaso (`traspasoCierre` / `reabrirCierre`). UI: Contratistas > Traspaso contable y cierre de mes. | Cerrado: no hay ingreso nuevo de labores de ese mes (`periodoCierreCtrCerrado`). Reabrir API anula el asiento de traspaso y deja `cerrado=false`. Exige periodo contable no CERRADO. |
| Cierre de insumos | `CierreBodega` + `reabrirCierreBodega`. UI: Insumos > Cierre de bodega. | Cierra y centraliza movimientos. Reabrir API existe; la pantalla de cierre, si el mes está cerrado, informa y no ofrece el camino de solicitud de la sala. Mismo gate: primero el contable. |
| Solicitud de reversa / edición | `SolicitudReversaEdicion` + `solicitar-reapertura`. UI de Traspaso llama `crearSolicitudReapertura` atada a **proformas** elegidas. | Es el camino del #16: dos vistos, habilitar edición de línea, `recentralizarPeriodo`. No abre el módulo para cargar proformas que faltaban. Si el POST falla 404, el front ataja a Proformas con `accion=reversar`. |

Otros anclajes que los casos tocan:

- **Sesión JWT:** `JWT_EXPIRES_IN` default `8h`. No hay cierre por inactividad de ~20 min ni por cero pestañas del ERP.
- **Menú:** `Sidebar` + `filterMenuByPermissions` + catálogo `pantallas-permisos`. Parametrización > Contratista vive en `/catalogos/contratista` (alias viejo `/contratistas/parametrizacion`). El ítem pide `contratistas:read` o `contratistas:catalogs` o `catalogos:read`.
- **Ingreso diario:** `createIngresoLaborDiario` > `resolveIngresoUbicacion`. Si el catálogo `Temporada` está vacío: *No hay temporadas en Parametrizacion. Cargue el corte 26/27...*. El combo del form usa `temporadaPreferida` y, si no hay corte, cae a `periodoContable.temporada` (el **año** del mes de sesión, hoy 2026).
- **Bandeja contratistas:** `AprobacionesContratistasPage` ordena `emitidoAt` **antiguo primero**. Tipos de fila: Proforma, Labor, **Reversa**. PDF `printProformaContratista`: una línea con el total. Trazabilidad: `ProformaTrazabilidadModal` (reloj). Listados con `PeriodoVistaToggle` (Todos).
- **OV / COMEX:** misma página `EmitirDocumentoPage` en `/comercial/ordenes-venta/nueva` (OV) y `/comercial/emitir` (DTE). Paso 1: indicador de venta (incluye Exportación). Bloque **Datos COMEX / exportación** solo si el indicador es EXPORTACION, en el paso 3 (*Referencias y pagos*), no en el paso 1. Guardar OV confirma stock. Facturar es Emitir DTE desde OV `CONFIRMADA` (`pathEmitirFacturaOv`). Hipótesis de Carlos de saltarse la OV: no entra.
- **Notas de cobro:** `NotasCobroService` tipos `GASTO_DIRECTO` y `EMBARCADOR`. Alta en `BORRADOR`. Contabilizar es un POST aparte (`:id/contabilizar`) desde borrador, sin cadena. Gasto directo: labels Beneficiario / Observacion, líneas con descripcion + cantidad + precio + cuenta + CC. Embarcador: facturas pinchadas; al contabilizar, debe proveedores de cada factura y haber el embarcador.
- **OC:** enviar a aprobación crea `AprobacionOc` por aprobador del paso (`persistirFilasPaso`) y `notificarPasoPendiente` (`tipo OC_PENDIENTE`, href bandeja). Bandeja `AprobacionesOcPage` filtra por periodo de sesión salvo Todos. Detalle de líneas: insumo, cantidad, precio, total; no muestra cuenta, centro de costo ni elemento de costo. `AvisoFechaPeriodo` modo `cierre` está bajo la fecha del wizard, no en el acto de enviar.
- **Plan de cuentas:** `CuentaContable` con jerarquía `padreId` / `nivel` / `noImputable` y flags de cheque (CC, elemento, etc.). No hay entidad Subcuenta aparte. El detalle de gestión hoy se parece al artículo de la línea de OC, no a subcuentas de la cuenta.

## CU-01. Preguntar el periodo de trabajo a todos los usuarios al iniciar (#1)

- Origen: login. `AppSettingsProvider` abre `PeriodoSetupModal` si `readPeriodoPrompted()` no es `1`.
- Módulo: sesión / settings del front. Contabilidad solo aporta el listado `getPeriodosContables`.
- Entra: cualquier usuario de ALMAHUE EXPORT SPA.
- Sale hoy: el modal no mira el rol. Si Mari ya confirmó (o pulsó Más tarde) en ese navegador, el flag queda en `1` y el siguiente login (Fran o Mari) no pregunta. Fran en otro equipo o sin el flag sí ve el selector. Eso es lo que Mari contrastó: a Fran le pregunta, a ella no.
- Sale en el caso: la pregunta del mes es igual para Fran, Mari y el resto, cada vez que inician, sin depender de quién usó el navegador antes.
- Depende de CU-15 (la sesión que se cierra tiene que volver a preguntar el mes). No depende del rol de Fran (CU-02).

## CU-02. El rol de Fran no ve Parametrizacion de contratistas (#2)

- Origen: menú. `Sidebar` grupo Parametrización y child Contratista (`/catalogos/contratista` > `ParametrizacionContratistasPage`). Escritura extra: `contratistas:catalogs`.
- Módulo: RBAC / pantallas (`pantallas-permisos`, seed de roles) y menú. No es un permiso nuevo.
- Entra: usuario con el rol de Fran (analista / digitadora, Reu2 as-is).
- Sale hoy: si el rol trae `contratistas:read` o `catalogos:read`, el ítem Contratista aparece dentro de Parametrización. Mari: al apretar Contratista no le corresponde parametrizar; debería ir al panel operativo de contratistas.
- Sale en el caso: ese rol no tiene entrada a Parametrización de contratistas. El corte de temporada sigue existiendo para quien sí parametriza (CU-03).
- Depende de CU-03 (Fran ingresa labores sin entrar a temporadas). No abre un módulo nuevo.

## CU-03. Ingresar labores sin el bloqueo de "no hay temporadas" ni el 2026 suelto (#3)

- Origen: Contratistas > Ingreso diario > Nuevo ingreso. API `createIngresoLaborDiario`.
- Módulo: contratistas (ingreso) y catálogo Temporadas (Parametrización).
- Entra: Fran en un periodo de contratistas abierto (en la demo, septiembre).
- Sale hoy: catálogo vacío > 400 con el texto de corte 26/27. Combo: opciones del maestro; `defaultValue` = temporada que cubre hoy, si no `periodoContable.temporada` = año 2026. En sala cargaron una temporada solo para seguir: atajo, no el diseño.
- Sale en el caso: puede ingresar. Sin ese error. Sin 2026 como temporada suelta. El corte vive en parametrización (11/10); Fran no lo carga (CU-02).
- Depende de CU-02 y de que el mes de contratistas esté abierto (CU-10). El segundo ingreso en blanco es CU-04.

## CU-04. El segundo ingreso diario abre en blanco (#4)

- Origen: mismo formulario `MockListPage` de ingreso diario, segundo alta en la misma sesión.
- Módulo: contratistas, solo UI del alta.
- Entra: ya hay un ingreso guardado; se pide otro para armar proforma de dos ingresos.
- Sale hoy: al guardar se cierra el modal (`setFormOpen(false)`) y `openCreate` arma `initialValues`. El efecto de combos, si el valor no calza, pone el **primer** maestro. `formValues` del alta anterior sigue en estado hasta el nuevo open. En sala reutilizar datos fue atajo de prueba; el cliente pide blanco.
- Sale en el caso: cantidad, horas y contratista vacíos. Recargar la página no es el camino.
- Depende de CU-03 (poder ingresar). No toca cierre ni proforma.

## CU-05. La lista de proformas muestra lo más reciente arriba (#5)

- Origen: creación de proforma > bandeja Contratistas > Aprobaciones (pantalla que estaban viendo). API listado `proformaContratista` ordena `periodo desc`, `numero desc`; la bandeja **reordena** `tsEmision(emitidoAt)` ascendente.
- Módulo: contratistas, bandeja de aprobación (también el listado de proformas si era esa tabla).
- Entra: varias proformas, incluida la recién creada. Fran confirma que le llegó la aprobación.
- Sale hoy: la más nueva queda abajo. Fran busca al final.
- Sale en el caso: lo reciente primero.
- No depende de reapertura. El rotulo Reversa de la misma bandeja es CU-06.

## CU-06. En auditoría, el rótulo "reversa" pasa a "modificada" (#6)

- Origen: listado / auditoría de contratistas y la columna tipo de la bandeja (`tipo: 'Reversa'`). Backend: acciones `REVERSAR`, `REVERSA`, `SOLICITUD_REVERSA`. Front: `auditoria-format.ts` etiqueta `REVERSAR` > Reversa.
- Módulo: contratistas (auditoría + bandeja).
- Entra: un registro de modificación de proforma del flujo nuevo (se manda junto con la aprobación).
- Sale hoy: se lee reversa. El #16 viejo sí era solicitud de reversa; el 18/11 habla de modificación.
- Sale en el caso: rótulo modificada (o dejar de decir reversa). El rastro no se borra.
- Depende de CU-07 y CU-09 para el detalle. No mezcla con reapertura de módulo (CU-10).

## CU-07. El PDF / detalle de una modificación muestra qué se cambió (#7)

- Origen: visor / PDF de la modificación y trazabilidad (reloj). `printProformaContratista` imprime una línea con el total. `SolicitudReversaEdicion.modificaciones` guarda JSON; la UI de Traspaso muestra un recorte post-cierre, no el PDF de aprobación.
- Módulo: contratistas (PDF, ficha, trazabilidad).
- Entra: proforma modificada (en sala, cantidad/precio; monto 505).
- Sale hoy: total duplicado abajo; sin montos ni campos antes/después. Trazabilidad: "solicitud de la reversa" sin montos.
- Sale en el caso: qué cambió, con antes y después, para aprobar sin ir a ciegas.
- Depende de CU-06 (el nombre) y CU-09 (indicio en la ficha). Confirmación Mari [26:50] al mandar la aprobación.

## CU-08. "Ir al documento" abre la proforma correcta, sin marcar Todos por periodo (#8)

- Origen: vínculo desde el visor de la modificación hacia la proforma. Los listados de contratistas usan `PeriodoVistaToggle`: sesión septiembre vs folio de noviembre.
- Módulo: contratistas (visor + listado / ficha de proforma).
- Entra: folio de la modificación, periodo de sesión distinto.
- Sale hoy: el listado no la muestra hasta Todos. Carlos explica el filtro; Mari lo vive.
- Sale en el caso: el vínculo abre esa proforma. No exige alinear el periodo a mano ni Todos.
- Depende de CU-01 (qué periodo tiene la sesión) y de CU-07 (el visor de donde sale el vínculo). El mismo filtro Todos en OC es CU-21.

## CU-09. Indicio en la ficha de la proforma de que hubo modificación (#9)

- Origen: ficha de proforma + `ProformaTrazabilidadModal`. Mari: "Si" a tener indicio [24:41] [25:13].
- Módulo: contratistas, ficha (no solo auditoría).
- Entra: proforma ya modificada (flujo nuevo: modificación + aprobación juntas).
- Sale hoy: no hay rastro en la ficha. Obliga auditoría detalle por detalle. El registro viejo (solicitar reversa, aprobar, después editar) no es el modelo a copiar.
- Sale en el caso: icono/indicio en la misma ficha; historial con montos.
- Depende de CU-06 y CU-07. Distinto de CU-14 (icono post-cierre en el cierre, no en la ficha de proforma).

## CU-10. Submódulo o botón de reapertura en contratistas e insumos (#16 de esta sala)

- Origen: Traspaso y cierre (contratistas) y Cierre de bodega (insumos). Compra/venta/tesorería no tienen este candado (CU-12).
- Módulo: contratistas (`PeriodoCierreContratista`, `reabrirCierre`) e insumos (`CierreBodega`, `reabrirCierreBodega`).
- Entra: contratistas cerrado el 10/11 (rojo); periodo contable de noviembre abierto. Pedido de reapertura para **cargar proformas/movimientos que faltaban**.
- Sale hoy: Traspaso no deja abrir noviembre para ingresos nuevos. Cerrado, solo correcciones de lo ya ingresado (camino #16 / solicitud atada a proforma). API `reabrirCierre` existe con permiso de reopen y anula el asiento. La UI de Traspaso arma **solicitud de reversa de proformas**, no un espacio de estado del módulo (fecha, motivo, abierto/cerrado) como Mari prefiere [10:45]. Insumos: pantalla de cierre; reapertura API; sin el submódulo de solicitud de la sala.
- Sale en el caso: contratistas e insumos se cierran aparte (Reu4). Se puede reabrir para movimientos nuevos. Visible cuándo y por qué. No el mismo botón en compras, ventas ni tesorería.
- Acota el unificado #16: no reabrir para editar una línea ya cerrada; sí para adjuntar faltantes.
- Depende de CU-11 (quién pide y quién ejecuta) y de CU-13 si el mes contable también está cerrado.

## CU-11. Usuario normal solicita reapertura; jefatura da el primer VB; contabilidad ejecuta abrir/cerrar (#17)

- Origen: el mismo POST `contratistas/solicitar-reapertura` que hoy crea `SolicitudReversaEdicion` **exigiendo proforma** (`Proforma no encontrada para la solicitud`). Vistos: `aprobarVbContratistas` / `aprobarVbContabilidad`; al segundo visto, si hay `proformaId`, auto-ejecuta `reversarProforma`.
- Módulo: contratistas e insumos (equivalente de jefatura) + contabilidad (control de abrir y cerrar).
- Entra: quien pide, motivo, módulo, periodo. Jefe (abastecimiento / contratistas o par en insumos): primer visto + motivo. Contabilidad abre y cierra.
- Sale hoy: la "solicitud de reapertura" es el trámite de reversa de una proforma ya existente. El usuario normal no tiene un botón de **solicitar reapertura de módulo** despegado de un folio. `reabrirCierre` es ejecución directa con permiso, no el flujo de dos vistos de la sala. El jefe no "tiene el control del módulo": eso Mari lo corta [38:15].
- Sale en el caso: solicitar (usuario) / realizar reapertura con motivo (jefe, primer VB) / abrir y cerrar (contabilidad). Auditoría de quién pidió y quién abrió. Insumos también depende de contabilidad [39:05].
- Depende de CU-10 (el espacio de estado) y habilita CU-13 (volver a cerrar con asiento actualizado). Notificaciones: CU-14.

## CU-12. Compra, venta y tesorería siguen el mes contable: se mira y no se ingresa (#18)

- Origen: pantallas de ingreso de esos tres módulos vs `PeriodoContable.estado`.
- Módulo: compras (`assertPeriodoAbiertoParaFecha` al crear/editar OC), contabilizar (asientos rechazan periodo CERRADO), comercial (wizard avisa fecha vs sesión; el gate duro de periodo CERRADO no está copiado igual que en OC), tesorería (no aparece el mismo `assertPeriodoAbierto` en el servicio de tesorería).
- Entra: periodo de sesión vs mes contable cerrado (ejemplo septiembre).
- Sale hoy: OC no se emite en mes CERRADO (400). El aviso de fecha (`AvisoFechaPeriodo`) no pone la pantalla gris como Agrosoft [42:55]. Tesorería y varios ingresos de venta se pueden operar si el contable está cerrado, salvo cuando el asiento posterior choque.
- Sale en el caso: sin cierre propio de compra/venta/tesorería. Cerrado el mes contable: se revisa, no se guarda (gris). Abierto: operan.
- Depende de CU-01 (cuál mes mira el usuario) y de CU-13 (si hay que abrir el contable para reabrir un módulo). No pide candado extra de OC.

## CU-13. Reabrir un módulo con el mes contable cerrado: dos aperturas, recálculo y dos cierres; el asiento de centralización se actualiza (#19)

- Origen: `abrirPeriodoContable` + `reabrirCierre` / `reabrirCierreBodega` + nuevo `traspasoCierre` / cierre bodega. Recálculo de saldos: `runCentralizacion` / periodos siguientes en contabilidad.
- Módulo: contabilidad (periodo + asiento de cierre de contratistas/insumos) y el módulo reabierto.
- Entra: noviembre (u otro) ya centralizado; faltan proformas de ese mes. Si el contable también está cerrado, orden: abrir contable, abrir módulo; al terminar, cerrar módulo, cerrar contable.
- Sale hoy: `abrirPeriodoContable` si está CERRADO: *Un periodo cerrado no se reabre. El ajuste se pide en Contabilidad > Reversas, con dos vistos buenos.* Eso es el #16, no este caso. `reabrirCierre` si el contable está CERRADO: 409 *Primero debe reabrirse el período contable*. Si se logra reabrir el módulo, **anula** el asiento de traspaso y arma reversa; al cerrar de nuevo crea otro asiento. No actualiza el comprobante de cierre in situ. Recálculo al periodo siguiente no está atado a este re-cierre de módulo.
- Sale en el caso: asiento de cierre de contratistas **actualizado** con las proformas nuevas. Saldos del periodo siguiente recalculados. Dos cierres. Sigue sin asiento de ajuste aparte para corregir una sola proforma ya incluida (#16 viejo).
- Depende de CU-10, CU-11 y, si aplica, CU-12. Avisos: CU-14.

## CU-14. Notificación a contabilidad al reabrir y al cerrar de nuevo; icono post-cierre a auditoría (#20)

- Origen: `NotificacionesService.upsert` (ya usado en OC y proforma) y eventos `PeriodoCierreContratistaEvento` / `CierreBodegaEvento` / `PeriodoContableEvento`. Traspaso ya marca *Modificada post-cierre* en labores del cierre cuando hay `SolicitudReversaEdicion` cerrada.
- Módulo: dashboard (campana) + cierre de contratistas/insumos + contabilidad.
- Entra: evento de reapertura; evento de re-cierre con cambios; quién solicitó.
- Sale hoy: no hay aviso específico a contabilidad por reapertura de módulo ni por "ya puedes cerrar el contable". El icono post-cierre que hay es del #16 (línea editada), no del ciclo reapertura > ingresos nuevos > re-cierre. Mari no quiere un flag permanente del periodo [46:50].
- Sale en el caso: notificación al reabrir y al cerrar el módulo de nuevo. Icono en listas y ficha del cierre; clic a la auditoría de ese cierre; en contabilidad y en el módulo.
- Depende de CU-10 a CU-13. No es el indicio de ficha de proforma (CU-09).

## CU-15. Cierre de sesión por inactividad y al no quedar pestañas del ERP (#24)

- Origen: JWT front `erp.session` + `expiresIn` 8h. No hay listener de idle ni de última pestaña.
- Módulo: auth (front + `auth.module`).
- Entra: inactividad ~20 min (Mari); cero pestañas del ERP. Carlos habla de una hora en prueba: hipótesis. El número exacto queda a definir con el cliente; el caso es que existan los dos ganchos.
- Sale hoy: la sesión sigue hasta el JWT o el logout. Agrosoft bloquea módulos aunque se esté usando: **no** se copia [42:34].
- Sale en el caso: volver a iniciar sesión. Los módulos en uso no se cierran al estilo Agrosoft.
- Depende de CU-01 (al volver, preguntar el mes). No toca periodos contables.

## CU-16. Restaurar OV de exportación con datos COMEX; el analista Comex arma la nota/OV y el jefe factura (#21)

- Origen: Ventas > Orden de venta > Nueva orden (`EmitirDocumentoPage` modo OV). Entran con cuota CAF 110; no se emite en este plan.
- Módulo: comercial (`indicadorVenta`, `emitir-ov-helpers`, bloque COMEX, facturar desde OV confirmada).
- Entra: empresa exportadora (Almahue Export; ALM es nacional). Analista Comex crea la OV; jefe factura. Check/indicador exportación y datos COMEX en el **paso 1**.
- Sale hoy: el indicador Exportación está en el paso 1. El bloque COMEX (aduana, bultos, moneda, TC) está en el paso 3 y solo si ya eligió EXPORTACION. En sala el paso 1 no mostraba marcar factura/OV de exportación ni COMEX; Carlos: se mostró antes y se perdió; Mari: "Si" a restaurar la OV de exportación para adjuntarla a la factura 110. Emitir DTE sin OV (hipótesis Carlos) no entra. Reu6 ya pidió nota de venta/OV; este caso pide que el **camino exportación** vuelva al paso 1.
- Sale en el caso: OV de exportación usable en el wizard de OV; DTE 110 asociado a esa OV. No un menú aparte.
- No se automatiza el invoice recibido de afuera [01:01:03]. Inventario de la exportadora (#25) no es CU. No se emite 110 en la prueba de este paquete.

## CU-17. Nota de cobro gasto directo: beneficiario > proveedor; observacion > glosa; sin descripción duplicada; sin cantidad (#12)

- Origen: Compras > Notas de cobro > gasto directo. `createNotaCobroDirecta`. Excel "nueva nota de credito" = este alta, no NC SII 61.
- Módulo: compras, notas de cobro (pantalla de alta). El asiento del 27/10 se mantiene.
- Entra: número tipeado, proveedor, glosa, líneas cuenta / CC / precio.
- Sale hoy: label Beneficiario; Observacion; cada línea exige descripcion (si no, copia la glosa); cantidad default 1 y se valida > 0. Moneda de cabecera.
- Sale en el caso: proveedor y glosa. Sin descripción gemela. Sin cantidad (servicios, siempre 1). Quedan cuenta, CC y precio.
- Depende de CU-18 (moneda por línea / TC) y CU-19 (ya no contabiliza Fran a mano). Cache Asoex vs gasto directo no es caso.

## CU-18. Tipo de cambio informativo; contabilizar en dolar, peso y yuan; moneda por línea; IVA siempre en peso al TC del documento (#13)

- Origen: misma nota de cobro (demo gasto directo; la regla de moneda por línea la abre productores). `contabilizarNotaCobro` arma asiento en la moneda de cabecera.
- Módulo: compras (notas) + contabilidad (asiento multi-moneda).
- Entra: moneda por línea, TC del documento, neto, IVA.
- Sale hoy: un selector de moneda en cabecera; al agregar línea no se cambia moneda. TC del día puede alimentar el campo; no hay tres libros (USD, CLP, CNY) por línea. IVA no está forzado a CLP al TC del documento.
- Sale en el caso: TC informativo. Contabilización en las tres monedas, independiente de la elegida. Moneda por línea. IVA en peso al TC del **documento**, no "de hoy". Mari: la nota de gasto no es el libro de compra [01:13:37].
- Depende de CU-17 (la pantalla de líneas) y CU-19 (el asiento nace al aprobar). Embarcador confirma el debe/haber en CU-20, no el trio de monedas.

## CU-19. Notas de cobro (gasto y embarcador) pasan por aprobación; al aprobarse se contabilizan (#14)

- Origen: alta `BORRADOR` + botón contabilizar (`compras:write`). No hay `AprobacionOc` ni bandeja de nota de cobro.
- Módulo: compras (notas) + aprobaciones (cadena a definir con el organigrama pendiente; no se cierra el primer eslabón en esta sala) + contabilidad (asiento al aprobar).
- Entra: Fran genera el borrador con imputación. Mari (o quien corresponda) aprueba.
- Sale hoy: Fran puede contabilizar directo. El 27/10 (pendientes CU-03/CU-06) decía sin cadena y contabilizar como segundo acto. Esta sala **acota** eso: hay aprobación; el asiento nace al aprobar; no "aprobar y después Fran contabiliza" (Carlos lo planteó; Mari cierra en automático [01:17:58]). Embarcador igual [01:42:16].
- Sale en el caso: aprobado + asiento. Fran no salta la bandeja. Calce de facturas y asiento OPB siguen.
- Depende de CU-17/CU-18 (gasto) y CU-20 (embarcador). Organigrama real: pendiente de dato, no CU.

## CU-20. Embarcador: línea de imputación fija; debe los proveedores que se rebajan; haber quien pagó (#15)

- Origen: nota tipo EMBARCADOR, `createNotaCobroEmbarcador` + `getFacturasElegiblesParaNotaCobro`. Contabilizar ya arma debe por factura (auxiliar RUT proveedor) y haber embarcador.
- Módulo: compras (notas + libro) + contabilidad.
- Entra: embarcador, facturas de varios proveedores (OPB), totalizado informativo que debe sumar lo seleccionado.
- Sale hoy: se pinchan facturas; no hay línea de imputación editable en el alta (cuenta/CC/elemento no se piden aquí: eso es gasto directo CU-17 y detalle OC CU-23). El asiento del 27/10 se confirma al contabilizar. El filtro de selección vs pérdida de checks es de la UI del modal.
- Sale en el caso: línea de imputación **fija** (debe proveedores originales / haber embarcador). Pasa por CU-19. Totalizado = seleccionado.
- Depende de CU-19. No pide el trio cuenta / CC / elemento en embarcador.

## CU-21. Al enviar una OC a aprobación, Mari recibe la notificación (#10)

- Origen: wizard OC > Enviar a aprobación. `notificarPasoPendiente` a cada `aprobadorId` de `AprobacionOc` PENDIENTE. Campana `Notificacion` `userId_refKey`.
- Módulo: compras (OC) + dashboard (notificaciones) + bandeja `/compras/aprobaciones` con `PeriodoVistaToggle`.
- Entra: Fran crea y envía. Mari es aprobadora del primer eslabón actual (con Mario y Lupe).
- Sale hoy: la fila y el upsert existen. En sala "aquí no me llegó"; con Todos a veces sí. La bandeja filtra por fecha de la OC vs mes de sesión (septiembre vs noviembre). El href de la noti abre `?open=` de la aprobación, no cambia el check Todos. La forma de la cadena (Mario o Mari o Lupe) **no se cierra** aquí.
- Sale en el caso: aviso a Mari (y a quienes correspondan) y el folio visible en su bandeja del periodo correcto, sin cazar Todos.
- Depende de CU-01 y CU-22 (fecha vs sesión). CU-23 es el detalle al abrir, no el aviso.

## CU-22. Aviso si la fecha de la OC no es del periodo de sesión (#11)

- Origen: wizard OC, campo fecha. `AvisoFechaPeriodo` modo `cierre` compara `aaaa-mm` de la fecha con el código de sesión.
- Módulo: compras, al **enviar** a aprobación (el hecho de sala), no solo un texto bajo la fecha.
- Entra: OC con fecha noviembre / referencia cruzada, sesión septiembre.
- Sale hoy: el aviso bajo la fecha habla del periodo contable **abierto** y de si el mes de la fecha está cerrado. Noviembre abierto + sesión septiembre: el texto no dice "estás enviando fuera del mes de trabajo". Enviar no exige un mensaje propio. No se dicta si bloquea o solo avisa; la sala dice "un mensaje".
- Sale en el caso: el usuario se entera antes de contaminar la bandeja.
- Depende de CU-01. Alimenta CU-21.

## CU-23. Detalle de aprobación de OC: cuenta, centro de costo y elemento de costo (#22)

- Origen: modal detalle `AprobacionesOcPage` > tabla de `ocDetalle.lineas`. La OC ya guarda `cuentaContableId`, `centroCostoId`, `elementoCostoId` en cabecera y en líneas (`dimsDesdeLineasOc`). Wizard de alta los pide.
- Módulo: compras, bandeja de aprobación (no el balance).
- Entra: líneas imputadas. Mari visualiza para aprobar o rechazar. Primero se aprueba y después recepción: confirma el orden actual; no lo invierte.
- Sale hoy: descripción, cantidad, precio, total. Distribución de CC si hay prorrateo. Sin cuenta ni elemento de costo en esa vista. Sin rótulo "área de negocio" (Mari se corrige).
- Sale en el caso: los tres campos visibles en el resumen de aprobación.
- Depende de CU-21 (llegar a la bandeja). Subcuentas de CU-24, si existen, serían el desglose extra de esa misma línea.

## CU-24. Plan de cuentas: subcuentas por línea de detalle (#23)

- Origen: Parametrización > Plan de cuentas (`PlanCuentasPage`, `CuentaContable`) y líneas de OC (y equivalentes de detalle).
- Módulo: contabilidad (plan) + compras (línea de OC). Insumo/contratista: el análogo dicho es actividad/labor, no otra cuenta Fletes.
- Entra: cuenta padre; N subcuentas (código, nombre, activa; descripción de más); por línea, cuenta + una o más subcuentas + CC/elemento si la cuenta los pide. Una subcuenta pertenece a una sola cuenta. La cuenta agrupa y hereda la lista de cheque.
- Sale hoy: jerarquía de cuentas (niveles, `noImputable`). El balance y el detalle se desglosan inflando cuentas o usando el artículo (flete insumo, flete admin). No hay alta de subcuenta colgada de la cuenta con botón "agregar subcuentas". No se pueden dos elementos de costo en la misma cuenta [02:31:01].
- Sale en el caso: balance por cuenta; gestión por subcuenta. Línea de OC con cuenta, subcuenta(s), elemento de costo, centro de costo. No 20 cuentas Fletes. No reusar artículo como único desglose. No reconfigurar la lista de cheque por subcuenta.
- Carlos se reserva propuesta de pantalla [02:26:18]; el caso de negocio está dicho. Filtro por subcuenta en el detalle de OC: Carlos pregunta, Mari no cierra; no hay CU.
- Depende de CU-23 para verse al aprobar. No espera el organigrama pendiente.

## Dependencias

```
CU-01 selector de mes (todos)
    > CU-15 al reingresar por idle / pestañas, vuelve a preguntar
    > CU-08 y CU-21 el filtro Todos no sustituye al vínculo ni a la noti
    > CU-22 aviso fecha OC vs mes de sesión
    > CU-12 gris de compra/venta/tesorería mira ese mes contable

CU-02 rol Fran sin parametrización
    > CU-03 ingreso diario sin pedir temporadas ni año 2026
        > CU-04 segundo ingreso en blanco

CU-05 lista reciente arriba
CU-06 rótulo modificada
    > CU-07 detalle antes/después
    > CU-09 indicio en ficha
    > CU-08 ir al documento sin Todos

CU-10 espacio de reapertura contratistas e insumos
    > CU-11 solicitud / VB jefe / ejecuta contabilidad
        > CU-13 si el contable está cerrado: abrir contable, módulo; al terminar cerrar módulo, contable; asiento de cierre actualizado
            > CU-14 avisos e icono a auditoría del cierre
    > CU-12 no inventa cierre propio de compra/venta/tesorería

CU-16 OV exportación + COMEX en el wizard de OV (paso 1); facturar el jefe
    (independiente del paquete contratistas)

CU-17 pantalla gasto directo
    > CU-18 moneda por línea / tres monedas / IVA CLP al TC del documento
    > CU-19 aprobación y asiento al aprobar
CU-20 embarcador (asiento fijo) también entra a CU-19

CU-21 noti + bandeja OC
    > CU-22 mensaje al enviar fuera de periodo
    > CU-23 cuenta / CC / elemento en el detalle
        > CU-24 subcuentas del plan, visibles en la línea
```

CU-16, el bloque notas de cobro (CU-17 a CU-20) y el bloque OC (CU-21 a CU-24) no se bloquean entre sí. CU-10 no pisa el #16 del 27/10: son dos caminos.

## Qué no se automatiza

- Inventario de Almahue Export (#25): pendiente de Agustín. No hay check de empresa "maneja inventario".
- Organigrama y primer eslabón (Mario / Mari / Lupe, vacaciones, permisos por usuario): Mari manda el dato después. No hay CU de rediseño.
- Invoice de exportación recibido: hecho operativo, no alta de documento.
- Horas en trato: no cerrado por Fran/Mari.
- Cache Asoex vs gasto directo: F12.
- Filtro por subcuenta en detalle de OC: sin "si" de Mari.
- Unificado #16 (27/10): sigue para corregir una proforma ya en el cierre (línea, dos vistos, sin asiento de ajuste, sin reabrir por esa corrección).
- No se emite DTE 110 ni se llama al SII para probar CU-16. No se paga ni se cierra mes para probar CU-10 a CU-14.
- Reu5 (expiración de periodo, interno) no cuenta. Reu6 gana a Reu4 si chocan en OV/nota de venta; Reu4 informa el cierre separado de módulos.

## Dónde el caso de la sala choca con el código actual

| | Caso de la sala | Código actual |
|---|---|---|
| Selector de mes | Todos los logins | Flag `almahue-erp-periodo-prompted` por navegador |
| Parametrización contratistas | Fran no la ve | Ítem de menú si hay `contratistas:read` / `catalogos:read` |
| Temporada en ingreso | Corte 26/27 en parametrización; Fran no lo carga; sin 2026 suelto | 400 si el catálogo está vacío; default año de sesión |
| Bandeja contratistas | Reciente arriba; tipo modificada | Sort ascendente; tipo Reversa |
| Reapertura de módulo | Movimientos nuevos, VB jefe + contabilidad ejecuta | `SolicitudReversaEdicion` atada a proforma; `reabrirCierre` anula asiento; UI Traspaso = #16 |
| Periodo contable CERRADO | Se reabre para el ciclo de CU-13 | `abrirPeriodoContable` lo niega y manda a reversas |
| Asiento de cierre al re-cerrar | Se actualiza con proformas nuevas | Reversa + asiento nuevo, o recentralizar del #16 |
| Compra/venta/tesorería | Gris / no guardar si el mes contable cerró | Gate fuerte en OC y asientos; tesorería sin el mismo candado |
| Sesión | Idle ~20 min + cero pestañas | JWT 8h |
| OV exportación | Indicador + COMEX en paso 1 | Indicador en paso 1; COMEX en paso 3 |
| Nota de cobro | Aprobar y contabilizar al aprobar; labels proveedor/glosa | Contabilizar desde BORRADOR; Beneficiario/Observacion/cantidad |
| Noti OC | Llega a Mari sin Todos | Upsert al aprobador; bandeja filtrada por mes de sesión |
| Detalle OC | Cuenta, CC, elemento | Líneas sin esos tres |
| Subcuenta | Gestión bajo la cuenta, sin inflar el balance | Solo jerarquía `CuentaContable` / artículo en la línea |

## Orden de integración propuesto

1. CU-01 y CU-15. Sesión: preguntar el mes a todos; cierre por inactividad y por pestañas. El resto de filtros (Todos, avisos) cuelga de ese mes.
2. CU-02 y CU-03. Rol de Fran sin parametrización; ingreso diario sin el 400 de temporadas ni el año suelto. Luego CU-04 (blanco) y CU-05 (orden).
3. CU-06, CU-07, CU-09, CU-08. Modificación de proforma: nombre, detalle, ficha, vínculo sin Todos. No reabrir el módulo para esto.
4. CU-12. Fijar que compra/venta/tesorería solo miran el mes contable (gris) **antes** de cablear reapertura de módulos, para no inventar un cuarto candado.
5. CU-10 y CU-11. Espacio de estado y solicitud de reapertura de contratistas e insumos, distinta de `SolicitudReversaEdicion` de una proforma. Contabilidad ejecuta.
6. CU-13 y CU-14. Ciclo con mes contable cerrado: dos aperturas, asiento de cierre actualizado, recálculo, dos cierres, avisos e icono. El #16 viejo no se reescribe aquí.
7. CU-16. En el wizard de OV (no en un menú nuevo): indicador y COMEX donde Mari los buscó (paso 1). Facturar sigue siendo el jefe desde la OV. Sin emitir 110 en la prueba.
8. CU-17, CU-18, CU-20, CU-19. Notas de cobro: pantalla de gasto, moneda/IVA, imputación fija de embarcador, y recién entonces aprobación + asiento al aprobar (acota 27/10).
9. CU-22, CU-21, CU-23. OC: mensaje al enviar fuera de periodo; noti y bandeja sin depender de Todos; imputación visible al aprobar.
10. CU-24 al final. Subcuentas en el plan y en la línea; se apoyan en CU-23. Sin rediseño de organigrama.
