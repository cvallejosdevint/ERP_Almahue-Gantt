# Plan de pruebas: reuniones 2026-12-01

Fecha: 2026-12-01. Casos: [`casos-de-uso.md`](casos-de-uso.md) (CU-01 a CU-26). Encaje as-is: [`plan-integracion.md`](plan-integracion.md). Cruce logs: [`docs/reuniones/analisis/cruce-logs-2026-12-01.md`](../../reuniones/analisis/cruce-logs-2026-12-01.md).

Este plan **no se ejecuta aqui**. No se implementa codigo. No hay commit. No `prisma migrate deploy`.

**Pasa solo la columna Resultado esperado (sala).** Un atajo del codigo de hoy no acredita el caso (ej. solo leer `plan-integracion.md`, solo `admin@almahue.local`, aprobar o emitir para destrabar la foto).

Fuente primaria: transcripciones del 2026-12-01 citadas en cada CU. Carlos/Sergio en demo = hipotesis. MJ, Fran, Juan Agustin, Lupe, Mario, Rodrigo / Pablo GoSocket = voz de sala cuando aplica.

## Choques de paquete (no reabrir en corrida)

| Regla | Efecto en corrida |
| :--- | :--- |
| **D4** | Orden de venta sin cadena PIN ni bandeja `/comercial/aprobaciones`. |
| **D11** | Compras arranca en **OC**. Sin menu ni CRUD de cotizaciones. |
| **CU-16** | Asociar factura a proforma solo desde Compras; **cerrado** por MJ (solo verificacion negativa). |

## DTE, GoSocket y libro de compras

| Regla | Detalle |
| :--- | :--- |
| Emision DTE definitiva / SII / CAF | **Prohibido** en corrida (sin folio nuevo oficial). |
| GoSocket | **No** disparar sync, emision ni evento nuevo hacia sandbox solo para ver que pasa. |
| Factura proveedor | Registro **ya existente** en Libro de compras o **carga manual** de cabecera; asociar/inspeccionar sin recepcion DTE nueva. |
| Ventas NC/anulacion | Abrir wizard o modal desde libro; contrastar precarga, totales y mensajes; **cancelar** antes de **Emitir** definitivo. Si `BILLING_STUB_INLINE=true`, inspeccionar paso previo en red/UI y **no** confirmar envio. |
| Stub / payload | Permitido abrir Emitir hasta el paso anterior al envio y anotar campos; el clic que pide folio queda fuera. |
| Prohibido en corrida | **Pagar.** **Contabilizar** solo para destrabar (evitar). **Cerrar** o **reabrir** mes contable. |

## Armado comun de corrida

| Regla | Detalle |
| :--- | :--- |
| Empresa principal | **ALMAHUE EXPORT SPA** (`empresaId` tenant). CU-26 y GoSocket: contrastar **ALM** vs **AlmaWeb Export** por selector + `X-Empresa-Id`. |
| Front | `http://localhost:5174` |
| API | `http://localhost:3001/api/v1` (errores de red en evidencia; sin JWT ni SQL en informe). |
| Playwright | Plugin Playwright. **No** navegador interno de Cursor. Pagina completa. **No** achicar viewport. |
| Periodo sesion | Fijar mes de trabajo del shell acorde a la sala (Reunion 1 uso septiembre en varias pruebas; anotar `periodoCodigo`). |
| PIN | `4821` solo si el caso exige visar OC en bandeja; no cerrar cadena completa si basta vista previa o detalle. |
| Demo `admin@almahue.local` | Solo bootstrap; **no** sustituir a MJ/Fran en visibilidad libro ventas (CU-03) ni organigrama operativo. |
| Evidencia | Captura o estado en pantalla. |
| Stopper | Dato ausente (factura 84 local, OC ~8M/9M, organigrama GG), 403, fixture vacio: **bloqueo**, no FAIL de producto salvo que el caso sea regresion de dato seed. |

### Operadores (sala 2026-12-01)

| Etiqueta | Persona | Uso tipico |
| :--- | :--- | :--- |
| Fran | Francisca | Emision, anulacion, ingreso diario, OC AF, prueba montos |
| MJ | Maria Jesus | Aprobaciones, libro compras, admin, parametrizacion |
| Agustin | Juan Agustin | Emisor OC montos altos (~8M) |
| Nicolas VV | Gerencia General (organigrama) | Eslabon esperado sobre tope |
| Pablo | GoSocket | Validacion PDF/XML (lectura; sin emision nueva) |

### Como leer cada prueba

| Columna | Significado |
| :--- | :--- |
| **Resultado esperado (sala)** | Lo pedido en transcripcion 12-01. **Unica columna que da pase.** |
| **Resultado HOY (codigo)** | As-is segun `plan-integracion.md` a 2026-12-01. |

---

## Indice

| ID | CU | Resumen |
| :---: | :---: | :--- |
| P-PRE | - | Health, login tenant, periodo sesion |
| P-01 | CU-01 | NC / anulacion: precargar lineas de factura referencia |
| P-02 | CU-02 | Anulacion: total coherente y mensaje facturador accionable |
| P-03 | CU-03 | Admin MJ ve DTE emitidos por Fran |
| P-04 | CU-04 | Libro compras: filtro asociacion vs contabilizacion |
| P-05 | CU-05 | Bandeja OC: paso N de M en detalle pendiente |
| P-06 | CU-06 | Editar OC aprobada: un VB con diff |
| P-07 | CU-07 | Linea OC activo fijo persiste y OC visible en alta AF |
| P-08 | CU-08 | Linea AF: familia/subfamilia; sin CC ni elemento |
| P-09 | CU-09 | Linea OC: comentario o detalle referencia |
| P-10 | CU-10 | Cadena OC ~8M: aprobador segun organigrama (no fuera de escala) |
| P-11 | CU-11 | Nueva OC: fecha inicial coherente con periodo |
| P-12 | CU-12 | Ingreso diario: temporada no se borra al editar |
| P-13 | CU-13 | Ingreso diario: precio unitario al cambiar fecha |
| P-14 | CU-14 | Ingreso / proforma: fecha fuera del mes del header |
| P-15 | CU-15 | Cliente con plazo: vencimiento auto desde fecha emision |
| P-16 | CU-16 | Proforma sin asociar factura fuera de Compras (**cerrado**) |
| P-17 | CU-17 | Organigrama usuario: escalas, topes, siguientes |
| P-18 | CU-18 | Usuario multi-grupo: elegir jefatura al enviar OC |
| P-19 | CU-19 | Organigrama: subareas bajo area padre |
| P-20 | CU-20 | OC 9M: escala a Gerencia General |
| P-21 | CU-21 | Reapertura modulo: lista encargado + jefe |
| P-22 | CU-22 | Traspasar parametrizacion entre empresas (explicito) |
| P-23 | CU-23 | Tipo despacho 2/3 y recuadro transporte en PDF |
| P-24 | CU-24 | Observaciones en XML personalizado GoSocket |
| P-25 | CU-25 | QA/demo: fecha emision = dia actual (checklist) |
| P-26 | CU-26 | Giro y razon social por tenant en documento nacional |
| P-L-01 | limite | NC anulacion CodRef 1: lineas servicio editables texto |
| P-L-02 | limite | Libro ventas: Fran emisor, MJ admin listado |
| P-L-03 | limite | Libro compras: factura manual sin asociar OC |
| P-L-04 | limite | OC APROBADO: editar linea sin subir monto (contraste CU-06) |
| P-L-05 | limite | Bandeja OC aprobada: snapshot pasos vs pendiente |
| P-L-06 | limite | OC desde Insumos: paridad linea AF con Compras |
| P-L-07 | limite | Ingreso ultimo dia mes abierto vs dia 1 mes cerrado |
| P-L-08 | limite | Wizard OC: preview cadena con etiquetas de rol |
| P-L-09 | limite | Emitir sin emitir: inspeccion origen ERP lineas en red |
| P-L-10 | limite | Admin Empresas: giro distinto ALM vs AlmaWeb (sin XML) |

**Cantidad de pruebas numeradas:** 26 (P-01 a P-26) + 10 limites (P-L-01 a P-L-10) = **36**. P-PRE es gate de ambiente (no suma al total de caso).

---

## P-PRE. Precondiciones de ambiente

- Entrada: health API, login **ALMAHUE EXPORT SPA**, fijar periodo de trabajo en shell, verificar cuentas **Fran** y **MJ** (o sustitutos documentados).
- Limite: sin API/front local, todas las pruebas = **bloqueo de ambiente**.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Stack | Demo usable para modulos citados en transcripcion 12-01 | Depende del entorno del ejecutor |
| Tenant | Datos aislados por `empresaId` | Filtro tenant en servicios |
| Periodo | Mes visible y coherente al cambiar modulo | `PeriodoSetupModal` / `appSettings` |

---

## Ventas, Emitir DTE y libro

### P-01. NC y anulacion: precargar lineas de factura referencia

- **CU:** CU-01. Transcripcion Reunion 1 `[14:50]` a `[21:16]`.
- **Operador:** Fran.
- **Precondicion:** Factura emitida **existente** en libro (ej. folio 84 de la sala si existe en BD local); sin crear factura nueva.
- **Entrada:** Ventas > Emitir DTE > NC, elegir documento origen ERP (anulacion / CodRef segun wizard). Libro ventas > acciones anulacion sobre el mismo folio. Contrastar grilla de items. **Cancelar** sin emitir.
- **Limite:** Sin emision DTE definitiva. Sin depender de que el wizard actual ya copie lineas como prueba de pase.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Referencia | Al elegir factura referencia, copiar lineas y totales | `applyOrigenErp` / libro `seedLineasNcRebaja` en parte de flujos; lista origen puede venir sin lineas completas |
| Anulacion total | Sin obligar reingreso manual de articulos | Validacion exige al menos un item; servicio factura 84 en sala no precargo |
| Servicio | Permitir editar texto en lineas tipo servicio cuando aplique | Edicion parcial segun tipo linea |

### P-02. Anulacion: total coherente y mensaje facturador

- **CU:** CU-02. Reunion 1 `[19:23]` a `[20:09]`; cruce log.
- **Operador:** Fran.
- **Precondicion:** Mismo folio de P-01 o factura historica local con total conocido.
- **Entrada:** Libro ventas > anular > revisar total NC propuesto y mensaje si hubo rechazo previo. Corregir montos en escenario folios 2/3 **solo en UI** si existen; **no** confirmar emision.
- **Limite:** Sin llamada nueva a billing-gateway que persista folio.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Total | NC de anulacion coherente con factura origen | Errores `ncIgualaOSuperaFactura` / total en corredor prueba |
| Facturador | Sandbox aceptado o mensaje accionable | Mensaje generico rechazo facturador en sala |
| Operacion | No bloquear correccion operativa del cliente | Bloqueo tras rechazo |

### P-03. Administrador ve DTE de otros usuarios

- **CU:** CU-03. Reunion 1 `[37:41]` a `[38:26]`.
- **Operador:** MJ (rol administrador operativo, **no** solo `admin@almahue.local`).
- **Precondicion:** Al menos un DTE en libro creado por **Fran** en el mismo tenant.
- **Entrada:** Ventas > Libro de ventas (y listado Emitir si aplica). Buscar folios de Fran sin filtrar por emisor propio.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Visibilidad | MJ admin ve documentos de la empresa sin restriccion por creador | Filtro `creadoPorId` salvo `admin@almahue.local` |
| Tenant | Solo documentos de ALMAHUE EXPORT SPA | `empresaId` OK |
| Atajo invalido | Pase con admin@ local **no** acredita CU-03 | Email seed ve todo libro |

---

## Compras, libro y asociaciones

### P-04. Libro compras: asociacion vs contabilizacion

- **CU:** CU-04. Reunion 1 `[23:13]` a `[23:37]`.
- **Operador:** MJ.
- **Precondicion:** Registro compra existente o **carga manual** de factura proveedor (sin GoSocket).
- **Entrada:** Compras > Libro de compras. Identificar filas sin asociar OC/proforma y filas pendientes contabilizar. Intentar usar filtros o vistas que MJ pidio separar.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| UI | Dos vistas o filtros: pendiente asociacion vs pendiente contabilizacion | Un listado mezcla badges Sin asociar y Pendiente contabilizar |
| Etiquetas | Estados claros sin mezclar semantica | Misma grilla para ambos conceptos |
| Regla | Facturas contabilizables sin asociar siguen siendo validas | Regla back compatible; UI no distingue vistas |

### P-05. Detalle aprobacion: paso actual de la cadena

- **CU:** CU-05. Reunion 1 `[32:10]` a `[34:12]`.
- **Operador:** MJ o aprobador con bandeja.
- **Precondicion:** OC en `PENDIENTE_APROBACION` (borrador enviado o fixture).
- **Entrada:** Compras > Bandeja aprobaciones > abrir detalle modal. Contrastar con OC ya **APROBADO** en consulta historica.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Pendiente | Paso N de M y nombre aprobador activo | Titulo modal parcial; `ApprovalChainFlowPanel` sin `pasoActual` |
| Aprobado | Misma legibilidad que snapshot con checks en aprobados | Timeline mejor en documentos cerrados |

### P-06. Editar OC aprobada: un VB con diff

- **CU:** CU-06. Reunion 1 `[51:49]` a `[54:52]`.
- **Operador:** Fran edita; MJ o aprobador visar **un** paso.
- **Precondicion:** OC `APROBADO` editable por creador.
- **Entrada:** Cambiar campo no monetario (proveedor, comentario linea, cantidad sin alza neto). Guardar. **No** usar atajo "solo si sube monto re-cadena" como pase.
- **Limite:** PIN solo si el flujo muestra bandeja de edicion; evitar re-cadena completa salvo subir neto (contraste negativo documentado).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Flujo | Solicitud aprobacion edicion con diff visible | Guardado directo sin diff si neto no cambia |
| VB | **Un** visto bueno; no doble permiso editar + reaprobar todo | Sin estado `edicion pendiente` en OC |
| Monto | Subir neto puede requerir cadena (politica actual) | `montoCambia` > `PENDIENTE_APROBACION` |

### P-07. Linea OC activo fijo: persistir y alta AF

- **CU:** CU-07. Reunion 1 `[51:49]` a `[01:02:04]`.
- **Operador:** Fran, MJ.
- **Entrada:** Nueva OC (Compras) con linea **ACTIVO_FIJO**, familia/subfamilia. Guardar borrador o enviar sin cerrar cadena si basta persistencia. Activo fijo > Alta: buscar OC aprobada con linea AF.
- **Limite:** Sin contabilizar compra ni generar activo definitivo si basta listado origen.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Persistencia | Tipo AF y familias quedan al recargar wizard | Sala vio vuelta a servicio u otro tipo |
| Alta AF | OC aprobada con linea AF lista para asociar | Filtro front existe; OC no visible en sala |

### P-08. Linea AF: familia/subfamilia; sin CC/elemento

- **CU:** CU-08. Reunion 1 `[43:33]` a `[44:26]`.
- **Entrada:** Misma ficha linea en Compras y en Insumos > OC si comparte wizard. Tipo activo fijo.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Campos | Familia y subfamilia visibles; **sin** centro ni elemento costo | Rama AF en wizard; validaciones CC segun `form.tipo` |
| Paridad | Misma regla Compras e Insumos | Helpers compartidos parcialmente |

### P-09. Linea OC: comentario o detalle referencia

- **CU:** CU-09. Reunion 1 `[44:27]` a `[44:52]`.
- **Entrada:** Agregar detalle/comentario en linea distinto del nombre articulo. Consultar ficha e impresion/PDF si existe vista previa **sin** enviar OC a proveedor real.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Campo | Cuadro detalle/comentario por linea o cabecera acordado | Solo `descripcion` heredada de articulo |
| UI | Sin sidebar vacio en ficha (C10) | `formExtra` / ficha segun diseno actual |

### P-10. Cadena OC ~8M: aprobador correcto

- **CU:** CU-10. Reunion 1 `[46:24]` a `[47:21]`.
- **Operador:** Agustin emisor; MJ valida cadena.
- **Precondicion:** Organigrama con Gerencia General (Nicolas Villela) y topes configurados.
- **Entrada:** OC ~8 millones CLP > vista previa cadena / bandeja **sin** aprobar paso final si basta visualizacion.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Cadena | Nodos del organigrama y topes vigentes; **no** Christian Medina fuera de escala | Sala vio aprobador incorrecto |
| GG | Gerencia General en escala cuando corresponde | Falta nodo GG en cadena |

### P-11. Nueva OC: fecha por defecto coherente

- **CU:** CU-11. Reunion 1 `[43:19]` a `[43:31]`; contexto periodo.
- **Entrada:** Abrir nueva OC con periodo contable distinto al dia calendario (si aplica). Cambiar periodo en shell y reabrir wizard **sin** solo F5 como unico criterio.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Fecha inicial | Acorde al periodo contable seleccionado o regla documentada | `emptyOcForm()` usa fecha calendario hoy |
| Shell | Sincronia al cambiar periodo | Aviso manual `AvisoFechaPeriodo` al editar |

---

## Contratistas e ingreso diario

### P-12. Ingreso diario: temporada al editar

- **CU:** CU-12. Reunion 1 `[09:31]` a `[11:33]`.
- **Operador:** Fran.
- **Entrada:** Contratistas > Ingreso labor diario. Cargar temporada, luego cambiar fecha, monto o contratista. Revisar preview proforma si visible **sin** generar proforma definitiva.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Temporada | Campo permanece tras edicion | Se borra al cambiar otros campos |
| Preview | Coherente con temporada elegida | Reset colateral en form |

### P-13. Ingreso diario: precio unitario al cambiar fecha

- **CU:** CU-13. Reunion 1 `[06:47]` a `[07:44]`.
- **Entrada:** Fijar precio unitario manual, cambiar fecha dentro del mes abierto.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Precio | Conservar salvo accion explicita de recalcular | `TARIFA_FORM_KEYS` pisa precio al cambiar fecha |

### P-14. Ingreso fuera del mes contable del header

- **CU:** CU-14. Reunion 1 `[07:44]` a `[08:50]`.
- **Entrada:** Intentar fecha fuera del mes del periodo en header (guardar o generacion masiva si boton visible **sin** ejecutar batch irreversible).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Validacion | Bloqueo o advertencia clara | `mensajePeriodoFechaNoOperable` en guardado |
| Alineacion | Misma regla que otros modulos | Entrypoints proforma masivos pueden diferir |

### P-15. Cliente: vencimiento automatico desde plazo

- **CU:** CU-15. Reunion 1 `[27:55]` a `[28:36]`.
- **Precondicion:** Cliente con plazo 30 dias en ficha (o documentar ausencia en Prisma).
- **Entrada:** Ventas > Emitir: elegir cliente parametrizado, fecha emision dia 25. **No** emitir.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Vencimiento | Fecha vencimiento = emision + plazo (ej. +30) | `fechaVencimiento` manual; cliente sin `condicionPagoDias` en modelo |
| Sin plazo | Comportamiento documentado | N/A |

---

## Cerrado (verificacion)

### P-16. Proforma: sin asociar factura fuera de Compras

- **CU:** CU-16 (**cerrado**). Reunion 1 `[36:07]` a `[37:03]`. MJ confirma **no**.

- **Operador:** Usuario **sin** modulo Compras (perfil contratistas).
- **Entrada:** Contratistas > proforma consulta. Buscar accion asociar DTE. En paralelo, Fran en Compras > libro compras **solo lectura** del flujo unico.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Proforma | **Sin** asociar factura en ficha proforma | Indicacion ir a Compras |
| Compras | Asociacion solo desde modulo Compras | `asociarFacturaProforma` en libro |
| Regresion | No reabrir por demo Carlos | Mantener cerrado |

---

## Organigrama, escalas y parametrizacion (Reunion 2)

### P-17. Organigrama usuario: escalas, topes, siguientes

- **CU:** CU-17. Reunion 2 `[00:02]` a `[06:30]`.
- **Operador:** MJ.
- **Entrada:** Admin > Usuarios > edicion usuario con cargos en organigrama.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Bloque | Escalas activas, tope monetario, siguientes aprobadores | Topes por eslabon lectura; sin bloque cadena OC |
| Multiples | Selector si varias escalas por grupos | Preview cadena solo en wizard OC |

### P-18. Usuario multi-grupo: elegir jefatura al enviar OC

- **CU:** CU-18. Reunion 2 `[01:00]` a `[01:28]`.
- **Precondicion:** Usuario (ej. Fran) en mas de un grupo con escala.
- **Entrada:** Nueva OC > combo destinatario / rama. **Enviar a aprobacion** solo si hace falta ver combo; preferir preview.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Eleccion | Elegir cadena (Jose Tomas / MJ / otra) con etiquetas de rol | Combo existe; etiquetas de jefatura mejorables |
| Default | Jefe visible segun grupos activos | `destinatarioUsuarioId` default |

### P-19. Organigrama: subareas anidadas

- **CU:** CU-19. Reunion 2 `[07:07]` a `[07:34]`.
- **Entrada:** Admin > organigrama. Filtrar por area; contrastar jerarquia direccion > area > subarea.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Jerarquia | Subareas bajo area padre | Arbol por `padreRamaId` pero filtro mezcla plano en sala |
| Filtros | Rapidos por modulo sin borrar arbol | Filtros modulo en `EsquemaRamasAprobacion` |

### P-20. OC 9M: escala a Gerencia General

- **CU:** CU-20. Reunion 2 `[11:56]` a `[15:35]`.
- **Operador:** Fran prueba monto; MJ observa.
- **Entrada:** OC 9 millones (o sobre tope intermedio documentado). Vista previa cadena.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Monto | Sobre tope MJ/Agustin sube a **Gerencia General** (Nicolas Villela) | Solo Agustin/MJ en prueba sala |
| Coherencia | Alineado con CU-10 | Mismo hueco `buildCadenaDesdeGrupo` |

### P-21. Reapertura modulo: lista encargado + jefe

- **CU:** CU-21. Reunion 2 `[08:37]` a `[08:48]`.
- **Entrada:** Admin > parametrizacion VB reapertura (insumos o activo fijo). **No** solicitar reapertura real.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Designados | Lista editable: encargado area y jefe (dos personas) | Un `vbReapertura*UsuarioId` por modulo |

### P-22. Traspasar parametrizacion entre empresas

- **CU:** CU-22. Reunion 2 `[09:09]` a `[09:54]`.
- **Entrada:** Pantalla Admin con `TraspasarOtraEmpresaButton` (organigrama u otra F1). Abrir preview; **no** confirmar traspaso destructivo sin backup.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Accion | Boton traspasar con preview e icono presencia en otras empresas | Util y boton montados en varias pantallas |
| Riesgo | Sin sync silencioso cross-tenant | Solo accion explicita |

---

## GoSocket y representacion grafica (sin emision nueva)

### P-23. Tipo despacho 2/3 y recuadro transporte PDF

- **CU:** CU-23. GoSocket `[00:17]` a `[00:57]`.
- **Entrada:** Contrastar en documento **ya emitido** en portal o PDF local si existe; o revisar formulario Emitir / guia con tipo despacho 2 o 3 **sin** enviar. Verificar regla negocio en UI.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Tipo despacho | Mapeo SII correcto desde ERP | Parcial en `canonical-builder` |
| PDF | Recuadro transporte solo en tipos 2 y 3 | Jasper GoSocket; ERP debe enviar tipo |

### P-24. Observaciones en XML personalizado GoSocket

- **CU:** CU-24. GoSocket `[02:20]` a `[03:07]`.
- **Entrada:** Campo observaciones en UI emitir vs ejemplo XML acordado (nombre `Observaciones`). Inspeccion payload en paso previo **sin** emitir.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| XML | ERP envia nodo/campo acordado | Conexion incompleta en builder |
| Validacion | MJ valida en portal ALM y AlmaWeb | Pendiente validacion cliente |

### P-25. Fecha emision en QA = dia actual

- **CU:** CU-25. GoSocket `[10:01]` a `[10:36]`.
- **Entrada:** Checklist manual al abrir Emitir: fecha emision distinta a hoy en fixture de prueba **sin** confirmar envio.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| QA | Fecha = dia actual salvo caso documentado | Se permiten fechas antiguas; reparo timbre sandbox |
| Proceso | Advertencia o bloqueo en demo | Sin gate producto obligatorio |

### P-26. Giro y razon social por tenant (nacional)

- **CU:** CU-26. GoSocket `[11:52]` a `[13:33]`.
- **Entrada:** Admin > Empresas: contrastar giro ALM vs AlmaWeb Export. Abrir Emitir nacional en cada tenant hasta paso emisor **sin** emitir.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Parametro | Giro y razon social por `empresaId` | `Empresa.giro`; riesgo mezcla marcas |
| Emision | XML/PDF solo datos del tenant activo | Logo dinamico por RUT; giro a auditar |

---

## Pruebas limite (complemento)

### P-L-01. NC servicio: editar texto linea en anulacion

- **CU:** CU-01 (limite).
- **Entrada:** Factura con linea servicio > anulacion parcial o CodRef que permita texto > editar descripcion **sin** emitir.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Edicion | Texto servicio editable en NC referenciada | Depende de tipo linea y seed |

### P-L-02. Libro ventas cruzado Fran / MJ

- **CU:** CU-03 (limite).
- **Entrada:** Mismo listado P-03 con filtro por emisor si existe.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Admin | MJ ve todos sin depender de filtro emisor | `veTodosUsuariosLibro` atado a email seed |

### P-L-03. Factura compra manual sin asociar

- **CU:** CU-04 (limite).
- **Entrada:** Carga manual cabecera proveedor. Intentar contabilizar **sin** asociar OC (solo hasta modal reglas; no asiento).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Negocio | Permitido contabilizar sin asociar con etiqueta clara | Back permite; UI no separa vista |

### P-L-04. OC APROBADO: cambio sin subir neto (atajo invalido)

- **CU:** CU-06 (limite negativo).
- **Entrada:** Editar cantidad/precio que **no** suba neto total.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Pase valido | Exige VB con diff aun sin cambio monto | Guardado directo **no** pasa CU-06 |
| Hoy | - | Cambio queda sin aprobacion edicion |

### P-L-05. Bandeja: comparar paso pendiente vs OC aprobada

- **CU:** CU-05 (limite).
- **Entrada:** Misma OC antes y despues de aprobar (dos capturas o consultas).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Paridad | Misma claridad paso N de M en pendiente y historico | Mejor en aprobados |

### P-L-06. OC AF desde Insumos

- **CU:** CU-07, CU-08 (limite).
- **Entrada:** Insumos > orden aplicacion / OC bodega con linea AF.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Paridad | Igual que Compras en tipo y familias | Wizard compartido; bug puede repetirse |

### P-L-07. Ingreso: limite de fecha en borde de mes

- **CU:** CU-14 (limite).
- **Entrada:** Ultimo dia del mes abierto (debe permitir); primer dia mes **cerrado** (debe bloquear).

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Borde | Regla consistente en ambos lados | Validacion en guardado principal |

### P-L-08. Preview cadena: etiquetas de rol

- **CU:** CU-18 (limite).
- **Entrada:** Usuario multi-grupo > preview antes de enviar.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| UX | Nombres de jefatura / rol en combo | Opciones sin etiqueta clara |

### P-L-09. Origen ERP: lineas en respuesta API (sin emitir)

- **CU:** CU-01 (limite tecnico).
- **Entrada:** DevTools / red al elegir origen en Emitir NC; verificar array `lineas` **sin** emitir.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Dato | Origen trae lineas completas para precarga UI | Listado `docsOrigen` puede omitir lineas |
| Atajo | Payload completo en API **no** sustituye UI precargada para pase | Puede haber datos en API sin `setItems` |

### P-L-10. Giro distinto por empresa sin emitir XML

- **CU:** CU-26 (limite).
- **Entrada:** Solo ficha Admin Empresas + cabecera wizard emisor por tenant.

| | Resultado esperado (sala) | Resultado HOY (codigo) |
| :--- | :--- | :--- |
| Pantalla | Razon social y giro correctos por selector empresa | Parametrizacion por registro `Empresa` |

---

## Matriz rapida CU > prueba

| CU | ID | Pasa si (sala) |
| :---: | :---: | :--- |
| 01 | P-01, P-L-01, P-L-09 | Lineas NC/anulacion precargadas; servicio editable |
| 02 | P-02 | Total NC coherente; mensaje accionable |
| 03 | P-03, P-L-02 | Admin MJ ve emisiones de otros |
| 04 | P-04, P-L-03 | Filtros asociacion vs contabilizar |
| 05 | P-05, P-L-05 | Paso N de M en pendientes |
| 06 | P-06, P-L-04 | Un VB con diff al editar OC aprobada |
| 07 | P-07, P-L-06 | AF persiste; OC en alta AF |
| 08 | P-08, P-L-06 | AF sin CC/elemento; paridad modulos |
| 09 | P-09 | Comentario linea visible |
| 10 | P-10 | Cadena ~8M correcta |
| 11 | P-11 | Fecha OC y periodo |
| 12 | P-12 | Temporada estable |
| 13 | P-13 | Precio manual estable al cambiar fecha |
| 14 | P-14, P-L-07 | Fecha fuera de mes bloqueada |
| 15 | P-15 | Vencimiento desde plazo cliente |
| 16 | P-16 | Sin asociar en proforma (cerrado) |
| 17 | P-17 | Bloque escalas en usuario |
| 18 | P-18, P-L-08 | Elegir jefatura multi-grupo |
| 19 | P-19 | Subareas anidadas |
| 20 | P-20 | 9M > Gerencia General |
| 21 | P-21 | Dos designados reapertura |
| 22 | P-22 | Traspaso explicito con preview |
| 23 | P-23 | Despacho 2/3 y PDF transporte |
| 24 | P-24 | Observaciones en XML |
| 25 | P-25 | Fecha hoy en QA |
| 26 | P-26, P-L-10 | Giro/RS por tenant |

---

## Fuera de corrida (referencia)

- Cadena OV (D4), CRUD cotizacion (D11), reemitir DTE rechazado sin confirmacion MJ 12-01, carga historicos Acepta, Resolucion 154 sin detalle en transcripcion.

---

**Ruta:** `docs/requerimientos/reuniones-2026-12-01/plan-pruebas.md`

**Cantidad de pruebas:** 36 (26 casos P-01 a P-26 + 10 limites P-L-01 a P-L-10). Gate P-PRE aparte.