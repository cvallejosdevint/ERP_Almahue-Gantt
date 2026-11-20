# Casos de uso: ajustes de sala 18/11/2026

Fecha de lectura: 2026-11-18. Fuente primaria: transcripcion. La minuta y el Excel de Carlos se usan como indice de minuto. Si minuta, Excel e informe chocan con el audio, gana la transcripcion.

Carlos en la sala se trata como hipotesis del equipo. Un caso entra aqui cuando el cliente lo dice (Maria Jesus / Mari / MJ, Francisca / Fran) o cuando el cliente confirma la frase (por ejemplo "Exacto", "Si", "Claro"). No hay caso inventado para tapar un silencio. Diego entra al rato de compras; no dicta regla. Sergio no esta. Lupe y Mario salen en la cadena; no hablan.

El audio dice AlmaWeb por Almahue Export. Empresa de lectura para pruebas posteriores: ALMAHUE EXPORT SPA, local (`http://localhost:5174`, API `http://localhost:3001/api/v1`). Este documento no implementa.

Numeracion local del informe ejecutivo de esta sala: #1 a #25. Cada caso cita ese numero cuando aplica. El Excel llama "nueva nota de credito" al alta de **nota de cobro gasto directo**; no es DTE codigo 61.

Los locutores de Whisper casi nunca traen nombre. Donde el archivo no rotula la voz, se dice "locutor no rotulado" y se usa la pista de la sala (Mari contra la cuenta de Fran, primera persona de contabilidad, "en el usuario de la Fran", "a mi no").

## 1. Reuniones leidas y quien era cliente

| Reunion | Archivo | Cliente en la sala | Que se busco |
|---|---|---|---|
| 2026-11-18 | `docs/reuniones/transcripciones/transcripcion-2026-11-18-reunion.md` | Maria Jesus (Mari) y Fran (cuenta AFRAN). Diego entra en compras. | Fuente de estos casos. Recorrido 02:37:11. |
| 2026-10-27 manana | `transcripcion-2026-10-27-reunion.md` | MJ, Fran, Lupe, Mario. | Unificado #16: reversa de proforma; mes cerrado no se reabre; correccion de linea. |
| 2026-10-27 tarde | `transcripcion-2026-10-27-reunion-tarde.md` | MJ, Fran, Lupe, Mario. | Notas de cobro OPB / gasto directo; asiento debe/haber; "no se van a reabrir, se va a editar la linea nomas" [56:45]. |
| 2026-10-28 | `transcripcion-2026-10-28-reunion.md` | MJ. | Tipos embarcador y gasto directo; filtro; Excel opcional. |
| 2026-11-03 PM | `transcripcion-2026-11-03-reunion-pm.md` | Voz cliente. | Confirma no reabrir el modulo; mezcla asiento de ajuste con editar la linea. |
| 2026-11-05 | `transcripcion-2026-11-05-reunion.md` | MJ, Fran. | Pisa el asiento de ajuste del #16; "no se va a hacer como una reapertura" [05:55]. |
| 2026-11-10 | `transcripcion-2026-11-10-reunion.md` | MJ. | Desglose del asiento de cierre; reversa con dos vistos. Parametrizacion de contratistas como lugar de temporada [54:02], no como permiso de Fran. |
| 2026-11-13 | `transcripcion-2026-11-13-reunion.md` | Fran / MJ en prueba. | Hueco: periodo cerrado bloquea la solicitud de reversa. |
| 2026-11-17 GoSocket | `transcripcion-2026-11-17-reunion.md` | MJ con GoSocket. | CAF y set de exportacion. No dicta OV ni COMEX del ERP. Informe aparte. |
| Reu6 | `transcripcion-reunion6.md` | Agustin, MJ. | Nota de venta / OV e inventario (as-is pedido). Gana sobre Reu4 si chocan. |
| Reu4 | `transcripcion-reunion4.md` | Cliente. | Periodos en contabilidad, contratista e insumos se cierran por separado [08:42:50]. El 18/11 lo retoma y agrega reapertura. |
| Reu2 | `transcripcion-reunion2.md` | Cliente. | Digitadora de contratistas sin parametrizacion [12:59:51]. As-is Agrosoft; el 18/11 lo pide otra vez para el rol de Fran. |
| Reu1 | `transcripcion.md` | Cliente. | Cierre de mes y periodo contable en Agrosoft. As-is, no pedido nuevo. |

Busqueda en el resto de transcripciones con cliente (periodo, reapertura, COMEX, nota de cobro, subcuenta, sesion, parametrizacion Fran):

- `transcripcion-2026-11-03-reunion-am.md`: mismo audio que el PM en el tramo de reapertura; no agrega cliente nuevo. No aplica como sala distinta.
- `transcripcion-2026-09-23-dudas-cliente.md` y `transcripcion-2026-09-24-reunion-cliente.md`: OC madre/hija. No es este paquete.
- `transcripcion-2026-09-14-demo-avances.md`: factura sin OC. No aplica.
- `transcripcion-2026-08-28-tesoreria-mj-lupe.md`: tesoreria. No habla de cierre de sesion ni de reapertura de contratistas.
- `transcripcion-2026-08-20-tarde-lupe-mario.md`: no habla de OV exportacion ni de notas de cobro del 18/11.
- Reu3: as-is Agrosoft. No se usa como pedido de este paquete.
- Reu5 (`transcripcion-reunion5.md`): no cuenta. No hubo cliente. El tramo de expiracion de periodo es interno.
- `transcripcion-2026-10-26-presencial.md`: elemento de costo vs Comex en OC. No restaura el check de exportacion del wizard.
- Internas Carlos/Sergio: hipotesis. No entran.

Minuta solo como indice: `docs/reuniones/minutas/reunion-2026-11-18-cliente.md`. Contraste Excel: `docs/reuniones/analisis/contraste-excel-2026-11-18.md`. Informe local: `docs/requerimientos/informe-acuerdos-2026-11-18.md`.

### Choque con el unificado #16 (27/10)

El acuerdo #16 del 27/10 (paquete `pendientes-27-oct-2026-11-17`, CU-07 de ese archivo) dice: con el mes cerrado **no se reabre el periodo**; la correccion de una proforma ya centralizada va **sobre la linea del comprobante**, con solicitud de reversa y dos vistos, **sin asiento de ajuste** (piso 05/11).

El 18/11 **no anula** esa correccion de linea. MJ pide, ademas, **reapertura de modulo** (contratistas e insumos) para **ingresar movimientos nuevos** (proformas) al mes que ya se cerro el 10/11, con visto de jefatura y control de contabilidad. Dos caminos distintos:

1. Corregir una proforma que ya esta en el cierre: sigue #16 (linea, no reabrir por eso).
2. Adjuntar proformas que faltaban en ese mes: este paquete (reabrir modulo, centralizar de nuevo, actualizar el asiento de cierre).

El Doc de 69 no se reedita aqui. El #16 viejo queda **acotado**: no reabrir para editar una linea ya cerrada; si se puede reabrir para cargar movimientos nuevos, con VB.

## 2. Casos

### CU-01. Preguntar el periodo de trabajo a todos los usuarios al iniciar (#1)

- Quien: Maria Jesus. Contrasta su usuario con el de Fran.
- Donde: `transcripcion-2026-11-18-reunion.md` [06:08] a [06:28].
- Que pasa: al entrar, a Fran le pregunta el periodo contable. A Mari no. Mari lo formula: "No a todos los usuarios le pregunto el mes de trabajar".
- Documento: sesion del ERP (pantalla de inicio / selector de periodo). No es un DTE.
- Datos que entran: login de cualquier usuario de la empresa.
- Datos que salen: pregunta del mes de trabajo, igual para Fran, Mari y el resto.
- Que debe quedar: el selector no depende del rol. Hoy sale en Fran y no en Mari.

### CU-02. El rol de Fran no ve Parametrizacion de contratistas (#2)

- Quien: Maria Jesus. Fran opera la cuenta AFRAN; Mari confirma que el rol no tiene ese acceso [13:09].
- Donde: [06:28], [12:52] a [13:11].
- Que pasa: en la cuenta de Fran aparece el modulo Parametrizacion de contratista, que "no le corresponde". Al apretar Contratista deberia ir al panel operativo. Mari: el rol de Fran no tiene acceso a parametrizacion.
- Documento: menu / rol de analista (Fran).
- Datos que entran: usuario con el rol de Fran (lista contable / analista, no admin de contratistas).
- Datos que salen: sin entrada a Parametrizacion de contratistas.
- Que debe quedar: as-is de Reu2 (digitadora/analista sin parametros). No se abre un permiso nuevo; se quita el que sobra.

### CU-03. Ingresar labores sin el bloqueo de "no hay temporadas" ni el 2026 suelto (#3)

- Quien: locutor no rotulado en la cuenta de Fran (pista: Mari relata el mensaje; Fran esta en pantalla). [15:00] pide que no aparezca 2026 en esa opcion.
- Donde: [13:36] a [15:16].
- Que pasa: al ingresar labores sale "no hay temporadas en parametrizacion. Cargue el corte antes de ingresar labores". El mensaje no describe el hueco real. Aparece 2026 como opcion suelta. En sala cargan una temporada nueva solo para seguir la prueba; eso no es el diseno pedido.
- Documento: ingreso diario / labores de contratistas. Temporada de parametrizacion.
- Datos que entran: usuario operativo (Fran) en un periodo abierto de contratistas (en la demo, septiembre).
- Datos que salen: puede ingresar labores. Sin error de temporadas vacias. Sin anio 2026 suelto como temporada.
- Que debe quedar: el corte de temporada vive en parametrizacion (11/10 [54:02]), pero Fran no parametriza (CU-02). El ingreso no se bloquea con ese texto.

### CU-04. El segundo ingreso diario abre en blanco (#4)

- Quien: locutor no rotulado, pista Mari. "Deberia cargarse en blanco".
- Donde: [17:22] a [17:47]. El Excel describe el bug (el segundo ingreso arrastra datos). El cliente pide el blanco. En la demo reutilizan datos a proposito [17:29]; eso es atajo de prueba, no el caso.
- Que pasa: se carga un segundo ingreso diario (para armar una proforma con dos ingresos). El formulario no debe traer cantidad, horas ni contratista del ingreso anterior.
- Documento: ingreso diario de contratistas.
- Datos que entran: alta de un segundo ingreso en la misma sesion.
- Datos que salen: formulario vacio.
- Que debe quedar: cada ingreso nace en blanco. Recargar la pagina no es el camino.

### CU-05. La lista de proformas muestra lo mas reciente arriba (#5)

- Quien: Maria Jesus, sobre la pantalla de Fran. Fran confirma que le llego la aprobacion [19:07].
- Donde: [19:07] a [19:29].
- Que pasa: se crea una proforma y llega a pendientes. En esa lista la mas reciente queda abajo. Mari: "deberia aparecerte arriba".
- Documento: listado de proformas / bandeja de aprobacion de contratistas (la pantalla que estan viendo).
- Datos que entran: varias proformas, incluida la recien creada.
- Datos que salen: orden con lo reciente primero.
- Que debe quedar: no ascendente viejo-arriba. Fran no tiene que buscar al final.

### CU-06. En auditoria, el rotulo "reversa" pasa a "modificada" (#6)

- Quien: Maria Jesus. Carlos nombra "reversa"; Mari: "esta reversa igual esta modificada" y "habria que cambiar reversa".
- Donde: [20:03] a [20:30].
- Que pasa: en la columna tipo se lee "reversa". En el flujo nuevo eso es una modificacion de proforma (se manda junto con la aprobacion [26:10]), no una reversa aparte.
- Documento: listado / auditoria de contratistas (columna tipo).
- Datos que entran: un registro de modificacion de proforma.
- Datos que salen: rotulo "modificada" (o equivalente dicho: dejar de decir reversa).
- Que debe quedar: el usuario entiende que hubo modificacion. No se borra el rastro; se corrige el nombre.

### CU-07. El PDF / detalle de una modificacion muestra que se cambio (#7)

- Quien: Maria Jesus. Falta el detalle de lo modificado; abajo se duplica el total.
- Donde: [21:46] a [22:01], [24:56] a [27:01]. Confirmacion "Exacto" a antes/despues al enviar la aprobacion [26:50] a [27:01].
- Que pasa: al ver la reversa/modificacion (PDF o visor) aparece el total dos veces y no los montos ni campos que cambiaron. En trazabilidad hay "solicitud de la reversa" sin montos.
- Documento: PDF / detalle de la modificacion y trazabilidad (reloj).
- Datos que entran: una proforma modificada (en sala, cambio de cantidad/precio; monto paso a 505).
- Datos que salen: que se cambio (montos y campos), con antes y despues en el flujo nuevo.
- Que debe quedar: no solo el total. El visor sirve para aprobar sin ir detalle por detalle a ciegas.

### CU-08. "Ir al documento" abre la proforma correcta, sin marcar Todos por periodo (#8)

- Quien: Maria Jesus. Carlos explica el filtro; Mari lo vive: hay que marcar Todos porque la proforma es de otro periodo.
- Donde: [22:11] a [23:47].
- Que pasa: en el PDF, "ir al documento" deberia abrir esa proforma. Como la sesion esta en septiembre y el folio es de noviembre, el listado no la muestra hasta el check Todos.
- Documento: vinculo Ir al documento desde el visor de la modificacion hacia la proforma.
- Datos que entran: folio de la proforma de la modificacion, aunque el periodo de sesion sea otro.
- Datos que salen: ficha de esa proforma.
- Que debe quedar: el vinculo no depende de marcar Todos. No exige alinear el periodo a mano.

### CU-09. Indicio en la ficha de la proforma de que hubo modificacion (#9)

- Quien: Maria Jesus. Carlos pregunta si la ficha deberia tener indicio; Mari: "Si" [24:41] y otra vez [25:13].
- Donde: [24:12] a [26:55].
- Que pasa: en la ficha de la proforma no hay rastro de la modificacion. Obliga a abrir auditoria detalle por detalle. Pedido: icono/indicio en la misma ficha, y trazabilidad con el flujo nuevo (modificacion + aprobacion juntas; antes y despues).
- Documento: ficha de proforma + trazabilidad.
- Datos que entran: proforma que ya fue modificada (flujo nuevo).
- Datos que salen: indicio visible en la ficha; historial con montos.
- Que debe quedar: no hace falta salir a auditoria para saber que se modifico. El registro viejo de "sistema anterior" (solicitar reversa, aprobar, despues editar) no es el modelo a copiar.

### CU-10. Submodulo o boton de reapertura en contratistas e insumos (#16 de esta sala)

- Quien: Maria Jesus. Cerraron contratistas el 10/11 [08:44]. Pregunta como abrir [08:59]. Prefiere un espacio aparte para ver fecha y motivo del cierre [10:45] a [11:04]. Confirma insumos ademas de contratistas [11:37] a [11:57] y [39:29].
- Donde: [07:35] a [11:58], [33:54] a [34:16], [39:29] a [39:36].
- Que pasa: el periodo contable de noviembre esta abierto; el modulo de contratistas esta cerrado (rojo). Traspaso y cierre no deja abrir noviembre. Hoy, cerrado, solo hay modificaciones de lo ya ingresado: **no hay reapertura para movimientos nuevos** (Carlos lo reconoce; Mari lo necesita para seguir operando). Compra y venta no tienen este cierre propio (CU-12).
- Documento: cierre de mes de contratistas y de insumos (pagina de cierre o submodulo de estado y apertura).
- Datos que entran: modulo cerrado (fecha de cierre, motivo). Pedido de reapertura (CU-11).
- Datos que salen: estado visible (cerrado / abierto, cuando, por que) y camino de reapertura.
- Que debe quedar: contratistas e insumos se cierran aparte (Reu4 as-is). Se puede reabrir para cargar proformas/movimientos de ese mes. No se pide el mismo boton en compras, ventas ni tesoreria.
- Acota: unificado #16 del 27/10 (ver seccion 1). Este caso es movimientos nuevos, no editar la linea de una proforma ya centralizada.

### CU-11. Usuario normal solicita reapertura; jefatura da el primer VB; contabilidad ejecuta abrir/cerrar (#17)

- Quien: Maria Jesus. [35:15] "la solicitud de apertura si la pueden realizar". [37:38] "Si" a visto de contabilidad. [38:15] el jefe es el primer visto bueno; contabilidad abre el mes.
- Donde: [11:06] a [11:37], [34:49] a [35:34], [37:26] a [38:24], [39:05].
- Que pasa: no cualquier mortal ejecuta la apertura. Usuario normal: boton **solicitar reapertura**. Quien esta marcado para el VB (jefe de abastecimiento / contratistas, y el par equivalente en insumos): **realizar reapertura** + motivo, como primer visto. Contabilidad tiene el control de abrir y de cerrar. La reapertura se hace con los dos.
- Documento: solicitud de reapertura (modulo contratistas o insumos).
- Datos que entran: quien pide, motivo, modulo, periodo. Vistos de jefatura y de contabilidad.
- Datos que salen: modulo abierto para ingresar (CU-10) o rechazo de la solicitud. Auditoria de quien pidio y quien abrio.
- Que debe quedar: el jefe no "tiene el control del modulo" de cierre. Contabilidad cierra y abre. Insumos tambien depende de contabilidad [39:05].

### CU-12. Compra, venta y tesoreria siguen el mes contable: se mira y no se ingresa (#18)

- Quien: Maria Jesus. Compra y ventas "practicamente no se cierra" [39:45]; se atan al mes contable [39:51]. Tesoreria tambien [40:04]. Si cierra septiembre contable, esos tres se cierran [40:22]. "se puede revisar, pero no se puede modificar" [40:33]. En Agrosoft el comprobante del mes cerrado sale gris [42:55] a [43:32]; pide replicarlo.
- Donde: [39:39] a [43:32].
- Que pasa: esos tres modulos no tienen candado propio. Cerrado el periodo contable, los procesos diarios se ven en gris: no guardan. Abierto el periodo, operan.
- Documento: pantallas de ingreso de compras, ventas y tesoreria (y, en el ejemplo de Agrosoft, comprobantes diarios).
- Datos que entran: periodo de sesion vs estado del mes contable.
- Datos que salen: consulta permitida; alta/edicion bloqueada si el mes esta cerrado.
- Que debe quedar: sin cierre particular de compras/ventas/tesoreria. Gris / no guardar, como el as-is que Mari muestra.

### CU-13. Reabrir un modulo con el mes contable cerrado: dos aperturas, recálculo y dos cierres; el asiento de centralizacion se actualiza (#19)

- Quien: Maria Jesus. Reapertura sirve para adjuntar mas proformas al mes cerrado [36:15] a [36:36]. El asiento de centralizacion se modifica al volver a cerrar, con las proformas nuevas [36:43]. Si el mes contable tambien esta cerrado, hay que abrir periodo y despues el modulo [44:43] a [45:12], del que se cerro ultimo al que se cerro primero. Al cerrar de nuevo: recálculo de saldos al periodo siguiente [45:30] a [45:39] y dos cierres (modulo + contable) [45:54].
- Donde: [35:46] a [37:23], [44:25] a [45:58].
- Que pasa: noviembre (o el mes que sea) ya centralizo contratistas. Faltan proformas de ese mes. Se reabre (CU-11). Se ingresan. Al cerrar otra vez, el asiento de cierre de contratistas **no se deja viejo**: se actualiza con lo nuevo. Si el mes contable estaba cerrado, no basta abrir solo contratistas.
- Documento: asiento de centralizacion / cierre de contratistas. Periodo contable. Cierre de modulo.
- Datos que entran: proformas nuevas del mes reabierto. Orden: abrir contable, abrir modulo; al terminar, cerrar modulo, cerrar contable.
- Datos que salen: asiento de cierre actualizado. Saldos del periodo siguiente recalculados.
- Que debe quedar: no solo "la linea" del #16. Aqui hay movimientos nuevos, asi que el comprobante de cierre cambia al re-cerrar. Sigue sin inventar un asiento de ajuste aparte para una correccion de una sola proforma ya incluida (eso sigue siendo el #16 viejo).

### CU-14. Notificacion a contabilidad al reabrir y al cerrar de nuevo; icono post-cierre a auditoria (#20)

- Quien: Maria Jesus. Notificacion para que contabilidad este pendiente [37:17] a [37:23]. Al cerrar el modulo de nuevo, aviso para el cierre contable [46:05] a [46:20]. No hace falta marcar el periodo [46:50]. Si hace falta ver que tuvo modificaciones y cuales. Icono en listas y en la ficha del cierre; clic lleva a la auditoria de ese cierre [47:23] a [47:50]. Tanto en contabilidad como en el modulo [47:17].
- Donde: [36:59] a [37:23], [46:05] a [47:52].
- Que pasa: reapertura y re-cierre no se enteran solo por rumor. Contabilidad recibe aviso. En el cierre se ve que hubo cambios post-cierre, sin un flag de "periodo marcado".
- Documento: notificacion interna del ERP. Icono en cierre / listas. Auditoria del cierre.
- Datos que entran: evento de reapertura; evento de cierre de modulo despues de cambios; quien solicito (el "culpable" de auditoria).
- Datos que salen: notificaciones; icono; detalle de modificaciones.
- Que debe quedar: acceso rapido a auditoria. No un sello permanente del periodo.

### CU-15. Cierre de sesion por inactividad y al no quedar pestanas del ERP (#24)

- Quien: Maria Jesus. Pide cierre si deja de usar la pagina unos 20 minutos [41:32] a [41:39]. Confirma el gancho de cerrar el navegador / no quedar pestana del ERP [42:10] a [42:19]. Queja de Agrosoft: se bloquean modulos aunque se este usando [42:34] a [42:53]; eso **no** se pide copiar.
- Donde: [40:53] a [42:53].
- Que pasa: la sesion no queda abierta indefinida. Dos ganchos dichos: tiempo de inactividad, y pedir login si no hay pestana activa del ERP. Carlos, en prueba, habla de una hora [42:21]; el cliente pidio ~20 min. El numero exacto queda a definir con el cliente en implementacion; el caso es que exista el cierre por inactividad y por cierre de pestanas.
- Documento: sesion JWT / pestanas del front.
- Datos que entran: inactividad; cero pestanas del ERP.
- Datos que salen: hay que volver a iniciar sesion. Los modulos que se estan usando no se "cierran" al estilo Agrosoft.
- Que debe quedar: no copiar el bloqueo por modulo inactivo de Agrosoft.

### CU-16. Restaurar OV de exportacion con datos COMEX; el analista Comex arma la nota/OV y el jefe factura (#21)

- Quien: Maria Jesus. Exportacion solo desde AlmaWeb / Almahue Export; ALM es venta nacional [56:43] a [57:04]. Carlos hipotetiza emitir solo desde DTE y saltarse nota de venta [57:24] a [57:50]. Mari lo corta: le gusta la nota de venta como control [58:00] a [58:15] ("el analista puede emitir la nota de venta y una vez que el jefe la revise, es solamente apretar facturar"). En el paso 1 no aparece marcar factura/OV de exportacion ni COMEX [58:39] a [58:55]. Carlos: se mostro antes y se perdio; hay que restaurar [59:20] a [01:00:31]. Mari: "Si" a restaurar la facultad de hacer una OV de exportacion para adjuntarla a la factura de exportacion [01:00:40].
- Donde: [49:06] a [49:32] (entran por Ventas > Orden de venta > Nueva orden, con cuota CAF 110), [56:43] a [01:00:40].
- Que pasa: quieren emitir factura de exportacion (hay cuota). El camino de control es OV / nota de venta Comex en el wizard, paso 1, con indicador de exportacion y bloque COMEX. No un menu aparte. No emitir 110 saltandose la OV.
- Documento: orden de venta (paso 1 del wizard) + factura de exportacion (110) adjunta a esa OV. Reciben invoice de afuera [01:01:03]; eso es un hecho, no un alta de documento en este caso.
- Datos que entran: empresa exportadora (Almahue Export). Check/indicador exportacion. Datos COMEX del paso 1. Analista Comex crea la OV; jefe facture.
- Datos que salen: OV de exportacion visible y usable; DTE 110 asociado a esa OV.
- Que debe quedar: restaurar lo que se perdio (aprobaciones no deben haber comido el check). La hipotesis de "solo Emitir DTE" no entra.
- Reu6: ya pedian nota de venta / OV con cantidad y producto, precio al facturar. Este caso no la vuelve a inventar; pide que el camino de **exportacion** vuelva a estar en el paso 1.

### CU-17. Nota de cobro gasto directo: beneficiario > proveedor; observacion > glosa; sin descripcion duplicada; sin cantidad (#12)

- Quien: Maria Jesus, en Compras > notas de cobro > gasto directo. Carlos anota "esto es nueva nota de credito" [01:08:48] mientras ella dicta titulos; el modulo es nota de cobro, no NC SII.
- Donde: [01:07:40] a [01:12:17]. Cache Asoex vs gasto directo [01:03:15] a [01:07:46]: se limpio con F12; no es caso de producto.
- Que pasa: alta de gasto directo. Titulos: proveedor (no beneficiario), glosa (no observacion). La descripcion de linea duplica la glosa: se quita. Cantidad sobra (siempre 1, son servicios). Quedan cuenta, centro de costo y precio.
- Documento: nota de cobro tipo gasto directo (ex Asoex / comision; el 27/10 CU-02 de pendientes).
- Datos que entran: numero tipeado del documento [01:08:31], proveedor, glosa, lineas (cuenta, CC, precio).
- Datos que salen: cabecera con esos titulos; lineas sin cantidad ni descripcion gemela.
- Que debe quedar: no mezclar el rotulo Excel "nota de credito" con una NC. El asiento de gasto directo del 27/10 se mantiene; este caso es la pantalla de alta.

### CU-18. Tipo de cambio informativo; contabilizar en dolar, peso y yuan; moneda por linea; IVA siempre en peso al TC del documento (#13)

- Quien: Maria Jesus.
- Donde: [01:10:11] a [01:13:36].
- Que pasa: al elegir otra moneda, el TC del dia es **informativo**. La contabilizacion va en tres monedas (dolar, peso, yuan) independiente de la moneda elegida. El selector de moneda va **por linea** (hoy al agregar linea no deja cambiar). Motivo de terreno: en compras de productores el neto va en dolar y el IVA en peso [01:12:56]. El IVA siempre en peso, conversion al **tipo de cambio del documento**, no "de hoy" [01:13:26] a [01:13:34]. Mari aclara que la nota de gasto no es lo mismo que el libro de compra [01:13:37]; el IVA/TC de libro se ve en otro tema.
- Documento: nota de cobro (gasto directo en esta demo; la regla de moneda por linea la abre el caso productores).
- Datos que entran: moneda por linea, TC del documento, neto, IVA.
- Datos que salen: asiento en tres monedas; IVA en peso al TC del documento.
- Que debe quedar: no un solo selector de cabecera que amarre todas las lineas. No TC "de hoy" para el IVA.

### CU-19. Notas de cobro (gasto y embarcador) pasan por aprobacion; al aprobarse se contabilizan (#14)

- Quien: Maria Jesus. Fran no debe contabilizar directo [01:16:29] a [01:16:38]. Mari: que pase por aprobacion [01:17:37]. Cierre: "al aprobarse contabilice automatico" [01:17:58] a [01:18:02]. Lo retoman despues del break [01:37:07]. Embarcador: lo mismo [01:42:16] a [01:42:38].
- Donde: [01:15:03] a [01:18:04], [01:37:07], [01:42:16] a [01:42:38].
- Que pasa: Fran (analista) genera la nota. No hay boton de contabilizar directo en su rol. Mari (o quien corresponda en la cadena) aprueba. Al aprobar, se contabiliza solo; no hay un segundo acto "aprobar y despues Fran contabiliza" como regla (eso lo planteo Carlos [01:17:08]; Mari cierra en automatico al aprobar).
- Documento: nota de cobro gasto directo y nota de cobro embarcador.
- Datos que entran: borrador con imputacion ya detallada.
- Datos que salen: aprobado + asiento. Fran no salta la bandeja.
- Que debe quedar: **acota** el 27/10 (pendientes CU-03/CU-06: "sin cadena de aprobacion" / contabilizar como segundo acto). El calce de facturas y el asiento OPB siguen. Cambia el momento: hay aprobacion, y el asiento nace al aprobar.

### CU-20. Embarcador: linea de imputacion fija; debe los proveedores que se rebajan; haber quien pago (#15)

- Quien: Maria Jesus. OPB paga a distintos proveedores [01:38:42]. Imputacion: "siempre va a ser" debe los proveedores que rebaja y haber el que pago esas facturas [01:41:50] a [01:41:58]. El totalizado de la nota es informativo y debe sumar igual que lo seleccionado [01:37:46] a [01:38:13].
- Donde: [01:37:19] a [01:42:38].
- Que pasa: nota tipo embarcador. Filtra facturas del embarcador; se pueden pinchar de varios proveedores (OPB). El filtro no pierde la seleccion. Falta la linea de imputacion contable. No se pide en este audio el trio cuenta / centro de costo / elemento de costo en embarcador (eso esta en gasto directo CU-17 y en el detalle de OC CU-23). El Excel mezcla esas pantallas.
- Documento: nota de cobro embarcador (OPB) + facturas del libro.
- Datos que entran: embarcador, facturas pinchadas, totalizado informativo.
- Datos que salen: asiento debe proveedores originales / haber embarcador. Aprobacion y contabilizacion al aprobar (CU-19).
- Que debe quedar: el asiento del 27/10 (pendientes CU-06) se confirma. Se agrega que la linea es fija y que ahora pasa por CU-19.

### CU-21. Al enviar una OC a aprobacion, Mari recibe la notificacion (#10)

- Quien: Maria Jesus. Generan OC desde Fran; "aqui no me llego la notificacion" [02:17:40]. En bandeja, con Todos, a veces si [02:18:28] a [02:18:38]. Lo retoman: "algo pasa con la notificacion" [02:21:50].
- Donde: [02:17:37] a [02:21:56].
- Que pasa: Fran crea y envia la OC. Mari es aprobadora (con Mario y Lupe en el primer eslabon actual). Debe enterarse sin cazar el check Todos ni adivinar el periodo.
- Documento: OC en bandeja de aprobaciones + notificacion.
- Datos que entran: OC enviada a aprobacion, destinatarios de la escala.
- Datos que salen: aviso a Mari (y a quienes correspondan) y el folio visible en su bandeja del periodo correcto.
- Que debe quedar: no silenciar el aviso porque la fecha o el filtro "Todos" esten cruzados. La forma de la cadena (Mario o Mari o Lupe) **no se cierra** en esta sala: Mari pregunta y describe el organigrama; deja documento para despues (seccion 3).

### CU-22. Aviso si la fecha de la OC no es del periodo de sesion (#11)

- Quien: el hecho lo viven Fran y Mari (OC con fecha noviembre / referencia cruzada mientras la sesion esta en septiembre). La frase del mensaje la dice Carlos [02:20:37]. El caso es el descalce que acaba de ocurrir, no una hipotesis vacia.
- Donde: [02:18:49] a [02:20:58].
- Que pasa: al enviar a aprobacion, si la fecha de la OC no es el periodo que el usuario tiene seleccionado, el ERP avisa. En sala eso evitaria mandar un folio "de noviembre" creyendo que es septiembre.
- Documento: OC al enviar a aprobacion.
- Datos que entran: fecha de la OC vs periodo de sesion.
- Datos que salen: mensaje de que se envia fuera de periodo. No se dicta si bloquea o solo avisa; la sala dice "un mensaje".
- Que debe quedar: el usuario se entera antes de contaminar la bandeja.

### CU-23. Detalle de aprobacion de OC: cuenta, centro de costo y elemento de costo (#22)

- Quien: Maria Jesus. Primero se aprueba y despues recepcion [02:22:00] a [02:22:15] (confirma el orden actual; no pide invertirlo). Al visualizar: pide centro de costo y elemento de costo; se corrige a si misma (no "area de negocio") [02:22:27] a [02:22:30]. "Tiene que aparecer la cuenta, el centro de costo y el elemento de costo."
- Donde: [02:22:00] a [02:23:03].
- Que pasa: el resumen para aprobar o rechazar no muestra la imputacion fina. Mari usa esa vista para decidir.
- Documento: detalle / resumen de aprobacion de OC (no el balance).
- Datos que entran: lineas de la OC con cuenta, CC, elemento de costo.
- Datos que salen: esos tres campos visibles en la bandeja de aprobacion.
- Que debe quedar: recepcion despues de aprobar. Sin rotulo "area de negocio".

### CU-24. Plan de cuentas: subcuentas por linea de detalle (#23)

- Quien: Maria Jesus. El balance solo ve la cuenta Fletes; el detalle hoy son articulos (flete insumo, flete admin) [02:23:41] a [02:24:38]. Casi todas las cuentas tienen subcuentas [02:25:53]. Parametrizar en el mismo plan de cuentas [02:25:57] a [02:26:14]. Por cada linea de detalle [02:26:49]. Insumo y contratista van a una cuenta; ahi el analogo es actividad/labor [02:27:18] a [02:27:26]. Subcuenta: codigo, nombre; descripcion de mas; activa/inactiva [02:27:42] a [02:28:28]. Heredan la lista de cheque de la cuenta (CC, elemento de costo); la cuenta agrupa [02:28:49] a [02:29:09]. Una subcuenta pertenece a una sola cuenta; no se comparten [02:29:37] a [02:29:51]. Una linea puede llevar mas de una subcuenta de esa cuenta (ejemplo flete + asesoria) [02:30:02] a [02:30:22]. Primero la cuenta, despues boton agregar subcuentas [02:30:44]. Hoy no deja dos elementos de costo en la misma cuenta [02:31:01].
- Donde: [02:23:41] a [02:31:11].
- Que pasa: necesitan gestion (subcuenta) sin inflar el balance (cuenta). Al armar la OC, eligen cuenta y despliegan las subcuentas linkeadas.
- Documento: plan de cuentas (parametrizacion de subcuentas) y lineas de OC (y equivalentes de detalle). Carlos se reserva una propuesta de pantalla [02:26:18]; el caso de negocio esta dicho.
- Datos que entran: cuenta padre; N subcuentas (codigo, nombre, activa); por linea, cuenta + una o mas subcuentas + CC/elemento si la cuenta los pide.
- Datos que salen: balance por cuenta; gestion por subcuenta. Linea de OC con cuenta, subcuenta(s), elemento de costo, centro de costo.
- Que debe quedar: no 20 cuentas Fletes. No reusar articulo como unico desglose de gestion. No configurar la lista de cheque otra vez por subcuenta.

## 3. Casos limite y pendientes de dato (no son CU cerrados)

- **Inventario de la exportadora (informe #25).** MJ: Almahue Export no trabaja inventario fisico; compran y venden [50:42]. En Agrosoft tipeaban cantidad y precio (ejemplo 2.400 cajas) [51:09]. ALM Services si tiene stock [52:49]. Carlos propone check por empresa "maneja inventario" [51:18]: **hipotesis, no entra**. MJ pide vuelta con Agustin [51:50] (stock ficticio / totalizado de cajas a fin de mes / cuotas contra compras de la misma fruta). Proveedor de la fruta = ALM, mismos duenos [55:00]. **Pendiente de dato. No hay CU cerrado ni check de empresa hasta esa vuelta.**
- **Organigrama y primer eslabon.** Mari describe: Siri depende de Mario, Fran de ella, Lupe de Agustin [01:45:15]. Pregunta si al crear OC de Fran llega a los tres [01:44:01]. Confirma que seria util elegir a quien enviar la aprobacion (vacaciones) [01:59:56]. Descarta dos aprobaciones independientes del monto [02:01:31]. Cierra backup entre gerencias: "dejemos la jerarquia nomas" [02:07:57]. Permisos por usuario, no por titulo "analista" (Fran vs Sigrid) [02:12:51] a [02:13:31]. Manda organigrama real despues de la sala [02:10:15]. Carlos arma propuesta. **No hay CU de rediseño de organigrama:** falta el dato de Mari. El primer eslabon Mario o Mari o Lupe es lo que hay hoy, no un cambio cerrado.
- **Cache del navegador (Asoex vs gasto directo).** Se limpio con F12 [01:05:05]. No es backlog.
- **Horas en trato** [18:03]. Pregunta en demo; la respuesta ("se puede rellenar con uno") es del equipo. Fran/Mari no cierran una regla. No hay caso.
- **Reciben invoice de exportacion** [01:01:03]. Hecho operativo. No piden alta de factura de exportacion recibida en esta sala.
- **Filtro por subcuenta en el detalle de OC** [02:31:11]. Carlos pregunta; no hay "si" de Mari en el tramo (se corta). No hay caso.
- **Unificado #16 (27/10).** Sigue para corregir una proforma ya en el cierre (linea, dos vistos, sin asiento de ajuste, sin reabrir por esa correccion). El 13/11 el bloqueo "periodo cerrado" era hueco de esa correccion, no de este paquete. El 18/11 agrega el otro camino: reapertura para **nuevos** ingresos (CU-10 a CU-14).
- **Reu1-Reu3.** As-is Agrosoft (cierre de mes, digitadora sin parametros, periodo). Informan el hábito; no reemplazan al 18/11. Reu5 no cuenta. Si Reu6 y Reu4 chocan, gana Reu6 (OV/nota de venta).

## 4. Mapa a la numeracion local #1-#44

| Informe | Caso | Estado en este archivo |
|---|---|---|
| #1 | CU-01 | Caso |
| #2 | CU-02 | Caso |
| #3 | CU-03 | Caso |
| #4 | CU-04 | Caso |
| #5 | CU-05 | Caso |
| #6 | CU-06 | Caso |
| #7 | CU-07 | Caso |
| #8 | CU-08 | Caso |
| #9 | CU-09 | Caso |
| #10 | CU-21 | Caso |
| #11 | CU-22 | Caso |
| #12 | CU-17 | Caso (nota de cobro, no NC) |
| #13 | CU-18 | Caso |
| #14 | CU-19 | Caso (acota 27/10 sin cadena) |
| #15 | CU-20 | Caso |
| #16 (18/11) | CU-10 | Caso (acota unificado #16 del 27/10) |
| #17 | CU-11 | Caso |
| #18 | CU-12 | Caso |
| #19 | CU-13 | Caso |
| #20 | CU-14 | Caso |
| #21 | CU-16 | Caso (OV exportacion + COMEX) |
| #22 | CU-23 | Caso |
| #23 | CU-24 | Caso |
| #24 | CU-15 | Caso |
| #25 | - | Pendiente de dato (Agustin). No CU |
| #26-#38 | (anexo organigrama) | Pendiente codigo/dato; ver informe y transcripcion [01:43]-[02:13] |
| #39 | ingreso doble contratista | Pendiente codigo; sin CU dedicado |
| #40 | bandeja sin Todos | Complementa CU-21 (#10) |
| #41 | jefe reapertura insumos | Complementa CU-11 (#17) |
| #42 | embarcador lista/total | Complementa CU-20 (#15) |
| #43 | dos elementos costo OC | Complementa CU-24 (#23) |
| #44 | subcuentas insumos | Complementa CU-24 (#23) |

Total: **24 casos de uso** cerrados (CU-01 a CU-24) + **19 acuerdos anexo** #26-#44 documentados en informe. Cero casos inventados para el check de inventario.
