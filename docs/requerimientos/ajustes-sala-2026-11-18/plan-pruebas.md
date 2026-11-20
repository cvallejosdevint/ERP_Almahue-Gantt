# Plan de pruebas: ajustes de sala 18/11/2026

Fecha: 2026-11-18. Casos: `casos-de-uso.md` (CU-01 a CU-24). Encaje en el flujo actual: `plan-integracion.md`.

Este plan **no se ejecuta aqui**. No se implementa. No hay commit. No `prisma migrate deploy`. Fuente primaria: transcripcion del 18/11 (Mari / Fran). Carlos es hipotesis. Si minuta, Excel e informe chocan con el audio, gana la transcripcion.

Cuando otro agente lo corra:

- Empresa: **ALMAHUE EXPORT SPA** (`EMP-EXPORT`). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`. Tenant `empresaId`.
- Operadores del **holding** (seed QA holding), no el superadmin para el flujo. Fran = rol analista / digitadora (cuenta de sala AFRAN). Mari = jefatura / aprobadora. Contabilidad = quien cierra y abre. Mario y Lupe siguen en el primer eslabon actual de OC; **no** se rediseña el organigrama en esta corrida.
- Pantallas: **Playwright**. No el navegador interno de Cursor. No achicar el viewport. La captura muestra menu, contenido y paneles. Los marcadores, si se usan, van en porcentaje sobre esa imagen.
- No guardar, contabilizar ni pagar un documento **solo para foto**.
- No emitir DTE 33 / 34 / 52 / 56 / 61. No emitir 110. No CAF. No evento a GoSocket. No SII live.
- Factura de proveedor (si el tema es compras): registro **ya existente** del libro o **carga manual**. No disparar emision ni un evento a GoSocket para "ver que pasa".
- COMEX: UI del wizard de OV. Si hiciera falta emitir 110 para ver el bloque, eso es un **limite** y **no se pide en la corrida** (P-27).
- No cerrar ni reabrir el mes contable, ni Traspaso de contratistas, ni cierre de bodega, en esta corrida. CU-10 a CU-14 se contrastan en UI y en el hueco de hoy; el ciclo completo de dos aperturas / dos cierres es limite (P-13 / P-26).

Un caso, una prueba: P-01 = CU-01, hasta P-24 = CU-24. P-25 a P-28 son limites. Un atajo del codigo actual no acredita el caso.

## Como leer un resultado

Pasa solo la columna **Resultado esperado (sala)**.

Estos hechos del codigo de hoy **no** son un pase:

- El modal de periodo sale si `almahue-erp-periodo-prompted` no esta en `1`. Si Fran lo ve y Mari no, porque el flag ya quedo en el navegador, eso es el hueco de CU-01, no un "a veces funciona".
- El item Parametrizacion > Contratista aparece con `contratistas:read` o `catalogos:read`. Ver el catalogo con el rol de Fran no acredita CU-02.
- Cargar una temporada en parametrizacion para que Fran pueda ingresar labores. Eso fue atajo de sala, no el diseno (CU-03).
- Recargar la pagina para "limpiar" el segundo ingreso diario. No acredita CU-04.
- Ordenar a mano, filtrar, o ir al final de la bandeja para hallar la proforma nueva. No acredita CU-05.
- Seguir leyendo "Reversa" / `REVERSAR` aunque el flujo se llame modificacion. No acredita CU-06.
- Un PDF que solo repite el total. No acredita CU-07.
- Marcar **Todos** para que "Ir al documento" encuentre el folio. No acredita CU-08. El mismo check en la bandeja de OC no acredita CU-21.
- Abrir auditoria detalle por detalle porque la ficha no tiene indicio. No acredita CU-09.
- `SolicitudReversaEdicion` atada a una proforma, o `reabrirCierre` que **anula** el asiento. No acreditan CU-10 ni CU-13 (atajos; ver P-25 y P-26).
- `abrirPeriodoContable` que responde *Un periodo cerrado no se reabre* y manda a reversas. Es el #16 del 27/10, no CU-13.
- Un 400 al crear OC en mes CERRADO, sin pantalla gris de consulta. No acredita CU-12 en ventas ni tesoreria.
- JWT de 8 h. No es cierre por inactividad ni por cero pestanas (CU-15).
- Indicador Exportacion en el paso 1 si el bloque COMEX sigue en el paso 3. No acredita CU-16. Emitir DTE 110 sin OV (hipotesis de Carlos) es fallo.
- Labels Beneficiario / Observacion, descripcion que copia la glosa, cantidad default 1. No acreditan CU-17.
- Un selector de moneda en **cabecera**. No acredita moneda por linea (CU-18). Contabilizar en la moneda elegida no es dolar + peso + yuan.
- POST `:id/contabilizar` desde `BORRADOR` con `compras:write` (Fran). Es el 27/10, acotado el 18/11. No acredita CU-19 (P-28).
- Upsert de notificacion de OC si Mari no la ve hasta marcar Todos. No acredita CU-21.
- `AvisoFechaPeriodo` bajo la fecha que habla de mes **cerrado**, cuando noviembre esta abierto y la sesion esta en septiembre. No acredita CU-22.
- Tabla de aprobacion de OC con descripcion, cantidad, precio y total. No acredita cuenta / centro de costo / elemento de costo (CU-23).
- Jerarquia `padreId` de `CuentaContable` o el articulo de la linea (flete insumo / flete admin) como "subcuenta". No acredita CU-24.

## Armado comun

Salvo que el caso diga otra cosa:

1. Login holding en ALMAHUE EXPORT SPA. Periodo de sesion el que ya use el operador (en la demo, septiembre), salvo P-01 (ahí se mira el login).
2. Playwright a pantalla completa. No foto de un control recortado.
3. Contratistas: periodo de modulo **abierto** para P-03 a P-09. No reabrir ni cerrar.
4. Notas de cobro y OC: proveedores del maestro. Facturas del calce embarcador = registros del libro ya existentes o carga **manual**. Numero de nota tipeado, unico por P.
5. OV: Ventas > Orden de venta > Nueva orden. Quedarse en el wizard. No Emitir DTE.
6. No PIN de cadena salvo que el propio caso lo pida (ninguno de este paquete pide PIN para foto).

## Indice

| ID | CU | Que se hace |
|---|---|---|
| P-01 | CU-01 | Al iniciar, el selector de mes sale igual a Fran y a Mari |
| P-02 | CU-02 | El rol de Fran no ve Parametrizacion de contratistas |
| P-03 | CU-03 | Ingreso de labores sin "no hay temporadas" ni 2026 suelto |
| P-04 | CU-04 | El segundo ingreso diario abre en blanco |
| P-05 | CU-05 | La lista de proformas pone lo reciente arriba |
| P-06 | CU-06 | En auditoria, "reversa" pasa a "modificada" |
| P-07 | CU-07 | El PDF / detalle muestra que se cambio (antes / despues) |
| P-08 | CU-08 | "Ir al documento" abre la proforma sin marcar Todos |
| P-09 | CU-09 | Indicio de modificacion en la ficha de la proforma |
| P-10 | CU-10 | UI de reapertura de contratistas e insumos (sin ejecutar cierre) |
| P-11 | CU-11 | Quien solicita, quien da VB, quien ejecuta (sin abrir el mes) |
| P-12 | CU-12 | Compra, venta y tesoreria: se mira y no se ingresa si el mes contable cerro |
| P-13 | CU-13 | Ciclo dos aperturas / asiento actualizado: **limite, no corrida** |
| P-14 | CU-14 | Aviso a contabilidad e icono a auditoria (sin disparar cierre) |
| P-15 | CU-15 | Cierre de sesion por inactividad y por cero pestanas |
| P-16 | CU-16 | OV exportacion + COMEX en el paso 1, sin emitir 110 |
| P-17 | CU-17 | Gasto directo: proveedor, glosa, sin descripcion ni cantidad |
| P-18 | CU-18 | TC informativo, moneda por linea, IVA en peso al TC del documento |
| P-19 | CU-19 | Nota de cobro por aprobacion; al aprobar se contabiliza |
| P-20 | CU-20 | Embarcador: imputacion fija debe proveedores / haber quien pago |
| P-21 | CU-21 | Fran envia OC; Mari recibe la notificacion sin Todos |
| P-22 | CU-22 | Aviso si la fecha de la OC no es el periodo de sesion |
| P-23 | CU-23 | Detalle de aprobacion: cuenta, centro de costo, elemento de costo |
| P-24 | CU-24 | Plan de cuentas: subcuentas por linea de detalle |
| P-25 | CU-10 limite | Corregir linea (#16 del 27/10) no acredita reapertura |
| P-26 | CU-13 limite | `reabrirCierre` que anula el asiento no acredita actualizarlo |
| P-27 | CU-16 limite | No emitir 110; COMEX se ve en el wizard |
| P-28 | CU-19 limite | Contabilizar desde borrador (27/10) no acredita aprobar |

## P-01. Al iniciar, el selector de mes sale igual a Fran y a Mari

- CU: CU-01 (#1). Al reingresar por idle, CU-15.
- Precondicion: dos operadores holding de ALMAHUE EXPORT SPA (Fran y Mari). Playwright. No borrar `localStorage` a ciegas en una sesion de trabajo ajena: usar perfiles / contextos distintos, o anotar el flag `almahue-erp-periodo-prompted` de cada uno.
- Entrada: login de Fran. Login de Mari (otro contexto). Observar si aparece `PeriodoSetupModal` (mes de trabajar) **al iniciar**, sin depender del rol.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Selector | Pregunta el mes a **todos**. Fran, Mari y el resto. | El modal no mira el rol. Si el flag del navegador ya es `1` (Mari confirmo o pulso Mas tarde), el siguiente login en esa maquina no pregunta. Fran en otro equipo si lo ve. Eso es el contraste que Mari hizo [06:08]. |
| Rol | El selector no es privilegio de analista. | No hay regla por rol; el hueco es el flag por navegador. |
| Reingreso | Si la sesion se cierra (P-15), al volver a entrar vuelve a preguntar. | JWT 8 h; el flag de prompted sigue en `localStorage`. |

Un pase de "Fran lo vio una vez" no acredita el caso de Mari.

## P-02. El rol de Fran no ve Parametrizacion de contratistas

- CU: CU-02 (#2).
- Precondicion: login Fran (analista / digitadora, Reu2 as-is). No usar admin ni AdminConcepto.
- Entrada: abrir el menu. Ir a Contratistas. No entrar a catalogos con otro usuario "para mostrar que existe".

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Menu | Sin entrada a Parametrizacion de contratistas (`/catalogos/contratista` ni alias `/contratistas/parametrizacion`). Al apretar Contratista va al panel operativo. | Si el rol trae `contratistas:read` o `catalogos:read`, el child Contratista aparece en Parametrizacion. |
| Permiso | No se abre un permiso nuevo; se quita el que sobra. | Escritura extra `contratistas:catalogs`; la visibilidad ya sale con read. |
| Temporadas | Quien parametriza sigue teniendo el corte (11/10). Fran no lo carga. | Fran puede llegar al catalogo si el item esta visible. |

Ver el catalogo con Mari o con admin no acredita el rol de Fran.

## P-03. Ingreso de labores sin el bloqueo de temporadas ni el 2026 suelto

- CU: CU-03 (#3). Depende de CU-02. Mes de contratistas **abierto** (no ejecutar Traspaso).
- Precondicion: Fran. Periodo de contratistas abierto (en la demo, septiembre). No cargar una temporada nueva "para destrabar".
- Entrada: Contratistas > Ingreso diario > Nuevo ingreso. Mirar el combo de temporada y si deja guardar.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Ingreso | Puede ingresar labores. | `createIngresoLaborDiario`: si el catalogo `Temporada` esta vacio, 400 *No hay temporadas en Parametrizacion. Cargue el corte...* |
| Mensaje | Ese texto no es el hueco real; no debe bloquear a Fran. | El 400 es el bloqueo. En sala cargaron temporada solo para seguir: atajo, no el caso. |
| Combo | Sin anio **2026** suelto como temporada. El corte vive en parametrizacion. | Si no hay corte, `defaultValue` cae a `periodoContable.temporada` = anio de sesion (hoy 2026). |

Cargar el corte 26/27 con un admin para que el 400 desaparezca **no** acredita CU-03.

## P-04. El segundo ingreso diario abre en blanco

- CU: CU-04 (#4).
- Precondicion: P-03 permite abrir el alta (si P-03 sigue bloqueado, anotar bloqueo y no recargar la pagina como "solucion"). Un primer ingreso ya guardado en la misma sesion, o usar uno existente y pedir **otro** alta. No reutilizar datos a proposito como en la demo [17:29].
- Entrada: abrir el segundo Nuevo ingreso **sin** F5.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Formulario | Cantidad, horas y contratista vacios. | Al guardar se cierra el modal; `openCreate` arma `initialValues`. El efecto de combos puede poner el primer maestro. `formValues` del alta anterior puede seguir hasta el nuevo open. |
| Recarga | Recargar la pagina no es el camino. | Un F5 puede "limpiar" y parecer pase. Es fallo del caso. |

## P-05. La lista de proformas muestra lo mas reciente arriba

- CU: CU-05 (#5).
- Precondicion: varias proformas en la pantalla que estaban viendo (bandeja Contratistas > Aprobaciones y/o listado de proformas). Si hace falta una nueva, crearla como parte del caso (no para foto). Fran confirma en sala que le llega la aprobacion [19:07].
- Entrada: mirar el orden **sin** ordenar la columna a mano y sin bajar al final.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Orden | Lo reciente primero. Mari: "deberia aparecerte arriba". | API de proformas: `periodo desc`, `numero desc`. La bandeja **reordena** `emitidoAt` ascendente: lo nuevo queda abajo. |
| Busqueda | Fran no busca al final. | Hay que scrollear o usar Todos / otro filtro. Eso no es pase. |

## P-06. En auditoria, el rotulo "reversa" pasa a "modificada"

- CU: CU-06 (#6).
- Precondicion: un registro de **modificacion** de proforma del flujo nuevo (se manda junto con la aprobacion [26:10]). Si en el ambiente solo hay solicitudes de reversa del #16, anotarlas como dato de hoy, no como el rotulo pedido.
- Entrada: listado / auditoria / columna tipo de la bandeja. Playwright. No borrar el rastro.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Rotulo | "modificada" (o dejar de decir reversa). Mari: "esta reversa igual esta modificada". | Tipo de fila `Reversa`. `auditoria-format.ts`: `REVERSAR` > Reversa. Acciones `REVERSAR`, `REVERSA`, `SOLICITUD_REVERSA`. |
| Rastro | No se borra el historial; se corrige el nombre. | El rastro existe con el nombre viejo. |

Un registro `SOLICITUD_REVERSA` del #16 **sigue** siendo reversa de ese camino; no se usa para "pasar" este caso.

## P-07. El PDF / detalle de una modificacion muestra que se cambio

- CU: CU-07 (#7). Confirmacion Mari [26:50] a antes / despues al enviar la aprobacion.
- Precondicion: proforma modificada (en sala, cantidad/precio; monto 505). Abrir visor / PDF y el reloj de trazabilidad. No imprimir ni guardar el PDF "para tener evidencia" si no se mira el contenido.
- Entrada: comparar visor con lo cambiado.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Detalle | Campos y montos **antes y despues**. Sirve para aprobar sin ir a ciegas. | `printProformaContratista`: una linea con el total. Abajo se duplica el total. Trazabilidad: "solicitud de la reversa" sin montos. |
| Total | El total solo no basta. | El total (505 en sala) puede salir dos veces y parecer "completo". No es pase. |

## P-08. "Ir al documento" abre la proforma correcta, sin marcar Todos

- CU: CU-08 (#8).
- Precondicion: sesion en un mes (septiembre) y folio de la modificacion en otro (noviembre), como en sala. Visor de P-07. **No** marcar Todos antes de pinchar el vinculo.
- Entrada: clic en Ir al documento.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Destino | Abre **esa** proforma. | Los listados usan `PeriodoVistaToggle`. El folio de otro mes no aparece hasta Todos. Carlos explica el filtro; Mari lo vive. |
| Todos | El vinculo no depende de ese check ni de alinear el periodo a mano. | Sin Todos, no esta. Con Todos, "funciona". Eso es el hueco, no un pase. |

## P-09. Indicio en la ficha de la proforma de que hubo modificacion

- CU: CU-09 (#9). Mari: "Si" [24:41] y [25:13].
- Precondicion: ficha de una proforma ya modificada (flujo nuevo). No sustituir por el icono post-cierre de CU-14.
- Entrada: abrir la ficha y el reloj. No recorrer auditoria fila a fila como camino feliz.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Ficha | Icono / indicio visible en la misma ficha. | No hay rastro en la ficha. Obliga auditoria detalle por detalle. |
| Historial | Montos; modificacion + aprobacion juntas. | Modelo viejo: solicitar reversa, aprobar, despues editar. No es el modelo a copiar. |

## P-10. UI de reapertura de contratistas e insumos (sin ejecutar cierre)

- CU: CU-10 (#16 de esta sala). Acota el unificado #16 del 27/10: aqui son **movimientos nuevos**, no editar la linea.
- Precondicion: ver Traspaso y cierre de contratistas y Cierre de bodega (insumos) en ALMAHUE EXPORT SPA. Si contratistas esta cerrado (rojo, 10/11 en sala) y el periodo contable de noviembre abierto, anotar ese estado. **No** llamar `reabrirCierre`, `reabrirCierreBodega`, `traspasoCierre` ni `abrirPeriodoContable`.
- Entrada: Playwright en esas dos pantallas. Compra / venta / tesoreria se miran en P-12 (no debe haber el mismo boton).

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Espacio | Submodulo o boton de estado: cerrado / abierto, fecha, motivo. Camino de reapertura para **cargar** proformas / movimientos de ese mes. Mari prefiere espacio aparte [10:45]. | Traspaso no deja abrir noviembre para ingresos nuevos. Cerrado: solo correcciones de lo ya ingresado (solicitud atada a proforma). UI = camino #16. Insumos: informa cerrado; sin solicitud de modulo de la sala. |
| API | No se pide en la corrida ejecutarla. | `reabrirCierre` existe, anula el asiento y exige periodo contable no CERRADO. Ejecutarla **no** acredita este caso (P-26). |
| Alcance | Contratistas e insumos se cierran aparte (Reu4). No el mismo boton en compras, ventas ni tesoreria. | Esos tres no tienen este candado (P-12). |

## P-11. Usuario solicita; jefatura da el primer VB; contabilidad ejecuta

- CU: CU-11 (#17).
- Precondicion: tres roles holding: usuario normal (Fran), jefatura de contratistas / abastecimiento (y el par en insumos), contabilidad. **No** ejecutar la apertura.
- Entrada: mirar si existe **solicitar reapertura** de **modulo** (despegado de un folio de proforma), **realizar reapertura** + motivo (jefe, primer visto), y el control de abrir / cerrar en contabilidad.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Usuario | Puede **solicitar**. "la solicitud de apertura si la pueden realizar" [35:15]. | POST `solicitar-reapertura` crea `SolicitudReversaEdicion` y exige proforma (`Proforma no encontrada...`). No hay boton de modulo. |
| Jefe | Primer VB + motivo. No "tiene el control del modulo" [38:15]. | `reabrirCierre` es ejecucion directa con permiso, no el primer visto de sala. |
| Contabilidad | Abre y cierra. Insumos tambien depende de contabilidad [39:05]. | Vistos `aprobarVbContratistas` / `aprobarVbContabilidad` del #16; al segundo visto, si hay `proformaId`, auto-ejecuta `reversarProforma`. |

Una solicitud de reversa de folio existente **no** es este caso (P-25).

## P-12. Compra, venta y tesoreria siguen el mes contable

- CU: CU-12 (#18).
- Precondicion: anotar si hay un periodo contable **CERRADO** de prueba. Si no lo hay, **no** cerrar uno. Contrastar UI de alta de OC, wizard de venta / OV, y un ingreso de tesoreria (cartola / pago) en modo consulta: gris / no guardar, como el comprobante de Agrosoft [42:55]. Si todos los periodos estan ABIERTOS, anotar que el candado gris no se puede ver en corrida y sigue el contraste de codigo (tesoreria sin `assertPeriodoAbierto`).
- Entrada: intentar **ver** un documento de un mes cerrado y **no** guardar uno nuevo. No pagar.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Candado propio | No hay cierre particular de compra / venta / tesoreria. | OC: `assertPeriodoAbiertoParaFecha` al crear/editar (400). Comercial: aviso de fecha vs sesion; gate CERRADO no copiado igual. Tesoreria: no el mismo assert. |
| Cerrado | Se revisa; no se modifica. Pantalla gris. | OC rechaza alta. AvisoFechaPeriodo no pone gris. Varios ingresos de venta / tesoreria se pueden operar hasta que el asiento choque. |
| Abierto | Operan. | Operan. |

Un 400 solo en OC no acredita tesoreria ni ventas.

## P-13. Reabrir con mes contable cerrado: dos aperturas, recálculo, dos cierres

- CU: CU-13 (#19).
- **Limite de corrida:** no abrir periodo, no reabrir modulo, no ingresar proformas nuevas al mes cerrado, no volver a Traspaso, no recálculo. El ciclo destruye el asiento de cierre de hoy (`reabrirCierre` lo anula) y no es foto.
- Que se anota: el hueco de codigo vs el pedido. Cuando se implemente, la corrida futura usara un periodo **desechable**, no noviembre operativo.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Orden | Si el contable tambien esta cerrado: abrir contable, abrir modulo; al terminar, cerrar modulo, cerrar contable [44:43]. | `reabrirCierre` con contable CERRADO: 409 *Primero debe reabrirse el período contable*. `abrirPeriodoContable` si CERRADO: *Un periodo cerrado no se reabre...* y manda a reversas (#16). |
| Asiento | El de cierre de contratistas **se actualiza** con las proformas nuevas [36:43]. No asiento de ajuste aparte (eso sigue siendo #16 de una sola linea). | Si se logra reabrir: **anula** el asiento de traspaso y arma reversa; al cerrar de nuevo crea **otro** asiento. No actualiza el comprobante in situ. |
| Saldos | Recálculo al periodo siguiente [45:30]. | Recálculo no esta atado a este re-cierre de modulo. |

Correr el ciclo "para ver si 200" es fallo de esta corrida, no un pase.

## P-14. Notificacion a contabilidad e icono post-cierre a auditoria

- CU: CU-14 (#20).
- Precondicion: campana del dashboard, pantalla de cierre de contratistas / insumos, listados de contabilidad. **No** disparar reapertura ni re-cierre para generar el aviso.
- Entrada: buscar notificacion de reapertura / "ya puedes cerrar el contable", e icono en listas y ficha del cierre (clic a auditoria de **ese** cierre). Mari no quiere un flag permanente del periodo [46:50].

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Avisos | Contabilidad recibe aviso al reabrir y al cerrar el modulo de nuevo [37:17] [46:05]. | `NotificacionesService.upsert` se usa en OC y proforma. No hay aviso especifico de reapertura de modulo ni de re-cierre para el contable. |
| Icono | En listas y ficha del cierre; clic a auditoria; en contabilidad y en el modulo [47:17] [47:23]. | *Modificada post-cierre* en Traspaso cuelga de `SolicitudReversaEdicion` del #16, no del ciclo ingresos nuevos. |
| Flag | No sello permanente del periodo. | No hay el icono pedido; tampoco hay que inventar el sello. |

El icono de ficha de **proforma** (P-09) no acredita este caso.

## P-15. Cierre de sesion por inactividad y al no quedar pestanas

- CU: CU-15 (#24).
- Precondicion: sesion holding. **No** esperar 20 minutos en la corrida compartida (bloquea al resto). **No** cerrar pestanas de trabajo ajenas. Contrastar ausencia de ganchos. El numero exacto (~20 min Mari vs 1 h hipotesis Carlos) queda a definir con el cliente; el caso es que **existan** los dos ganchos. No copiar el bloqueo por modulo inactivo de Agrosoft [42:34].
- Entrada: inspeccion de sesion (JWT / front) y, si hay una sesion **dedicada** despues de implementar, idle + ultima pestana.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Idle | Dejar de usar ~20 min > pedir login de nuevo [41:32]. | `JWT_EXPIRES_IN` default 8 h. Sin listener de idle. |
| Pestanas | Cero pestanas del ERP > pedir login [42:10]. | Sin listener de ultima pestana. |
| Agrosoft | Los modulos que se estan usando **no** se cierran al estilo Agrosoft. | No esta copiado (correcto respecto de este subpunto). La falta de idle sigue siendo hueco. |

JWT vivo a las 8 h **no** es pase. Esperar 20 min "para la foto" no se pide.

## P-16. Restaurar OV de exportacion con datos COMEX en el paso 1

- CU: CU-16 (#21). Reu6 ya pidio nota de venta / OV; este caso pide el **camino exportacion** en el paso 1.
- Precondicion: ALMAHUE EXPORT SPA (exportacion; ALM es nacional [56:43]). Ventas > Orden de venta > Nueva orden. Analista Comex. **No** Emitir DTE. **No** 110. Cuota CAF 110 puede existir; no usarla.
- Entrada: wizard OV, **paso 1**. Buscar indicador factura/OV de exportacion y bloque COMEX (aduana, bultos, moneda, TC). No ir a `/comercial/emitir` como sustituto (hipotesis Carlos [57:24]: Mari la corta [58:00]).

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Paso 1 | Marcar exportacion y cargar COMEX **ahi**. Mari: "Si" a restaurar la OV de exportacion para adjuntarla a la 110 [01:00:40]. | Indicador de venta (incluye Exportacion) en paso 1. Bloque **Datos COMEX / exportacion** en el **paso 3**, solo si ya eligio EXPORTACION. En sala el paso 1 no los mostraba [58:39]. |
| Facturar | El analista arma la OV; el jefe factura desde esa OV. No menu aparte. | Guardar OV confirma stock. Facturar = Emitir DTE desde OV `CONFIRMADA`. |
| 110 | Asociada a esa OV **cuando** se facture (fuera de esta corrida). | No se emite aqui (P-27). |

Ver COMEX en el paso 3 **no** acredita el caso. Emitir 110 para "hacer aparecer" el bloque es limite prohibido en la corrida.

## P-17. Nota de cobro gasto directo: titulos y lineas

- CU: CU-17 (#12). Excel "nueva nota de credito" = este alta, **no** NC SII 61.
- Precondicion: Compras > Notas de cobro > gasto directo. Proveedor del maestro. Numero tipeado [01:08:31]. No emitir DTE. Cache Asoex vs gasto directo se limpio con F12 en sala: no es caso.
- Entrada: abrir el alta. No hace falta guardar si los labels y las columnas ya se ven; si se guarda, es porque el caso lo pide (borrador), no para foto.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Cabecera | Proveedor (no beneficiario). Glosa (no observacion). | Labels Beneficiario y Observacion. |
| Lineas | Cuenta, centro de costo, precio. Sin descripcion que duplica la glosa. Sin cantidad (servicios, siempre 1). | Linea exige descripcion (si no, copia la glosa); cantidad default 1 y se valida > 0. |
| Documento | Nota de cobro gasto directo. El asiento del 27/10 se mantiene; este caso es la pantalla. | Tipo `GASTO_DIRECTO`. No es codigo 61. |

## P-18. TC informativo, tres monedas, moneda por linea, IVA en peso

- CU: CU-18 (#13). Demo en gasto directo; moneda por linea la abre el caso productores.
- Precondicion: misma pantalla de P-17. Mari: la nota de gasto **no** es el libro de compra [01:13:37]. No contabilizar para foto. No usar el libro de compras como sustituto del IVA/TC.
- Entrada: elegir otra moneda. Agregar una linea y mirar si deja cambiar moneda **en la linea**. Mirar TC (informativo vs "de hoy" para el IVA).

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| TC | El del dia es **informativo**. IVA siempre en peso al TC del **documento**, no de hoy [01:13:26]. | TC del dia puede alimentar el campo. IVA no forzado a CLP al TC del documento. |
| Linea | Selector de moneda **por linea**. Motivo: neto en dolar e IVA en peso (productores) [01:12:56]. | Un selector en cabecera; al agregar linea no se cambia moneda. |
| Asiento | Contabilizacion en dolar, peso y yuan, independiente de la moneda elegida. Nace al aprobar (P-19), no aqui. | `contabilizarNotaCobro` arma asiento en la moneda de cabecera. No tres libros USD / CLP / CNY por linea. |

Un asiento solo en CLP o solo en la moneda de cabecera **no** acredita las tres monedas.

## P-19. Notas de cobro pasan por aprobacion; al aprobarse se contabilizan

- CU: CU-19 (#14). Acota 27/10 (sin cadena / contabilizar como segundo acto).
- Precondicion: Fran genera borrador de gasto directo y, aparte, de embarcador (o usa borradores existentes). Mari (o quien corresponda; organigrama **no** cerrado en esta sala) es quien aprobaría. **No** contabilizar con Fran. **No** aprobar solo para foto si eso dispara asiento; mirar botones y bandeja. Embarcador: lo mismo [01:42:16].
- Entrada: rol Fran vs rol aprobador. ¿Hay boton contabilizar directo? ¿Hay bandeja?

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Fran | Genera. No contabiliza directo [01:16:29]. | Alta `BORRADOR` + POST `:id/contabilizar` con `compras:write`. Sin `AprobacionOc` ni bandeja de nota de cobro. |
| Aprobacion | Pasa por aprobacion [01:17:37]. Al aprobarse contabiliza automatico [01:17:58]. No "aprobar y despues Fran contabiliza" (eso lo planteo Carlos). | Contabilizar es segundo acto desde borrador. |
| Calce | El calce de facturas y el asiento OPB siguen (P-20). | Calce existe; el momento del asiento es el POST, no la aprobacion. |

Que Fran pueda contabilizar con 200 es **fallo** de este caso (P-28).

## P-20. Embarcador: linea de imputacion fija; debe / haber

- CU: CU-20 (#15).
- Precondicion: nota tipo embarcador. Facturas del libro **ya existentes** (OPB, varios proveedores). No GoSocket. Totalizado informativo debe sumar lo pinchado [01:37:46]. No pedir trio cuenta / CC / elemento aqui (eso es P-17 y P-23). Excel mezcla pantallas.
- Entrada: filtrar facturas del embarcador, pinchar de varios proveedores, mirar si el filtro pierde la seleccion, mirar si hay linea de imputacion **fija**. No contabilizar para foto.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Linea | Fija: debe los proveedores que se rebajan; haber quien pago [01:41:50]. | Al **contabilizar**, el asiento del 27/10 ya arma debe por factura (auxiliar RUT proveedor) y haber embarcador. En el **alta** no hay linea de imputacion visible / fija. |
| Totalizado | Informativo; suma igual que lo seleccionado. | Se pinchan facturas; contrastar si el total calza y si el filtro pierde checks. |
| Cadena | Pasa por P-19. | Sigue el POST contabilizar, sin bandeja. |

El asiento OPB al contabilizar a mano **confirma** el 27/10; **no** acredita la linea fija en pantalla ni la aprobacion.

## P-21. Al enviar una OC a aprobacion, Mari recibe la notificacion

- CU: CU-21 (#10).
- Precondicion: Fran crea una OC (o usa un borrador) y la envia a aprobacion **como parte del caso**, no para foto. Mari es aprobadora del primer eslabon actual (con Mario y Lupe). Sesion de Mari en el periodo que ella usa. **No** marcar Todos como primer gesto. La forma Mario o Mari o Lupe **no se cierra** en esta sala.
- Entrada: campana de Mari y bandeja `/compras/aprobaciones` **sin** Todos.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Aviso | "aqui no me llego" [02:17:40]; debe llegar. Folio visible en su bandeja del periodo correcto. | `notificarPasoPendiente` (`OC_PENDIENTE`) upsert al `aprobadorId`. La fila existe. En sala, con Todos a veces si [02:18:28]. |
| Todos | No hay que cazarlo ni adivinar el periodo. | Bandeja filtra por fecha de la OC vs mes de sesion (septiembre vs noviembre). El href `?open=` no cambia el check Todos. |
| Cadena | No se rediseña. | Primer eslabon el de hoy. |

Una noti cuyo clic no muestra el folio hasta Todos **no** acredita el caso.

## P-22. Aviso si la fecha de la OC no es del periodo de sesion

- CU: CU-22 (#11). La frase del mensaje la dice Carlos [02:20:37]; el **hecho** (fecha noviembre / sesion septiembre) lo viven Fran y Mari.
- Precondicion: wizard OC, sesion septiembre, fecha de documento noviembre (o el descalce que haya). Periodo de noviembre **abierto** para no mezclarlo con mes cerrado.
- Entrada: **enviar** a aprobacion (el acto de sala). Mirar si sale un mensaje de fuera de periodo. La sala dice "un mensaje"; no dicta si bloquea o solo avisa.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Mensaje | El usuario se entera antes de contaminar la bandeja. | `AvisoFechaPeriodo` modo `cierre` esta **bajo la fecha**. Habla de periodo contable abierto / mes cerrado. Noviembre abierto + sesion septiembre: no dice "estas enviando fuera del mes de trabajo". Enviar no exige mensaje propio. |
| Bandeja | Evita mandar un folio "de noviembre" creyendo que es septiembre. | El folio entra y Mari no lo ve (P-21). |

El aviso de **mes cerrado** no acredita el descalce sesion vs fecha.

## P-23. Detalle de aprobacion de OC: cuenta, CC, elemento de costo

- CU: CU-23 (#22).
- Precondicion: OC con lineas ya imputadas (el wizard de alta las pide). Abrir el modal de detalle en `AprobacionesOcPage`. Mari confirma: primero se aprueba, despues recepcion [02:22:00]; **no** invertir. Sin rotulo "area de negocio" (se corrige [02:22:27]).
- Entrada: mirar la tabla de lineas. No aprobar ni recepcionar para foto.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Campos | Cuenta, centro de costo y elemento de costo visibles. "Tiene que aparecer..." [02:22:30]. | Descripcion, cantidad, precio, total. Distribucion de CC si hay prorrateo. Sin cuenta ni elemento en esa vista. |
| Datos | La OC ya guarda `cuentaContableId`, `centroCostoId`, `elementoCostoId` en lineas. | Los IDs estan en backend; la bandeja no los muestra. Verlos en el wizard de alta **no** acredita el resumen de aprobacion. |

## P-24. Plan de cuentas: subcuentas por linea de detalle

- CU: CU-24 (#23).
- Precondicion: Parametrizacion > Plan de cuentas. Una cuenta tipo Fletes (o equivalente) que hoy se desglosa con articulos. Linea de OC. Carlos se reserva propuesta de pantalla [02:26:18]; el caso de negocio esta dicho. Filtro por subcuenta en el detalle: Carlos pregunta, Mari no cierra; **no** hay caso (seccion 3).
- Entrada: buscar alta de subcuenta colgada de la cuenta (codigo, nombre, activa; descripcion de mas; boton agregar subcuentas **despues** de la cuenta [02:30:44]). En la linea: cuenta, luego una o mas subcuentas de **esa** cuenta, mas CC / elemento si la cuenta los pide. Una subcuenta no se comparte entre cuentas [02:29:37].

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Plan | Gestion (subcuenta) sin inflar el balance (cuenta). Heredan la lista de cheque de la cuenta; no se reconfigura por subcuenta. | `CuentaContable` con `padreId` / `nivel` / `noImputable`. No hay entidad Subcuenta. |
| Linea OC | Cuenta + subcuenta(s) + elemento + CC. Ejemplo flete + asesoria en la misma cuenta [02:30:02]. Hoy no deja dos elementos de costo en la misma cuenta [02:31:01]. | El desglose se parece al **articulo** (flete insumo, flete admin). |
| Balance | Por cuenta; no 20 cuentas Fletes. | Inflar cuentas o usar articulo. |

Una cuenta hija `padreId` **no** es el caso si el balance la trata como otra cuenta imputable mas.

## P-25. Limite: corregir la linea (#16 del 27/10) no acredita reapertura

- CU: acota CU-10 / CU-11 / CU-13. El unificado #16 sigue: mes cerrado, correccion de proforma **ya** centralizada = linea, dos vistos, **sin** asiento de ajuste, **sin** reabrir por eso (piso 05/11). El 18/11 agrega el otro camino (movimientos nuevos).
- Precondicion: **no** ejecutar reversa ni reapertura. Contrastar en Traspaso si el unico boton visible es solicitud atada a **proformas** elegidas.
- Entrada: anotar que camino hay.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| #16 | Sigue para editar la linea. No se pide reabrir el modulo por esa correccion. | `crearSolicitudReapertura` atada a proformas; si el POST falla 404, el front ataja a Proformas `accion=reversar`. |
| 18/11 | Reabrir para **adjuntar** proformas que faltaban (P-10). | Ese camino no esta en UI. Usar el #16 y decir "ya hay reapertura" es fallo de P-10. |

## P-26. Limite: anular el asiento de cierre no acredita actualizarlo

- CU: CU-13.
- Precondicion: no llamar `reabrirCierre`. Solo contrastar.
- Entrada: leer el efecto documentado vs la sala.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Comprobante | Al volver a cerrar, el asiento de centralizacion se **modifica** con lo nuevo [36:43]. | `reabrirCierre` anula el asiento de traspaso y deja `cerrado=false`. Al cerrar otra vez, asiento **nuevo**. |
| Ajuste | Sigue prohibido un asiento de ajuste para una sola proforma ya incluida. | `requiereComprobanteAjuste` / reapertura como ajuste: el 05/11 lo piso. No reabrir ese atajo. |

Un 200 de `reabrirCierre` es fallo de este limite y no se pide en la corrida.

## P-27. Limite: COMEX se ve en el wizard; no se emite 110

- CU: CU-16.
- Precondicion: misma sesion de P-16. Quedarse en OV nueva, paso 1 (y, para contrastar el hueco, se puede mirar el paso 3 **sin** guardar ni emitir).
- Entrada: ningun clic en Emitir DTE, ningun 110, ningun CAF, ningun billing-gateway.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| UI | El bloque COMEX se juzga en el wizard de OV. | Hoy vive en paso 3. Eso se anota en P-16. |
| Emision | Si hiciera falta emitir 110 para ver el bloque, **no se pide**. Queda como limite. | Facturar es Emitir DTE. No se usa en esta corrida. |
| Invoice | Reciben invoice de afuera [01:01:03]: hecho operativo, no alta en este paquete. | No hay caso de factura de exportacion recibida. |

## P-28. Limite: contabilizar el borrador no acredita aprobar

- CU: CU-19 (y el momento del asiento de CU-18 / CU-20).
- Precondicion: no pulsar Contabilizar con Fran.
- Entrada: si el boton esta, el caso de sala **falla** aunque el asiento cuadre.

| | Resultado esperado (sala) | Resultado que el codigo hace hoy |
|---|---|---|
| Momento | Asiento al **aprobar**. | Asiento al POST contabilizar desde `BORRADOR`. |
| 27/10 | Acotado: ya no es "sin cadena" ni segundo acto de Fran. | El codigo sigue el 27/10. Un asiento OPB correcto (debe proveedores / haber embarcador) acredita el **dibujo** del 27/10, no CU-19. |

## Orden sugerido cuando se ejecuten

1. P-01. Login y selector (contextos distintos Fran / Mari).
2. P-02, P-03, P-04, P-05. Rol e ingreso diario. No cargar temporada para destrabar.
3. P-06, P-07, P-09, P-08. Modificacion: nombre, detalle, ficha, vinculo. Sin Todos.
4. P-12. Gris de compra / venta / tesoreria **antes** de hablar de reapertura, para no inventar un cuarto candado.
5. P-10, P-11, P-14, P-25. Solo UI / roles / campana. P-13 y P-26 se **anotan**, no se corren.
6. P-15. Contrastar ganchos; no idle de 20 min en la corrida compartida.
7. P-16 y P-27. Wizard OV paso 1. Cero DTE.
8. P-17, P-18, P-20, P-19, P-28. Notas de cobro: pantalla, moneda, embarcador, luego aprobacion. Facturas del libro ya existentes.
9. P-22, P-21, P-23. OC: mensaje al enviar, noti de Mari, imputacion en el detalle.
10. P-24 al final. Subcuentas. Sin filtro que Mari no cerro. Sin organigrama nuevo.

## Que no entra en la corrida

- Inventario de Almahue Export (#25): pendiente de Agustin. No hay check "maneja inventario". No armar prueba que falle por stock ficticio.
- Organigrama y primer eslabon (vacaciones, permisos por usuario, Mario / Mari / Lupe): Mari manda el dato despues [02:10:15]. No hay CU de rediseno.
- Horas en trato [18:03]: no cerrado por Fran/Mari.
- Cache Asoex vs gasto directo: F12.
- Filtro por subcuenta en detalle de OC [02:31:11]: sin "Si" de Mari.
- Unificado #16 del 27/10: sigue en su paquete; aqui solo P-25 lo acota.
- Reu5: no cuenta. Reu6 gana a Reu4 si chocan en OV / nota de venta.
- Emitir DTE 33 / 34 / 52 / 56 / 61 / 110. Eventos GoSocket. Pago. Cierre o reapertura real de mes. `migrate deploy`.

## Que anotar en el informe de ejecucion

Por cada ID: operador (Fran / Mari / contabilidad), empresa ALMAHUE EXPORT SPA, URL, periodo de sesion, si se marco Todos, y el valor de cada fila de la tabla sala vs hoy.

Pasa solo si la columna de la sala se cumple **sin** los atajos listados arriba. Un 200, un badge, un F5, un check Todos, un POST contabilizar, un `reabrirCierre`, un COMEX en el paso 3 o un DTE 110 no acreditan el caso.
