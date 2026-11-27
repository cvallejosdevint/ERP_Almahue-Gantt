# Casos de uso: organigrama, escalas y complementos sala 18/11/2026

Fecha de lectura: 18/11/2026. Paquete hermano (sala #1-#25, sin organigrama): [`docs/requerimientos/ajustes-sala-2026-11-18/casos-de-uso.md`](../ajustes-sala-2026-11-18/casos-de-uso.md) (CU-01 a CU-24). Este archivo cubre **solo** organigrama/escalas/aprobaciones y complementos **#26 a #44** del [`informe-acuerdos-2026-11-18.md`](../informe-acuerdos-2026-11-18.md).

**#25** (inventario exportadora / Agustin): **no es caso de uso** en ningun paquete hasta nueva definicion.

Fuentes primarias: [`transcripcion-2026-11-18-reunion.md`](../../reuniones/transcripciones/transcripcion-2026-11-18-reunion.md), tramo organigrama [`transcripcion-whisper.md`](../../reuniones/medios/whisper-local/2026-11-18-reunion/transcripcion-whisper.md) `[01:43]` a `[02:13]`, correo MJ 18/11 (`ORGANIGRAMA EMPRESA ALM Y ALMAHUE.eml`), cajas PDF en [`organigrama-mj-2026-11-18/transcripcion-cajas.md`](../organigrama-mj-2026-11-18/transcripcion-cajas.md) y [`mapa-area-modulo.md`](../organigrama-mj-2026-11-18/mapa-area-modulo.md). Carlos en demo = hipotesis salvo confirmacion de MJ.

**Topes numericos:** el PDF y la sala no fijan montos. Donde el motor necesite cifra, el caso marca **Pendiente de dato** (no inventar).

**Veredictos de choque:**

- **Proformas / cadena:** lo dicho por MJ el 18/11 (`#32`, `[01:58:43]` a `[01:59:56]`) **gana** sobre el corte operativo del 21/08 que dejo proformas sin bandeja PIN de cadena (AGENTS.md D4). Este paquete documenta la regla de negocio pedida; no implementa codigo.
- **Selector destinatario (#33):** el default (jefe del area del documento) alinea con escalas por modulo. El **desvio explicito** (vacaciones, otro jefe) es la unica pieza que **pisa** el supuesto tipo Reu6 de escalas fijas sin eleccion del emisor: solo aplica cuando el usuario elige destinatario distinto al jefe por defecto.
- **Primer eslabon OR (#26):** reemplaza la notificacion triple Mario+Mari+Lupe; no restaurar competencia de primer clic en paralelo en ese eslabon.

## Enlaces a acuerdos #1-#25 (otro archivo)

| Informe # | Caso en ajustes-sala | Tema |
| :---: | :---: | :--- |
| #1 | CU-01 | Periodo al iniciar |
| #2 | CU-02 | Fran sin parametrizacion contratistas |
| #3 | CU-03 | Temporadas / ingreso labores |
| #4 | CU-04 | Segundo ingreso en blanco |
| #5 | CU-05 | Proformas recientes arriba |
| #6 | CU-06 | Rotulo modificada |
| #7 | CU-07 | PDF modificacion |
| #8 | CU-08 | Ir al documento |
| #9 | CU-09 | Indicio en ficha proforma |
| #10 | CU-21 | Notificacion OC a Mari |
| #11 | CU-22 | Aviso fecha OC fuera de periodo |
| #12 | CU-17 | Nota cobro gasto directo |
| #13 | CU-18 | TC / moneda nota cobro |
| #14 | CU-19 | Notas cobro por aprobacion |
| #15 | CU-20 | Embarcador debe/haber |
| #16 | CU-10 | Reapertura contratistas e insumos |
| #17 | CU-11 | VB jefatura + contabilidad reapertura |
| #18 | CU-12 | Mes contable cerrado compra/venta/teso |
| #19 | CU-13 | Reabrir modulo + contable |
| #20 | CU-14 | Notificacion contabilidad reapertura |
| #21 | CU-16 | OV exportacion COMEX paso 1 |
| #22 | CU-23 | Detalle aprobacion OC (CC/elemento) |
| #23 | CU-24 | Subcuentas plan de cuentas |
| #24 | CU-15 | Cierre sesion inactividad |
| #25 | - | Pendiente dato Agustin (no CU) |

Complementos #26-#44 que **tocan** el paquete anterior sin duplicarlo: #10 y **#40** (bandeja OC), **#39** (ingreso contratistas), **#41** (reapertura insumos), **#42-#44** (compras/contabilidad en lineas OC).

---

## Casos CU-ORG (numeracion local)

### CU-ORG-01. Primer eslabon OC en OR sin triple bandeja (#26)

- **Quien:** MJ.
- **Fuente:** `transcripcion-2026-11-18-reunion.md` `[01:43:47]` a `[01:44:10]`; informe #26.
- **Que pasa:** Hoy al crear OC desde Fran les llega a Mario, Mari y Lupe; el primero en aprobar avanza, pero la bandeja se llena. MJ pide que **cualquiera del trio pueda aprobar** sin ocupar triple espacio ni triple notificacion como regla de diseno objetivo (sustituye el OR paralelo del primer eslabon).
- **Documento:** OC en envio / bandeja de aprobacion Compras (eslabon inicial).
- **Datos que entran:** OC nueva, primer eslabon configurado con titulares OR (ej. gestion/conta segun organigrama vigente).
- **Datos que salen:** Una solicitud visible para el grupo OR; una aprobacion de cualquier titular cierra el eslabon.
- **Que debe quedar:** Sin triple fila obligatoria por el mismo eslabon. Relacionado con CU-21 (#10 notificacion) y CU-ORG-15 (#40 periodo activo).

### CU-ORG-02. Jerarquia en ramas reales (#27)

- **Quien:** MJ.
- **Fuente:** `[01:45:15]` a `[01:45:42]`; informe #27.
- **Que pasa:** La rama morada con Mario, Mari y Lupe al mismo nivel no refleja la empresa. Debe modelarse **Sigrid > Mario**, **Fran > MJ**, **Lupe > Agustin** (y mas ramas), no un rango plano con los tres juntos.
- **Documento:** Admin > Organigrama (estructura de areas/subareas y enlaces jerarquicos).
- **Datos que entran:** Usuarios con jefatura y area; estructura de cargos del PDF (#38).
- **Datos que salen:** Arbol con ramas padre-hijo coherentes con la operacion.
- **Que debe quedar:** Mas ramas, no un solo nodo con tres personas equivalentes.

### CU-ORG-03. Organigrama areas/subareas; usuario nutre jerarquia (#28)

- **Quien:** MJ.
- **Fuente:** `[01:53:55]` `[02:03:17]`; informe #28.
- **Que pasa:** El organigrama formal son **solo areas y subareas** (casillas sin personas). Al crear/editar usuario se define **area, jefatura y cargo**; con eso se arma la jerarquia operativa.
- **Documento:** Parametrizacion organigrama + ficha usuario (area, jefatura, cargo).
- **Datos que entran:** Estructura de areas; alta de usuario con jerarquia.
- **Datos que salen:** Vista informativa coherente; motor de aprobacion lee jefatura por usuario y modulo.
- **Que debe quedar:** Estructura primero; personas despues, en orden jerarquico (gerencia > jefaturas > operativos).

### CU-ORG-04. Tope = Hasta del eslabon; un arbol = un modulo

- **Quien:** MJ. Cierre `[02:06:44]` a `[02:07:11]` y `[02:09:30]` a `[02:11:03]`. Carlos `[02:06:15]` (tope en ficha de usuario) es hipotesis: **no entra**. El informe #29 mezclo esos minutos; no es fuente.
- **Fuente:** `transcripcion-2026-11-18-reunion.md`; dual JT `transcripcion-2026-11-10-reunion.md` `[01:51:34]`.
- **Que pasa:** Cada arbol de organigrama es **un** modulo de escala (Compras, Insumos o Contratistas). Comex/Packing/Admin son **subareas** del arbol Compras, no un segundo modulo en el mismo cargo. El tope es el **Hasta** del rango. Titular y backup del mismo eslabon heredan ese Hasta. JT con montos distintos = **dos cargos** (arbol Insumos y arbol Contratistas).
- **Documento:** Admin > Areas (organigrama). Ficha de usuario: solo lectura de areas + Hasta.
- **Datos que entran:** Area con un modulo; cargo con Hasta CLP/USD/CNY; personas en el eslabon.
- **Datos que salen:** Un grupo/escala por area. Sin matriz `topesPorModulo`. Cifras Pendiente de dato.
- **Que debe quedar:** Sin tres cajas CLP extra en el cargo. Sin tope editado por persona.

### CU-ORG-05. Titular y backup mismo tope en el eslabon (#30)

- **Quien:** MJ.
- **Fuente:** `[02:06:44]` a `[02:07:11]`; informe #30.
- **Que pasa:** Si titular y backup comparten eslabon, **heredan el mismo tope** en ese eslabon/modulo. Evita error tipo 5M vs 50M al cargar por usuario que deje al backup sin poder escalar.
- **Documento:** Configuracion de eslabon/rango + usuarios titular/backup.
- **Datos que entran:** Dos usuarios en el mismo eslabon de aprobacion.
- **Datos que salen:** Un solo tope efectivo por eslabon-modulo para ambos.
- **Que debe quedar:** Backup puede aprobar y escalar igual que titular en ese eslabon.

### CU-ORG-06. Cadena por monto; no dos aprobaciones fijas sin monto (#31)

- **Quien:** MJ.
- **Fuente:** `[02:01:31]` a `[02:01:45]`; informe #31.
- **Que pasa:** Si el monto **supera el tope** del aprobador, sube al siguiente (ej. JT 50M ejemplo en sala, Martin con tope mayor `[02:00:39]`). **No** dos aprobaciones obligatorias independientes del monto.
- **Documento:** OC, proforma u otro documento con cadena por modulo.
- **Datos que entran:** Monto del documento; topes por eslabon (**Pendiente de dato** numericos).
- **Datos que salen:** Escala secuencial solo cuando el monto lo exige.
- **Que debe quedar:** Sin eslabones "restrictivos" fijos tipo "siempre MJ y JT" sin relacion con monto.

### CU-ORG-07. Proforma (y analogo envio OC) al jefe; no primer clic paralelo (#32)

- **Quien:** MJ.
- **Fuente:** `[01:58:43]` `[01:59:37]` a `[01:59:56]`; informe #32.
- **Que pasa:** Al enviar proforma (y analogo en compras), la solicitud llega **al jefe del area** (en la practica **Jose Tomas** para contratistas). No compiten dos aprobadores en paralelo por el primer clic.
- **Documento:** Proforma contratistas (envio a aprobacion); analogo envio OC cuando aplique la misma regla de jefe unico.
- **Datos que entran:** Proforma/OC con area/modulo Contratistas (o equivalente).
- **Datos que salen:** Bandeja del jefe designado; una sola aprobacion inicial en ese eslabon.
- **Que debe quedar:** **Veredicto:** regla MJ 18/11 prevalece sobre corte 21/08 sin cadena PIN proforma. MJ puede aprobar en suplencia (`[01:58:52]`) vía backup/desvio (#33), no via carrera paralela.

### CU-ORG-08. Selector destinatario al enviar; default jefe; desvio vacaciones (#33)

- **Quien:** MJ.
- **Fuente:** `[01:59:48]` `[02:02:23]` a `[02:02:37]`; informe #33.
- **Que pasa:** Al enviar a aprobacion, el emisor puede **elegir destinatario** (ej. Fran manda a Agustin cuando MJ esta de vacaciones). **Default:** jefe del area del documento.
- **Documento:** Wizard envio a aprobacion (OC, proforma, etc.).
- **Datos que entran:** Documento con area/modulo; jefe calculado; opcional destinatario alternativo.
- **Datos que salen:** Solicitud en bandeja del destinatario elegido.
- **Que debe quedar:** Escalas Reu6 / parametrizacion fija aplican con default jefe. **Solo el desvio explicito** modifica el destinatario respecto de esa escala (pisar Reu6 unicamente en ese camino).

### CU-ORG-09. Ramas de aprobacion ligadas al modulo (#34)

- **Quien:** MJ.
- **Fuente:** `[02:09:44]` a `[02:10:52]` `[02:13:47]`; informe #34.
- **Que pasa:** Una persona puede ser digitador en Contratistas y aprobador en Compras. Las **ramas obedecen al modulo** activo, no a un titulo generico mezclado.
- **Documento:** Configuracion organigrama por modulo (Compras vs Contratistas vs otros).
- **Datos que entran:** Usuario con membresias distintas por modulo.
- **Datos que salen:** Cadena resuelta segun modulo del documento.
- **Que debe quedar:** Sin cruces de topes entre gerencias cuando MJ pide "pasteler a sus pasteles" (`[02:08:18]`): si JT no puede, escala a **su** jefe (Martin), no backup de otra gerencia como regla general.

### CU-ORG-10. Permisos operativos por usuario; Fran distinta de Sigrid (#35)

- **Quien:** MJ.
- **Fuente:** `[02:12:56]` a `[02:13:31]`; informe #35.
- **Que pasa:** Dos "analistas" no implican el mismo rol. **Fran** (contabilizacion, revision conta) **!=** **Sigrid** (creador OC para Mario, sin contabilizacion).
- **Documento:** Admin > usuario > permisos (no solo nombre de rol plantilla).
- **Datos que entran:** Francisca Vasquez vs Sigrid Cespedes (PDF).
- **Datos que salen:** Matrices de permiso distintas aunque el cargo diga analista.
- **Que debe quedar:** Permisos ligados a **usuario especifico**, coherente con modulo y organigrama.

### CU-ORG-11. Vista organigrama informativa; topes efectivos por modulo (#36)

- **Quien:** MJ.
- **Fuente:** `[02:10:53]` a `[02:11:09]`; informe #36.
- **Que pasa:** El arbol de organigrama es **solo referencia** (jefaturas posibles). La **configuracion que manda** es topes y cadenas **por modulo**.
- **Documento:** Pantalla organigrama (lectura) vs tab topes por modulo.
- **Datos que entran:** Estructura + parametrizacion por modulo.
- **Datos que salen:** Operador entiende quien es jefe sin editar topes desde el arbol.
- **Que debe quedar:** Topes no se pisan entre modulos al cruzar personas en varias ramas.

### CU-ORG-12. Nodos del arbol muestran cargos, no personas (#37)

- **Quien:** MJ.
- **Fuente:** `[01:57:27]` a `[01:57:33]`; informe #37.
- **Que pasa:** En el arbol de organigrama se muestran **nombres de cargo**, no fotos/lista de personas en cada caja.
- **Documento:** Vista Admin > Organigrama.
- **Datos que entran:** Estructura de cargos del PDF.
- **Datos que salen:** Nodos = cargo (ej. Jefe de contabilidad); personas se ven en usuario/ficha.
- **Que debe quedar:** Un cargo, una persona en la practica (`[01:58:21]`), pero el arbol no lista personas.

### CU-ORG-13. Cargar organigrama formal PDF con todos los casos (#38)

- **Quien:** MJ (compromiso al salir de sala).
- **Fuente:** `[02:09:05]` a `[02:10:15]`; correo 18/11; `transcripcion-cajas.md`; informe #38 **Pendiente de dato** hasta validacion completa.
- **Que pasa:** Importar/parametrizar la estructura **ORGANIGRAMA GENERAL Almahue Export** (areas, subareas, cargos: GG, GAF, G. Comercial, G. Produccion agricola sin cadena OC inventada, jefaturas Comex, Abastecimiento, Contabilidad, etc.). CAF en adjuntos no es organigrama.
- **Documento:** Parametrizacion empresa > organigrama base.
- **Datos que entran:** PDF horizontal niveles + correo MJ.
- **Datos que salen:** Areas/subareas listas para nutrir con usuarios (#28).
- **Que debe quedar:** Bloqueante de fino para #26-#37 hasta revision conjunta con MJ; **sin montos** en PDF (topes quedan Pendiente de dato). ALM Services: sin cajas en correo; no inventar ramas.

### CU-ORG-14. Eliminar selector duplicado doble contratista en ingreso (#39)

- **Quien:** MJ / Fran.
- **Fuente:** `[18:25]`; informe #39.
- **Que pasa:** En ingreso diario aparece control duplicado "doble contratista". Debe eliminarse.
- **Documento:** Contratistas > ingreso diario.
- **Datos que entran:** Pantalla de ingreso.
- **Datos que salen:** Un solo selector de contratista por linea.
- **Que debe quedar:** Complemento de sala; no afecta escalas pero figura en informe #26-#44.

### CU-ORG-15. Bandeja OC visible en periodo activo sin Todos (#40)

- **Quien:** MJ.
- **Fuente:** `[02:18:46]` a `[02:18:49]`; informe #40.
- **Que pasa:** Pendientes de OC deben verse en el periodo de trabajo activo sin marcar filtro **Todos**.
- **Documento:** Compras > bandeja aprobacion OC.
- **Datos que entran:** OC pendiente en mes distinto al de sesion o mismo mes.
- **Datos que salen:** Lista completa de pendientes relevantes al operador.
- **Que debe quedar:** Complementa CU-21 (#10). La forma de cadena post-#26 es por organigrama, no triple OR.

### CU-ORG-16. Jefe con poder de reapertura modulo insumos (#41)

- **Quien:** MJ.
- **Fuente:** `[39:56]` a `[40:04]`; informe #41.
- **Que pasa:** Identificar en organigrama/roles quien tiene **primer VB de reapertura** de insumos, paridad con contratistas; ejecucion final contabilidad (#17 del otro paquete).
- **Documento:** Insumos > cierre/reapertura + parametro jefatura.
- **Datos que entran:** Usuario jefe insumos/abastecimiento (PDF: Jose Tomas u otro que confirme MJ).
- **Datos que salen:** Flujo solicitud > jefatura > contabilidad.
- **Que debe quedar:** Misma logica de segregacion por modulo que aprobaciones.

### CU-ORG-17. Nota embarcador: total informativo y lista facturas (#42)

- **Quien:** MJ.
- **Fuente:** `[01:37:46]` a `[01:39:41]`; informe #42.
- **Que pasa:** Monto total informativo cuadrado; orden de lista de facturas corregido.
- **Documento:** Compras > nota embarcador.
- **Datos que entran:** Facturas seleccionadas.
- **Datos que salen:** Total coherente y lista ordenada.
- **Que debe quedar:** Complemento compras del informe #26-#44; embarcador puede seguir pasando por aprobacion (#14).

### CU-ORG-18. OC: dos elementos de costo en lineas misma cuenta (#43)

- **Quien:** MJ.
- **Fuente:** `[02:31:01]` a `[02:31:11]`; informe #43.
- **Que pasa:** Segunda linea con otro elemento de costo no debe borrar el primero en la misma cuenta.
- **Documento:** OC Compras (lineas).
- **Datos que entran:** Dos lineas, misma cuenta, distinto elemento.
- **Datos que salen:** Ambos elementos persisten.
- **Que debe quedar:** Coherente con detalle aprobacion #22 (CU-23).

### CU-ORG-19. Subcuentas en OC insumos; actividad/labor en contratistas (#44)

- **Quien:** MJ.
- **Fuente:** `[02:27:18]` a `[02:27:26]`; informe #44.
- **Que pasa:** Extender subcuentas (#23 / CU-24) a lineas OC insumos; en contratistas el analogo es actividad/labor por linea.
- **Documento:** OC insumos; proforma/lineas contratistas.
- **Datos que entran:** Cuenta + subcuenta o labor.
- **Datos que salen:** Desglose contable alineado a aprobacion.
- **Que debe quedar:** Parametrizacion previa de subcuentas/labores.

### CU-ORG-20. Correo MJ regla 1: OC Comex respeta organigrama y topes

- **Quien:** MJ (correo 18/11, parrafo 1).
- **Fuente:** `mapa-area-modulo.md` seccion Comex; no contradice `[01:43]`-`[02:13]`.
- **Que pasa:** OC del area **Comex** (analista Bastian Pozo > jefe Pia Maulen). **Dentro del tope** del Jefe Comex: aprueba **solo** Jefe Comex. **Sobre el tope:** Jefe Comex y despues **Gerencia Comercial** (Martin Claro).
- **Documento:** OC Comex (tipo/area Comex en compras).
- **Datos que entran:** Monto OC Comex; topes Jefe Comex y Gerencia Comercial (**Pendiente de dato**).
- **Datos que salen:** Cadena 1 o 2 eslabones segun monto.
- **Que debe quedar:** Area del **documento** Comex, no del emisor. Complementa CU-ORG-06 y CU-ORG-23.

### CU-ORG-21. Correo MJ regla 2: backup transversal conta; emisor cruzado OC Comex

- **Quien:** MJ (correo 18/11, parrafo 2).
- **Fuente:** `mapa-area-modulo.md` backup transversal; PDF: Fran = Analista contabilidad bajo MJ.
- **Que pasa:** Analista contable, Jefe conta y GAF son **backup transversal** (pueden visar en otras areas). Si **Analista Contable EMITE** OC Comex, la cadena sigue **Jefe Comex** (no jefe de conta). Segundo nivel por monto: **Gerente Comercial o GAF** (Agustin).
- **Documento:** OC Comex creada por Francisca Vasquez u otro conta.
- **Datos que entran:** Emisor conta; area documento Comex.
- **Datos que salen:** Primera aprobacion Pia (Jefe Comex); escalamiento segun tope a Martin o Agustin (**Pendiente de dato**).
- **Que debe quedar:** No redirigir automaticamente a MJ por ser jefa de conta. Ver CU-ORG-24.

### CU-ORG-22. Correo MJ regla 3: topes por modulo; JT insumos vs contratistas distintos

- **Quien:** MJ (correo 18/11, parrafo 3).
- **Fuente:** correo; sala `[01:55:11]` (tope jefe abastecimiento mayor que jefe comex en ejemplo); `#29`/`#34`.
- **Que pasa:** Topes se configuran **por modulo**, no por un rango generico unico. **Jefe Abastecimiento** tiene topes **distintos** en Insumos/OC vs Contratistas/proformas (dos cifras Pendiente de dato).
- **Documento:** Tab topes usuario-modulo.
- **Datos que entran:** Jose Tomas en modulo Compras/insumos vs Contratistas.
- **Datos que salen:** Dos limites independientes.
- **Que debe quedar:** No asumir un solo tope global por persona. Relaciona CU-ORG-04 y CU-ORG-25/26.

### CU-ORG-23. Area Comex: cadena OC/proforma segun PDF y correo

- **Quien:** MJ + mapa area.
- **Fuente:** PDF (Jefe Comercio Exterior, Analista Comex); CU-ORG-20; OV COMEX CU-16 (#21) es ventas, no esta cadena.
- **Que pasa:** Documentos Comex usan jefatura Pia Maulen y escalamiento a Gerencia Comercial por monto. Jefe Comex que emite no se auto-aprueba (diseno fase 2 / analogo sala).
- **Documento:** OC area Comex; notas venta exportacion en flujo comercial si comparten jefatura.
- **Datos que entran:** Area Comex en documento.
- **Datos que salen:** Cadena acotada a Comex + Comercial.
- **Que debe quedar:** Sin cadena OC via Gerencia Produccion Agricola (no citada en correo para OC).

### CU-ORG-24. Area Contabilidad: emisor cruzado y visado transversal

- **Quien:** MJ + correo 2.
- **Fuente:** PDF MJ, Fran, Lupe/tesoreria; mapa backup.
- **Que pasa:** Conta puede **emitir u operar** documentos de otra area; la **cadena sigue el area del documento**. MJ/Fran/Agustin como backup no sustituyen al Jefe Comex en el primer eslabon de una OC Comex.
- **Documento:** Cualquier OC/proforma con emisor de conta.
- **Datos que entran:** Emisor = rol conta; area linea/documento.
- **Datos que salen:** Aprobador inicial = jefe del area del gasto, no jefe conta salvo que el documento sea del area conta.
- **Que debe quedar:** Separar permiso conta (#35) de ruta de aprobacion.

### CU-ORG-25. Area Abastecimiento e Insumos: OC a JT y escalamiento Comercial

- **Quien:** MJ + PDF (JT, Roxana, Pablo).
- **Fuente:** `mapa-area-modulo.md`; sala `[02:00:39]` ejemplo monto.
- **Que pasa:** OC insumos/abastecimiento: analista/supervisor > **Jose Tomas**; si supera tope JT, escala a **Martin** (Gerencia Comercial). Backup GAF/conta en eslabon hereda tope (#30).
- **Documento:** OC modulo Compras area abastecimiento/insumos.
- **Datos que entran:** Lineas insumos; monto (**Pendiente de dato**).
- **Datos que salen:** Cadena Abastecimiento > Comercial si aplica.
- **Que debe quedar:** Distinto de cadena Comex aunque sea misma modulo Compras.

### CU-ORG-26. Area Contratistas: proforma a jefe JT; escala sin backup ajeno

- **Quien:** MJ.
- **Fuente:** `#32`; `[02:07:57]` a `[02:08:24]`; PDF JT + operativos contratistas.
- **Que pasa:** Proforma contratistas a **Jose Tomas**; si no puede, **Martin** (su jefe comercial), no MJ como backup de otra gerencia por defecto.
- **Documento:** Proforma contratistas envio a aprobacion.
- **Datos que entran:** Proforma con monto (**Pendiente de dato** tope JT contratistas).
- **Datos que salen:** Cadena Contratistas > Comercial.
- **Que debe quedar:** Gana regla 18/11 sobre ausencia bandeja 21/08. Topes modulo Contratistas != modulo Insumos (CU-ORG-22).

### CU-ORG-27. Area Comercial: segundo nivel por tope en Comex e Insumos

- **Quien:** MJ + PDF Martin Claro + correo 1.
- **Fuente:** mapa-area-modulo; sala escalamiento JT.
- **Que pasa:** **Gerencia Comercial** actua como siguiente eslabon cuando el monto supera tope del jefe de area (Comex o Abastecimiento). No es emisor habitual; es aprobador superior.
- **Documento:** OC Comex o insumos sobre tope.
- **Datos que entran:** Monto; tope jefe de area.
- **Datos que salen:** VB Gerente Comercial.
- **Que debe quedar:** Topes Gerencia Comercial **Pendiente de dato**. No usar G. Produccion Agricola en esta cadena salvo nuevo dato MJ.

### CU-ORG-28. Area GAF (Agustin): segundo nivel Comex y visado transversal

- **Quien:** MJ + correo 2 + PDF GAF.
- **Fuente:** mapa backup; `[01:55:00]` distintos topes por gerencia.
- **Que pasa:** GAF puede ser **segundo nivel** en OC Comex (alternativa o complemento a Gerencia Comercial segun regla de negocio a precisar con MJ). Como backup transversal, visado no reemplaza primer eslabon area salvo parametrizacion explicita Pendiente de dato.
- **Documento:** OC Comex sobre tope emitida por conta o Comex.
- **Datos que entran:** Monto; flag segundo nivel GAF vs Comercial (**Pendiente de dato** prioridad OR).
- **Datos que salen:** VB Agustin cuando corresponda.
- **Que debe quedar:** Documentar ambiguedad OR Gerente Comercial / GAF hasta confirmacion cliente; no inventar montos.

### CU-ORG-29. Edicion organigrama solo rol Administrador distinto de admin@

- **Quien:** MJ no objeta regla en demo; necesidad operativa MJ/Fran.
- **Fuente:** `[01:46:51]` `[01:47:09]` (Carlos: solo administrador); `organigrama-mj-2026-11-18/inventario-local.md` hueco producto.
- **Que pasa:** Parametrizar ramas y topes exige rol **Administrador** de negocio (ej. Maria Jesus), **no** la cuenta raiz `admin@almahue.local`. Fran/MJ deben poder operar OC sin usar admin@ para cargar organigrama.
- **Documento:** Admin > Organigrama / topes (escritura).
- **Datos que entran:** Usuario con rol Administrador dedicado; admin@ solo bootstrap si aplica.
- **Datos que salen:** Guardado de estructura y eslabones sin bloqueo "solo admin@".
- **Que debe quedar:** Crear Administrador operativo desde front (sin SQL de datos). Si solo admin@ guarda hoy, es stopper (#47 referencia inventario).

---

## Matriz rapida informe #26-#44

| # | CU-ORG |
| :---: | :---: |
| 26 | CU-ORG-01 |
| 27 | CU-ORG-02 |
| 28 | CU-ORG-03 |
| 29 | CU-ORG-04 |
| 30 | CU-ORG-05 |
| 31 | CU-ORG-06 |
| 32 | CU-ORG-07 |
| 33 | CU-ORG-08 |
| 34 | CU-ORG-09 |
| 35 | CU-ORG-10 |
| 36 | CU-ORG-11 |
| 37 | CU-ORG-12 |
| 38 | CU-ORG-13 |
| 39 | CU-ORG-14 |
| 40 | CU-ORG-15 |
| 41 | CU-ORG-16 |
| 42 | CU-ORG-17 |
| 43 | CU-ORG-18 |
| 44 | CU-ORG-19 |

Correo MJ (reglas 1-3): CU-ORG-20, CU-ORG-21, CU-ORG-22. Areas PDF con movimiento OC/proforma: CU-ORG-23 a CU-ORG-28. Administrador: CU-ORG-29.

Total CU-ORG: 29