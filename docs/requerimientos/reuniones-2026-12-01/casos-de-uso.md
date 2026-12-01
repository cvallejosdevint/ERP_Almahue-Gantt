# Casos de uso: reuniones 2026-12-01

Fecha de lectura: 2026-12-01. Empresa de lectura: **ALMAHUE EXPORT SPA** (en sala tambien AlmaWeb / ALM). Front local `http://localhost:5174`. API `http://localhost:3001/api/v1`.

**No se implementa codigo en este paso.** No hay commit, no se emite DTE productivo, no se paga, no se cierra mes y no se corre `prisma migrate deploy`.

Fuente primaria: transcripciones del 2026-12-01. Minutas: solo indice. **Carlos y Sergio = hipotesis**; entra un caso si lo dice el cliente (Maria Jesus / MJ / Mari, Francisca / Fran, Juan Agustin, Lupe, Mario, Rodrigo) o si el cliente **confirma** la frase. Criterio operativo Carlos (no sobre-ingenieria, base solo emite, cadena OC solo Compras no OV, cotizacion no es CRUD): aplica al encaje, no sustituye la voz del cliente.

Cruce tecnico: [`docs/reuniones/analisis/cruce-logs-2026-12-01.md`](../../reuniones/analisis/cruce-logs-2026-12-01.md).

| Sesion | Archivo | Inicio Chile |
|---|---|---|
| Reunion 1 Almahue | `docs/reuniones/transcripciones/transcripcion-2026-12-01-reunion-1.md` | 10:08 |
| Reunion 2 Almahue | `docs/reuniones/transcripciones/transcripcion-2026-12-01-reunion-2.md` | 11:27 |
| GoSocket | `docs/reuniones/transcripciones/transcripcion-2026-12-01-gosocket.md` | 12:18 |

Sala Reunion 1: Fran (pruebas), MJ (aprobaciones, ventas, compras), voz equipo Devint. Reunion 2: Fran, MJ, Sergio al cierre de escala. GoSocket: MJ, Pablo (GoSocket), Carlos (equipo).

Whisper casi no rotula nombre: donde no hay atribucion clara se indica **voz no rotulada** y la pista de contexto.

---

## Ventas, Emitir DTE y libro

### CU-01. Nota de credito: cargar lineas de la factura referenciada

- **Quien:** Fran (emision y anulacion); MJ valida flujo y observacion en Excel.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[14:50]` a `[21:16]`.
- **Que pasa:** Al emitir NC contra factura 84 (codigo anula documento), el asistente exige al menos un articulo pero no precarga las lineas de la factura. Fran anula un **servicio** y espera elegir si corrige monto, texto o anula el documento tomando los mismos datos. En libro de ventas la anulacion desde acciones rapidas tampoco hereda lineas.
- **Documento:** Emitir DTE > nota de credito; libro de ventas (anulacion).
- **Que debe quedar:** al elegir factura de referencia, copiar lineas y totales; en anulacion total, precargar sin obligar a reingresar articulos; permitir editar texto en lineas tipo servicio cuando corresponda.

### CU-02. Anular DTE: rechazo del facturador y error de total

- **Quien:** Fran.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[19:23]` a `[20:09]`; cruce log `[19:23]`.
- **Que pasa:** Desde libro de ventas, anular folio 84 muestra confirmacion y luego *el facturador rechazo o no pudo emitir el DTE*. Prueba de corregir montos (folios 2 y 3) repite error de total.
- **Documento:** libro de ventas; emision NC de anulacion.
- **Que debe quedar:** NC de anulacion con total coherente con factura origen; emision aceptada en sandbox o mensaje accionable; sin bloquear correccion operativa del cliente.

### CU-03. Administrador debe ver DTE emitidos por otros usuarios

- **Quien:** MJ (rol administrador); Fran como emisora.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[37:41]` a `[38:26]`.
- **Que pasa:** MJ no ve en ventas/libro los DTE que emitio Fran aunque su cuenta es administrador; el sistema parece filtrar solo por emisor.
- **Documento:** libro de ventas / listados Emitir DTE.
- **Que debe quedar:** rol admin (u equivalente acordado) ve documentos de la empresa sin restriccion por usuario creador; tenant `empresaId` se mantiene.

---

## Compras, libro y asociaciones

### CU-04. Libro de compras: distinguir pendientes de asociacion y de contabilizacion

- **Quien:** MJ pregunta; Carlos responde; MJ confirma comprension.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[23:13]` a `[23:37]`.
- **Que pasa:** MJ entra a *pendientes* pensando que son facturas por **asociar** a proforma/OC; son pendientes de **contabilizacion**. Pide dos vistas o filtros: asociacion vs contabilizacion (hay facturas que se contabilizan sin asociar).
- **Documento:** libro de compras / recepcion DTE.
- **Que debe quedar:** filtros o pestañas separados; etiquetas claras en UI (sin mezclar estados).

### CU-05. Detalle de aprobacion: mostrar paso actual de la cadena

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[32:10]` a `[34:12]`; cruce `[32:13]`.
- **Que pasa:** En bandeja de aprobaciones, el detalle de una OC pendiente no muestra **en que paso** esta el aprobador actual. En documentos ya aprobados si se ven paso 1 y 2 con check.
- **Documento:** bandeja aprobaciones Compras (y vista detalle proforma si aplica el mismo patron).
- **Que debe quedar:** en pendientes, indicar paso N de M y nombre del aprobador activo; replicar vista de pasos de la OC ya aprobada.

### CU-06. Editar OC aprobada: un solo visto bueno con diff de cambios

- **Quien:** Fran propone flujo; MJ rechaza doble aprobacion; equipo acuerda un VB con diff.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[51:49]` a `[54:52]`.
- **Que pasa:** OC aprobada permite *guardar cambios* sin nueva aprobacion. El cliente pide: al editar OC **ya aprobada**, **solicitar aprobacion de edicion** mostrando **que cambio** (diff), **un** visto bueno (no permiso para editar y luego segunda aprobacion del contenido). MJ: dos vistos buenos multiplicarian carga si hay muchas OC diarias.
- **Documento:** orden de compra (Compras e Insumos/bodega).
- **Que debe quedar:** estado o flujo *edicion pendiente*; bandeja muestra diff; aprobador acepta o rechaza en un paso; sin re-cadena completa salvo politica futura explicita.

### CU-07. Linea OC tipo activo fijo: persistir tipo y habilitar alta en modulo AF

- **Quien:** Fran y MJ en prueba activo fijo.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[51:49]` a `[01:02:04]`; cruce `[51:49]`, `[01:00:28]`.
- **Que pasa:** En OC se elige tipo activo fijo y familia/subfamilia; al guardar no queda persistido (vuelve a servicio u otro tipo). OC aprobada no aparece al crear activo fijo. Mismo sintoma desde Compras e Insumos.
- **Documento:** OC; modulo activo fijo; aprobaciones.
- **Que debe quedar:** guardar `tipoLinea` AF; listar OC aprobadas con linea AF para asociar factura y generar activo.

### CU-08. OC linea activo fijo: familia, subfamilia y sin centro/elemento

- **Quien:** MJ; Fran en pantalla.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[43:33]` a `[44:26]`.
- **Que pasa:** Para insumo categorizado activo fijo, la linea debe pedir familia y subfamilia y **no** mostrar centro de costo ni elemento de costo.
- **Documento:** wizard / ficha linea OC (Compras y bodega).
- **Que debe quedar:** campos condicionales por tipo AF; vistas alineadas en ambos modulos (skill diseno: ficha wide, FichaItemsTable).

### CU-09. OC: campo comentario o detalle en referencia de linea

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[44:27]` a `[44:52]`.
- **Que pasa:** La OC necesita un cuadro de detalle/comentario (referencia del item o cabecera) distinto al nombre del articulo.
- **Documento:** linea OC (Compras y OC desde bodega).
- **Que debe quedar:** campo texto referencia/comentario visible en impresion o ficha segun convencion ERP; sin sidebar vacio en ficha.

### CU-10. Cadena OC: aprobador incorrecto (escala superior)

- **Quien:** Fran observa; MJ indica que deberia ser Gerencia General Nicolas Villela.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[46:24]` a `[47:21]`.
- **Que pasa:** OC de Agustin (~8 millones) muestra **Christian Medina** en cadena; no corresponde al organigrama ni a la escala superior configurada; falta Gerencia General en escala.
- **Documento:** OC en aprobacion; Admin organigrama/escalas.
- **Que debe quedar:** cadena calculada solo con nodos del organigrama y topes vigentes; sin usuarios fuera de escala.

### CU-11. OC nueva: fecha por defecto coherente (no siempre fecha actual incorrecta)

- **Quien:** Fran (registro en planilla de pruebas).
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[43:19]` a `[43:31]`; contexto periodo `[03:17]`, `[04:24]`.
- **Que pasa:** Al generar OC la fecha aparece con la fecha actual de forma errónea respecto al periodo contable abierto; el usuario debe corregir manualmente.
- **Documento:** nueva OC Compras.
- **Que debe quedar:** fecha inicial acorde al periodo contable seleccionado o regla documentada; sincronizar al cambiar periodo en shell sin solo recargar a ciegas.

---

## Contratistas e ingreso diario

### CU-12. Ingreso diario: temporada se borra al cambiar fecha o monto

- **Quien:** Fran; equipo anota bug.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[09:31]` a `[11:33]`, `[07:44]`.
- **Que pasa:** Al editar ingreso diario (bajar monto, cambiar fecha, cambiar contratista) se **borra** el campo temporada; tambien afecta preview de proforma.
- **Documento:** ingreso diario Contratistas.
- **Que debe quedar:** persistir temporada y precio al editar; no resetear campos obligatorios del ingreso.

### CU-13. Ingreso diario: precio unitario se borra al cambiar fecha

- **Quien:** Fran; Carlos confirma anotacion.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[06:47]` a `[07:44]`.
- **Que pasa:** Al cambiar fecha del ingreso, el precio unitario vuelve a cero o se limpia.
- **Documento:** ingreso diario Contratistas.
- **Que debe quedar:** conservar precio unitario salvo accion explicita del usuario.

### CU-14. Ingreso diario: no generar fuera del mes contable seleccionado

- **Quien:** Fran (comentario en planilla); equipo valida en sala.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[07:44]` a `[08:50]`.
- **Que pasa:** El sistema permite crear o generar proforma/ingreso con fecha fuera del mes contable activo en el header.
- **Documento:** ingreso diario; cierre/apertura periodo contratistas.
- **Que debe quedar:** validar fecha contra periodo abierto o advertir bloqueo; alinear con reglas de otros modulos.

### CU-15. Parametrizacion cliente: vencimiento de pago automatico desde plazo

- **Quien:** MJ pregunta; Carlos confirma que deberia ser automatico.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[27:55]` a `[28:36]`.
- **Que pasa:** Si el cliente tiene 30 dias en ficha, al poner fecha de emision 25 no se calcula solo la fecha de vencimiento un mes despues.
- **Documento:** ficha cliente; documentos con vencimiento (OC/factura segun modulo que use el dato).
- **Que debe quedar:** al elegir receptor parametrizado, derivar fecha vencimiento = emision + plazo; sin parametro, comportamiento actual documentado.

---

## Cerrado (no cambiar)

### CU-16. Asociar factura a proforma: solo desde modulo Compras

- **Quien:** Carlos plantea asociar desde proforma; **MJ confirma que no**.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-1.md` `[36:07]` a `[37:03]`.
- **Que pasa:** Usuarios de contratistas sin Compras no deben asociar DTE a proforma (riesgo de asociacion incorrecta). Solo quien tiene modulo Compras (Fran) asocia en libro de compras / recepcion.
- **Documento:** proforma contratista; libro de compras.
- **Que debe quedar:** **sin** accion asociar en ficha proforma; flujo unico por Compras. **Estado: cerrado / no cambiar** por confirmacion MJ.

---

## Organigrama, escalas y parametrizacion (Reunion 2)

### CU-17. Organigrama: al editar usuario mostrar escalas, topes y siguientes aprobadores

- **Quien:** Voz cliente (no rotulada, contexto MJ/Fran) pide visibilidad; Carlos describe implementacion; MJ asiente (*claro*).
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-2.md` `[00:02]` a `[06:30]`, foco `[05:06]` a `[06:11]`.
- **Que pasa:** Falta ver en ficha de usuario del organigrama que escalas tiene, su tope y quien sigue en la cadena al armar OC.
- **Documento:** Admin > organigrama / usuario.
- **Que debe quedar:** bloque en edicion de usuario con escala(s), tope monetario y lista de aprobadores siguientes; si hay mas de una escala por pertenecer a varios grupos, selector.

### CU-18. Usuario en mas de un grupo: elegir jefatura o cadena al enviar OC

- **Quien:** Carlos explica; **MJ: "Ah, perfecto"**.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-2.md` `[01:00]` a `[01:28]`.
- **Que pasa:** Fran puede estar en contabilidad y en otra rama; al enviar OC debe elegir si la cadena sube por Jose Tomas, MJ u otra jefatura visible segun grupos activos.
- **Documento:** nueva OC; organigrama (membresia multi-grupo).
- **Que debe quedar:** combo de destinatario/cadena cuando el usuario tiene mas de un grupo con escala; etiquetas con rol (ej. jefe de contabilidad).

### CU-19. Organigrama: subareas anidadas bajo su area

- **Quien:** MJ (*claro*, *exacto*); Carlos reconoce fallo de filtro.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-2.md` `[07:07]` a `[07:34]`.
- **Que pasa:** Listado mezcla direccion, areas y subareas sin jerarquia; filtro por area no agrupa subareas debajo.
- **Documento:** Admin organigrama.
- **Que debe quedar:** vista jerarquica o filtro que muestre subareas bajo el area padre; filtros rapidos por modulo (ej. compras) sin borrar todo el arbol.

### CU-20. Escala por monto: OC sobre tope debe pasar a Gerencia General

- **Quien:** Fran prueba 9 millones; equipo observa que sigue Agustin y no gerencia.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-2.md` `[11:56]` a `[15:35]`.
- **Que pasa:** Con monto mayor al tope de MJ/Agustin (~8 millones), la cadena deberia escalar a **Gerencia General**; en prueba solo aparece Agustin o MJ segun delegacion, no Nicolas Villela.
- **Documento:** escala aprobacion Compras; OC en bandeja.
- **Que debe quedar:** regla de monto enlazada a nodo Gerencia General cuando el tramo intermedio no cubre el total; coherente con CU-10.

### CU-21. Reapertura de modulo: lista de personas (encargado de area y jefe)

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-2.md` `[08:37]` a `[08:48]`.
- **Que pasa:** Parametrizacion de vistos buenos para reapertura (ej. insumos) hoy permite una sola persona; debe ser encargado del area y, en su defecto, el jefe (pueden ser dos).
- **Documento:** Admin parametrizacion vistos buenos / reapertura.
- **Que debe quedar:** lista editable de designados con permiso abrir/cerrar mes del modulo; no una sola persona fija.

### CU-22. Traspasar parametrizacion entre empresas (accion explicita)

- **Quien:** Carlos demuestra; MJ en sala sin objecion (mejora operativa).
- **Archivo y minuto:** `transcripcion-2026-12-01-reunion-2.md` `[09:09]` a `[09:54]`.
- **Que pasa:** Tras reformas de nombres o escalas, copiar parametrizacion de una empresa a otra con boton, sin re-digitacion doble.
- **Documento:** pantallas parametrizacion Admin.
- **Que debe quedar:** accion traspasar con preview e icono de en que empresas existe el dato; no sync silencioso cross-tenant.

---

## GoSocket y representacion grafica / XML

### CU-23. Tipo de despacho 2 o 3: recuadro transporte en PDF

- **Quien:** Pablo (GoSocket); MJ valida negocio.
- **Archivo y minuto:** `transcripcion-2026-12-01-gosocket.md` `[00:17]` a `[00:57]`.
- **Que pasa:** Campos de transporte en factura son obligatorios solo si tipo despacho es **2** o **3**; el Jasper muestra el recuadro solo en esos casos. Falta enviar tipo despacho correctamente desde ERP.
- **Documento:** factura DTE (nacional/exportacion segun caso); XML GoSocket.
- **Que debe quedar:** mapear tipo despacho SII; PDF alineado (recuadro visible solo cuando corresponde).

### CU-24. Observaciones en XML (campo personalizado GoSocket)

- **Quien:** Pablo; Carlos compromete ejemplo; MJ debe validar PDF.
- **Archivo y minuto:** `transcripcion-2026-12-01-gosocket.md` `[02:20]` a `[03:07]`, `[06:00]` a `[06:30]`.
- **Que pasa:** Seccion observaciones de la representacion grafica no esta conectada al XML; GoSocket requiere personalizado nombre **Observaciones** (O mayuscula) en documento de ejemplo.
- **Documento:** XML emision; PDF factura/guia.
- **Que debe quedar:** ERP envia nodo/campo acordado; cliente valida en portal GoSocket en ALM y AlmaWeb Export.

### CU-25. Emisiones de prueba con fecha del dia (evitar timbre fuera de rango)

- **Quien:** Pablo a Carlos; MJ en validaciones posteriores.
- **Archivo y minuto:** `transcripcion-2026-12-01-gosocket.md` `[10:01]` a `[10:36]`.
- **Que pasa:** Documentos con fecha antigua generan **reparo** (timbre fuera de rango); ensucia set de pruebas.
- **Documento:** emision DTE sandbox.
- **Que debe quedar:** en QA y demo, fecha emision = dia actual salvo caso de prueba documentado; checklist antes de enviar a GoSocket.

### CU-26. Giro y razon social por empresa en documentos nacionales (XML)

- **Quien:** MJ; Pablo; Carlos reconoce parametrizacion.
- **Archivo y minuto:** `transcripcion-2026-12-01-gosocket.md` `[11:52]` a `[13:33]`, `[13:08]` a `[13:22]`.
- **Que pasa:** ALM y AlmaWeb Export tienen **giros distintos**; hoy podria enviarse giro incorrecto en XML (rechazo SII). Logo ya es dinamico por RUT; encabezado nacional debe tomar razon social y giro del tenant emisor.
- **Documento:** parametrizacion empresa; XML factura nacional.
- **Que debe quedar:** giro (y razon social) configurables por `empresaId`; emision desde tenant solo documentos de esa empresa; validar en ambas marcas.

---

## Fuera de alcance de este paquete (referencia, sin CU)

- **Cadena de aprobacion en OV:** no se reabre (D4); Reunion 1 prueba proformas/contratistas y OC Compras.
- **Cotizacion como CRUD:** no pedido; OC es documento de arranque (D11).
- **Reemitir DTE rechazado en emision:** Carlos como idea `[26:21]`; sin confirmacion MJ/Lupe en esta fecha.
- **Carga historicos desde Acepta:** GoSocket `[08:11]` a `[09:14]`; tema legal/contrato, no requisito ERP de esta sala.
- **Resolucion 154 campos nuevos:** Pablo pide validacion MJ; sin detalle de campo en transcripcion.

---

## Resumen

| Metrica | Valor |
|---|---|
| **Total casos CU-01 a CU-26** | **26** |
| Casos cerrados (no cambiar) | CU-16 |
| Empresa lectura | ALMAHUE EXPORT SPA |