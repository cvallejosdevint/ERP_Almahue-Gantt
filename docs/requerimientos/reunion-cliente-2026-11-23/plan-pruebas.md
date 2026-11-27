# Plan de pruebas: reunion cliente 2026-11-23 (tarde)

Fecha: 2026-11-23. Casos: [`casos-de-uso.md`](casos-de-uso.md) (CU-01 a CU-63). Encaje as-is: [`plan-integracion.md`](plan-integracion.md).

Este plan **no se ejecuta aqui**. No se implementa codigo. No hay commit. No cerrar ni reabrir mes contable en corrida. No `prisma migrate deploy`. No pagar ni contabilizar **solo para foto**.

Pasa solo la columna **Esperado (sala)**. Un atajo del codigo de hoy no acredita el caso.

Fuente primaria: transcripcion citada en cada CU. Carlos/Sergio = hipotesis. MJ, Fran, Mario, Agustin = voz de sala.

## Choques de paquete (no reabrir en prueba)

| Regla | Efecto en corrida |
|---|---|
| **D4** | Orden de venta **sin** cadena PIN. No restaurar `/comercial/aprobaciones`. Facturar no exige aprobacion comercial. |
| **D11** | Compras arranca en **OC**. Sin menu ni CRUD de cotizaciones. Referencia opcional solo dentro de la OC. |
| **Multiempresa** | Duplicar/exportar-importar entre empresas; **no** sync bidireccional silencioso ni BD compartida. |

## DTE, GoSocket y compras

| Regla | Detalle |
|---|---|
| Emision DTE live / SII / CAF | Prohibido en corrida. |
| GoSocket compras | **No** disparar sync, emision ni evento nuevo. Factura proveedor: registro **ya existente** en libro de compras o **carga manual** de cabecera. |
| GoSocket ventas (guias) | Solo lectura de estado en registros existentes; acuse/recepcion solo si ya hay guia en BD de prueba. **No** emitir guia nueva a sandbox solo para probar. |
| Stub billing local | Si `BILLING_STUB_INLINE=true`, se permite abrir wizard Emitir hasta el paso previo a **Emitir definitivo**, inspeccionar payload en red/UI, y **cancelar** sin folio nuevo. |
| Guardar / Emitir | Si el caso pide contrastar boton **Facturar** o **Emitir**, el contraste es visibilidad y precarga; el clic final que pide folio oficial queda fuera salvo que el plan nombre inspeccion de payload sin envio. |

## Armado comun de corrida

| Regla | Detalle |
|---|---|
| Empresas | **ALMAHUE EXPORT SPA** (emisor export) y contraparte **AlmaWeb / ALM** en local. Cambio de tenant por selector + header `X-Empresa-Id`. |
| Front | `http://localhost:5174` |
| API | `http://localhost:3001/api/v1` |
| Playwright | Plugin Playwright. **No** navegador interno de Cursor. Pagina completa. **No** achicar viewport. |
| PIN | `4821` solo cuando el caso pide visar OC/proforma/nota. |
| Demo login | `admin@almahue.local` / `Admin123!` solo parametrizacion y lectura; no sustituir operadores de sala en cadenas. |
| Periodo sesion | Fijar mes de trabajo acorde al caso (ej. septiembre) antes de entrar al modulo; anotar `periodoCodigo` elegido. |
| Evidencia | Captura o estado en pantalla; sin JWT ni SQL en informe. |
| Stopper | Dato ausente, 403, empresa sin guia de prueba, plantilla cliente pendiente (CU-60, CU-53, CU-61): clasificar **bloqueo**, no FAIL de producto. |

### Como leer cada prueba

| Columna | Significado |
|---|---|
| **Esperado (sala)** | Unica que da **pase**. |
| **Hoy (codigo)** | As-is segun `plan-integracion.md`. |
| **Evidencia** | Pantalla, estado documento, mensaje API (sin secretos). |

---

## Indice

| ID | CU | Resumen |
|---|---|---|
| P-PRE | - | Health API, login, dos empresas, periodo sesion |
| P-01 | CU-01 | Duplicar parametrizacion a otra empresa (accion explicita) |
| P-02 | CU-02 | Alta articulo en A no aparece sola en B |
| P-03 | CU-03 | Consulta bodegas otra empresa (solo lectura / futuro) |
| P-04 | CU-04 | Facturar desde guia emitida (precarga wizard) |
| P-05 | CU-05 | Wizard desde guia = tres pasos OV |
| P-06 | CU-06 | Libro guias: emitidas y recibidas con acciones |
| P-07 | CU-07 | Guias fuera del libro de ventas |
| P-08 | CU-08 | Emision guia en Ventas e Insumos (dos entradas) |
| P-09 | CU-09 | Filtro modulo vs todas en libro guias |
| P-10 | CU-10 | Tipo traslado obligatorio y filtrable |
| P-11 | CU-11 | Facturar solo si constituye venta |
| P-12 | CU-12 | Guia aceptada: anular + nueva, no editar |
| P-13 | CU-13 | Varias guias en una factura (referencias) |
| P-14 | CU-14 | Consolidar lineas al facturar N guias |
| P-15 | CU-15 | Alerta match codigo/nombre al consolidar |
| P-16 | CU-16 | Facturar sin recepcion del receptor |
| P-17 | CU-17 | Cantidad fija; precio editable al facturar |
| P-18 | CU-18 | Marca guia recibida sin asociar |
| P-19 | CU-19 | Sync compras acotado al mes de sesion (UI, sin ejecutar) |
| P-20 | CU-20 | Entrada proveedor: etiqueta bodega destino |
| P-21 | CU-21 | Acuse DTE antes de demas acciones en recibida |
| P-22 | CU-22 | Libro guias por empresa, no por emisor |
| P-23 | CU-23 | Fecha emision respeta mes de sesion |
| P-24 | CU-24 | Fecha digitacion vs emision visibles |
| P-25 | CU-25 | Mes de trabajo consistente al ingresar |
| P-26 | CU-26 | Calendario OV acotado al mes de sesion |
| P-27 | CU-27 | Maestro articulo en mayusculas |
| P-28 | CU-28 | Creador muestra nombre, no correo |
| P-29 | CU-29 | Codigo articulo correlativo por subfamilia |
| P-30 | CU-30 | Correlativo familia/subfamilia alineado |
| P-31 | CU-31 | Alta articulo sin mover stock |
| P-32 | CU-32 | Al recepcionar guia, pregunta incluye stock |
| P-33 | CU-33 | Trazabilidad guias por articulo |
| P-34 | CU-34 | Seccion bodegas maestro solo informativa |
| P-35 | CU-35 | Consumo sin guia permitido (excepcion) |
| P-36 | CU-36 | OC insumos: gerencia aprueba; jefe recepciona |
| P-37 | CU-37 | Escalas distintas por modulo |
| P-38 | CU-38 | Menu aprobaciones/recepciones sin mover |
| P-39 | CU-39 | Bodega AlmaWeb: negativo controlado |
| P-40 | CU-40 | Traslado ficticio con respaldo guia |
| P-41 | CU-41 | Modal insumo: clic fuera no descarta |
| P-42 | CU-42 | OV nueva sin tipo referencia obligatorio |
| P-43 | CU-43 | Quitar exportacion limpia Comex |
| P-44 | CU-44 | NC/ND: documento existente o manual |
| P-45 | CU-45 | NC propia: heredar; editar solo monto |
| P-46 | CU-46 | Exportacion: TC y CLP/USD en lineas |
| P-47 | CU-47 | Tipo DTE = seleccion usuario (no forzar 33) |
| P-48 | CU-48 | Stock visible al armar linea OV/guia |
| P-49 | CU-49 | Activo fijo desde parametrizacion y OC activo |
| P-50 | CU-50 | Reapertura meses (solo lectura UI) |
| P-51 | CU-51 | Nota de cobro: contabilizar tras aprobacion |
| P-52 | CU-52 | Anulacion: motivo y PIN 4 digitos UX |
| P-53 | CU-53 | Importar comprobantes: maqueta sin promesa |
| P-54 | CU-54 | Reporte OC: titulo y todos los estados |
| P-55 | CU-55 | Filtros reporte OC operacion diaria |
| P-56 | CU-56 | Reporte match OC-factura |
| P-57 | CU-57 | Mayor con referencia OC |
| P-58 | CU-58 | Varias OC insumos a una factura (vista) |
| P-59 | CU-59 | Quitar informe redundante recepciones |
| P-60 | CU-60 | Fusion informes: backlog pendiente entrega |
| P-61 | CU-61 | Carga maestros datos reales (checklist) |
| P-62 | CU-62 | Usuarios reales organigrama (checklist) |
| P-63 | CU-63 | Escenario QA cruzado dos equipos (checklist) |

**Cantidad de pruebas de caso:** 63 (P-01 a P-63). P-PRE es precondicion de ambiente.

---

## P-PRE. Precondiciones de ambiente

- Entrada: `GET /api/v1/health` (o equivalente) con `db=ok`. Login en ambas empresas. Abrir selector de periodo y fijar mes acordado (ej. `2026-09`).
- Limite: si API o front no levantan, todas las pruebas = **bloqueo de ambiente**.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Health | Stack local usable para demo multimodulo | Depende del entorno del ejecutor |
| Tenant | Datos aislados por `empresaId` | Filtro tenant en servicios |
| Periodo | Mes de trabajo visible y coherente en shell | `PeriodoSetupModal` / `appSettings` |

---

## Multiempresa y parametrizacion

### P-01. Duplicar parametrizacion hacia la otra empresa

- **CU:** CU-01.
- **Precondicion:** Usuario con permiso admin en EXPORT. Contraparte ALM accesible.
- **Entrada:** En parametrizacion (articulo, CC o cliente), buscar accion **Duplicar** o flujo exportar/importar hacia la otra empresa. Ejecutar copia de un maestro de prueba (codigo unico `QA-DUP-01`).
- **Limite:** No probar sync en tiempo real ni escritura cruzada sin accion explicita.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Accion | Boton o flujo explicito copia maestro a contraparte | No hay duplicar cross-tenant |
| Riesgo | Sin propagacion silenciosa bidireccional | Solo alta manual por empresa |

### P-02. Articulos no se replican solos

- **CU:** CU-02.
- **Precondicion:** Empresa A activa.
- **Entrada:** Crear insumo `QA-AISL-02` solo en EXPORT. Cambiar a ALM y listar maestro articulos (mismo codigo si aplica busqueda).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| ALM | No aparece el articulo nuevo de EXPORT | Aislamiento por `empresaId` (salvo demo mal configurada) |
| Copia | Solo via CU-01 | Sin replica automatica en servicio |

### P-03. Consultar bodegas de la otra empresa (futuro)

- **CU:** CU-03.
- **Entrada:** Buscar en UI consulta cross-empresa de bodegas (solo lectura).
- **Limite:** Movimientos y stock siguen en su tenant; no mezclar deltas.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Vista | Opcion futura de ver bodegas contraparte sin mover stock | Sin lectura cross-empresa |
| Stock | Sin mezcla de existencias | Solo `getBodegas` del tenant activo |

---

## Guias y facturacion interempresa

### P-04. Facturar DTE desde guia emitida

- **CU:** CU-04.
- **Precondicion:** Guia DTE **ya emitida** en EXPORT (fixture o historico local), tipo constituye venta, sin factura asociada.
- **Entrada:** Libro de guias emitidas > accion **Facturar**. Abrir wizard; **no** confirmar emision definitiva (limite stub).
- **Limite:** Sin cadena OV obligatoria (D4).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Accion | **Facturar** visible en emitidas | Sin boton en `GuiasDespachoPage` |
| Wizard | Mismo asistente Emitir con datos precargados | Factura acoplada a OV confirmada |

### P-05. Wizard desde guia = tres pasos OV

- **CU:** CU-05.
- **Entrada:** Desde P-04 (o deep link si existe), recorrer pasos 1-3 del wizard sin emitir.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| UX | Tres pasos identicos a OV; lineas/receptor/fechas heredados | Wizard compartido sin ruta `guiaId` |
| Edicion | Campos editables salvo reglas de cantidad (ver P-17) | Sin precarga desde guia |

### P-06. Libro guias: emitidas y recibidas

- **CU:** CU-06.
- **Entrada:** En EXPORT, libro guias Ventas (emitidas). En ALM, guias recibidas Insumos. Ver pestañas/vistas y acciones (PDF, estado, facturar).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Simetria | Dos listas claras; emitidas con facturar/PDF/estado | Asimetria Ventas vs Insumos |
| Emisor | Ve sus emitidas operables | Proyeccion consulta sin facturar |

### P-07. Guias fuera del libro de ventas

- **CU:** CU-07.
- **Entrada:** Libro de ventas > filtrar periodo con guias conocidas en BD.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Libro ventas | Solo FACTURA/NC/ND (y tipos venta DTE acordados); sin GUIA | `TIPOS_LIBRO_VENTAS_DTE` incluye GUIA |
| Accion | Guias no ofrecen contabilizar en libro ventas | GUIA con acciones de contabilizar |

### P-08. Emision guia en Ventas e Insumos

- **CU:** CU-08.
- **Entrada:** Abrir flujo emision guia en Ventas > Emitir (tipo GUIA). Abrir flujo guia en Insumos (salida/traslado con DTE 52 segun pantalla). **No** emitir folio nuevo si no hay fixture; contrastar formularios.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Puntos | Dos mundos UI claros; misma entidad guia en backend | Ventas Emitir vs insumos devolucion/packing |
| Origen | No un solo formulario mezclado | Parcialmente separado |

### P-09. Filtro modulo vs todas en libro guias

- **CU:** CU-09.
- **Entrada:** Insumos > guias (default modulo). Ventas > libro guias con toggle **todas**.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Insumos | Default solo modulo abastecimiento | Solo pantalla recibidas |
| Ventas | Vista consolidada + checkbox todas | Sin toggle origen modulo |

### P-10. Tipo de traslado obligatorio y filtrable

- **CU:** CU-10.
- **Entrada:** Formulario emision guia (Ventas o Insumos). Intentar guardar sin tipo. En libro, filtrar columna tipo traslado.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Emision | Campo obligatorio constituye venta / no venta | Campo incompleto en emision Ventas |
| Libro | Columna y filtro visibles | Parcial en manual/sync recibidas |

### P-11. Facturar solo si constituye venta

- **CU:** CU-11.
- **Precondicion:** Una guia emitida **no venta** y una **constituye venta** en BD de prueba.
- **Entrada:** Comparar acciones por fila en emitidas.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| No venta | Sin **Facturar** | Sin accion condicionada |
| Venta | **Facturar** presente | N/A hasta CU-04 |

### P-12. Guia aceptada: anular y reemitir

- **CU:** CU-12.
- **Precondicion:** Guia recibida en estado aceptado (fixture).
- **Entrada:** Intentar editar cantidades/precio. Buscar flujo anular + nueva guia con folio nuevo.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Edicion | Bloqueada post-aceptacion | Reglas parciales |
| Correccion | Anular + emitir nueva guia | Sin flujo UI unificado |

### P-13. Varias guias en una factura

- **CU:** CU-13.
- **Entrada:** Desde facturar desde guia, seleccionar 2+ guias elegibles mismo receptor (wizard hasta precarga). Cancelar antes de emitir.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Seleccion | Multi-select de guias | Sin multi-guia |
| DTE | Referencias multiples en cabecera | Una referencia tipica NC/ND |

### P-14. Consolidar lineas al facturar N guias

- **CU:** CU-14.
- **Precondicion:** Dos guias con misma linea articulo (cantidades distintas) en fixture.
- **Entrada:** Precarga factura desde ambas; revisar detalle sin emitir.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Lineas | Una linea por material con cantidades sumadas | Lineas repetidas por guia |
| Totales | Coherentes con suma | Sin merge automatico |

### P-15. Match codigo y nombre al consolidar

- **CU:** CU-15.
- **Precondicion:** Guia foranea con descripcion desalineada al maestro (fixture).
- **Entrada:** Facturar multi-guia; observar alertas.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Validacion | Alerta si codigo/nombre no calzan; fusion manual | Sin alerta formal en facturacion |
| Recepcion | Alineacion al maestro en recepcion | Validaciones parciales |

### P-16. Facturar sin recepcion del receptor

- **CU:** CU-16.
- **Precondicion:** Guia emitida en EXPORT, **sin** acuse/recepcion en ALM.
- **Entrada:** Intentar **Facturar** desde emisor.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Gate | Facturacion permitida; recepcion opcional o advertencia | No se puede facturar desde guia (hueco principal) |
| Bloqueo | No bloqueo indefinido por falta de acuse receptor | N/A |

### P-17. Cantidad heredada; precio editable

- **CU:** CU-17.
- **Entrada:** Wizard factura desde guia: intentar subir cantidad y cambiar precio unitario (sin emitir).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Cantidad | Bloqueada o validada contra guia | Sin regla desde guia |
| Precio | Editable para liquidacion | Precios editables en emision generica |

### P-18. Marca guia recibida sin asociar

- **CU:** CU-18.
- **Entrada:** Libro guias recibidas ALM: filas sin entrada bodega ni factura compra vinculada.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Indicador | Marca **sin asociar** visible | Sin indicador |
| Operacion | Facilita priorizar acuse/entrada | Estados sin marca dedicada |

### P-19. Sync compras acotado al mes de sesion

- **CU:** CU-19.
- **Entrada:** Sesion en septiembre. Abrir modal **Sincronizar** libro compras. **No** ejecutar sync.
- **Limite:** No llamar GoSocket.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Rango default | Mes de sesion (septiembre), no historial completo | `rangoSyncPeriodo` acota si hay periodo |
| Ventas | Misma regla en sync ventas si existe | Revisar paridad comercial |

### P-20. Entrada proveedor: bodega destino

- **CU:** CU-20.
- **Entrada:** Flujo recepcion guia / movimiento `ENTRADA_PROVEEDOR`: leer etiquetas y validacion del combo bodega.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Etiqueta | **Bodega destino** (mercaderia ingresa aqui) | Puede decir origen en alguna pantalla |
| Validacion | Obligatorio destino correcto | Logica parcial |

### P-21. Acuse DTE antes de demas acciones

- **CU:** CU-21.
- **Precondicion:** Guia recibida sin acuse SII.
- **Entrada:** Intentar recepcion bodega u otras acciones antes de acuse.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Secuencia | Acuse primero; resto segun estado legal | `MSG_GUIA_SIN_ACUSE` en backend |
| UI | Botones secundarios deshabilitados hasta acuse | UI puede mostrar acciones antes |

### P-22. Libro guias transversal en empresa

- **CU:** CU-22.
- **Entrada:** Usuario A emite guia (fixture). Usuario B misma empresa abre libro guias.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Visibilidad | B ve guia de A | Filtro `creadoPorId` en libro ventas |
| Alcance | Por empresa, no por emisor | Usuario normal solo propios |

---

## Fechas, sesion de trabajo y DTE

### P-23. Fecha emision respeta mes de sesion

- **CU:** CU-23.
- **Precondicion:** Periodo sesion septiembre. OV o guia con fecha septiembre en formulario.
- **Entrada:** Hasta preview emision / PDF borrador; **no** folio SII live.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Fecha DTE | Septiembre en payload/PDF coherente con sesion | Puede tomar fecha servidor "hoy" |
| Listados | Misma fecha en grillas | Desalineacion posible |

### P-24. Fecha digitacion vs emision visibles

- **CU:** CU-24.
- **Entrada:** Documento con fechas distintas (fixture o OV guardada ayer con fecha periodo anterior).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| UI | Ambas fechas visibles en detalle/historial | Una sola fecha en muchas pantallas |
| Auditoria | Digitacion vs emision distinguibles | `createdAt` no expuesto |

### P-25. Mes de trabajo consistente al ingresar

- **CU:** CU-25.
- **Entrada:** Login usuario nuevo o limpiar `localStorage` periodo. Segundo login misma empresa.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Prompt | Siempre pregunta o regla fija por usuario-empresa | `readPeriodoPrompted` puede saltar |
| Cambio empresa | Repite fijacion periodo | Modal al cambiar empresa existe |

### P-26. Calendario OV acotado al mes de sesion

- **CU:** CU-26.
- **Precondicion:** Sesion septiembre.
- **Entrada:** Orden de venta > fechas emision/vencimiento: intentar elegir octubre.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Picker | Acotado a septiembre o advertencia fuerte | Date picker permite otros meses |
| Mensaje | Indicar cambiar sesion si otro mes | `AvisoFechaPeriodo` parcial |

---

## Modulo Insumos

### P-27. Maestro articulo en mayusculas

- **CU:** CU-27.
- **Entrada:** Alta insumo con nombre mixto `qa Mixto 27`. Guardar y reabrir.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Nombre | Guardado en MAYUSCULAS (campos acordados) | Sin normalizacion |
| Parametros | Rubros/familia igual convencion | Mezcla case |

### P-28. Creador muestra nombre, no correo

- **CU:** CU-28.
- **Entrada:** Listado insumos y detalle: columna creador. Comparar con otro modulo si difiere.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Display | Nombre usuario uniforme | Mezcla email/nombre |
| Fallback | Correo solo sin nombre | Variable por modulo |

### P-29. Codigo correlativo por subfamilia

- **CU:** CU-29.
- **Entrada:** Alta articulo: elegir subfamilia; observar campo codigo al abrir formulario.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Codigo | Propuesto automatico; no editable en creacion | Usuario digita `codigo` manual |
| Unicidad | Siguiente correlativo subfamilia | Sin `allocate` por subfamilia |

### P-30. Correlativo familia/subfamilia alineado

- **CU:** CU-30.
- **Entrada:** Parametrizacion familias + alta articulo en misma rama.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Alineacion | Numeracion familia/subfamilia coherente con articulo | Codigos familia manuales |
| Herencia | Subfamilia arrastra regla al articulo | Desacoplado |

### P-31. Alta articulo sin mover stock

- **CU:** CU-31.
- **Entrada:** Crear articulo nuevo sin guia. Consultar stock bodega antes y despues.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Stock | Sin delta en existencias | `createInsumo` puede aceptar `dto.stock` |
| Ingreso | Solo por guia/movimiento | Alta con stock inicial posible |

### P-32. Al recepcionar guia, pregunta incluye stock

- **CU:** CU-32.
- **Entrada:** Aceptar guia recibida en insumos (fixture sin entrada previa).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Dialogo | Pregunta incluye/no incluye existencias | Confirmacion directa a movimiento |
| Stock | Respuesta determina materializacion | Sin pregunta explicita |

### P-33. Trazabilidad guias por articulo

- **CU:** CU-33.
- **Entrada:** Ficha articulo o reporte trazabilidad: articulo con guias en historico.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Listado | Guias y movimientos vinculados | Sin reporte consolidado en ficha |
| Busqueda | Por pallet/caja ejemplo sala | Auditoria parcial |

### P-34. Seccion bodegas maestro solo informativa

- **CU:** CU-34.
- **Entrada:** Ficha articulo seccion bodegas: editar texto; verificar stock operativo en movimientos.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Impacto | No mueve stock ni listados operativos | Panel puede confundirse con stock real |
| Uso | Solo jefe de area | `InsumoStockDistribucionPanel` |

### P-35. Consumo sin guia permitido

- **CU:** CU-35.
- **Entrada:** Movimiento consumo/receta/manual en insumos sin guia asociada (fixture o borrador).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Excepcion | Salida consumo packing permitida | `createMovimiento` lo permite |
| Comercial | Traslados comerciales con guia | Reglas DTE en salidas comerciales |

### P-36. OC insumos: gerencia aprueba; jefe recepciona

- **CU:** CU-36.
- **Entrada:** OC tipo INSUMOS > enviar aprobacion (si hay escala). Usuario jefe area intenta aprobar vs gerencia. Usuario bodega recepciona.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Aprobacion | Gerencia en cadena; no jefe area | Roles segun seed puede no separar |
| Recepcion | Jefe o solicitante recepciona sin aprobar | Recepciones OC genericas |

### P-37. Escalas distintas por modulo

- **CU:** CU-37.
- **Entrada:** Admin escalas: comparar grupo Compras vs Insumos en misma empresa.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Separacion | Escalas no compartidas donde areas difieren | Motor soporta `modulo`; admin puede compartir |
| OC | Cadena Compras distinta de Insumos | `moduloCadenaDeTipo` |

### P-38. Menu aprobaciones sin mover

- **CU:** CU-38.
- **Entrada:** Sidebar: ubicacion bandejas aprobacion y recepcion vs submenu Insumos.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Ubicacion | Global compras/aprobaciones; no bajo insumos | Ya fuera de submenu insumos |
| Visibilidad | Por permiso/ticket | `Sidebar.tsx` actual |

### P-39. Bodega AlmaWeb: negativo controlado

- **CU:** CU-39.
- **Entrada:** Parametrizar bodega especial AlmaWeb. Salida producto caja sin stock previo; ver control preexistencia.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Negativo | Solo productos/bodega flag permiten | `applyStockDelta` rechaza negativo |
| Cierre | Cuadre fin de mes a cero con factura ALM | Sin flag bodega especial |

### P-40. Traslado ficticio con guia

- **CU:** CU-40.
- **Entrada:** Movimiento entre bodega ficticia y real (o interempresa) segun fixture.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Respaldo | Guia despacho preferida en traslado | Trazabilidad parcial por tipo |
| Vinculo | Movimiento referencia guia | No siempre enlazado |

### P-41. Modal insumo: clic fuera no descarta

- **CU:** CU-41.
- **Entrada:** Abrir modal ingreso insumo, completar campos, clic en overlay fuera del modal.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Overlay | No cierra; datos conservados | `useBackdropDismiss` cierra y pierde |
| Cierre | Solo X / Cancelar / Guardar | Clic afuera descarta |

---

## Ventas, Emitir DTE, exportacion

### P-42. OV nueva sin tipo referencia obligatorio

- **CU:** CU-42.
- **Entrada:** Nueva Orden de venta: campos referencia DTE.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Referencia | Oculto o deshabilitado en OV inicial | Visible en wizard |
| Validacion | No exige tipo referencia al crear | Puede validar referencia |

### P-43. Quitar exportacion limpia Comex

- **CU:** CU-43.
- **Entrada:** OV con tipo exportacion y bloque Comex visible. Cambiar a venta nacional.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Comex | Campos Comex ocultos y valores limpiados | Campos huerfanos visibles |
| Estado | Sin datos COMEX residuales | `indicadorVenta` parcial |

### P-44. NC/ND: documento existente o manual

- **CU:** CU-44.
- **Entrada:** Emitir NC: selector factura del sistema. Modo referencia manual (sin doc en GoSocket).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Selector | Lista documentos + opcion manual acotada | `nc-nd-referencia.util` parcial |
| ND | Puede referir NC segun regla | Modo manual incompleto |

### P-45. NC propia: heredar; editar solo monto

- **CU:** CU-45.
- **Entrada:** NC desde factura propia emitida (fixture). Intentar cambiar descripcion linea vs monto.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Herencia | Lineas completas de origen | Precarga existe |
| Edicion | Solo monto/cantidad ajustada | Edicion lineas mas amplia |

### P-46. Factura exportacion: TC y CLP/USD

- **CU:** CU-46.
- **Entrada:** OV exportacion: TC del dia, precio USD, ver totales CLP en lineas (sin emitir).

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Calculo | CLP y USD coherentes con TC editable | Fallos reportados en sala |
| Maestro | TC desde maestro del dia | TC incorrecto posible |

### P-47. Tipo DTE respeta seleccion

- **CU:** CU-47.
- **Entrada:** Emitir factura exenta/exportacion: inspeccionar tipo DTE en preview/red antes de enviar; **cancelar**.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Payload | Tipo distinto de 33 afecta si usuario eligio exenta/exportacion | Bug: forzaba 33 |
| Mapeo | `mapTipoDte` = seleccion UI | `indicadorVenta` mal mapeado |

### P-48. Stock visible al armar linea

- **CU:** CU-48.
- **Entrada:** OV o guia ventas: al seleccionar producto en linea, ver cantidad por bodega.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Indicador | Stock disponible en selector | Solo validacion al confirmar |
| Bodega | Por bodega elegida | Mensaje tardio |

---

## Compras, activos fijos, notas de cobro

### P-49. Activo fijo desde parametrizacion y OC activo

- **CU:** CU-49.
- **Entrada:** Intentar alta libre activo. Flujo OC tipo `ACTIVO_FIJO` aprobada > recepcion.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Alta | Sin activo sin compra aprobada | Flujo parcial AF |
| Origen | Parametrizacion + OC activo | `ActivoFijoPages` |

### P-50. Reapertura meses contables (solo lectura)

- **CU:** CU-50.
- **Entrada:** Admin periodos / cierre: localizar UI reapertura. **No** ejecutar reapertura.
- **Limite:** No cerrar mes.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Funcion | Apertura controlada periodos cerrados | En desarrollo / paquetes previos |
| Permiso | Reglas acordadas contabilidad | DTO reversa con motivo existe |

### P-51. Nota de cobro: contabilizar tras aprobacion

- **CU:** CU-51.
- **Entrada:** Nota de cobro en borrador: intentar contabilizar sin aprobacion.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Gate | Bloqueo hasta aprobacion multimodulo | `contabilizarNotaCobro` solo exige `BORRADOR` |
| Estado | Mensaje claro | Sin cadena previa |

### P-52. Anulacion: motivo y PIN 4 digitos

- **CU:** CU-52.
- **Entrada:** Modal anulacion nota de cobro: campo motivo, PIN.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Motivo | Texto; sin credenciales en campo | UI sensible reportada |
| PIN | 4 digitos, mensaje claro | Validacion confusa |
| Banner | Sin mensaje rojo superior feo | UX actual mejorable |

### P-53. Importar comprobantes: maqueta sin promesa

- **CU:** CU-53.
- **Entrada:** Pantalla importar comprobantes compras.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Promesa | UI preparada; automatizacion pendiente plantilla Fran | Maqueta sin formato cliente |
| Ayuda | No texto que prometa import listo | Pantalla puede existir |

---

## Reporteria compras

### P-54. Reporte OC: titulo y todos los estados

- **CU:** CU-54.
- **Entrada:** Reporteria compras > informe ordenes de compra.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Titulo | Refleja estado global OC, no solo pendientes recepcion | `oc-pend-recep` |
| Filas | Anulado, rechazado, pendiente, recepcionado, contabilizado parcial/total | Subconjunto |

### P-55. Filtros reporte OC

- **CU:** CU-55.
- **Entrada:** Mismo informe: toolbar columnas y filtros.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Columnas | Solicitante, aprobador, centro, codigo OC | Faltan columnas |
| Filtros | Proveedor, estado, solicitante | Filtros parciales |

### P-56. Reporte match OC-factura

- **CU:** CU-56.
- **Precondicion:** OC contabilizada con factura en libro (registro existente, sin sync nuevo).
- **Entrada:** Informe cruce OC-factura.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Vista | Una pantalla muestra factura(s) de la OC | Dos informes separados |
| Contabilizada | Visible el par OC-factura | `vincular-oc` en libro |

### P-57. Mayor con referencia OC

- **CU:** CU-57.
- **Precondicion:** Asiento originado en compras con OC conocida (fixture).
- **Entrada:** Libro mayor / reporte: linea del asiento.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Columna | Numero o enlace OC origen | Solo comprobante |
| Trazabilidad | Sin export Excel extra para OC | Linea sin OC |

### P-58. Varias OC insumos a una factura

- **CU:** CU-58.
- **Precondicion:** Factura proveedor manual o existente vinculada a N OC insumos (fixture o datos demo).
- **Entrada:** Vista compras/insumos relacion N:1.
- **Limite:** No emitir factura nueva a GoSocket.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Relacion | N OC visibles en una factura | N:1 no en reportes unificados |
| Match | Coherente con CU-56 | Vinculo parcial |

### P-59. Quitar informe redundante recepciones

- **CU:** CU-59.
- **Entrada:** Submenu reporteria compras: contar informes recepcion duplicados.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Menu | Sin pantalla recepciones duplicada sin valor | Entrada redundante |
| Reemplazo | Informes fusionados CU-54 a CU-58 | Duplicado activo |

### P-60. Fusion informes por modulo (backlog)

- **CU:** CU-60.
- **Entrada:** Verificar documentacion/backlog y ausencia de informes prometidos sin matrices cliente.
- **Stopper:** **Pendiente de entrega** archivos MJ/Fran.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Estado | Backlog explicito; no release sin plantillas | Matrices pendientes |
| Modulos | Compras/ventas primero | Reporteria basica |

---

## Operacion, datos y QA cruzado

### P-61. Carga maestros datos reales

- **CU:** CU-61.
- **Entrada:** Checklist proceso carga masiva post-correcciones longitud/caracteres (dormex, etc.). **No** cargar produccion sin acuerdo.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Proceso | Acordado tras fixes; BD prueba depurada salvo usuarios | Carga no cerrada |
| Validacion | Errores longitud visibles al importar | Modo demo fixtures |

### P-62. Usuarios reales organigrama

- **CU:** CU-62.
- **Entrada:** Admin usuarios: contrastar con tabla area/cargo/correo que enviara Fran.
- **Stopper:** Si tabla no entregada, **bloqueo** informativo.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Cuentas | Usuarios reales por rol, no dos cuentas compartidas | QA con cuentas demo |
| Campos | Area, cargo, tope segun organigrama | `UsuariosPage` generico |

### P-63. Escenario QA cruzado dos equipos

- **CU:** CU-63.
- **Entrada:** Revisar que el plan documente escenario emisor EXPORT / receptor ALM con OC, guia y recepcion en paralelo (usuarios distintos). No ejecutar cronograma aqui.

| | Esperado (sala) | Hoy (codigo) |
|---|---|---|
| Escenario | Acordado para proxima reunion; roles Fran + contraparte | Multiempresa local sin guia QA escrita |
| Datos | Articulos reales cuando CU-61 listo | Fixtures demo |

---

## Resumen de entrega

| Concepto | Valor |
|---|---|
| **Ruta** | `docs/requerimientos/reunion-cliente-2026-11-23/plan-pruebas.md` |
| **Pruebas de caso** | **63** (P-01 a P-63) |
| **Precondicion** | P-PRE (ambiente) |
| **Casos cubiertos** | CU-01 a CU-63 (1:1) |