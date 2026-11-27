# Plan de pruebas: informe acuerdos 23/11 (items #1 a #24)

Fecha: 2026-11-25. Alcance: [`analisis-items.md`](analisis-items.md) y [`plan-integracion.md`](plan-integracion.md). Numeracion = **matriz HTML** del informe (igual que esos dos archivos). No usar el detalle pormenorizado del HTML.

Este plan **no se ejecuta aqui**. No se implementa codigo. No hay commit. No emitir DTE. No pagar. No cerrar ni reabrir mes. No `prisma migrate deploy`.

Pasa solo la columna **Esperado (sala)**. Un atajo del codigo de hoy no acredita el caso.

Fuente primaria: transcripcion `docs/reuniones/transcripciones/transcripcion-2026-11-23-reunion.md`. Carlos/Sergio = hipotesis. MJ, Fran, Mario, Agustin = voz de sala.

Un item de matriz, una prueba: **P-01 = #1** hasta **P-24 = #24**. Al final, limites (no son pase de item).

Estado **codigo** por item (27/11): [`matriz-cumplimiento-local.md`](matriz-cumplimiento-local.md). Resultados corrida: [`resultados-pruebas.md`](resultados-pruebas.md).

Item **NO** o **pendiente de dato** (HTML / analisis): la prueba se clasifica **BLOQUEO por dato**. No se corre como pase.

## Choques de paquete (no reabrir)

| Regla | Efecto en corrida |
|---|---|
| **D4** | OV **sin** cadena PIN. Facturar no exige aprobacion comercial. |
| **D11** | Compras arranca en **OC**. Sin cotiz > OC. |
| **Multiempresa** | Duplicar / exportar-importar explicito. **No** sync cruzado automatico. |
| Motor aprobaciones | `approval-engine` + grupos/escalas. No `workflows-admin`. |

## DTE, GoSocket y compras

| Regla | Detalle |
|---|---|
| Emision DTE / SII / CAF | Prohibido en corrida. |
| GoSocket | **No** disparar sync, emision ni evento nuevo para "ver que pasa". |
| Factura de proveedor | Registro **ya existente** en libro de compras o **carga manual** de cabecera. |
| Guias / facturas de venta | Solo documentos **ya persistidos** en BD de prueba. No folio nuevo. |
| Wizard Emitir | Abrir, mirar precarga y botones. **Cancelar** antes de Emitir definitivo. Stub inline no autoriza folio. |

## Armado comun

| Regla | Detalle |
|---|---|
| Empresas | ALMAHUE EXPORT SPA / ALM / AlmaWeb (local). Tenant `X-Empresa-Id`. |
| Front | `http://localhost:5174` |
| API | `http://localhost:3001/api/v1` |
| Playwright | Plugin Playwright. No navegador interno. Pagina completa. No achicar viewport. |
| PIN | `4821` solo si el caso pide visar (P-12). |
| Periodo | Fijar mes de sesion (ej. septiembre) **antes** de entrar al modulo. |
| Evidencia | Captura o estado en pantalla. Sin JWT ni SQL. |
| Stopper | Dato ausente, Excel cliente, organigrama, bodega no nombrada: **bloqueo**, no FAIL de producto. |

### Como leer cada prueba

| Columna | Significado |
|---|---|
| **Esperado (sala)** | Unica que da **pase**. |
| **Hoy (codigo)** | As-is segun `plan-integracion.md`. |
| **Evidencia** | Pantalla, boton, mensaje (sin secretos). |

Estos hechos de hoy **no** son un pase:

- Ver un articulo de ALM en AlmaWeb por seed compartido o selector mal filtrado. No acredita aislamiento (P-01 / P-01 limite).
- Facturar una OV y escribir a mano el folio de la guia. No acredita P-02.
- Filtrar a mano el libro de ventas para ocultar GUIAS. No acredita P-03.
- Emitir DTE 52 a sandbox para "crear" una emitida. No acredita P-02 ni P-03.
- Editar una guia en BD o reabrir el wizard con el mismo folio. No acredita P-05.
- Ensanchar a mano el rango de sync y elegir septiembre. No acredita P-06.
- Tipear fecha septiembre si el calendario deja noviembre. No acredita P-07.
- `.toUpperCase()` solo en `codigo`. No acredita P-08.
- Superadmin visando OC insumos. No acredita P-09.
- Forzar stock negativo en SQL. No acredita P-10.
- Cerrar el modal con Escape o X y decir que el clic fuera "no importa". No acredita P-11.
- Contabilizar nota desde BORRADOR porque el usuario es admin. No acredita P-12.
- Informe depto/usuario o filtro Excel en el cliente. No acredita P-13.
- Ver stock en Emitir DTE. No acredita stock en selector de OV (P-14).
- Alta libre de AF sin OC. No acredita P-15.
- Seed demo de maestros. No acredita P-16 (bloqueo de dato).
- Editar cantidad en wizard y volverla al valor de la guia. No acredita P-17.
- Una sola referencia DTE o glosa de lineas. No acredita P-18.
- Sumar a mano en Excel. No acredita P-19.
- Leer `indTraslado` en XML o auditoria. No acredita columna/filtro del libro (P-20).
- Digitar el codigo "como el sistema lo haria". No acredita P-21.
- NC o reeditar guia aceptada para liquidar precio. No acredita P-22.
- Emitir factura de Ventas y decir que AlmaWeb "ya vende". No acredita P-23.
- Guardar OC solo con admin o usuario sin cargo organigrama. No acredita P-24.

---

## Indice

| ID | Item matriz | Resumen | Corrida |
|---|---|---|---|
| P-PRE | - | Health, login, dos empresas, periodo | Precondicion |
| P-01 | #1 | Duplicar / importar parametrizacion; aislamiento | Si (parcial) |
| P-02 | #2 | Facturar desde guia emitida, wizard precargado | Si (sin emitir) |
| P-03 | #3 | Libro ventas sin guias; libro guias emitidas+recibidas | Si |
| P-04 | #4 | Facturar solo si constituye venta | Si |
| P-05 | #5 | Guia aceptada: no editar; anular y nueva | Si (sin emitir) |
| P-06 | #6 | Sync GoSocket acotado al mes (UI, sin ejecutar sync) | Si |
| P-07 | #7 | Fechas de emision = mes de sesion | Si (sin emitir) |
| P-08 | #8 | Maestro MAYUSCULAS, codigo auto, alta sin stock | Si |
| P-09 | #9 | OC insumos: gerencia aprueba; jefe/solicitante recepciona | Bloqueo organigrama si falta #16 |
| P-10 | #10 | Bodega AlmaWeb negativo y calce a cero | Bloqueo si MJ no nombra bodega |
| P-11 | #11 | Modal: clic fuera no cierra ni pierde datos | Si |
| P-12 | #12 | Notas de cobro: PIN 4 y UX; no contabilizar borrador | Si (PIN, sin pago) |
| P-13 | #13 | Reporteria OC: estado global, columnas, match factura | Si (fusion = limite) |
| P-14 | #14 | OV export: stock, Comex limpio, bultos, tipo no 33 | Si (sin emitir) |
| P-15 | #15 | AF desde OC aprobada; familias de parametrizacion | Si (sin auto-alta) |
| P-16 | #16 | Carga maestros y usuarios reales | **BLOQUEO por dato** |
| P-17 | #17 | Facturar guia: cantidad fija, precio editable | Si (sin emitir) |
| P-18 | #18 | N guias, 1 factura: referencias en cabecera | Si (sin emitir) |
| P-19 | #19 | Consolidar lineas codigo+nombre | Si (sin emitir) |
| P-20 | #20 | Libro guias: columna y filtro tipo traslado | Si |
| P-21 | #21 | Codigo articulo no editable; correlativo familia | Si |
| P-22 | #22 | Guia venta: monto simbolico; ajuste al facturar | Si (sin emitir) |
| P-23 | #23 | AlmaWeb: venta desde insumos / bodega | **BLOQUEO por dato** (sin pantalla) |
| P-24 | #24 | Emisor OC en organigrama: sin bandeja Aprobaciones; si lista/estados OC | Bloqueo hasta organigrama #16 (Fran) |
| P-L01 a P-L08 | limites | Espejo, bodegas cruzadas, fusion Excel, DTE, etc. | No son pase de #1-#24 |

**Cantidad de pruebas de item:** 24 (P-01 a P-24). **Limites:** 8. **P-PRE** es ambiente.

---

## P-PRE. Precondiciones de ambiente

- Entrada: health API `db=ok`. Login en EXPORT y AlmaWeb/ALM. Fijar periodo (ej. `2026-09`).
- Limite: si stack no levanta, todas = **bloqueo de ambiente**. No `prisma migrate deploy`.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Health | Local usable para demo | Depende del ejecutor |
| Tenant | Datos por `empresaId` | Filtro tenant |
| Periodo | Mes de trabajo visible | `PeriodoSetupModal` |

---

### P-01. Duplicar o importar parametrizacion entre empresas

**Plan tecnico ampliado:** [`plan-p01-traspaso-completo.md`](plan-p01-traspaso-completo.md) (boton traspasar por pantalla/tab, tenant monedas/unidades/tipos doc, Clientes y Organigrama solo admin).

- **Item:** #1. CU-01, CU-02.
- **Precondicion:** Admin en EXPORT. Contraparte ALM. Maestro de prueba `QA-DUP-01` (cliente, CC o articulo).
- **Entrada (v2):** En **cada pantalla** copiable, boton **Traspasar otra empresa** con modal que lista **solo** bloques/tabs de esa pantalla y **conteos**; paso destino; ejecutar. Incluye **Ventas > Clientes** y **Admin > Organigrama** (boton solo `admin:write`). Sin hub global.
- **Entrada (v1 vigente hasta F2):** modal generico con clientes, CC, articulos (3 tipos) en varias pantallas.
- **Excluido:** Usuarios, Empresas. Roles: **copiar rol** en Admin > Roles (pantalla propia).
- **Limite:** No sync automatico (P-L01). No consulta de bodegas cruzadas (P-L02). No overwrite silencioso.

| | Esperado (sala + usuario) | Hoy (codigo 27/11) |
|---|---|---|
| Accion | Copia explicita por pantalla (bloques elegidos) | Solo 3 tipos; sin preview conteos |
| Aislamiento | Todo por empresa salvo Admin empresas/usuarios/roles | Moneda/unidad/tipo doc **globales**; resto mayormente OK |
| UI | Modal **local** por pantalla/tab con total | Checkboxes planos; mismo modal en todas partes |
| Clientes / Organigrama | Incluidos; boton solo admin | Clientes con boton pero sin gate estricto en UI; organigrama sin boton |
| Pase | P01-E01 a E06 + E02b/E02c en plan ampliado | PASA parcial (modal paso 1/2) |

**E2E:** ver seccion 8 de `plan-p01-traspaso-completo.md` (P01-E01..E08).

---

### P-02. Facturar DTE desde guia emitida

- **Item:** #2. CU-04, CU-05, CU-16.
- **Precondicion:** Guia **ya emitida** en BD (libro o lista). No emitir 52. Periodo de sesion coherente.
- **Entrada:** Lista de guias emitidas. Accion **Facturar**. Wizard tres pasos. **Cancelar** antes de emitir factura.
- **Limite:** No OV intermedia. No folio nuevo. Independiente de acuse del receptor (si la guia existente no tiene acuse, el boton igual debe existir).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Boton | Facturar en emitidas; mismo wizard OV `[15:00]` | No hay Facturar en UI de guias; `/comercial/guias-despacho` redirige a libro |
| Precarga | Receptor, lineas, fechas desde la guia; sin OV | Wizard sin `guiaId` |
| Acuse | Se puede heredar aunque el receptor no acuse `[48:55]` | N/A: no hay flujo |
| Pase | Precarga visible. Escribir folio de guia en factura OV **no** acredita | |

---

### P-03. Libro de ventas sin guias; libro de guias emitidas y recibidas

- **Item:** #3. CU-06 a CU-09.
- **Precondicion:** Documentos FACTURA/NC/ND/GUIA ya en BD. No emitir.
- **Entrada:** Ventas > Libro de ventas. Ventas > Libro de guias (debajo). Insumos > Libro de guias (bandeja donde esta).
- **Limite:** Marca "sin asociar" (propuesta Devint) no se exige. Filtro modulo/todas es opcional, no falla P-03 si falta.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Libro ventas | Solo facturas de venta (FACTURA/NC/ND) `[20:19]` | `TIPOS_LIBRO_VENTAS_DTE` incluye GUIA |
| Libro guias | Recibidas **y** emitidas; emitidas con Facturar `[20:23]` | Insumos = solo recibidas; Sidebar Ventas sin libro guias; pagina emitidas huerfana |
| Menu | Libro guias debajo de libro ventas `[25:30]` | Redirect a libro comercial |
| Pase | Tres listas correctas. Filtrar a mano GUIAS **no** acredita | |

---

### P-04. Tipo de traslado: solo constituye venta habilita Facturar

- **Item:** #4. CU-10, CU-11.
- **Precondicion:** Al menos una guia existente clasificable (o el campo visible al abrir wizard GUIA **sin emitir**).
- **Entrada:** Abrir emitidas. Ver Facturar enabled/disabled. Abrir emitir GUIA hasta el campo tipo; default no venta. Cancelar.
- **Limite:** No imprimir el flag en PDF SII. Guias viejas sin campo = no venta (boton apagado).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Gate | Constituye venta > Facturar; traslado interno (bins/totes) no `[30:02]` | Sin gate; `guiaIndTraslado` no mapeado a es-venta |
| Default | No venta es el mas usado `[28:35]` | Campo no obligatorio uniforme |
| Pase | Boton apagado en no venta. Ocultar Facturar a mano **no** acredita | |

---

### P-05. Guia aceptada no se edita; anular y reemitir

- **Item:** #5. CU-12.
- **Precondicion:** Guia existente con acuse/aceptacion en BD. Si no hay, **bloqueo de dato** (no emitir para crearla).
- **Entrada:** Ficha/lista emitida aceptada. Buscar Editar vs Anular. No emitir la guia nueva; solo ver el atajo a emitir GUIA **sin** reusar folio.
- **Limite:** Facturar sin acuse (P-02) convive. No nota de correccion 52 GoSocket.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Post-acuse | No modificar; anular y guia nueva otro folio `[16:28]` | Sin bloqueo de edicion post-acuse en Emitir; `anularDocumento` si existe |
| Pase | Editar oculto; Anular visible. Patch en BD **no** acredita | |

---

### P-06. Sincronizar libros GoSocket acotado al mes de sesion

- **Item:** #6. CU-19.
- **Precondicion:** Periodo sesion septiembre (o el mes de demo). Usuario no admin:* .
- **Entrada:** Abrir modal **Sincronizar** de compras y, si existe, de ventas/guias. Inspeccionar desde/hasta. **No pulsar sincronizar.** No evento GoSocket.
- **Limite:** Periodo que no es mes calendario = no codear (18/11 #40).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Rango | Solo el mes de sesion `[10:28]`; inputs no ensanchables (salvo admin) | `rangoSyncPeriodo` default mes; usuario **puede** ensanchar |
| Ventas | Mismo criterio si hay sync de libro | Libro comercial no usa el modal de forma uniforme |
| Pase | Campos readonly al mes. Elegir septiembre a mano **no** acredita | |

---

### P-07. Fechas de emision alineadas al mes de sesion

- **Item:** #7. CU-23 a CU-26.
- **Precondicion:** Sesion en septiembre (o mes fijado). Login en un usuario que a veces no veia el prompt (Fran AFRAN).
- **Entrada:** Login / cambio de empresa: debe preguntar mes. OV y Emitir: date picker. Tabular una fecha del mes. **No emitir.** Listados con toggle periodo.
- **Limite:** No proyecto de todos los date inputs del ERP. No SII live para ver folio 23/11.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Login | Pregunta mes de trabajo de forma consistente `[06:21]` | `readPeriodoPrompted` puede saltar |
| Calendario | Solo dias del mes de sesion `[01:27:25]` | Pickers sin min/max de periodo |
| OV / DTE | Fecha tabulada es la de emision `[14:08]`; no noviembre si tabulo septiembre | Payload usa `d.fecha` pero UI no acota; sala vio 23/11 en SII |
| Pase | Picker bloquea fuera de mes. Tipear septiembre con noviembre habilitado **no** acredita | |

---

### P-08. Maestro articulo: MAYUSCULAS, codigo automatico, alta sin stock

- **Item:** #8. CU-27, CU-29, CU-31.
- **Precondicion:** Familia/subfamilia de prueba. Permiso insumos write.
- **Entrada:** Alta articulo: nombre en minusculas, **sin** digitar codigo, **sin** stock. Guardar. Ver ficha y stock por bodega.
- **Limite:** Pregunta "incluye articulos en bodega al recepcionar" fuera de matriz.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| MAYUSCULAS | Hasta el nombre `[32:53]` | Solo `codigo` a upper; `nombre` libre |
| Codigo | Sistema, correlativo subfamilia `[33:19]` | Usuario digita `codigo` |
| Stock | Generar articulo no ingresa existencias `[39:50]` | `stock: dto.stock ?? 0`; puede quedar stock sin movimiento |
| Pase | Nombre en MAYUSCULAS, codigo asignado, stock 0 sin movimiento. Upper solo en codigo **no** acredita | |

---

### P-09. OC insumos: gerencia aprueba; recepcion solicitante o jefe

- **Item:** #9. CU-36 a CU-38.
- **Precondicion:** Tabla area/cargo/gerencia de Fran. Si **no** llego (#16), esta prueba = **BLOQUEO por dato**. No inventar escala.
- **Entrada:** Con dato: OC insumos existente o borrador. Bandejas `/insumos/aprobaciones` y `/insumos/recepciones` **donde estan**. Jefe de area: Recepcionar si, Aprobar no. Gerencia: Aprobar. Solicitante: Recepcionar. No pagar. No gate de stock por recepcion fisica (sin si de MJ).
- **Limite:** No mover menus. No codear roles magicos.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Aprobar | Gerencia `[43:46]` | Escala cargada; puede incluir jefe de area |
| Recepcionar | Jefe o quien pide `[44:12]` | `insumos:write` sin RBAC fino solicitante/jefe |
| Menu | Bandejas donde estan `[46:19]` | Rutas insumos actuales |
| Pase | Con organigrama real. Superadmin visando **no** acredita. Sin tabla Fran = bloqueo | |

---

### P-10. Bodega especial AlmaWeb: stock negativo; cierre a cero al calzar factura ALM

- **Item:** #10. CU-39, CU-40.
- **Precondicion:** MJ nombra **una** bodega. Si no hay nombre, **BLOQUEO por dato**. No migrar flag a ciegas. Productos "solo salida" sin lista = no se inventan.
- **Entrada:** Con bodega nombrada: movimiento de **salida** sobre stock 0 (documento ya existente o movimiento UI, **sin** factura GoSocket). Libro compras: factura ALM **ya registrada** o carga **manual**; asociar y ver saldo. No asiento de negativo.
- **Limite:** No SQL `UPDATE stock`. No calce automatico.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Negativo | Solo esa bodega `[54:23]` | `applyStockDelta` rechaza `next < 0`; Bodega sin flag |
| Fin de mes | Al calzar factura ALM, camino a cero `[54:51]` | Sin vista de calce |
| Pase | Salida deja negativo y calce manual a cero. Forzar SQL **no** acredita. Sin nombre de bodega = bloqueo | |

---

### P-11. Modales: clic fuera no cierra ni pierde datos

- **Item:** #11. CU-41.
- **Precondicion:** Alta insumo o nota de cobro con datos tipeados (no guardar).
- **Entrada:** Clic en overlay. Repetir en nota de cobro. Cerrar con X/Cancelar si hace falta.
- **Limite:** Inventario de 80 pantallas no se recorre; shell `Modal`/`SlidePanel` cubre el item. No mezclar con PIN (P-12).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Overlay | Clic no cierra ni borra `[57:44]` `[57:35]` | `useBackdropDismiss` llama `onClose` |
| Alcance | Fran: todas las paginas `[01:55:17]`; matriz cita insumos y notas | Mismo `Modal` |
| Pase | Datos siguen ahi. Escape/X **no** sustituyen el overlay | |

---

### P-12. Notas de cobro: PIN 4 digitos y UX de anulacion

- **Item:** #12. CU-51, CU-52.
- **Precondicion:** Nota en BORRADOR (existente o alta **sin** contabilizar). Cadena Compras, no escala nueva.
- **Entrada:** Intentar contabilizar desde borrador (debe bloquear). Enviar a aprobacion. PIN de 3 digitos, luego 4 (`4821` si el caso visa). Anular/rechazar: motivo usuario, sin claves. No pagar.
- **Limite:** PDF asiento = hipotesis Devint, no se pide.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Gate | No contabilizar desde borrador `[01:54:26]` | Back **ya** exige enviar + PIN; atajo admin no acredita |
| PIN | Exactamente 4 `[01:55:28]`; copy claro, no "pesimo servicio" | Toast 4 digitos; mensaje API cruda posible |
| Motivo | No volcar claves `[01:55:12]`; menos banner rojo | `motivoRechazo` en rojo en ficha |
| Pase | 400/UI de gate + PIN 4 + motivo limpio. Contabilizar con admin **no** acredita | |

---

### P-13. Reporteria OC: estado global, columnas, match OC-factura

- **Item:** #13. CU-54 a CU-59. CU-60 = limite.
- **Precondicion:** OC en varios estados ya en BD (incluir rechazada/anulada si existen). Factura proveedor = registro libro **existente** o carga **manual**, vinculada a OC. No emitir. No GoSocket.
- **Entrada:** `/compras/reporte-oc-pendientes` (o titulo nuevo). Filtros. Columnas. Columna factura.
- **Limite:** Fusion de dos informes extra = P-L03 (Excel cliente). No borrar informe recepciones. Mayor con OC = backlog, no falla P-13.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Titulo | Estado de la OC en general `[02:01:50]` | "OC pendientes de recepcion" |
| Columnas | Solicitante, codigo OC, aprobador, CC `[02:02:52]` `[02:04:34]` | Proveedor, nro, estado, fecha, articulo, cantidades |
| Estados | Anulado, rechazado, pendiente, recepcionado, contabilizado parcial/completo `[02:07:19]` | Enfoque saldo recepcion |
| Match | OC con que factura `[02:07:55]`; N OC : 1 factura = mismo folio en filas | Match en libro compras, no en este reporte |
| Pase | Grilla unica. Excel del cliente o segundo informe **no** acredita | |

---

### P-14. OV export: existencias, Comex limpio, bultos editables

- **Item:** #14. CU-42, CU-43, CU-46, CU-47, CU-48.
- **Precondicion:** OV nueva. Producto con stock en alguna bodega. No emitir 110/33.
- **Entrada:** Elegir producto (stock visible). Tipo referencia en OV nueva. Marcar exportacion, llenar Comex, **quitar** exportacion. Editar tipo/cantidad bulto. Ver TC. Ver tipo DTE en UI (110/34, no 33). Cancelar / no emitir.
- **Limite:** NC/ND del mismo tramo fuera de matriz. Catalogo bultos cliente incompleto: combo o texto libre.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Stock | Al elegir producto `[08:37]` | Stock en Emitir, no en selector OV |
| Referencia | OV nueva sin tipo referencia `[01:27:56]` | Campo presente |
| Comex | Al sacar exportacion, bloque no queda `[01:28:15]` | Puede quedar visible / persistido |
| Bultos | Editables `[01:27:40]` | Campos existen; verificar editables |
| TC | Automatico y editable `[01:32:52]` | Reportado raro en sala |
| Tipo DTE | No forzar 33 si eligio exenta/export `[01:44:49]` | `mapTipoDte` 110 en tests; UI/persistencia puede no viajar |
| Pase | Los seis puntos en OV/Emitir **sin** folio. Ver 110 en spec Jest **no** acredita el bug de sala | |

---

### P-15. Activo fijo desde OC aprobada; maestro por parametrizacion

- **Item:** #15. CU-49.
- **Precondicion:** OC tipo ACTIVO_FIJO ya **APROBADA** (o existente). Familias AF en parametrizacion. No depreciar. Demo de grupos no bloquea mirar el dialogo.
- **Entrada:** Maestro AF > alta. Sin OC: debe exigirla. Con OC aprobada: prefill. No auto-crear al visar. Carga inicial solo migracion.
- **Limite:** IPC/depreciacion no se hablaron.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Origen | OC de activo aprobada alimenta ingreso `[01:16:17]` | `ordenCompraId` opcional; alta libre posible |
| Familias | Parametrizacion `[01:14:16]` | `getActivoFijoFamilias` ya |
| Pase | Dialogo exige OC APROBADA. Alta libre **no** acredita | |

---

### P-16. Carga maestros reales y usuarios (pendiente de dato)

- **Item:** #16. Estado HTML: **Pendiente de dato**. Especificacion: **NO**. CU-61 a CU-63.
- **Corrida:** **BLOQUEO por dato.** No se ejecuta. No se marca pase porque el seed demo "ya tiene usuarios".
- **Que falta:** Excel/tabla maestros; area, cargo, correo, tope `[02:15:44]`. Organigrama 18/11 no se reabre aqui. No borrar BD desde este plan.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Carga | Maestros y usuarios reales de Fran | Seed/demo; alta manual |
| Resultado de esta prueba | **BLOQUEO por dato** | Cualquier seed **no** es pase |

---

### P-17. Facturar desde guia: cantidad fija; solo monto/precio editable

- **Item:** #17. CU-17.
- **Precondicion:** Misma guia de P-02 (existente). Wizard `origen=guia`. No emitir.
- **Entrada:** Paso lineas: intentar cambiar cantidad (debe fallar/readonly). Cambiar precio/monto. Cancelar.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Cantidad | Se respeta el traslado `[50:06]` | Wizard edita cantidad y precio |
| Precio | Unico editable (monto) | Sin modo origen guia |
| Pase | Input cantidad readonly. Volver a tipearlo igual **no** acredita | |

---

### P-18. Varias guias a una factura: referencias en cabecera

- **Item:** #18. CU-13.
- **Precondicion:** Dos o tres guias **existentes**, mismo receptor/moneda, constituyen venta. No emitir.
- **Entrada:** Multi-select emitidas > Facturar lote. Wizard: lista de referencias 52 en **cabecera**. Cancelar.
- **Limite:** Guias parcialmente facturadas y tope SII = hueco; si no hay 2+ guias, bloqueo de dato (no emitir para armarlas).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Asociar | Tres guias, una factura `[17:20]` | Una `referenciaFolio` |
| Donde | Referencias en cabecera, **no** por linea `[02:10:32]` | Sin array `referencias` |
| Pase | N refs en cabecera UI. Glosa de lineas **no** acredita | |

---

### P-19. Consolidar lineas multi-guia

- **Item:** #19. CU-14, CU-15.
- **Precondicion:** Flujo P-18. Guias con mismo material (codigo+nombre) si existen en BD.
- **Entrada:** Paso 2 wizard: tabla consolidada. Caso codigo igual nombre distinto: no merge hasta checkbox + aviso. Cancelar.
- **Limite:** Fuzzy/umbral no. Match fuerte en recepcion contra maestro: se mira si hay recepcion existente, no se dispara GoSocket.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Suma | Mismo material una linea `[02:09:50]` | N bloques repetidos |
| Override | Alerta si no calza codigo/nombre `[02:10:43]` | No hay |
| Pase | Preview consolidada. Sumar en Excel **no** acredita | |

---

### P-20. Libro de guias: columna y filtro tipo de traslado

- **Item:** #20.
- **Precondicion:** Libro guias de P-03 (aunque GUIA siga en ventas, se mira la grilla de guias si existe).
- **Entrada:** Columna y `select` Constituye venta / Traslado no venta. Emitidas y recibidas. Sin pantalla nueva.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| UI | Columna + filtro dinamico `[28:54]` `[29:14]` | Emitidas: sin tipo; recibidas: DTO no siempre en grilla |
| Valores | Constituye venta vs no venta (no inventar interno/externo) | Catalogo SII crudo si aparece |
| Pase | Filtrar deja un subconjunto. Leer XML **no** acredita | |

---

### P-21. Codigo articulo no editable; correlativo familia/subfamilia

- **Item:** #21. CU-29, CU-30.
- **Precondicion:** P-08. Familia/subfamilia con al menos un articulo.
- **Entrada:** Alta: codigo no visible/editable. Post-guardar: toast con codigo. Editar ficha: codigo inmutable. No recalcular al cambiar familia.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Edicion | No editar codigo `[34:21]`; ni verlo al crear `[34:55]` | `UpsertInsumoDto.codigo` obligatorio |
| Herencia | Familia/subfamilia correlativo al maestro `[37:48]` | Sin `ultimoCorrelativo` heredado |
| Pase | Codigo asignado e inmutable. Tipearlo "correcto" **no** acredita | |

---

### P-22. Guia constituye venta: monto simbolico; ajuste al liquidar

- **Item:** #22.
- **Precondicion:** Partir casos: (a) constituye venta; (b) no venta. Wizard GUIA **sin emitir** y wizard factura desde guia **sin emitir**.
- **Entrada:** Caso a: precio default ~1, cantidad exacta; al Facturar, cambiar monto no cantidad (P-17). Caso b: sin Facturar (P-04). No NC. No reeditar guia aceptada (#5).
- **Limite:** Fee / temporada / $1 vs un peso: default 1 CLP basta para el caso a.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Traslado venta | Cantidad exacta, precio simbolico `[22:14]`; ajuste al facturar `[21:50]` | Precios independientes si se digita; sin default 1 |
| No venta | No mezclar bins internos con liquidacion | Sin corte #4 |
| Pase | Default simbolico + precio en factura. NC o SQL **no** acreditan | |

---

### P-23. AlmaWeb: ventas de facturacion desde insumos y movimiento de bodega

- **Item:** #23. Especificacion PARCIAL; **sin pantalla**. Analisis: no modulo nuevo hasta diseno MJ/Agustin.
- **Corrida:** **BLOQUEO por dato** (diseno no cerrado). No se ejecuta como pase.
- **Que se puede mirar sin inventar:** Insumos no tiene "factura de venta". Conservar dos puntos de **guia** (P-03) no equivale a este item.
- **Limite:** Emitir DTE de Ventas **no** acredita "AlmaWeb factura desde insumos".

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Negocio | En agricola la venta sale de movimiento/insumos `[51:03]` | Ventas = OV + Emitir; Insumos = bodega |
| Resultado de esta prueba | **BLOQUEO por dato** (falta wizard/estados con Agustin) | Un DTE 33 desde Ventas **no** es pase |

---

### P-24. Emisor de OC (eslabon de area): sin bandeja Aprobaciones; con seguimiento de estados

- **Item:** #24. Transcripcion `[01:18:13]` Fran: no debe estar en el grupo de **aprobacion** (bandeja / visar), pero si en el de **emision** (solicitar OC y enviarla a la cadena). **No** es quitar la cadena ni aprobar sin PIN.
- **Precondicion:** Organigrama y cargos del area cerrados en #16 (ej. Fran contabilidad / activo fijo). Usuario emisor en el **eslabon inferior** del area, con `compras:write`, **sin** nodo de bandeja Compras.
- **Entrada:** Login emisor (candidato sala: `fca.vasquez@almahuexport.cl` cuando #16 este cargado). Menu Compras: **no** aparece hijo **Aprobaciones** (`/compras/aprobaciones`). **Si** aparecen **Ordenes de compra** y reporte **Estado de OC** (o equivalente) para ver pendientes y estados de todas las OC relevantes. Nueva OC: guardar borrador y **Enviar a aprobacion** con cadena que **no** liste al emisor como aprobador. No PIN en emisor. No usar usuario sin ningun cargo como pase (eso solo muestra el bug `sin_grupo` de hoy).
- **Limite:** No crear entidad "GrupoEmision" en corrida. Escala Cristian / solicitante incorrecto = dato #16, no parche en demo.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Menu | Sin submenú **Aprobaciones** Compras para el emisor | `canAccessBandejaModulo` + `compras:read` pueden mostrar bandeja igual |
| Seguimiento | Ver estados / pendientes fuera de la bandeja (`/compras/ordenes`, `reporte-oc-pendientes`) | Pantallas existen; falta usuario Fran bien ubicado |
| OC | Puede **enviar a aprobacion** estando en organigrama de emision | Si no hay miembro cargo: aviso `sin_grupo` y enviar bloqueado (demo 23/11) |
| Pase | Emisor en escala de area + menu acorde. Usuario QA sin organigrama **no** acredita #24 | |

---

## Limites (no son pase de P-01 a P-24)

### P-L01. Espejo automatico de maestros

- Fuera: MJ acepto duplicar/importar, **no** sync `[03:20]`. No probar job ni trigger cruzado.

### P-L02. Visualizar bodegas de la otra empresa

- Futuro `[04:09]`. No pantalla. No FAIL si no existe.

### P-L03. Fusion de informes OC extra

- Esperan matrices Excel `[02:05:16]`. **BLOQUEO por dato.** No fusionar depto/usuario en corrida.

### P-L04. Emision DTE, CAF, evento GoSocket, SII

- Prohibido. Incluye sync real (P-06 solo UI), guia nueva, factura nueva, 110, 33, 52.

### P-L05. Reapertura de meses / importar comprobantes

- En sala, **no** items de matriz. No cerrar mes. No maqueta Excel de import.

### P-L06. Depreciacion AF, auto-alta al visar OC, gate stock por recepcion fisica OC insumos

- Sin si de MJ / no hablados. No se corren.

### P-L07. NC/ND del tramo export y PDF asiento de nota de cobro

- Fuera de la frase de matriz #14 / hipotesis Devint #12.

### P-L08. Tabla nueva "grupo de emision"

- No esta cerrada. P-24 usa `compras:write` + cadena existente. Organigrama Cristian = dato #16.

---

## Recuento

| Tipo | IDs | Cantidad |
|---|---|---|
| Items de matriz | P-01 a P-24 | **24** |
| BLOQUEO por dato (no pase) | P-16 (NO / pendiente HTML); P-23 (sin pantalla); P-09/P-10/P-24 parcial si falta nombre/organigrama | 2 fijos + condicionales |
| Limites | P-L01 a P-L08 | **8** |
| Precondicion | P-PRE | 1 |

**Ruta de este plan:** `docs/requerimientos/informe-acuerdos-2026-11-23/plan-pruebas.md`
