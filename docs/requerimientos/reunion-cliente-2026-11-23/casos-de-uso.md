# Casos de uso: reunion cliente 2026-11-23 (tarde)

Fecha de lectura: 2026-11-23. Empresa de lectura: ALMAHUE EXPORT SPA y contraparte AlmaWeb / ALM (local). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`.

**No se implementa codigo en este paso.** No hay commit, no se emite DTE, no se paga, no se cierra mes y no se corre `prisma migrate deploy`.

Fuente primaria: `docs/reuniones/transcripciones/transcripcion-2026-11-23-reunion.md`. Minutas: solo indice. Carlos y Sergio = hipotesis; entra un caso si lo dice el cliente (Maria Jesus / MJ, Francisca / Fran, Lupe, Mario, Agustin) o el cliente confirma la frase.

Sala: MJ y Fran en la mayor parte de la sesion; Mario en cierre (notas de cobro, UX PIN); Agustin citado en negocio interempresa AlmaWeb. Equipo Devint conduce la demo; lo que no confirma el cliente no se lista como caso.

## Otras transcripciones consultadas

| Archivo | Uso en este paquete |
|---|---|
| `transcripcion-2026-11-20-reunion.md` | Contexto aprobaciones multimodulo; no se duplica ese paquete. |
| `transcripcion-2026-11-18-reunion.md` | Organigrama y escalas; referencia, no requisito nuevo de esta sala. |
| `transcripcion-2026-11-10-reunion.md` | OC/recepcion por area; alinea con CU de insumos/compras aqui. |
| `transcripcion-2026-08-20-tarde-lupe-mario.md` | As-is compras; no contradice guias como documento puente entre empresas. |
| Reu1-Reu3 | As-is Agrosoft; no se reabren cotizacion u OV con cadena. |
| Reu5 | No cuenta (sin cliente). |

Transcripciones no usadas como requisito nuevo de este paquete: internas solo Carlos/Sergio; Reu4 si choca con Reu6 (gana Reu6).

## Veredictos de choque (sala 23/11)

- **D4:** no restaurar cadena de aprobacion en Orden de venta. Facturar puede salir de guia u OV confirmada sin PIN comercial.
- **D11:** documento de arranque en Compras sigue siendo la OC; este paquete agrega guias y libro de guias, no cotizacion.
- **Parametrizacion "transversal" en vivo:** el cliente acepta **duplicar / exportar-importar** entre empresas, no bases cruzadas en tiempo real (`[01:10]` a `[03:20]`).

---

## CU-01. Duplicar parametrizacion hacia la otra empresa (no sync cruzado)

- **Quien:** MJ (duda sobre documento de correcciones); Fran confirma opcion practica.
- **Archivo y minuto:** `transcripcion-2026-11-23-reunion.md` `[01:10]` a `[03:20]`.
- **Que pasa:** Crear clientes, centros de costo, articulos en ALM y AlmaWeb por separado es pesado. Cruzar cambios entre BDs independientes es riesgoso. El cliente acepta boton **duplicar** o flujo exportar/importar por maestro, no espejo automatico entre empresas.
- **Documento:** pantallas de parametrizacion (articulo, centro de costo, etc.).
- **Que debe quedar:** accion explicita para copiar maestros a la otra empresa sin compartir BD ni propagacion bidireccional silenciosa.

### CU-02. Articulos creados en una empresa no deben replicarse solos a la otra

- **Quien:** Fran (comportamiento observado en prueba).
- **Archivo y minuto:** `[03:31]` a `[04:03]`.
- **Que pasa:** Hoy parece que un articulo creado en una empresa se refleja en la otra; el cliente espera aislamiento por tenant y solo copia voluntaria (CU-01).
- **Documento:** maestro de articulos / insumos.
- **Que debe quedar:** alta por `empresaId`; sin replica cruzada salvo duplicar.

### CU-03. Consultar bodegas de la otra empresa (futuro, sin cruce de stock)

- **Quien:** voz cliente + confirmacion Fran en discusion de parametrizacion.
- **Archivo y minuto:** `[04:09]` a `[04:29]`.
- **Que pasa:** Interesa visualizar bodegas de la contraparte para coordinacion; sin mezclar movimientos ni stock.
- **Documento:** consulta de bodegas (solo lectura o enlace).
- **Que debe quedar:** visibilidad opcional cross-empresa; movimientos siguen en su tenant.

---

## Guias de despacho y facturacion interempresa

### CU-04. Facturar DTE tomando una guia de despacho emitida (sin cadena OV-guia-factura)

- **Quien:** Fran.
- **Archivo y minuto:** `[05:08]` a `[05:33]`, `[12:17]` a `[12:51]`, `[15:00]` a `[15:26]`, `[58:03]` a `[58:14]`.
- **Que pasa:** Tras emitir guia desde ALM y recepcionarla en AlmaWeb, al emitir factura no aparece la guia como referencia ni origen de datos. El cliente no quiere obligar OV referenciada a guia y luego factura referenciada a OV.
- **Documento:** guia de despacho emitida; factura de venta (DTE).
- **Que debe quedar:** desde listado de guias emitidas, accion **Facturar** que abre el mismo asistente de emision con datos precargados.

### CU-05. Asistente de facturacion desde guia igual al de Orden de venta (pasos siguientes, editable)

- **Quien:** Fran.
- **Archivo y minuto:** `[15:08]` a `[15:16]`, `[49:49]` a `[50:06]`.
- **Que pasa:** Al facturar desde guia, el flujo debe ser el visualizador de tres pasos ya usado en ventas, con campos editables salvo reglas de cantidad (CU-32).
- **Documento:** wizard Emitir DTE / factura desde guia.
- **Que debe quedar:** misma UX que OV; herencia de lineas, fechas y receptor; montos editables donde corresponda.

### CU-06. Libro de guias: pestañas o vistas recibidas y emitidas

- **Quien:** Fran; MJ confirma separacion.
- **Archivo y minuto:** `[17:46]` a `[19:22]`, `[20:23]` a `[25:37]`, `[45:15]` a `[45:24]`.
- **Que pasa:** En una empresa solo se ven guias recibidas; en la emisora las emitidas no aparecen en el mismo libro o no permiten facturar. Falta simetria recibidas / emitidas como en GoSocket.
- **Documento:** Libro de guias (Ventas e Insumos segun modulo).
- **Que debe quedar:** dos listas claras; en emisor, emitidas con acciones (facturar, ver PDF, estado).

### CU-07. Sacar guias de despacho del Libro de ventas (solo facturas de venta ahi)

- **Quien:** Fran.
- **Archivo y minuto:** `[20:06]` a `[20:23]`.
- **Que pasa:** Hoy las guias mezclan con facturas en libro de ventas y ofrecen contabilizar en lugar de facturar.
- **Documento:** Libro de ventas vs Libro de guias.
- **Que debe quedar:** libro de ventas = FACTURA/NC/ND/etc.; guias solo en libro de guias.

### CU-08. Emitir guias desde Ventas y desde Insumos (mundos aparte)

- **Quien:** MJ.
- **Archivo y minuto:** `[17:51]` a `[18:14]`, `[21:27]` a `[23:18]`.
- **Que pasa:** Exportadora emite guia desde ventas; agricola/abastecimiento desde movimiento de bodega/insumos. No mezclar origenes en un solo formulario confuso.
- **Documento:** emision guia en modulo Ventas; emision guia en modulo Insumos.
- **Que debe quedar:** dos puntos de emision; misma entidad guia en backend; filtros por modulo en listado.

### CU-09. En Insumos listar solo guias del modulo; en Ventas ver libro completo de guias

- **Quien:** MJ; Fran confirma checkbox tipo "todos".
- **Archivo y minuto:** `[24:09]` a `[25:10]`.
- **Que pasa:** Abastecimiento necesita ver salidas/entradas del modulo; contabilidad/ventas necesita ver todas las guias de la empresa para facturar y controlar.
- **Documento:** Libro de guias con filtro "solo este modulo" / "todas".
- **Que debe quedar:** default por modulo en Insumos; en Ventas vista consolidada con toggle.

### CU-10. Tipo de traslado en guia: constituye venta vs traslado no venta

- **Quien:** MJ; Fran valida columna y filtro.
- **Archivo y minuto:** `[26:20]` a `[29:02]`, `[28:16]` a `[28:43]`.
- **Que pasa:** Traslados internos (bins, totes) usan guia a precio simbolico; liquidacion comercial viene despues. Debe distinguirse de guia que constituye venta.
- **Documento:** formulario guia + columna en libro de guias (dato interno, no necesariamente en XML impreso).
- **Que debe quedar:** campo **tipo de traslado** obligatorio al emitir; visible y filtrable en libro.

### CU-11. Solo guias "constituye venta" muestran accion Facturar

- **Quien:** MJ.
- **Archivo y minuto:** `[30:02]` a `[30:18]`.
- **Que pasa:** Traslado no venta no debe ofrecer facturacion.
- **Documento:** acciones por fila en libro de guias emitidas.
- **Que debe quedar:** `Facturar` condicionado a tipo de traslado = constituye venta.

### CU-12. Guia aceptada no se edita; rechazo implica anular y emitir nueva

- **Quien:** Fran.
- **Archivo y minuto:** `[15:37]` a `[17:20]`.
- **Que pasa:** Tras recepcion/aceptacion en contraparte, la guia se da por correcta. Diferencias de cantidad o precio = rechazo y nueva guia con nuevo folio, no patch.
- **Documento:** guia emitida; flujo rechazo GoSocket.
- **Que debe quedar:** sin edicion post-aceptacion; flujo anular + reemitir con correlativo nuevo.

### CU-13. Varias guias de despacho asociadas a una sola factura

- **Quien:** Fran.
- **Archivo y minuto:** `[17:20]` a `[17:32]`, `[02:09:21]` a `[02:09:40]`.
- **Que pasa:** Puede haber tres guias y una factura consolidada al mismo receptor/proveedor segun operacion.
- **Documento:** factura con multiples referencias DTE a guias.
- **Que debe quedar:** seleccion multiple de guias elegibles; una factura; referencias en cabecera DTE (no una linea por guia repetida sin consolidar).

### CU-14. Consolidar lineas al facturar varias guias (mismo material suma cantidades)

- **Quien:** Fran.
- **Archivo y minuto:** `[02:09:50]` a `[02:10:15]`.
- **Que pasa:** Cuatro guias con el mismo material no deben repetir cuatro veces la misma linea; deben sumarse totales.
- **Documento:** detalle factura generada desde N guias.
- **Que debe quedar:** merge por codigo/nombre de articulo; match codigo+nombre como control (CU-15).

### CU-15. Match codigo y nombre al consolidar guias externas

- **Quien:** Fran (doble check); MJ confirma recepcion con seleccion a maestro.
- **Archivo y minuto:** `[02:10:43]` a `[02:11:45]`.
- **Que pasa:** Guias foraneas mal tipeadas se alinean al recepcionar contra maestro; al facturar varias guias, validar coincidencia para no duplicar lineas.
- **Documento:** recepcion guia + armado factura.
- **Que debe quedar:** alerta si codigo o nombre no calzan; permitir fusion manual en pantalla de seguridad.

### CU-16. Facturar desde guia sin depender de recepcion/aceptacion del receptor

- **Quien:** Fran.
- **Archivo y minuto:** `[48:55]` a `[49:47]`.
- **Que pasa:** Si el receptor no acusa recepcion, no se puede bloquear facturacion indefinidamente.
- **Documento:** guia emitida; factura.
- **Que debe quedar:** facturar permitido con guia emitida; recepcion no es gate obligatorio (puede quedar como advertencia).

### CU-17. Heredar items y cantidades de guia; precios editables al facturar

- **Quien:** Fran.
- **Archivo y minuto:** `[49:49]` a `[50:17]`.
- **Que pasa:** Cantidad debe respetarse en traslado; monto/precio se negocia al facturar (liquidacion temporada).
- **Documento:** lineas factura desde guia.
- **Que debe quedar:** cantidad bloqueada o validada; precio unitario editable en wizard.

### CU-18. Marca visual en guias recepcionadas sin asociar (ingreso/factura)

- **Quien:** Fran (propuesta aceptada en sala).
- **Archivo y minuto:** `[25:46]` a `[26:20]`.
- **Que pasa:** En guias recibidas, identificar las que aun no tienen entrada de bodega ni factura asociada.
- **Documento:** libro de guias recibidas.
- **Que debe quedar:** indicador "sin asociar"; facilita operacion y acuse previo a aceptacion.

### CU-19. Sincronizar libros de compra/venta solo el mes de la sesion de trabajo

- **Quien:** Fran.
- **Archivo y minuto:** `[10:28]` a `[10:51]`.
- **Que pasa:** Al estar en septiembre, sincronizar con GoSocket deberia acotarse a septiembre, no todo el historial.
- **Documento:** accion Sincronizar en libro de compras (y analogo ventas).
- **Que debe quedar:** sincronizacion acotada al periodo/mes activo del usuario.

### CU-20. Entrada proveedor: etiqueta y logica bodega de destino (no origen)

- **Quien:** Fran.
- **Archivo y minuto:** `[11:13]` a `[11:27]`.
- **Que pasa:** Al ingresar mercaderia por guia, el campo debe ser destino de la mercaderia.
- **Documento:** movimiento ENTRADA_PROVEEDOR / ingreso bodega.
- **Que debe quedar:** UI y validacion por bodega destino.

### CU-21. Tras acuse DTE en guia recibida, habilitar demas acciones

- **Quien:** Fran (comportamiento esperado; lentitud GoSocket no cambia regla).
- **Archivo y minuto:** `[45:24]` a `[45:40]`.
- **Que pasa:** Primero acuse de recibo del DTE; despues aceptacion, asociacion a entrada, etc.
- **Documento:** guia recibida en libro.
- **Que debe quedar:** secuencia UI: acuse primero; resto de botones segun estado legal del DTE.

### CU-22. Libro de guias visible para todos los usuarios del modulo (transversal en empresa)

- **Quien:** Fran.
- **Archivo y minuto:** `[47:46]` a `[48:00]`.
- **Que pasa:** Informacion de guias no debe quedar solo en sesion del usuario que emitio.
- **Documento:** libro de guias.
- **Que debe quedar:** listado por empresa, no por usuario emisor.

---

## Fechas, sesion de trabajo y DTE

### CU-23. Fecha de emision del documento respeta mes de trabajo (sesion), no solo fecha real del servidor

- **Quien:** Fran.
- **Archivo y minuto:** `[13:05]` a `[14:24]`, `[01:49:45]` a `[01:50:05]`.
- **Que pasa:** Usuario trabaja en septiembre cerrando libros; OV/DTE digitados con fecha septiembre se emiten con fecha de hoy (noviembre) en SII y pantallas.
- **Documento:** OV, factura, guia.
- **Que debe quedar:** emision respeta fecha contable/sesion elegida; coherencia listados, PDF y envio DTE.

### CU-24. Distinguir fecha de digitacion vs fecha de emision mostrada

- **Quien:** Fran.
- **Archivo y minuto:** `[14:03]` a `[14:08]`.
- **Que pasa:** Auditoria necesita ver cuando se ingreso el documento si difiere del periodo contable.
- **Documento:** cabecera documento / historial.
- **Que debe quedar:** ambas fechas visibles donde aplique.

### CU-25. Al ingresar, preguntar mes de trabajo de forma consistente

- **Quien:** Fran.
- **Archivo y minuto:** `[06:21]` a `[06:26]`.
- **Que pasa:** Comportamiento inconsistente entre usuarios (a veces pregunta mes, a veces no).
- **Documento:** login / shell ERP.
- **Que debe quedar:** regla unica por usuario-empresa para fijar periodo de trabajo.

### CU-26. Calendario en Orden de venta acotado al mes de sesion

- **Quien:** Fran.
- **Archivo y minuto:** `[01:27:25]` a `[01:27:31]`.
- **Que pasa:** Si la sesion es septiembre, fechas de emision/vencimiento no deberian permitir meses fuera sin cambiar sesion.
- **Documento:** formulario OV.
- **Que debe quedar:** date picker acotado al periodo activo (o advertencia explicita).

---

## Modulo Insumos: maestro, bodega, ordenes

### CU-27. Campos de maestro de articulo en mayusculas

- **Quien:** Fran; MJ confirma.
- **Archivo y minuto:** `[32:02]` a `[32:56]`.
- **Que pasa:** Mezcla de mayusculas/minusculas en nombres y parametros; el cliente quiere convencion uniforme (mayusculas).
- **Documento:** alta/edicion articulo.
- **Que debe quedar:** normalizacion o validacion a mayusculas en campos acordados (hasta nombre y rubros).

### CU-28. Campo creador: mostrar nombre de usuario, no correo (consistente)

- **Quien:** Fran.
- **Archivo y minuto:** `[32:20]` a `[32:40]`.
- **Que pasa:** En distintos modulos alterna correo y nombre del creador.
- **Documento:** listados y detalle insumos (y mismo criterio transversal).
- **Que debe quedar:** nombre visible uniforme; correo solo si no hay nombre.

### CU-29. Codigo de articulo correlativo por subfamilia, generado automatico

- **Quien:** Fran; MJ confirma logica genero+1.
- **Archivo y minuto:** `[33:07]` a `[33:58]`, `[37:39]` a `[37:48]`.
- **Que pasa:** El codigo debe seguir correlativo segun subfamilia/familia parametrizada; el usuario no elige numero al crear.
- **Documento:** maestro articulos.
- **Que debe quedar:** proximo codigo al abrir alta; sin edicion manual del codigo en creacion (evitar duplicidad).

### CU-30. Familia y subfamilia con correlativo propio heredado al articulo

- **Quien:** Fran.
- **Archivo y minuto:** `[37:48]` a `[38:00]`.
- **Que pasa:** Numeracion de familia/subfamilia debe ser automatica y coherente con codigo de articulo.
- **Documento:** parametrizacion familias + maestro articulos.
- **Que debe quedar:** correlativos alineados en parametrizacion y alta articulo.

### CU-31. Alta de articulo sin ingreso de stock; stock solo con guia de despacho

- **Quien:** Fran; MJ en trazabilidad.
- **Archivo y minuto:** `[38:25]` a `[40:17]`, `[39:50]` a `[40:02]`.
- **Que pasa:** Crear paleta/caja en maestro no debe mover existencias; el ingreso es recepcion de guia en bodega.
- **Documento:** maestro articulo vs movimiento ENTRADA.
- **Que debe quedar:** maestro 1:1 con tipo de item; existencias solo por guia/movimiento autorizado.

### CU-32. Al recepcionar guia, preguntar si incluye alta de articulos en bodega

- **Quien:** Fran.
- **Archivo y minuto:** `[39:01]` a `[39:20]`.
- **Que pasa:** A veces se crea articulo antes de que llegue la guia; al aceptar guia, confirmar si materializa stock.
- **Documento:** flujo recepcion guia en insumos.
- **Que debe quedar:** pregunta explicita incluye/no incluye existencias al aceptar.

### CU-33. Trazabilidad: por articulo ver guias de despacho asociadas (reporte o detalle)

- **Quien:** MJ; Fran.
- **Archivo y minuto:** `[40:28]` a `[41:24]`, `[40:44]` a `[40:49]`.
- **Que pasa:** Necesitan saber cuantas guias tocaron un articulo (p. ej. pallets).
- **Documento:** ficha articulo o reporte trazabilidad.
- **Que debe quedar:** listado de guias y movimientos vinculados por articulo.

### CU-34. Seccion bodegas en maestro articulo es solo informativa

- **Quien:** Fran.
- **Archivo y minuto:** `[41:24]` a `[41:48]`.
- **Que pasa:** Bodegas/paginas en ficha maestro no mueven stock ni listados operativos; es para jefe de area.
- **Documento:** maestro articulo.
- **Que debe quedar:** sin impacto en stock; stock real en movimientos por bodega.

### CU-35. Movimientos de consumo pueden generarse sin guia (excepcion operativa)

- **Quien:** Fran.
- **Archivo y minuto:** `[42:02]` a `[42:21]`.
- **Que pasa:** No todos los movimientos (consumo packing, manual, receta, etc.) llevaran guia.
- **Documento:** movimientos insumo.
- **Que debe quedar:** mantener salidas sin guia donde la operacion agricola lo exige; entradas/salidas comerciales con guia.

### CU-36. Orden de compra de insumos: aprobacion gerencia; recepcion jefe o solicitante

- **Quien:** Fran.
- **Archivo y minuto:** `[43:46]` a `[44:35]`.
- **Que pasa:** Jefe de area no aprueba OC de insumos; aprueba gerencia. Jefe/usuario recepciona.
- **Documento:** orden de insumo / OC modulo insumos.
- **Que debe quedar:** permisos y botones: gerencia aprueba; recepcion sin aprobacion del jefe de area.

### CU-37. Escalas de aprobacion distintas por modulo (insumos vs compras)

- **Quien:** Fran.
- **Archivo y minuto:** `[44:42]` a `[45:10]`.
- **Que pasa:** Parametrizacion de usuarios y escalas debe separarse por modulo segun organigrama en construccion.
- **Documento:** admin grupos/escalas; OC insumos vs OC compras.
- **Que debe quedar:** escalas no compartidas entre modulos donde el cliente definió areas distintas.

### CU-38. Menu: aprobaciones y recepciones permanecen en ubicacion actual

- **Quien:** Fran.
- **Archivo y minuto:** `[46:11]` a `[46:25]`.
- **Que pasa:** No mover bandejas al submenu insumos; visibilidad por ticket/permiso.
- **Documento:** sidebar.
- **Que debe quedar:** misma ubicacion global; items visibles segun rol y pendientes.

### CU-39. Bodega especial AlmaWeb con stock negativo permitido solo ahi (cajas / venta anticipada)

- **Quien:** MJ; Fran confirma cierre a cero fin de mes.
- **Archivo y minuto:** `[52:55]` a `[55:56]`.
- **Que pasa:** Venden cajas en AlmaWeb durante el mes sin stock fisico en ALM; factura interempresa llega fin de mes. Necesitan salidas diarias y cuadre con factura ALM.
- **Documento:** bodega parametrizada; movimientos; factura compra ALM.
- **Que debe quedar:** flag bodega especial; solo esos productos permiten negativo; vista de control preexistencia; cierre a cero al calzar factura.

### CU-40. Existencia ficticia / consumo mensual alimentado desde ALM con guia

- **Quien:** MJ; Fran.
- **Archivo y minuto:** `[52:20]` a `[52:44]`.
- **Que pasa:** Movimiento entre bodegas ficticias y reales debe preferir guia de despacho como respaldo.
- **Documento:** movimiento bodega + guia.
- **Que debe quedar:** trazabilidad con guia donde hay traslado interempresa o ficticio.

### CU-41. Modal de ingreso insumo: clic fuera no descarta datos

- **Quien:** Mario; Fran repite en otros modulos.
- **Archivo y minuto:** `[57:35]` a `[57:48]`, `[01:55:12]` a `[01:55:28]`.
- **Que pasa:** Clic afuera cierra y pierde todo el formulario.
- **Documento:** modales de carga insumo (y regla transversal acordada).
- **Que debe quedar:** cerrar solo con X/Cancelar/Guardar; no perder borrador por clic en overlay.

---

## Ventas, Emitir DTE, exportacion

### CU-42. Nueva Orden de venta sin exigir tipo de referencia

- **Quien:** Fran.
- **Archivo y minuto:** `[08:49]` a `[08:54]`, `[01:27:56]` a `[01:28:00]`.
- **Que pasa:** OV nueva no es referencia a otro DTE; el campo no aplica al crear.
- **Documento:** formulario OV.
- **Que debe quedar:** ocultar o deshabilitar referencia en OV inicial.

### CU-43. Al quitar tipo exportacion en OV, limpiar bloque Comex

- **Quien:** Fran.
- **Archivo y minuto:** `[01:28:15]` a `[01:28:26]`.
- **Que pasa:** Cambiar tipo de venta deja visibles campos Comex huerfanos.
- **Documento:** OV exportacion.
- **Que debe quedar:** reset de campos dependientes al cambiar tipo/condicion venta.

### CU-44. Notas de credito/debito: seleccionar documento existente o referencia manual

- **Quien:** Fran.
- **Archivo y minuto:** `[01:29:29]` a `[01:30:36]`.
- **Que pasa:** NC puede referir factura, ND puede referir NC, etc.; debe poder elegir documento del sistema o tipificar manual si no esta en GoSocket (caso borde venta propia).
- **Documento:** emision NC/ND.
- **Que debe quedar:** selector de referencia + modo manual acotado.

### CU-45. NC sobre factura propia: heredar datos; solo editar monto

- **Quien:** Fran.
- **Archivo y minuto:** `[01:30:00]` a `[01:30:25]`.
- **Que pasa:** Al referenciar factura emitida, precargar lineas y limitar edicion al monto/cantidad ajustada.
- **Documento:** NC desde factura en Emitir DTE.
- **Que debe quedar:** herencia completa; edicion restringida segun regla NC.

### CU-46. Factura exportacion: tipo de cambio y calculo CLP/USD en lineas

- **Quien:** Fran.
- **Archivo y minuto:** `[01:32:54]` a `[01:35:44]`.
- **Que pasa:** Con TC del dia y precio unitario, deben calcularse montos en pesos y moneda extranjera; hoy falla o usa TC incorrecto.
- **Documento:** OV/factura exportacion (Comex).
- **Que debe quedar:** TC desde maestro del dia; calculo automatico editable.

### CU-47. Tipo de documento DTE respeta seleccion (exportacion no fuerza codigo 33)

- **Quien:** Fran (bug en vivo).
- **Archivo y minuto:** `[01:44:49]` a `[01:45:19]`.
- **Que pasa:** Se elige factura exenta/exportacion y el envio sale como tipo 33 afecta, provocando rechazo.
- **Documento:** payload emision DTE.
- **Que debe quedar:** mapeo tipo DTE = seleccion usuario (exenta, exportacion, etc.).

### CU-48. Mostrar stock disponible al armar lineas de venta/guia

- **Quien:** Fran.
- **Archivo y minuto:** `[08:37]` a `[08:42]`.
- **Que pasa:** Al elegir producto conviene ver cantidad en bodega sin recordar memoria.
- **Documento:** OV / emision guia ventas.
- **Que debe quedar:** indicador stock por bodega en selector de linea.

---

## Compras, activos fijos, notas de cobro

### CU-49. Activo fijo: maestro desde parametrizacion; ingreso por OC de activo aprobada

- **Quien:** Fran.
- **Archivo y minuto:** `[01:14:06]` a `[01:16:36]`.
- **Que pasa:** Alta activo se alimenta de parametrizacion; compra entre empresas pasa por OC activo, venta en contraparte y recepcion factura.
- **Documento:** OC activo fijo; maestro activos.
- **Que debe quedar:** flujo OC activo > aprobacion > recepcion/asociacion; sin alta libre de activo sin compra.

### CU-50. Reapertura de meses contables (pendiente funcional solicitado)

- **Quien:** Fran.
- **Archivo y minuto:** `[01:15:33]` a `[01:15:41]`.
- **Que pasa:** Necesitan abrir meses para corregir; el equipo indica en desarrollo; el cliente lo mantiene como requisito.
- **Documento:** admin periodos / cierre.
- **Que debe quedar:** apertura controlada de periodos segun reglas ya acordadas en paquetes contables (no detalle aqui).

### CU-51. Notas de cobro: contabilizar solo tras aprobacion

- **Quien:** Fran.
- **Archivo y minuto:** `[01:54:26]` a `[01:54:49]`.
- **Que pasa:** Hoy permite contabilizar en borrador sin pasar aprobacion.
- **Documento:** nota de cobro compras.
- **Que debe quedar:** gate aprobacion antes de contabilizar (alineado a multimodulo).

### CU-52. Anulacion: motivo sin exponer credenciales; PIN de 4 digitos

- **Quien:** Mario; Fran en PIN.
- **Archivo y minuto:** `[01:55:08]` a `[01:55:47]`.
- **Que pasa:** Mensaje superior rojo feo; campo motivo muestra claves; validacion PIN confusa.
- **Documento:** modal anulacion / notas de cobro.
- **Que debe quedar:** UX limpia; motivo texto; PIN exactamente 4 digitos con mensaje claro.

### CU-53. Importar comprobantes compras: pantalla maquetada, espera documento real

- **Quien:** Fran.
- **Archivo y minuto:** `[01:23:59]` a `[01:24:32]`.
- **Que pasa:** La carga automatica desde archivo aun no tiene formato definitivo del cliente.
- **Documento:** importar comprobantes.
- **Que debe quedar:** sin prometer automatizacion hasta recibir Excel/plantilla de prueba; UI preparada.

---

## Reporteria compras y fusion de informes

### CU-54. Reporte ordenes de compra: titulo y alcance = todas las OC con estado global

- **Quien:** Fran; MJ corrige titulo.
- **Archivo y minuto:** `[02:01:18]` a `[02:07:38]`.
- **Que pasa:** El informe dice "pendientes de recepcion" pero lista aprobadas, rechazadas y recepcionadas; debe reflejar **estado de OC** completo.
- **Documento:** reporteria compras.
- **Que debe quedar:** titulo y filtros coherentes; todos los estados (anulado, rechazado, pendiente, recepcionado, contabilizado parcial/total).

### CU-55. Filtros reporte OC: proveedor, estado, solicitante, aprobador, centro de costo

- **Quien:** Fran.
- **Archivo y minuto:** `[02:02:52]` a `[02:03:31]`, `[02:04:34]`.
- **Que pasa:** Faltan columnas y filtros para operacion diaria.
- **Documento:** reporte ordenes de compra.
- **Que debe quedar:** columnas solicitante, aprobador, centro, codigo OC; filtros por proveedor, estado, solicitante.

### CU-56. Reporte match orden de compra con factura asociada

- **Quien:** Fran.
- **Archivo y minuto:** `[02:07:55]` a `[02:08:20]`.
- **Que pasa:** Al contabilizar no se ve facil que factura calza con que OC; hoy cruzan dos informes.
- **Documento:** reporte compras.
- **Que debe quedar:** vista OC-factura(s) para contabilizadas.

### CU-57. Mayor contable con referencia a orden de compra del movimiento

- **Quien:** Fran.
- **Archivo y minuto:** `[02:05:43]` a `[02:06:15]`.
- **Que pasa:** El mayor muestra comprobante pero no la OC origen; obligan a sacar otro Excel.
- **Documento:** libro mayor / reporte contable.
- **Que debe quedar:** columna o enlace OC en lineas originadas en compras.

### CU-58. Varias ordenes de compra de insumos a una factura

- **Quien:** Fran.
- **Archivo y minuto:** `[02:08:40]` a `[02:08:54]`.
- **Que pasa:** En insumos, N OC pueden facturarse juntas; el reporte y el match deben soportarlo.
- **Documento:** factura proveedor + OC insumos.
- **Que debe quedar:** relacion N OC : 1 factura visible en compras/insumos.

### CU-59. Reporteria compras: reemplazar informe redundante de recepciones

- **Quien:** Fran.
- **Archivo y minuto:** `[02:01:02]` a `[02:01:30]`, `[02:07:19]`.
- **Que pasa:** Menu reporteria duplica pantalla de recepciones sin valor agregado.
- **Documento:** submenu reporteria compras.
- **Que debe quedar:** quitar o sustituir por informes fusionados que pida el cliente (CU-54 a CU-58).

### CU-60. Fusion de informes por modulo segun matrices que enviara el cliente

- **Quien:** Fran; MJ.
- **Archivo y minuto:** `[02:05:16]` a `[02:06:46]`.
- **Que pasa:** Enviaran ejemplos de informes que hoy cruzan en Excel para que el ERP los unifique.
- **Documento:** reporteria (compras/ventas primero).
- **Que debe quedar:** backlog de fusion por modulo; **Pendiente de entrega** de archivos cliente.

---

## Operacion, datos maestros y siguientes pasos

### CU-61. Carga de maestros con datos reales (post-correcciones)

- **Quien:** Fran; MJ.
- **Archivo y minuto:** `[02:13:31]` a `[02:14:19]`.
- **Que pasa:** Quieren probar con articulos reales (post-dormex, etc.) para detectar errores de longitud y caracteres.
- **Documento:** carga masiva / import maestros.
- **Que debe quedar:** proceso de carga acordado tras correcciones; BD de prueba depurada salvo usuarios.

### CU-62. Usuarios reales por organigrama (correo, area, cargo, tope)

- **Quien:** Fran; MJ.
- **Archivo y minuto:** `[02:14:59]` a `[02:16:07]`.
- **Que pasa:** Dejar de probar con dos cuentas compartidas; Fran opera su usuario y otros roles en paralelo.
- **Documento:** admin usuarios.
- **Que debe quedar:** altas desde tabla area/cargo/correo/monto que enviara Fran.

### CU-63. Pruebas cruzadas dos equipos (emisor/receptor entre empresas)

- **Quien:** Fran.
- **Archivo y minuto:** `[02:15:09]` a `[02:16:07]`.
- **Que pasa:** Simular Fran OC y contraparte recepcion con usuarios distintos y datos reales.
- **Documento:** flujos compras/ventas/guia.
- **Que debe quedar:** escenario QA acordado para proxima reunion (no implementacion aqui).

---

## Resumen

| Bloque | Cantidad |
|---|---|
| Multiempresa y parametrizacion | 3 |
| Guias y facturacion | 19 |
| Fechas y sesion | 4 |
| Insumos y bodega | 15 |
| Ventas y DTE | 7 |
| Compras, AF, notas de cobro | 5 |
| Reporteria | 7 |
| Operacion y datos | 3 |
| **Total casos CU-01 a CU-63** | **63** |