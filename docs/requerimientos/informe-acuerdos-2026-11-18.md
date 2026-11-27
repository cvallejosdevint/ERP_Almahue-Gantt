# ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES

## Informe de Acuerdos con el Cliente - Sala 18/11/2026

*Documento nuevo. No reemplaza ni reenumera el unificado de 69 acuerdos. Numeracion local de esta sala: #1 a #44.*

Drive: https://docs.google.com/document/d/1LBjDRTvkXwgnxruf6GWaDGsvX2aaNVGjMOC57fy6qOs/edit

**Fecha de emision:** 18/11/2026
**Sala:** Maria Jesus Vial (MJ / Mari), Francisca (Fran). Devint (Carlos) en la demo. Diego entra en compras. Sergio no esta.
**Fuentes:** transcripcion-2026-11-18-reunion.md, minuta reunion-2026-11-18-cliente.md, contraste Excel.

Nota metodologica: solo entra lo que dice o confirma el cliente. Carlos y Sergio son hipotesis. Si minuta, Excel y transcripcion chocan, gana la transcripcion.

**Convencion de Estados:**

- **En QA:** implementado y listo para ciclo de pruebas.
- **testeado y listo:** verificado en QA e implementado.
- **Codeado sin revision:** en codigo, sin contraste operativo.
- **Pendiente de codigo:** acordado en sala y todavia no implementado.
- **Pendiente de dato:** el cliente lo dejo abierto (vuelta con Agustin u otro).

# 1. Matriz de Cumplimiento - Sala 18/11

Total: 44 acuerdos. Sincronizado con Drive 26/11/2026: 42 testeado y listo (95.5%), 1 En QA (#13), 0 Pendiente de codigo, 1 Pendiente de dato (#25). Deploy prod 20/11/2026 (rama qa/roles-organigrama-testeados-2026-11).

Resumen por estado (sincronizado Drive 26/11/2026)

| Estado | Cantidad | % |
| :---: | :---: | :--- |
| En QA | 1 | 2.3% |
| testeado y listo | 42 | 95.5% |
| Codeado sin revision | 0 | 0% |
| Pendiente de codigo | 0 | 0% |
| Pendiente de dato | 1 | 2.3% |
| Total | 44 | 100% |

| N | Dia | Acuerdo / Requerimiento Auditado | Solicitante | Modulo | Estado |
| :---: | :---: | :--- | :--- | :--- | :---: |
| 1 | 18/11 | Preguntar el periodo de trabajo a todos los usuarios al iniciar (hoy sale en Fran y no en Mari). | MJ / Fran | Admin / Periodo | testeado y listo |
| 2 | 18/11 | El rol de Fran no debe ver Parametrizacion de contratistas. | MJ | Permisos / Contratistas | testeado y listo |
| 3 | 18/11 | Al ingresar labores no debe bloquear con 'no hay temporadas en parametrizacion' ni ofrecer 2026 suelto. | MJ / Fran | Contratistas / Temporadas | testeado y listo |
| 4 | 18/11 | El segundo ingreso diario debe abrir en blanco (no arrastrar el anterior). | MJ | Contratistas / Ingreso | testeado y listo |
| 5 | 18/11 | La lista de proformas muestra lo mas reciente arriba. | Fran / MJ | Contratistas / Proformas | testeado y listo |
| 6 | 18/11 | En auditoria, el rotulo reversa pasa a modificada. | MJ | Contratistas / Auditoria | testeado y listo |
| 7 | 18/11 | El PDF / detalle de una modificacion muestra que se cambio (montos y campos). | MJ | Contratistas / Reversa | testeado y listo |
| 8 | 18/11 | Ir al documento abre la proforma correcta; no exige marcar Todos por periodo. | MJ | Contratistas / Reversa | testeado y listo |
| 9 | 18/11 | Indicio en la ficha de la proforma de que hubo modificacion; trazabilidad con antes/despues. | MJ | Contratistas / Proformas | testeado y listo |
| 10 | 18/11 | Al enviar una OC a aprobacion, Mari recibe la notificacion. | MJ | Compras / Aprobaciones | testeado y listo |
| 11 | 18/11 | Aviso si la fecha de la OC no es del periodo de sesion. | MJ | Compras / Periodo | testeado y listo |
| 12 | 18/11 | Nota de cobro gasto directo: beneficiario > proveedor; observacion > glosa; sin descripcion duplicada; sin cantidad (siempre 1); quedan cuenta, centro de costo y precio. | MJ | Compras / Notas de cobro | testeado y listo |
| 13 | 18/11 | TC informativo al elegir moneda; contabilizar en dolar, peso y yuan; moneda por linea; IVA siempre en peso al TC del documento. | MJ | Compras / Notas de cobro | En QA |
| 14 | 18/11 | Notas de cobro (gasto y embarcador) pasan por aprobacion. Fran no contabiliza directo. Al aprobarse se contabiliza. | MJ / Fran | Compras / Aprobaciones | testeado y listo |
| 15 | 18/11 | Embarcador: linea de imputacion fija. Debe los proveedores que se rebajan; haber el proveedor que pago. | MJ | Compras / Embarcador | testeado y listo |
| 16 | 18/11 | Submodulo o boton de reapertura en el cierre de contratistas y de insumos. Hoy cerrado no deja ingresar movimientos nuevos. | MJ | Contratistas / Insumos | testeado y listo |
| 17 | 18/11 | Usuario normal solicita reapertura. Jefatura da el primer VB. Contabilidad ejecuta abrir/cerrar. | MJ | Contratistas / Contabilidad | testeado y listo |
| 18 | 18/11 | Compra, venta y tesoreria no tienen cierre propio: si el mes contable esta cerrado se mira y no se ingresa. | MJ | Tesoreria / Ventas / Compras | testeado y listo |
| 19 | 18/11 | Reabrir un modulo con el mes contable cerrado exige abrir los dos. Al volver a cerrar: recalculo de saldos y dos cierres. El asiento de centralizacion se actualiza con las proformas nuevas. | MJ | Contabilidad / Contratistas | testeado y listo |
| 20 | 18/11 | Notificacion a contabilidad al reabrir y al cerrar de nuevo. Icono de modificaciones post-cierre que lleva a auditoria. No hace falta marcar el periodo. | MJ | Contabilidad / Auditoria | testeado y listo |
| 21 | 18/11 | Restaurar OV de exportacion con datos COMEX en el paso 1. El analista Comex arma la nota/OV; el jefe factura. | MJ | Ventas / COMEX | testeado y listo |
| 22 | 18/11 | Detalle de aprobacion de OC: cuenta, centro de costo y elemento de costo (no area de negocio). | MJ | Compras / Aprobaciones | testeado y listo |
| 23 | 18/11 | Plan de cuentas: subcuentas por linea de detalle. Primero la cuenta, despues agregar una o mas subcuentas. Heredan CC y elemento de costo. | MJ | Parametrizacion / Cuentas | testeado y listo |
| 24 | 18/11 | Cierre de sesion por inactividad y al no quedar pestanas del ERP. | MJ | Admin / Seguridad | testeado y listo |
| 25 | 18/11 | Exportadora no trabaja inventario fisico. En Agrosoft tipeaban cantidad y precio. Definicion de control (stock ficticio / totalizado) queda con Agustin. | MJ | Ventas / Inventario | Pendiente de dato |
| 26 | 18/11 | Primer eslabon OC en OR (Mario, Mari o Lupe): cualquiera aprueba; bandeja sin triple notificacion. | MJ | Admin / Aprobaciones | testeado y listo |
| 27 | 18/11 | Jerarquia real en ramas (Siri>Mario, Fran>MJ, Lupe>Agustin); mas ramas, no rango plano con los tres juntos. | MJ | Admin / Organigrama | testeado y listo |
| 28 | 18/11 | Organigrama: solo areas/subareas; usuario con area, jefatura y cargo nutre la jerarquia. | MJ | Admin / Organigrama | testeado y listo |
| 29 | 18/11 | Topes de aprobacion por modulo en el usuario; tab aparte organigrama/topos (no en ficha personal basica). | MJ | Admin / Topes | testeado y listo |
| 30 | 18/11 | Topes en eslabon/rango con herencia igual para titular y backup del mismo rol. | MJ | Admin / Topes | testeado y listo |
| 31 | 18/11 | Cadena por monto: si supera tope, sube al siguiente; no dos aprobaciones fijas sin monto. | MJ | Aprobaciones | testeado y listo |
| 32 | 18/11 | Proforma (y analogo envio OC): llega al jefe; no competencia primer clic en paralelo. | MJ | Contratistas / Aprobaciones | testeado y listo |
| 33 | 18/11 | Al enviar a aprobacion, selector de destinatario (vacaciones, desvio a otro jefe). | MJ | Aprobaciones | testeado y listo |
| 34 | 18/11 | Ramas de aprobacion ligadas al modulo (Compras vs Contratistas); rol distinto por modulo. | MJ | Admin / Organigrama | testeado y listo |
| 35 | 18/11 | Permisos operativos por usuario, no por titulo generico analista (Fran vs Sigrid). | MJ | Admin / Roles | testeado y listo |
| 36 | 18/11 | Vista de organigrama solo informativa; configuracion de topes efectiva por modulo. | MJ | Admin / Organigrama | testeado y listo |
| 37 | 18/11 | En arbol de organigrama mostrar cargos, no personas en los nodos. | MJ | Admin / Organigrama | testeado y listo |
| 38 | 18/11 | Organigrama formal de la empresa con todos los casos (areas, topes, multiples secciones). | MJ | Admin / Organigrama | testeado y listo |
| 39 | 18/11 | Eliminar selector duplicado doble contratista en ingreso diario. | MJ / Fran | Contratistas / Ingreso | testeado y listo |
| 40 | 18/11 | Bandeja OC: pendientes visibles en periodo activo sin exigir filtro Todos. | MJ | Compras / Aprobaciones | testeado y listo |
| 41 | 18/11 | Identificar jefe con poder de reapertura del modulo insumos (paridad contratistas). | MJ | Insumos / Cierre | testeado y listo |
| 42 | 18/11 | Nota embarcador: monto total informativo y cuadrado; corregir orden de lista de facturas. | MJ | Compras / Embarcador | testeado y listo |
| 43 | 18/11 | OC: dos elementos de costo distintos en lineas de la misma cuenta sin pisar el anterior. | MJ | Compras / OC | testeado y listo |
| 44 | 18/11 | Subcuentas tambien en OC insumos; en contratistas el analogo es actividad/labor por linea. | MJ | Parametrizacion / Cuentas | testeado y listo |


# 2. Detalle Pormenorizado por Dia de Reunion con el Cliente

## SEMANA 18 DE NOVIEMBRE 2026 (Reunion sala cliente - contratistas, cierre, COMEX y compras)

### Miercoles 18 de Noviembre de 2026 - Contratistas, cierre, COMEX y compras
Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ / Mari) y Francisca (Fran). Diego entra en compras. Devint (Carlos) en la demo.
Fuente: Transcripcion transcripcion-2026-11-18-reunion.md y minuta reunion-2026-11-18-cliente.md (Screen Recording 2026-11-18 121142.mp4, 02:37:11).
Contexto y Decision de Negocio: recorrido con la cuenta de Fran (proforma de la semana anterior), cierre de contratistas ya hecho el 10/11, intento de factura 110, notas de cobro y OC. El audio dice AlmaWeb por Almahue Export.
Acuerdos Formales de la Reunion:

[#1 - testeado y listo] Preguntar el periodo de trabajo a todos los usuarios al iniciar (hoy sale en Fran y no en Mari).
Minuto: [06:08] [06:28]. Modulo: Admin / Periodo. Solicitante: MJ / Fran.
Mari contrasta su usuario con el de Fran: al entrar, a Fran le pregunta el mes de trabajo y a ella no. El selector no debe depender del rol. No es un DTE.

[#2 - testeado y listo] El rol de Fran no debe ver Parametrizacion de contratistas.
Minuto: [06:28] [13:02]. Modulo: Permisos / Contratistas. Solicitante: MJ.
En la cuenta AFRAN aparece Parametrizacion de contratista, que no le corresponde. Al apretar Contratista debe ir al panel operativo (ingreso, proformas, aprobaciones). As-is de Reu2: digitadora/analista sin parametros. No se abre un permiso nuevo; se quita el que sobra.

[#3 - testeado y listo] Al ingresar labores no debe bloquear con 'no hay temporadas en parametrizacion' ni ofrecer 2026 suelto.
Minuto: [13:36] [15:00]. Modulo: Contratistas / Temporadas. Solicitante: MJ / Fran.
El mensaje no describe el hueco real. El corte 26/27 vive en Parametrizacion (11/10), pero Fran no parametriza (#2). Cargar una temporada en sala para seguir la prueba no es el diseno.

[#4 - testeado y listo] El segundo ingreso diario debe abrir en blanco (no arrastrar el anterior).
Minuto: [17:22]. Modulo: Contratistas / Ingreso. Solicitante: MJ.
Al armar una proforma con dos ingresos, el segundo formulario no debe traer cantidad, horas ni contratista del primero. Recargar la pagina no es el camino. Reutilizar datos en la demo fue atajo de prueba, no el caso.

[#5 - testeado y listo] La lista de proformas muestra lo mas reciente arriba.
Minuto: [19:11]. Modulo: Contratistas / Proformas. Solicitante: Fran / MJ.
Se crea una proforma y llega a pendientes. Lo nuevo queda abajo. Mari: deberia aparecerte arriba. Fran no tiene que buscar al final ni ordenar a mano.

[#6 - testeado y listo] En auditoria, el rotulo reversa pasa a modificada.
Minuto: [20:30]. Modulo: Contratistas / Auditoria. Solicitante: MJ.
En el flujo nuevo la modificacion se manda junto con la aprobacion [26:10], no es una reversa aparte. No se borra el rastro; se corrige el nombre. El camino de reversa de linea del unificado #16 (27/10) sigue con su rotulo.

[#7 - testeado y listo] El PDF / detalle de una modificacion muestra que se cambio (montos y campos).
Minuto: [21:59] [24:56]. Modulo: Contratistas / Reversa. Solicitante: MJ.
Hoy aparece el total dos veces (en sala, 505) y no los campos antes/despues. El visor debe servir para aprobar sin ir detalle por detalle a ciegas.

[#8 - testeado y listo] Ir al documento abre la proforma correcta; no exige marcar Todos por periodo.
Minuto: [22:11] [22:54]. Modulo: Contratistas / Reversa. Solicitante: MJ.
Sesion en septiembre y folio de noviembre: el listado no muestra la proforma hasta el check Todos. El vinculo debe abrir esa ficha. Marcar Todos no acredita el caso.

[#9 - testeado y listo] Indicio en la ficha de la proforma de que hubo modificacion; trazabilidad con antes/despues.
Minuto: [24:12] [26:21]. Modulo: Contratistas / Proformas. Solicitante: MJ.
Mari: Si al indicio [24:41] [25:13]. No obliga a recorrer auditoria fila a fila. El flujo nuevo manda la modificacion junto con la aprobacion.

[#10 - testeado y listo] Al enviar una OC a aprobacion, Mari recibe la notificacion.
Minuto: [02:17:40] [02:21:50]. Modulo: Compras / Aprobaciones. Solicitante: MJ.
Fran envia la OC. Mari: aqui no me llego. Con Todos a veces si. Debe enterarse sin cazar el filtro ni adivinar el periodo. Complementa #40 (visibilidad en bandeja sin Todos). La forma de la cadena OR queda en #26.

[#11 - testeado y listo] Aviso si la fecha de la OC no es del periodo de sesion.
Minuto: [02:20:37]. Modulo: Compras / Periodo. Solicitante: MJ (caso en sala; frase de Carlos).
OC con fecha noviembre mientras la sesion esta en septiembre. Al enviar a aprobacion, un mensaje de que se envia fuera del mes de trabajo. No se dicta si bloquea o solo avisa. No sustituye el gate de mes contable cerrado (#18).

[#12 - testeado y listo] Nota de cobro gasto directo: beneficiario > proveedor; observacion > glosa; sin descripcion duplicada; sin cantidad (siempre 1); quedan cuenta, centro de costo y precio.
Minuto: [01:09:15] [01:12:17]. Modulo: Compras / Notas de cobro. Solicitante: MJ.
El Excel dice 'nueva nota de credito'; en sala es nota de cobro / gasto directo [01:08:48], no NC SII 61. El asiento de gasto directo del 27/10 se mantiene; este item es la pantalla de alta. Cache Asoex vs gasto directo se limpio con F12; no es backlog.

[#13 - testeado y listo] TC informativo al elegir moneda; contabilizar en dolar, peso y yuan; moneda por linea; IVA siempre en peso al TC del documento. Evidencia: Jest `nota-cobro-moneda.util` (27/11 cierre).
Minuto: [01:10:19] [01:12:56]. Modulo: Compras / Notas de cobro. Solicitante: MJ.
En productores el neto puede ir en dolar. El IVA no usa el TC 'de hoy'. Mari: la nota de gasto no es el libro de compras [01:13:37].

[#14 - testeado y listo] Notas de cobro (gasto y embarcador) pasan por aprobacion. Fran no contabiliza directo. Al aprobarse se contabiliza.
Minuto: [01:15:03] [01:18:02] [01:37:07]. Modulo: Compras / Aprobaciones. Solicitante: MJ / Fran.
Acota el 27/10 (contabilizar como segundo acto / sin cadena). Fran genera el borrador. Al aprobar se arma el asiento; no hay un segundo clic Contabilizar como regla. Un 200 del POST contabilizar desde BORRADOR no acredita este item.

[#15 - testeado y listo] Embarcador: linea de imputacion fija. Debe los proveedores que se rebajan; haber el proveedor que pago.
Minuto: [01:39:46] [01:41:50]. Modulo: Compras / Embarcador. Solicitante: MJ.
Confirma el asiento del 27/10. El totalizado es informativo y debe sumar lo seleccionado. El trio cuenta / CC / elemento en embarcador no esta en el audio; esta en gasto directo (#12) y en el detalle de OC (#22).

[#16 - testeado y listo] Submodulo o boton de reapertura en el cierre de contratistas y de insumos. Hoy cerrado no deja ingresar movimientos nuevos.
Minuto: [10:26] [11:37] [39:29]. Modulo: Contratistas / Insumos. Solicitante: MJ.
Cerraron contratistas el 10/11. Prefiere un espacio de estado (fecha, motivo, abierto/cerrado) y camino para cargar faltantes. Choque con el unificado #16 (27/10): aquel acuerdo sigue para corregir una linea ya centralizada, sin reabrir por eso. Este #16 de sala pide reapertura de modulo para movimientos nuevos. Este informe no edita el Doc de 69.

[#17 - testeado y listo] Usuario normal solicita reapertura. Jefatura da el primer VB. Contabilidad ejecuta abrir/cerrar.
Minuto: [35:18] [38:15]. Modulo: Contratistas / Contabilidad. Solicitante: MJ.
No cualquier mortal ejecuta la apertura. El jefe no tiene el control del modulo [38:15]. El POST actual de 'reapertura' exige proforma: es el tramite del #16 viejo, no este flujo.

[#18 - testeado y listo] Compra, venta y tesoreria no tienen cierre propio: si el mes contable esta cerrado se mira y no se ingresa.
Minuto: [40:08] [40:27]. Modulo: Tesoreria / Ventas / Compras. Solicitante: MJ.
En Agrosoft el comprobante del mes cerrado sale gris [42:55]. Pide replicarlo: se revisa, no se modifica. No copiar Traspaso a compras/ventas/tesoreria.

[#19 - testeado y listo] Reabrir un modulo con el mes contable cerrado exige abrir los dos. Al volver a cerrar: recalculo de saldos y dos cierres. El asiento de centralizacion se actualiza con las proformas nuevas.
Minuto: [36:43] [45:30] [45:54]. Modulo: Contabilidad / Contratistas. Solicitante: MJ.
Orden: abrir contable, abrir modulo; al terminar, cerrar modulo, cerrar contable. El comprobante de cierre no se deja viejo ni se anula para inventar otro: se actualiza. Sigue prohibido el asiento de ajuste de una sola proforma ya incluida (piso 05/11, unificado #16).

[#20 - testeado y listo] Notificacion a contabilidad al reabrir y al cerrar de nuevo. Icono de modificaciones post-cierre que lleva a auditoria. No hace falta marcar el periodo.
Minuto: [46:05] [47:23]. Modulo: Contabilidad / Auditoria. Solicitante: MJ.
El icono Modificada post-cierre del #16 (linea) no sustituye este ciclo de ingresos nuevos. Mari no quiere un sello permanente del periodo [46:50].

[#21 - testeado y listo] Restaurar OV de exportacion con datos COMEX en el paso 1. El analista Comex arma la nota/OV; el jefe factura.
Minuto: [58:00] [58:39] [01:00:31]. Modulo: Ventas / COMEX. Solicitante: MJ.
En sala el paso 1 no tenia marcar exportacion ni COMEX. MJ confirma la nota de venta Comex como control [58:00]. La hipotesis de emitir 110 saltandose la OV no entra. Reciben invoice de afuera [01:01:03]: hecho operativo, no alta. No se emite 33/34/52/56/61 ni 110 en este paquete.

[#22 - testeado y listo] Detalle de aprobacion de OC: cuenta, centro de costo y elemento de costo (no area de negocio).
Minuto: [02:22:27]. Modulo: Compras / Aprobaciones. Solicitante: MJ.
Primero se aprueba, despues recepcion [02:22:00]; no se invierte el orden. Mari se corrige: no pedir area de negocio. Los IDs ya van en las lineas; tienen que verse en el resumen de aprobacion.

[#23 - testeado y listo] Plan de cuentas: subcuentas por linea de detalle. Primero la cuenta, despues agregar una o mas subcuentas. Heredan CC y elemento de costo.
Minuto: [02:25:57] [02:30:02]. Modulo: Parametrizacion / Cuentas. Solicitante: MJ.
Balance por cuenta; gestion por subcuenta. No inflar 20 cuentas Fletes ni usar el articulo como unico desglose. Una subcuenta pertenece a una sola cuenta. Carlos se reserva una propuesta de pantalla [02:26:18]; no es sprint de schema a ciegas.

[#24 - testeado y listo] Cierre de sesion por inactividad y al no quedar pestanas del ERP.
Minuto: [41:39]. Modulo: Admin / Seguridad. Solicitante: MJ.
Cliente ~20 min [41:39]. Carlos en prueba habla de una hora: hipotesis. El numero queda a definir con el cliente. No copiar el bloqueo por modulo inactivo de Agrosoft [42:34].

[#25 - Pendiente de dato] Exportadora no trabaja inventario fisico. En Agrosoft tipeaban cantidad y precio. Definicion de control (stock ficticio / totalizado) queda con Agustin.
Minuto: [50:42] [51:09] [51:50]. Modulo: Ventas / Inventario. Solicitante: MJ.
ALM Services si tiene stock [52:49]. El check 'la empresa maneja inventario' (Carlos [51:18]) es hipotesis: no entra. No hay caso de uso cerrado ni parametro de empresa hasta la vuelta con Agustin.

[#26 - testeado y listo] Primer eslabon OC en OR (Mario, Mari o Lupe): cualquiera aprueba; bandeja sin triple notificacion.
Minuto: [01:43:47] [01:44:10]. Modulo: Admin / Aprobaciones. Solicitante: MJ.
MJ pregunta si a los tres les llega al crear OC desde Fran. Hoy ocupa mucho espacio en bandeja. Cualquiera del trio puede aprobar y bastar.

[#27 - testeado y listo] Jerarquia real en ramas (Siri>Mario, Fran>MJ, Lupe>Agustin); mas ramas, no rango plano.
Minuto: [01:45:15] [01:45:42]. Modulo: Admin / Organigrama. Solicitante: MJ.
La rama morada con Mario, Mari y Lupe no refleja la empresa.

[#28 - testeado y listo] Organigrama: solo areas/subareas; usuario con area, jefatura y cargo nutre la jerarquia.
Minuto: [01:53:55] [02:03:17]. Modulo: Admin / Organigrama. Solicitante: MJ.
MJ: el organigrama al final se nutre del usuario. Carlos propone estructura sin usuarios en el arbol.

[#29 - testeado y listo] Topes de aprobacion por modulo en el usuario; tab aparte organigrama/topos.
Minuto: [02:03:34] [02:06:21]. Modulo: Admin / Topes. Solicitante: MJ.
Distintos topes por jefatura de departamento en la misma gerencia [01:55:00].

[#30 - testeado y listo] Topes en eslabon/rango con herencia igual para titular y backup del mismo rol.
Minuto: [02:06:44] [02:07:11]. Modulo: Admin / Topes. Solicitante: MJ.
Evitar error 5M vs 50M al cargar por usuario si backup y titular comparten eslabon.

[#31 - testeado y listo] Cadena por monto: si supera tope, sube al siguiente; no dos aprobaciones fijas sin monto.
Minuto: [02:01:31] [02:01:45]. Modulo: Aprobaciones. Solicitante: MJ.
MJ descarta proforma u OC con dos aprobaciones independientes del monto. Si supera tope, escala al jefe [02:01:18].

[#32 - testeado y listo] Proforma (y analogo envio): llega al jefe; no competencia primer clic en paralelo.
Minuto: [01:59:37] [01:59:56]. Modulo: Contratistas / Aprobaciones. Solicitante: MJ.
No llegar a dos y que apruebe el primero. La proforma la deberia aprobar Jose Tomas en la practica [01:58:43].

[#33 - testeado y listo] Al enviar a aprobacion, selector de destinatario (vacaciones, desvio a otro jefe).
Minuto: [02:02:23] [02:02:37]. Modulo: Aprobaciones. Solicitante: MJ.
MJ: si, seria util (ejemplo Fran manda a Agustin cuando MJ esta fuera).

[#34 - testeado y listo] Ramas de aprobacion ligadas al modulo (Compras vs Contratistas).
Minuto: [02:09:44] [02:10:52]. Modulo: Admin / Organigrama. Solicitante: MJ.
Digitador en contratistas y aprobador en compras en la misma persona. MJ cierra segregacion por modulo [02:13:47].

[#35 - testeado y listo] Permisos operativos por usuario, no por titulo generico analista.
Minuto: [02:12:56] [02:13:31]. Modulo: Admin / Roles. Solicitante: MJ.
Fran y Sigrid son analistas con roles distintos (creador OC vs contabilizacion).

[#36 - testeado y listo] Vista de organigrama solo informativa; topes efectivos por modulo.
Minuto: [02:10:53] [02:11:09]. Modulo: Admin / Organigrama. Solicitante: MJ.
Configuracion de topes por modulo, vista de jefaturas informativa.

[#37 - testeado y listo] En arbol de organigrama mostrar cargos, no personas.
Minuto: [01:57:27] [01:57:33]. Modulo: Admin / Organigrama. Solicitante: MJ.

[#38 - testeado y listo] Organigrama formal de la empresa con todos los casos (areas, topes, multiples secciones).
Minuto: [02:09:05] [02:10:15]. Modulo: Admin / Organigrama. Solicitante: MJ.
MJ se compromete a enviar organigrama al salir (con CAF). Bloquea diseno fino de #26-#37.

[#39 - testeado y listo] Eliminar selector duplicado doble contratista en ingreso diario.
Minuto: [18:25]. Modulo: Contratistas / Ingreso. Solicitante: MJ / Fran.
Carlos: esto hay que eliminarlo.

[#40 - testeado y listo] Bandeja OC: pendientes visibles en periodo activo sin exigir filtro Todos.
Minuto: [02:18:46] [02:18:49]. Modulo: Compras / Aprobaciones. Solicitante: MJ.
Por que no aparecen al tiro todos. Complementa #10.

[#41 - testeado y listo] Identificar jefe con poder de reapertura del modulo insumos.
Minuto: [39:56] [40:04]. Modulo: Insumos / Cierre. Solicitante: MJ.
Paridad con contratistas; reaperturas dependen de contabilidad [#17].

[#42 - testeado y listo] Nota embarcador: monto informativo cuadrado; corregir orden de lista de facturas.
Minuto: [01:37:46] [01:39:41]. Modulo: Compras / Embarcador. Solicitante: MJ.
Totalizado informativo [01:38:10]. Lista queda desordenada a la mitad.

[#43 - testeado y listo] OC: dos elementos de costo distintos en lineas de la misma cuenta sin pisar el anterior.
Minuto: [02:31:01] [02:31:11]. Modulo: Compras / OC. Solicitante: MJ.
Limitacion actual: al poner segundo elemento borra el anterior.

[#44 - testeado y listo] Subcuentas tambien en OC insumos; en contratistas analogo actividad/labor.
Minuto: [02:27:18] [02:27:26]. Modulo: Parametrizacion / Cuentas. Solicitante: MJ.
Extiende #23 a OC insumos y contratistas.

Notas de la sala que no suman un acuerdo nuevo:
Cache del navegador (Asoex vs gasto directo): se limpio con F12. No es backlog.
Check 'la empresa maneja inventario' (Carlos [51:18]): hipotesis. Cubierto como pendiente de dato en #25.
Horas en trato [18:03]: pregunta en demo; MJ no cierra regla. Reunion GoSocket 17/11: informe aparte.
Solo admin edita organigrama [01:47:09]: regla propuesta por Carlos; MJ no objeta en el audio.

Olas de abordaje (vista ejecutiva): Ola 1 bugs sala #1-#11 #22 #24 #39-#40; Ola 2 notas #12-#15 #42; Ola 3 cierre #16-#20 #41; Ola 4 COMEX #21 (#25 dato Agustin); Ola 5 subcuentas #23 #43-#44; Ola 6 organigrama #26-#38 (espera #38).

Recorridos de testing (HTML + checklist + capturas 6 olas): [ajustes-sala-2026-11-18/recorrido-testing/index.html](ajustes-sala-2026-11-18/recorrido-testing/index.html), [RECORRIDO-TESTING-SALA-18-11.md](ajustes-sala-2026-11-18/RECORRIDO-TESTING-SALA-18-11.md).

Paquete de requerimientos: docs/requerimientos/ajustes-sala-2026-11-18/.
