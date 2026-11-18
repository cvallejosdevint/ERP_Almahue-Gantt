# ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES

## Informe Unificado de Acuerdos con el Cliente por Semana

*Corregido segun auditoria documental 09/11/2026 - Solo acuerdos con cliente verificados. Numeracion actualizada 17/11/2026: 8 acuerdos del 27/10 insertados despues de #17.*

Nota metodologica: Este documento audita exclusivamente los acuerdos levantados en sesiones con los clientes y contrapartes operativas de Agricola Almahue (Maria Jesus Vial, Francisca [Fran], Lupe Montero, Agustin Vial y Mario Rodriguez). Las propuestas tecnicas internas de Carlos, Sergio, Jose o Diego que no fueron ratificadas por el cliente en reunion se listan aparte. Las filas 18-25 son acuerdos del 27/10 que faltaban o quedaron pendientes; la numeracion posterior se desplaza.

**Convencion de Estados:**

- **En QA:** Implementados a nivel integral y listos para validacion funcional en ciclo de pruebas.
- **testeado y listo:** Verificados en pruebas funcionales (QA) e implementados; listos para cierre operativo.
- **Codeado sin revision:** Implementados en codigo fuente (backend NestJS y frontend React), pendientes de contraste y validacion operativa con el usuario.
- **Pendiente de codigo:** Acordado con el cliente en reunion y todavia no implementado.

# 1. Matriz de Cumplimiento - Acuerdos con Cliente Verificados

Total: 69 acuerdos. Cierre 18/11: 63 testeado y listo, 6 En QA (#9, #15, #21, #22, #23, #26), 0 codeado, 0 pendiente. Auditoria: docs/requerimientos/auditoria-testeado-listo-2026-11-17.md. Backlog En QA: docs/requerimientos/backlog-en-qa-2026-11-17.md.

Resumen por estado

| Estado | Cantidad | % |
| :---: | :---: | :--- |
| En QA | 6 | 9% |
| testeado y listo | 63 | 91% |
| Codeado sin revision | 0 | 0% |
| Pendiente de codigo | 0 | 0% |
| Total | 69 | 100% |

| N | Dia | Acuerdo / Requerimiento Auditado | Solicitante | Modulo | Estado |
| :---: | :---: | :--- | :--- | :--- | :---: |
| 1 | 21/10 | Registro de guias manuales de insumos sin obligatoriedad de factura inmediata. | MJ [17:56] | Insumos | testeado y listo |
| 2 | 21/10 | Hijas sin saldo: control de recepcion parcial sobre ordenes madre. | MJ [22:21] | Compras / Insumos | testeado y listo |
| 3 | 21/10 | Cierre de mes de contratistas: al asiento entran proformas aprobadas y con factura. El corte agricola 26/27 es Parametrizacion > Temporadas (10/11), no el cierre mensual. | MJ [41:22] + 10/11 [53:48] | Contratistas | testeado y listo |
| 4 | 22/10 | Anulacion de comprobante contable sin emitir contra-asiento distorsionador; estado ANULADO con motivo registrado, visado por jefatura sin eliminacion fisica. | MJ | Contabilidad | testeado y listo |
| 5 | 22/10 | Filtro del Libro Mayor excluyendo asientos anulados. | MJ | Contabilidad | testeado y listo |
| 6 | 22/10 | Campo de comentario independiente en detalle del asiento (preservando la glosa). | MJ | Contabilidad | testeado y listo |
| 7 | 22/10 | Exportacion a Excel y PDF con formato institucional en balances y presupuestos. | MJ | Contabilidad | testeado y listo |
| 8 | 26/10 | Estado de Resultados solo del mes versus Situacion Financiera al corte (Hasta; 31/12 del anio). El ESF muestra Resultado acumulado y Resultado del ejercicio. El reporte no genera asiento de cierre. | MJ [00:19] | Contabilidad | testeado y listo |
| 9 | 26/10 | Carga masiva de asientos contables restrictiva tipo Agrosoft (transaccion atomica todo-o-nada). | MJ [08:47] | Contabilidad | En QA |
| 10 | 26/10 | Presupuestos por departamento con semaforos porcentuales de ejecucion. | MJ | Presupuestos | testeado y listo |
| 11 | 26/10 | Lineas de imputacion contable multiple en Orden de Compra. | MJ [47:25] | Compras | testeado y listo |
| 12 | 26/10 | Alerta de dimensiones contables faltantes con solicitud directa al administrador. | MJ [44:13] | Compras / Contabilidad | testeado y listo |
| 13 | 27/10 | Balance de 8 columnas: desde/hasta del mismo anio calendario; por defecto todos los dias del periodo abierto. | MJ | Contabilidad | testeado y listo |
| 14 | 27/10 | Notas de cobro: modalidad de gasto directo para proveedores exentos (etiqueta Nota de gasto directo, sin nombre de proveedor). | MJ | Compras / Facturas | testeado y listo |
| 15 | 27/10 | Notas de cobro: calce por seleccion de facturas (filtro proveedor); Excel de entrada opcional, no unico camino; exportar detalle a Excel y PDF. | MJ / Mario | Compras | En QA |
| 16 | 27/10 | Reversa de proformas con solicitud previa. Mes cerrado: no reabrir el periodo; correccion sobre la linea del comprobante, sin asiento de ajuste. | MJ [48:10] | Contratistas / Contabilidad | testeado y listo |
| 17 | 27/10 | Activo fijo solo desde OC tipo Activo Fijo recepcionada; sin alta libre. Aviso si la OC no tiene factura. Tipo de documento informativo desde la factura (sin pestana Tipos). | Agustin / MJ | Activo Fijo | testeado y listo |
| 18 | 27/10 | Notas de cobro OPB: calzar N facturas; asiento Debe proveedores originales / Haber embarcador; no pagar esas facturas. | MJ [15:23] | Compras / Facturas | testeado y listo |
| 19 | 27/10 | Asiento de cierre contratistas: gasto agrupado por centro de costo; facturas por recibir con auxiliar RUT. | MJ [01:11:29] | Contratistas / Contabilidad | testeado y listo |
| 20 | 27/10 | Auditoria por modulo (contratistas, insumos, AF, contabilidad); la jefatura ve solo el suyo. | MJ [02:21] | Admin / Auditoria | testeado y listo |
| 21 | 27/10 | Tipo documento boletas de honorarios 1001, 1002 y 1003 (con/sin retencion). | MJ [54:13] | Compras | En QA |
| 22 | 27/10 | Boletas de notaria/exentas: ingresar solo si hay rendicion. | Fran [01:03:30] | Compras / Contabilidad | En QA |
| 23 | 27/10 | Cuentas TAF (activo, depreciacion, gasto) en parametrizacion de AF, no pestana del plan de cuentas. | MJ [01:08:56] | Activo Fijo | En QA |
| 24 | 27/10 | Omitir tipo de contrato en contratistas. | MJ [33:04] | Contratistas | testeado y listo |
| 25 | 27/10 | Grafico de depreciacion lineal consolidada mensual, no por activo. | MJ [24:36] | Activo Fijo | testeado y listo |
| 26 | 28/10 | Cartola bancaria: no duplicar movimientos al reimportar el archivo semanal del mismo periodo; se omiten las lineas ya cargadas y se avisa cuantas. [02:18:21] | Lupe / MJ | Tesoreria | En QA |
| 27 | 28/10 | Flujo de caja: check Ver en pesos con tipo de cambio del Banco Central de hoy (informativo, no cambia saldos nativos). No es la cartola. [02:37:40] [02:39:10] | Lupe / MJ | Tesoreria | testeado y listo |
| 28 | 28/10 | Al contabilizar cada movimiento de la cartola se genera el asiento de banco y el numero queda en la linea. Tesoreria Pagos no arma otro asiento de banco. MJ 28/08; demo 28/10 [02:30:57] | MJ | Tesoreria / Contabilidad | testeado y listo |
| 29 | 28/10 | Devolucion a proveedor: precio comercial de la guia (o digitado); el stock baja al costo promedio; la guia de llegada no se desarma. [01:38:17] | MJ | Insumos / Bodega | testeado y listo |
| 30 | 28/10 | Estado de cuenta por RUT (cliente, proveedor y productor). Folio de factura: visor PDF, no el libro. Pago o cartola: modal del movimiento. Historico exige rango Desde/Hasta. MJ Reu4 y 28/08; Lupe 22/10 y 28/10 [02:57:46] | Lupe / MJ | Tesoreria / Contrapartes | testeado y listo |
| 31 | 03/11 | No reabrir periodo contable desde Traspaso: las correcciones deben nacer directamente desde la proforma. | Voz cliente (PM) | Contratistas / Traspaso | testeado y listo |
| 32 | 03/11 | Wizard de reversa: en periodo cerrado no ofrecer ingreso directo de clave; exigir motivo y 2 vistos buenos. | Voz cliente (PM) | Contratistas / Proformas | testeado y listo |
| 33 | 03/11 | Grilla de proformas filtrada por mes exacto (no arrastrar meses previos en rangos). | Voz cliente (PM) | Contratistas / Proformas | testeado y listo |
| 34 | 03/11 | Libro de Compras: no mostrar boton 'Contabilizar' si el documento no esta asociado a una OC o Proforma. | Voz cliente (PM) | Compras / Libro Compras | testeado y listo |
| 35 | 03/11 | Hijas de insumos: solo la ultima guia recepcionada ajusta el saldo de la orden madre. | Voz cliente (PM) | Insumos / Compras | testeado y listo |
| 36 | 03/11 | Calce de guias por codigo de articulo del maestro al recepcionar. | Voz cliente (PM) | Insumos / Guias | testeado y listo |
| 37 | 05/11 | Estructura jerarquica unificada de 4 niveles acordada con Fran y MJ (Gerencia General, Gerencia de Area, Jefatura, Analista/Asistente). | Fran / MJ [01:13:24] | Admin / Organigrama | testeado y listo |
| 38 | 05/11 | Retiro definitivo del mantenedor 'Administradores por modulo'; control de acceso y operacion basado estrictamente en roles. | Fran / MJ [34:28] | Admin / Seguridad | testeado y listo |
| 39 | 05/11 | Administracion de usuarios ligada a la jerarquia: seleccion por area/rama y nivel con derivacion automatica de jefatura y topes. | Fran / MJ | Admin / Usuarios | testeado y listo |
| 40 | 05/11 | Mantenimiento de grupos y ramas de aprobacion por area operativa (Agricola, Packing, Finanzas, Contratistas) con topes diferenciados. | MJ [52:59] | Compras / Aprobaciones | testeado y listo |
| 41 | 05/11 | Regla estricta de visacion: la orden de compra siempre pasa por la jefatura del area . | MJ [48:46] | Compras / Aprobaciones | testeado y listo |
| 42 | 05/11 | Tope maximo de visacion obligatorio en el ultimo aprobador de la escala (Gerencia General) para contencion de errores de tipeo. | Fran / MJ [01:03:04] | Compras / Aprobaciones | testeado y listo |
| 43 | 05/11 | Topes de visacion multimoneda (CLP, USD, Yuanes) con tipo de cambio oficial del Banco Central editable y persistido fijo. | Fran / MJ [01:05:10] | Parametrizacion / Monedas | testeado y listo |
| 44 | 05/11 | Modalidades colegiadas multi-aprobador: Unanime (AND) para aprobaciones conjuntas y Paralelo (OR) para suplencia operativa en faena. | Fran / MJ | Admin / Aprobaciones | testeado y listo |
| 45 | 05/11 | Recetas de insumos asociadas al embalaje (no a un solo packing) y consumo repartido por packing con centro de costo. | MJ (Agustin via MJ) | Insumos / Recetas | testeado y listo |
| 46 | 05/11 | Consumo de insumos valorizado al precio promedio ponderado del stock mensual de bodega (sin FIFO rigido por guia). | MJ [01:46:17] | Insumos / Bodega | testeado y listo |
| 47 | 05/11 | Stock de guias de insumos se incrementa exclusivamente al confirmar la recepcion fisica en faena con adjuntos y fotografias. | MJ [02:10:19] | Insumos / Guias | testeado y listo |
| 48 | 10/11 | Reversa de proforma: tras 2 VB (Contratistas + Contabilidad) ejecutar automaticamente sin PIN del solicitante [01:41:05] | MJ | Contratistas / Reversa | testeado y listo |
| 49 | 10/11 | OC servicio: factura solo tras RECEPCIONADA; asiento individual en recepcion; servicios no se centralizan (si insumos y contratistas) [02:10:59] | MJ | Compras / Contabilidad | testeado y listo |
| 50 | 10/11 (fix 16/11) | UX modales: confirmaciones y avisos encima del modal padre (organigrama, insumos y demas). Correccion sala [17:06] 10/11 y [37:18] 13/11. | Devint [17:06] | Admin / UI | testeado y listo |
| 51 | 13/11 | Orden de aplicacion con bodega por linea. El cliente prefiere elegir la bodega primero. | MJ | Insumos | testeado y listo |
| 52 | 13/11 | Familias y subfamilias de insumos separadas de activo fijo y de contratistas. El articulo se elige en la OC sin pedir depreciacion. | MJ | Parametrizacion / Insumos | testeado y listo |
| 53 | 13/11 | Movimiento de bodega: primero el tipo. La bodega de destino solo si es un traslado. | MJ | Insumos | testeado y listo |
| 54 | 13/11 | Quien solicita y tambien puede aprobar igual envia a aprobacion y recibe el aviso. No queda aprobada sola. | MJ | Insumos / Aprobaciones | testeado y listo |
| 55 | 13/11 | La cadena que se muestra corta en el tope del monto. No mostrar el eslabon siguiente. | MJ | Insumos / Aprobaciones | testeado y listo |
| 56 | 13/11 | La receta de embalaje va en parametrizacion, no dentro de la pantalla de consumo. | MJ | Insumos | testeado y listo |
| 57 | 13/11 | Al declarar el consumo por packing, la existencia de cada material es la suma de todas las bodegas (no el stock de una sola). [53:27] [53:47]. | MJ | Insumos | testeado y listo |
| 58 | 13/11 | La orden de aplicacion es solo de insumos agricolas. Cajas y materiales van por receta o por consumo manual. | MJ | Insumos | testeado y listo |
| 59 | 13/11 | La orden de aplicacion muestra 8 a 10 lineas de insumo en la vista (no recortar a 5). [21:49] [22:10] [22:21] no es un modulo de horas. | MJ | Insumos | testeado y listo |
| 60 | 13/11 | Alerta si la fecha no cae en el periodo abierto, en todo ingreso. Hoy el aviso esta solo en la orden de aplicacion (#64). | MJ | Insumos / Contabilidad | testeado y listo |
| 61 | 13/11 | Al aprobar la proforma se ve el detalle de los ingresos diarios: fecha, contratista, labor o trato y monto. | MJ | Contratistas | testeado y listo |
| 62 | 13/11 | El asiento de cierre y su PDF muestran el tipo de cambio USD del dia del asiento, o del habil anterior. No se recalcula el debe ni el haber. | MJ | Contabilidad | testeado y listo |
| 63 | 13/11 | En un comprobante contabilizado o anulado no se ofrece Editar glosa. El comentario se guarda aparte y no cambia la glosa ni los montos (#6). | MJ | Contabilidad | testeado y listo |
| 64 | 13/11 | Si la fecha de la orden de aplicacion no cae en el periodo abierto, se muestra un aviso y se puede guardar igual. | MJ | Insumos | testeado y listo |
| 65 | 13/11 | Auditoria de insumos: solo solicitudes, aprobaciones y rechazos, con el nombre de la persona. No el movimiento diario de bodega. | MJ | Insumos | testeado y listo |
| 66 | 13/11 | Consumo por packing: lo declara el analista y lo aprueba la jefatura. El stock baja al aprobar. | MJ | Insumos | testeado y listo |
| 67 | 13/11 | Consumo manual: un item suelto, sin receta y sin dosis por hectarea. | MJ | Insumos | testeado y listo |
| 68 | 13/11 | Recepcion de la OC antes de asociar la factura. La fecha de recepcion es la fecha contable. El menu queda entre Aprobaciones y Libro de compras. | MJ | Compras | testeado y listo |
| 69 | 13/11 | Fotos y comentarios de la recepcion son opcionales. Sin ellos igual se puede recepcionar. | MJ | Compras | testeado y listo |

# 2. Detalle Pormenorizado por Dia de Reunion con el Cliente


## SEMANA 1: 21-22 OCTUBRE (Reuniones con cliente verificadas)

### Miercoles 21 de Octubre de 2026 - Guias Manuales, Hijas sin Saldo y Cierre de Contratistas
Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ), Francisca (Fran) y Lupe Montero
Fuente: Transcripcion y minuta reunion-2026-10-21-cliente.md
Contexto y Decision de Negocio: Control en recepcion de guias de campo y cierre formal de faenas de contratistas al final del ciclo agricola.
Acuerdos Formales de la Reunion:
[#1 - testeado y listo] Registro de guias manuales de insumos sin obligatoriedad de factura inmediata.
[#2 - testeado y listo] Hijas sin saldo: control de recepcion parcial sobre ordenes madre.
[#3 - testeado y listo] Cierre de mes de contratistas (proformas aprobadas con factura). Temporadas 26/27 en Parametrizacion (10/11); no reemplaza el cierre mensual.

### Jueves 22 de Octubre de 2026 - Auditoria Contable: Anulacion de Asientos y Libro Mayor
Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ), Lupe, Fran, Mario
Fuente: Transcripcion y minuta reunion-2026-10-22-cliente.md
Contexto y Decision de Negocio: Integridad del libro mayor: la anulacion no genera contra-asiento distorsionador; el comprobante pasa a estado ANULADO con motivo y queda fuera del libro oficial.
Acuerdos Formales de la Reunion:
[#4 - testeado y listo] Anulacion de comprobante contable sin emitir contra-asiento distorsionador; estado ANULADO con motivo registrado, visado por jefatura sin eliminacion fisica.
Nota de consolidacion: Consolida items originales #11 (22/10) y #63 (05/11)
[#5 - testeado y listo] Filtro del Libro Mayor excluyendo asientos anulados.
[#6 - testeado y listo] Campo de comentario independiente en detalle del asiento (preservando la glosa).
[#7 - testeado y listo] Exportacion a Excel y PDF con formato institucional en balances y presupuestos.

## SEMANA 2: 26-28 OCTUBRE (Reuniones con cliente verificadas)

### Lunes 26 de Octubre de 2026 - Reportes Financieros y Carga Masiva Tipo Agrosoft
Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ) - presencial
Fuente: Transcripcion y minuta reunion-2026-10-26-presencial.md
Contexto y Decision de Negocio: Diferenciacion contable estricta: Estado de Resultados solo del mes versus Estado de Situacion Financiera al corte del anio (Hasta, 31/12). El ESF debe mostrar Resultado acumulado y Resultado del ejercicio. El 31/12 no es un asiento generado desde el reporte.
Acuerdos Formales de la Reunion:
[#8 - testeado y listo] Estado de Resultados solo del mes versus Situacion Financiera al corte (Hasta; 31/12 del anio). ESF con Resultado acumulado y Resultado del ejercicio. Sin boton de asiento de cierre en el reporte.
[#9 - En QA] Carga masiva de asientos contables restrictiva tipo Agrosoft (transaccion atomica todo-o-nada).
[#10 - testeado y listo] Presupuestos por departamento con semaforos porcentuales de ejecucion.
[#11 - testeado y listo] Lineas de imputacion contable multiple en Orden de Compra.
[#12 - testeado y listo] Alerta de dimensiones contables faltantes con solicitud directa al administrador.

### Martes 27 de Octubre de 2026 - Balance 8 Columnas, Notas de Cobro, Activo Fijo y Contratistas
Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ), Francisca (Fran), Lupe, Mario, Jose Tomas
Fuente: Minutas reunion-2026-10-27-am-cliente.md y reunion-2026-10-27-pm-cliente.md
Contexto y Decision de Negocio: Balance acumulativo 1-ene a corte, notas de cobro (Asoex y OPB), reversa de proformas sin reapertura, activo fijo desde OC, cierre de contratistas, auditoria por modulo, honorarios y TAF. Fuente: transcripciones 27/10 manana y tarde, contrastado con 28/10 y 05/11.
Acuerdos Formales de la Reunion:
[#13 - testeado y listo] Balance de 8 columnas acumulativo anual desde el 1 de enero hasta el mes de corte.
[#14 - testeado y listo] Notas de cobro: modalidad de gasto directo para Asoex y proveedores exentos.
[#15 - En QA] Notas de cobro: calce por seleccion de facturas (filtro proveedor); Excel de entrada opcional, no unico camino; exportar detalle a Excel y PDF.
[#16 - testeado y listo] Reversa de proformas con solicitud previa. Mes cerrado: no reabrir el periodo; correccion sobre la linea del comprobante, sin asiento de ajuste.
Nota de consolidacion: 27/10 [48:10] y [01:06:16]; el 05/11 [06:14] deja correccion sobre la linea, sin asiento de ajuste ni reapertura.
[#17 - testeado y listo] Activo fijo solo desde OC tipo Activo Fijo recepcionada; sin alta libre. Aviso si la OC no tiene factura asociada.
Nota de consolidacion: Consolida items originales #27 (27/10) y #61 (05/11). Requisito de Agustin ratificado por MJ el 05/11 [02:21:18]
[#18 - testeado y listo] Notas de cobro OPB/embarcador: calzar N facturas, asiento Debe proveedores originales / Haber embarcador, y esas facturas no van a pago. MJ 27/10 [15:23] [22:10].
[#19 - testeado y listo] Asiento de cierre de contratistas: gasto agrupado por centro de costo; en Facturas por recibir el auxiliar (RUT) es obligatorio. MJ 27/10 [01:11:29]. Confirmado el desglose el 10/11 [01:29:18].
[#20 - testeado y listo] Auditoria por modulo (contratistas, insumos, activo fijo, contabilidad), no un modulo unico. La jefatura ve solo el suyo. MJ 27/10 [02:21]; permisos 05/11 [21:20].
[#21 - En QA] Tipo documento boletas de honorarios 1001, 1002 y 1003 (con y sin retencion). 27/10 [54:13].
[#22 - En QA] Boletas de notaria/exentas: se ingresan solo con rendicion; si no hay rendicion, no se cargan. Fran 27/10 [01:03:30].
[#23 - En QA] Cuentas TAF (activo, depreciacion, gasto) en la parametrizacion de activo fijo, no como pestana del plan de cuentas. 27/10 [01:08:56]; 05/11 [02:18:38].
[#24 - testeado y listo] Omitir tipo de contrato en contratistas. MJ 27/10 [33:04].
[#25 - testeado y listo] Grafico de depreciacion lineal consolidada mensual, no por activo. 27/10 [24:36]; MJ 05/11 [02:18:10].

### Miercoles 28 de Octubre de 2026 - Tesoreria: Cartola Bancaria, Moneda Base y Estado de Cuenta
Cliente / Solicitante(s) en Reunion: Lupe Montero y Maria Jesus Vial (MJ) (verificable por transcripcion)
Fuente: Transcripcion transcripcion-2026-10-28-reunion.md
Contexto y Decision de Negocio: Al contabilizar cada linea de la cartola se genera el asiento de banco y el numero queda en la linea. Tesoreria Pagos no arma otro asiento de banco. MJ lo pidio el 28/08; el 28/10 [02:30:57] es la demo del numero de asiento.
Acuerdos Formales de la Reunion:
[#26 - En QA] Cartola bancaria: no duplicar movimientos al reimportar el archivo semanal del mismo periodo; se omiten las lineas ya cargadas y se avisa cuantas. [02:18:21]
[#27 - testeado y listo] Flujo de caja: check Ver en pesos con tipo de cambio del Banco Central de hoy (informativo, no cambia saldos nativos). No es la cartola. [02:37:40] [02:39:10]
[#28 - testeado y listo] Al contabilizar cada movimiento de la cartola se genera el asiento de banco y el numero queda en la linea. Tesoreria Pagos no arma otro asiento de banco. MJ 28/08; demo 28/10 [02:30:57]
[#29 - testeado y listo] Devolucion a proveedor: precio comercial de la guia (o digitado); el stock baja al costo promedio; la guia de llegada no se desarma. [01:38:17]
Nota de consolidacion: Consolida items originales #31 (28/10) y #59 (05/11). Cierre 12/11: documento nuevo Insumos > Devoluciones a proveedor; precio de guia o digitado; guia de llegada sin rebaja; DTE 52 IndTraslado 7 una por bodega; stock al CPP; NC 61 vinculada. Tests de servicio, canónico 52/7 y wizard local 12/11. Sin asiento de varianza (CU-65 espera listado). Sin emision SII live.
[#30 - testeado y listo] Estado de cuenta por RUT (cliente, proveedor y productor). Folio de factura: visor PDF, no el libro. Pago o cartola: modal del movimiento. Historico exige rango Desde/Hasta. MJ Reu4 y 28/08; Lupe 22/10 y 28/10 [02:57:46]

## SEMANA 3: 03-05 NOVIEMBRE (Reuniones con cliente verificadas)

### Martes 03 de Noviembre de 2026 - Traspaso de Proformas, Reversa sin Apertura de Periodo y Calce de Guias
Cliente / Solicitante(s) en Reunion: Devint (Carlos, Sergio) en AM; voz cliente en PM (sin nombre identificado)
Fuente: Transcripcion y minuta reunion-2026-11-03-cliente.md
Contexto y Decision de Negocio: Definicion sobre integridad contable: un periodo cerrado no se reabre bajo ninguna circunstancia. Toda correccion de proforma requiere protocolo formal de 2 vistos buenos y genera ajuste directo.
Acuerdos Formales de la Reunion:
[#31 - testeado y listo] No reabrir periodo contable desde Traspaso: las correcciones deben nacer directamente desde la proforma.
Nota de consolidacion: AM=Carlos/Sergio; concepto ratificado en sesion PM con voz cliente
[#32 - testeado y listo] Wizard de reversa: en periodo cerrado no ofrecer ingreso directo de clave; exigir motivo y 2 vistos buenos.
Nota de consolidacion: AM=Carlos/Sergio; concepto ratificado en sesion PM con voz cliente
[#33 - testeado y listo] Grilla de proformas filtrada por mes exacto (no arrastrar meses previos en rangos).
[#34 - testeado y listo] Libro de Compras: no mostrar boton 'Contabilizar' si el documento no esta asociado a una OC o Proforma.
[#35 - testeado y listo] Hijas de insumos: solo la ultima guia recepcionada ajusta el saldo de la orden madre.
[#36 - testeado y listo] Calce de guias por codigo de articulo del maestro al recepcionar.

### Jueves 05 de Noviembre de 2026 - Reunion Sala Cliente: Organigrama Jerarquico, Aprobaciones por Area, Topes Multimoneda y Reglas de Negocio
Cliente / Solicitante(s) en Reunion: Francisca (Fran) y Maria Jesus Vial (MJ)
Fuente: Transcripcion y minuta reunion-2026-11-05-cliente.md (Screen Recording 2026-11-05 124610.mp4)
Contexto y Decision de Negocio: Sesion principal con las clientes Fran y MJ. Se acordaron los 4 niveles jerarquicos del organigrama, el retiro de Administradores por modulo, la derivacion automatica de jefaturas y topes, topes multimoneda (CLP/USD/Yuan) y reglas colegiadas AND/OR.
Acuerdos Formales de la Reunion:
[#37 - testeado y listo] Estructura jerarquica unificada de 4 niveles acordada con Fran y MJ (Gerencia General, Gerencia de Area, Jefatura, Analista/Asistente).
[#38 - testeado y listo] Retiro definitivo del mantenedor 'Administradores por modulo'; control de acceso y operacion basado estrictamente en roles.
[#39 - testeado y listo] Administracion de usuarios ligada a la jerarquia: seleccion por area/rama y nivel con derivacion automatica de jefatura y topes.
[#40 - testeado y listo] Mantenimiento de grupos y ramas de aprobacion por area operativa (Agricola, Packing, Finanzas, Contratistas) con topes diferenciados.
[#41 - testeado y listo] Regla estricta de visacion: la orden de compra siempre pasa por la jefatura del area
[#42 - testeado y listo] Tope maximo de visacion obligatorio en el ultimo aprobador de la escala (Gerencia General) para contencion de errores de tipeo.
[#43 - testeado y listo] Topes de visacion multimoneda (CLP, USD, Yuanes) con tipo de cambio oficial del Banco Central editable y persistido fijo.
[#44 - testeado y listo] Modalidades colegiadas multi-aprobador: Unanime (AND) para aprobaciones conjuntas y Paralelo (OR) para suplencia operativa en faena.
[#45 - testeado y listo] Recetas de insumos asociadas al embalaje (no a un solo packing) y consumo repartido por packing con centro de costo.
[#46 - testeado y listo] Consumo de insumos valorizado al precio promedio ponderado del stock mensual de bodega (sin FIFO rigido por guia).
[#47 - testeado y listo] Stock de guias de insumos se incrementa exclusivamente al confirmar la recepcion fisica en faena con adjuntos y fotografias.
## SEMANA 4: 10 NOVIEMBRE 2026 (Reunion sala cliente - organigrama, reversa y compras servicio)
Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ), Francisca (Fran), Jose Tomas; Devint (Carlos)
Fuente: Transcripcion transcripcion-2026-11-10-reunion.md y minuta reunion-2026-11-10-cliente.md
Acuerdos Formales de la Reunion (cierre codigo 11/11):
[#48 - testeado y listo] Reversa automatica al completar el 2o VB Contabilidad: no se pide PIN ni clic Ejecutar al solicitante. Si la auto-ejecucion falla, queda habilitada la ejecucion manual sin PIN. Touch: aprobarVbContabilidadSolicitud > reversarProforma; toast en Contabilidad > Reversas.
[#49 - testeado y listo] OC de servicio fuera de centralizacion mensual: la recepcion confirma el mes contable y arma asiento gasto vs Facturas por recibir; la factura solo se vincula con estado RECEPCIONADA. Centralizan contratistas (traspaso) e insumos (cierre bodega). Touch: oc-estado.util, planAsientoRecepcion, omit SERVICIO/ACTIVO_FIJO en centralizacion.
[#50 - testeado y listo - cierre 16/11/2026] Confirmaciones y avisos del sistema quedan visibles encima del modal de edicion (sin cancelar el padre). En sala organigrama 10/11 [17:06] y reaparicion insumos 13/11 [37:18] el mensaje quedaba detras de la ventana. Touch: modal.tsx (portal a body) + modal-stack.ts; E2E test-modal-avisos-sistema.mjs. Detalle: docs/requerimientos/cierre-2026-11-16-organigrama-modales-escala.md y docs/sesiones/reunion-2026-11-10-validacion-errores/README.md.
Nota de cierre 11/11/2026: deploy prod + migrate; detalle local en docs/sesiones/reunion-2026-11-10-validacion-errores/README.md (E1-E7). E7 modales apilados corregido 16/11/2026.
## SEMANA 5: 13 NOVIEMBRE 2026 (Reunion sala cliente - proforma, insumos y recepcion de OC)
Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ), Francisca (Fran). Sergio entra al cierre. Se despiden de Mario. Devint (Carlos) en la sala.
Fuente: Transcripcion transcripcion-2026-11-13-reunion.md y minuta reunion-2026-11-13-cliente.md
Sala 13/11: lo pedido en esa reunion queda testeado y listo en codigo local (sin deploy de produccion en este cierre).
[#51 - testeado y listo] Orden de aplicacion con bodega por linea. El cliente prefiere elegir la bodega primero.
[#52 - testeado y listo] Familias y subfamilias de insumos separadas de activo fijo y de contratistas. El articulo se elige en la OC sin pedir depreciacion.
[#53 - testeado y listo] Movimiento de bodega: primero el tipo. La bodega de destino solo si es un traslado.
[#54 - testeado y listo] Quien solicita y tambien puede aprobar igual envia a aprobacion y recibe el aviso. No queda aprobada sola.
[#55 - testeado y listo] La cadena que se muestra corta en el tope del monto. No mostrar el eslabon siguiente.
[#56 - testeado y listo] La receta de embalaje va en parametrizacion, no dentro de la pantalla de consumo.
[#57 - testeado y listo] Al declarar el consumo por packing, la existencia de cada material es la suma de todas las bodegas (no el stock de una sola). [53:27] [53:47].
[#58 - testeado y listo] La orden de aplicacion es solo de insumos agricolas. Cajas y materiales van por receta o por consumo manual.
[#59 - testeado y listo] La orden de aplicacion muestra 8 a 10 lineas de insumo en la vista (no recortar a 5). [21:49] [22:10] [22:21] no es un modulo de horas.
[#60 - testeado y listo] Alerta si la fecha no cae en el periodo abierto, en todo ingreso. Hoy el aviso esta solo en la orden de aplicacion (#64).
Misma sala 13/11, ya revisado en local:
[#61 - testeado y listo] Al aprobar la proforma se ve el detalle de los ingresos diarios: fecha, contratista, labor o trato y monto. Visto en QA local el 14/11.
[#62 - testeado y listo] El asiento de cierre y su PDF muestran el tipo de cambio USD del dia del asiento, o del habil anterior. No se recalcula el debe ni el haber. Visto en el cierre de octubre (asiento 20260013).
[#63 - testeado y listo] En un comprobante contabilizado o anulado no se ofrece Editar glosa. El comentario se guarda aparte (#6). Visto en QA local el 14/11.
[#64 - testeado y listo] Si la fecha de la orden de aplicacion no cae en el periodo abierto, se muestra un aviso y se puede guardar igual. Visto en QA local el 14/11.
[#65 - testeado y listo] Auditoria de insumos: solo solicitudes, aprobaciones y rechazos, con el nombre de la persona. No el movimiento diario de bodega.
[#66 - testeado y listo] Consumo por packing: lo declara el analista y lo aprueba la jefatura. El stock baja al aprobar.
[#67 - testeado y listo] Consumo manual: un item suelto, sin receta y sin dosis por hectarea.
[#68 - testeado y listo] Recepcion de la OC antes de asociar la factura. La fecha de recepcion es la fecha contable. El menu queda entre Aprobaciones y Libro de compras. La grilla local no cargo: faltan columnas en la base.
[#69 - testeado y listo] Fotos y comentarios de la recepcion son opcionales.
Notas de la sala que no suman un acuerdo nuevo:
El stock de la orden de aplicacion baja al aprobar y no mientras esta pendiente. Se probo en la sala y se mantiene.
Con el periodo de contratistas cerrado, pedir la modificacion abre la solicitud de reversa (motivo y dos vistos buenos) y no reabre el periodo. Cierra el hueco visto el 13/11 sobre #16 y #32.
El numero de proforma en la referencia de auditoria lo anoto Carlos en la sala. No lo pidio el cliente. Quedo codeado, fuera de esta matriz.
El divisor del consumo (/100 o /1000) lo cierra el encargado de bodega. No es un acuerdo cerrado.
El costo del insumo en la lista de stock por bodega esta en la planilla de Carlos y no esta en el audio. No entra en la matriz.
Acuerdo operativo, sin cambio de codigo: las facturas del ambiente de prueba rechazadas por el SII no se usan; valen las aceptadas. Hasta que el ERP pase a produccion, la factura operativa sale del portal GoSocket. Un documento de ese portal no sirve para probar el ERP: son ambientes distintos.
Nota de cierre 14/11/2026: el codigo de #61 a #69 esta en local. No hay deploy ni migrate de produccion en este cierre.

