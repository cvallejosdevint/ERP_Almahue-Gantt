# Casos de uso: flujos operativos de aprobacion multimodulo

Fecha de lectura: 20/11/2026. Empresa de lectura: ALMAHUE EXPORT SPA (local). Front `http://localhost:5174`. API `http://localhost:3001/api/v1`.

Este archivo cubre **flujos operativos** que cruzan area, modulo y rol (emisor distinto del area del documento, OC servicio/insumos/activo fijo, proforma, reversa, notas de cobro, periodo, reapertura). No copia el paquete de organigrama [`organigrama-escalas-2026-11-18/casos-de-uso.md`](../organigrama-escalas-2026-11-18/casos-de-uso.md) (CU-ORG de estructura, PDF y tabs). Cuando un flujo depende de esa parametrizacion, se cita el CU-ORG sin repetirlo.

**No se implementa codigo en este paso.** No hay commit, no se emite DTE, no se paga, no se cierra mes y no se corre `prisma migrate deploy`.

## Fuentes

Fuente primaria: transcripciones. Minutas solo para ubicar minuto. Carlos y Sergio = hipotesis, salvo que el cliente confirme.

| Prioridad | Archivo | Que aporta |
|---|---|---|
| 1 | `docs/reuniones/transcripciones/transcripcion-2026-11-18-reunion.md` | MJ/Fran: organigrama operativo, Comex, JT, vacaciones, primer eslabon, bandeja periodo, notas de cobro, reapertura |
| 2 | `docs/reuniones/transcripciones/transcripcion-2026-11-10-reunion.md` | MJ: modulos vinculados, JT insumos vs contratistas, VB reversa jefatura + contabilidad, OC tipos no mezclados, recepcion |
| 3 | `docs/reuniones/transcripciones/transcripcion-2026-08-20-tarde-lupe-mario.md` | Lupe/Mario: OC es documento de arranque; cadena solo compras; factura vs OC no aprobada |
| 4 | `docs/reuniones/transcripciones/transcripcion-reunion6.md` | Agustin + MJ: linea de mando, montos, Fran no manda a Mario, vacaciones |
| 5 | `docs/reuniones/transcripciones/transcripcion-reunion3.md` | MJ: as-is Agrosoft de proforma (edicion pide autorizacion; varias proformas a una factura) |

Otras transcripciones leidas y **no usadas como requisito de este paquete**: Reu5 (sin cliente); internas Carlos/Sergio; Reu4 si choca con Reu6 (gana Reu6). `transcripcion-2026-11-05-reunion.md` se usa solo donde MJ confirma cadenas por departamento (conta vs control de gestion).

## Veredictos de choque

- **D4:** no restaurar cadena de Orden de venta. Lupe/Mario 20/08: el flujo PIN es de **compras**. Reu6 nombro comercial en demo (Carlos); no entra como caso de OV.
- **D11:** cotizacion no es documento de arranque. Lupe `[05:48]`: las areas piden la OC y Compras solo genera la OC.
- **Proforma con cadena:** MJ 18/11 (`[01:58:43]` a `[01:59:56]`) pide envio al jefe de area (Jose Tomas). Gana sobre el corte operativo del 21/08 que dejo proformas sin bandeja PIN. Este archivo documenta la regla; no implementa.
- **Fran > MJ (Reu6) vs Fran emite OC Comex (18/11):** no se pisan. Reu6 habla de OC de la **linea de Fran** (conta). 18/11: si el **area del documento** es Comex, el primer eslabon es **jefe Comex**, no MJ.
- **Topes numericos:** sala y PDF no fijan cifras. Donde el motor pida monto: **Pendiente de dato**. El 50 millones de JT en `[02:00:39]` es ejemplo de sala, no cifra de carga.

## Analogos locales EXPORT (no mezclar EMP-BOOT)

Tenant `EMP-EXPORT` / ALMAHUE EXPORT SPA. Password operativo `demo123`. PIN aprobador `4821`. `admin@almahue.local` solo parametriza; no es nodo de cadena.

| Persona sala | Rol en el flujo | Usuario local EXPORT |
|---|---|---|
| Francisca / Fran | Emite OC (conta / cruzado); puede emitir Comex | Elena Rojas (`erojas@almahuexport.cl`) |
| Maria Jesus / MJ | Jefatura conta; VB segundo en reversa; gerencia analoga | Natalia Bravo (`nbravo@almahuexport.cl`) y Clara Vidal (`cvidal@almahuexport.cl`) para VB contabilidad |
| Jose Tomas / JT | Jefe abastecimiento/contratistas; topes distintos por modulo | Bruno Lagos (`blagos@almahuexport.cl`) |
| Digitador contratistas (Roxana / Fran en demo) | Emite proforma e ingreso diario | Paula Mendez (`pmendez@almahuexport.cl`) |
| Jefe Comex (Pia en PDF; analogo N1 compras) | Primer eslabon OC area Comex | Felipe Castro (`fcastro@almahuexport.cl`) |
| Gerencia Agricola | Cadena OC area Agricola | Daniela Fuentes (`dfuentes@` si existe en seed holding; si no, Natalia Bravo como gerencia) |
| Lupe | Tesoreria; OC no contabilizar sin aprobar | Irene Soto (`isoto@almahuexport.cl`) |
| Analista ventas (sin cadena OV) | Emite OV / DTE; no PIN OV | Valentina Diaz (`vdiaz@almahuexport.cl`) |
| Jefatura ventas (sin restaurar cadena) | No firma OV en este paquete | Andres Pino (`apino@almahuexport.cl`) |
| Packing / bodega operativa | Area documento packing si hay OC de ese gasto | Sebastian Lagos (`slagos@almahuexport.cl`) |
| Admin Almahue | Solo parametriza organigrama/topes | `admin@almahue.local` |

---

## CU-COMPRAS. Orden de compra (servicio, insumos, activo fijo)

### CU-COMPRAS-01. Primer eslabon OR sin triple bandeja

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[01:43:47]` a `[01:44:10]`.
- **Que pasa:** Hoy, al crear OC, la solicitud llega a Mario, Mari y Lupe. Cualquiera que apruebe avanza, pero **ocupa triple espacio y triple notificacion**. MJ pregunta por que, si la cadena ya depende de ella.
- **Documento:** OC en envio / bandeja Compras (primer eslabon).
- **Datos que entran:** OC nueva; titular(es) OR del eslabon inicial segun organigrama vigente.
- **Datos que salen:** Una solicitud visible para el grupo OR; una aprobacion cierra el eslabon.
- **Area / modulo / rol:** Compras; emisor analogo Elena Rojas; aprobadores no son tres filas obligatorias.
- **Que debe quedar:** Sin triple fila ni triple aviso por el mismo eslabon. Relacionado con CU-ORG-01 del paquete hermano, no copiado.

### CU-COMPRAS-02. OC servicio de Admin: emisor Fran, cadena jefe de conta (no Mario)

- **Quien:** MJ (Reu6) y MJ (18/11 al reclamar el trio).
- **Archivo y minuto:** `transcripcion-reunion6.md` Speaker 01 `[16:04]` a `[16:04]` (Fran no le manda OC a Mario, siempre a MJ); `transcripcion-2026-11-18-reunion.md` `[02:16:10]` (Fran arma OC tipo servicio).
- **Que pasa:** Fran genera OC de **servicio** del area Administracion/Contabilidad. El primer eslabon es **su jefe de linea** (MJ), no Control de Gestion (Mario) aunque Mario tenga tope parecido.
- **Documento:** OC tipo servicio, area Admin/Contabilidad.
- **Datos que entran:** Proveedor, moneda, afecta, tipo servicio, area del documento = Admin.
- **Datos que salen:** Pendiente en bandeja de Natalia Bravo / analogo MJ, no de Felipe como Mario.
- **Area / modulo / rol:** Area documento Admin; modulo Compras; emisor Elena Rojas; aprobador Natalia Bravo.
- **Que debe quedar:** Linea de mando del **area del documento**. Tope **Pendiente de dato**.

### CU-COMPRAS-03. Fran emite OC Comex: cadena jefe Comex, no MJ

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[01:45:15]` (Fran depende de MJ **en su rama**); contraste con regla de area del documento en la misma sala `[02:09:44]` (ramas ligadas a modulo) y analogo correo/mapa Comex. La voz en sala no cita el nombre "Pia"; el PDF/correo del paquete organigrama si. Aqui el requisito operativo es: **el primer eslabon es el jefe del area Comex**.
- **Que pasa:** Analista contable emite una OC cuyo **gasto es Comex**. No cae en bandeja de MJ por ser jefa de Fran. Cae en **jefe Comex**.
- **Documento:** OC Compras con area/negocio Comex.
- **Datos que entran:** Emisor Elena Rojas; area documento Comex; monto **Pendiente de dato**.
- **Datos que salen:** Primera visacion Felipe Castro (analogo jefe Comex).
- **Area / modulo / rol:** Area Comex; modulo Compras; emisor conta; aprobador jefe Comex.
- **Que debe quedar:** No redirigir a Natalia Bravo por jerarquia de usuario de Fran. No contradice CU-COMPRAS-02 (alla el documento es Admin).

### CU-COMPRAS-04. OC Comex sobre tope del jefe Comex escala a Gerencia Comercial

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:00:39]` a `[02:01:45]` (si supera tope, sigue la escala; no dos aprobaciones fijas sin monto); `[01:55:11]` (tope jefe abastecimiento distinto de tope jefe Comex).
- **Que pasa:** Si el monto supera el tope del jefe Comex, visan jefe Comex y despues **su** gerencia (Martin / Gerencia Comercial), no un backup de otra gerencia.
- **Documento:** OC area Comex sobre tope.
- **Datos que entran:** Monto OC; tope jefe Comex **Pendiente de dato**; tope Gerencia Comercial **Pendiente de dato**.
- **Datos que salen:** Segundo eslabon gerencia comercial (analogo Natalia Bravo como N2, no como jefe Comex).
- **Area / modulo / rol:** Comex > Comercial; Compras.
- **Que debe quedar:** Escala por monto. Sin "siempre MJ y JT".

### CU-COMPRAS-05. OC Agricola emitida por conta: cadena jefe Agricola

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[12:50]` (si Mario hace OC y no esta en agricola, no le llega a Agustin de agricola); `[09:15]` (control de gestion no depende de agricola). `transcripcion-reunion6.md` Agustin `[13:50]` y `[19:25]`: dependencia, no cualquiera manda a cualquiera.
- **Que pasa:** Un emisor de Admin/Conta carga una OC cuyo **area de negocio es Agricola**. La cadena es la de Agricola (Daniela Fuentes / analogo gerencia agricola), no la de conta.
- **Documento:** OC Compras, area Agricola.
- **Datos que entran:** Emisor Elena Rojas; area documento Agricola.
- **Datos que salen:** Bandeja de jefatura agricola, no de MJ.
- **Area / modulo / rol:** Agricola; Compras; emisor cruzado.
- **Que debe quedar:** Area del documento manda. Tope **Pendiente de dato**.

### CU-COMPRAS-06. OC de area Admin emitida por un usuario de otra rama

- **Quien:** Agustin y MJ (Reu6); MJ (10/11).
- **Archivo y minuto:** `transcripcion-reunion6.md` Speaker 00 `[19:44]` (Fran/Lupe ayudan a varias areas); Speaker 01 `[16:04]` (si el documento es de la analista de MJ, visado MJ).
- **Que pasa:** Un operador de Comex o Agricola (analogo Felipe o Daniela como emisor excepcional, o Elena con area Admin) emite OC de **Administracion**. Cadena = jefe Admin/GAF, no el jefe del emisor.
- **Documento:** OC area Admin.
- **Datos que entran:** Area documento Admin; emisor de otra rama.
- **Datos que salen:** Primer eslabon jefatura Admin (Natalia Bravo / Clara Vidal segun parametrizacion).
- **Area / modulo / rol:** Admin; Compras.
- **Que debe quedar:** Backup transversal puede **emitir**; no redefine el area.

### CU-COMPRAS-07. OC servicio asociada a packing: area del documento Packing

- **Quien:** MJ (recepcion/asiento packing); analogo de linea de mando Reu6. **No hay minuto que nombre al jefe de packing en la cadena PIN.**
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[02:11:46]` a `[02:11:54]` (asiento servicios packing al recepcionar); `[01:48:34]` (cada departamento aprueba; conta recepciona).
- **Que pasa:** OC de **servicio** cuyo gasto es packing/embalaje. La visacion operativa es del **departamento del gasto**. Contabilidad recepciona despues (CU-COMPRAS-13). Usuario local: Sebastian Lagos como area packing.
- **Documento:** OC tipo servicio, area Packing.
- **Datos que entran:** Area documento Packing; tipo servicio.
- **Datos que salen:** Cadena del area Packing. Nombre del cargo jefe **Pendiente de dato** (la sala no lo nombra).
- **Area / modulo / rol:** Packing; Compras; emisor puede ser Elena Rojas.
- **Que debe quedar:** No inventar tope ni el nombre del jefe. Si no esta parametrizado el area, el caso no se cierra en QA.

### CU-COMPRAS-08. Destinatario al enviar: default jefe; desvio por vacaciones

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[01:59:48]` a `[02:02:37]`; Reu6 Agustin `[16:41]` a `[17:27]` (si la jefatura no esta, hay que resolver vacaciones).
- **Que pasa:** Al enviar a aprobacion, el emisor **elige destinatario**. Default: jefe del area del documento. Caso sala: Fran de vacaciones de MJ manda la OC a **Agustin**.
- **Documento:** Wizard envio OC (y analogo proforma).
- **Datos que entran:** Documento con area; jefe calculado; destinatario opcional Agustin / Natalia Bravo.
- **Datos que salen:** Solicitud en bandeja del elegido, no carrera OR triple.
- **Area / modulo / rol:** El del documento; emisor Elena Rojas.
- **Que debe quedar:** El desvio explicito es lo unico que pisa la escala fija tipo Reu6.

### CU-COMPRAS-09. Bandeja OC del periodo activo sin marcar Todos

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:18:28]` a `[02:19:20]` (bandeja vacia hasta Todos; Fran y MJ en septiembre; OC con fecha mal puesta).
- **Que pasa:** La pendiente debe verse en el **periodo de trabajo activo** sin el check Todos. Si la fecha de la OC no es el periodo, es otro caso (CU-COMPRAS-10).
- **Documento:** Compras > Aprobaciones.
- **Datos que entran:** Periodo de sesion; OC pendiente de ese mes.
- **Datos que salen:** Lista de pendientes del periodo.
- **Area / modulo / rol:** Compras; aprobador Natalia Bravo.
- **Que debe quedar:** Operador no depende de Todos para el mes en curso.

### CU-COMPRAS-10. Aviso si se envia OC con fecha fuera del periodo de sesion

- **Quien:** MJ (confirma el problema); Carlos propone el mensaje y MJ sigue la prueba.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:20:37]` a `[02:20:58]`.
- **Que pasa:** Fran envio con fecha de referencia distinta al periodo. El sistema debe **avisar** al enviar a aprobacion que el documento esta fuera del periodo seleccionado.
- **Documento:** Envio a aprobacion OC.
- **Datos que entran:** Periodo sesion septiembre vs fecha OC noviembre (o al reves).
- **Datos que salen:** Mensaje bloqueante o confirmacion explicita (la sala pide aviso; no fija si es hard-stop). **Pendiente de dato** si es bloqueo o warning.
- **Area / modulo / rol:** Compras; emisor Elena Rojas.
- **Que debe quedar:** No desaparecer la OC de la bandeja del periodo real del documento sin explicacion.

### CU-COMPRAS-11. Quien emite no auto-aprueba, aunque sea jefatura

- **Quien:** Agustin (Reu6: la OC no la decide el emisor hacia amigos); MJ (escala por monto, no auto-cierre).
- **Archivo y minuto:** `transcripcion-reunion6.md` Speaker 00 `[13:50]` `[14:52]` `[19:25]`; analogo jefe que emite en mapa Comex (diseno: jefe Comex que emite escala a Gerencia Comercial).
- **Que pasa:** Si Felipe Castro (jefe Comex analogo) **emite** la OC de su area, no se visa a si mismo. Escala al siguiente (Natalia Bravo).
- **Documento:** OC emitida por un nodo que tambien es aprobador.
- **Datos que entran:** `solicitanteId` = titular del primer eslabon.
- **Datos que salen:** Cadena omite auto-visado; primer pendiente es el jefe del emisor.
- **Area / modulo / rol:** El del documento; emisor = jefe de area.
- **Que debe quedar:** Rango digitador nunca se auto-visa. Jefatura emisora tampoco cierra sola el primer paso.

### CU-COMPRAS-12. admin@ no es nodo de la cadena

- **Quien:** Necesidad operativa MJ/Fran en 18/11 (no pueden guardar organigrama y Fran "deja de existir" al editar con admin). Carlos dice que solo el administrador modifica el organigrama; MJ no objeta el rol, objeta usar la cuenta raiz de producto.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[01:46:51]` a `[01:47:21]` (Carlos: solo administrador; MJ "Ya"); `[02:16:23]` (eliminaron a Fran desde admin y no deja emitir).
- **Que pasa:** `admin@almahue.local` parametriza. No aparece como eslabon. Un Administrador de negocio (Natalia Bravo) carga ramas. Las OC las firman operadores EXPORT, no admin@.
- **Documento:** Cadena OC / organigrama.
- **Datos que entran:** Parametrizacion hecha por admin@ o por rol Administrador de negocio.
- **Datos que salen:** Cadena sin U-1.
- **Area / modulo / rol:** Admin sistema vs operadores.
- **Que debe quedar:** Pruebas con Elena/Felipe/Natalia, nunca PIN de admin@ para cerrar OC.

### CU-COMPRAS-13. Recepcion solo despues de OC aprobada

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:22:00]` a `[02:22:10]`; `transcripcion-2026-11-10-reunion.md` `[02:02:31]` a `[02:06:32]` (aprobada puede quedar meses; recepcion habilita factura).
- **Que pasa:** Primero se aprueba. Recien ahi existe el modulo de recepcion. No marcar recepcion sobre pendiente.
- **Documento:** OC > Recepciones > Libro de compras.
- **Datos que entran:** OC `PENDIENTE_APROBACION` vs `APROBADO`.
- **Datos que salen:** Recepcion bloqueada hasta APROBADO.
- **Area / modulo / rol:** Compras; Fran/Elena emite; MJ/Natalia aprueba; Fran recepciona.
- **Que debe quedar:** Estado intermedio APROBADO distinto de RECEPCIONADO.

### CU-COMPRAS-14. Recepcion la hace quien genero la OC (conta), no la jefatura por defecto

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[02:06:55]` a `[02:08:10]`.
- **Que pasa:** Fran emite, MJ aprueba, Fran marca recepcion cuando el servicio se hizo. La jefatura **puede** hacerlo por el usuario, pero en rigor es el emisor.
- **Documento:** Recepcion de OC servicio.
- **Datos que entran:** OC APROBADO; fecha de recepcion en mes en curso (`[02:06:17]`).
- **Datos que salen:** Estado RECEPCIONADO; habilita asociar factura.
- **Area / modulo / rol:** Compras; Elena Rojas recepciona; Natalia Bravo no es el receptor por defecto.
- **Que debe quedar:** Mes contable de la recepcion, no el de la aprobacion (`[02:02:58]`).

### CU-COMPRAS-15. Detalle de bandeja: cuenta, centro de costo, elemento, area

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:22:16]` a `[02:23:03]`.
- **Que pasa:** Al visar, MJ necesita ver imputacion: cuenta, centro de costo, **elemento de costo** y area de negocio, mas cotizacion/factura si hay.
- **Documento:** Detalle de aprobacion OC.
- **Datos que entran:** Lineas de la OC con dimensiones.
- **Datos que salen:** Resumen para aprobar o rechazar.
- **Area / modulo / rol:** Compras; aprobador Natalia Bravo.
- **Que debe quedar:** Sin eso el VB es ciego. Complementa CU-ORG-18 del otro paquete (dos elementos).

### CU-COMPRAS-16. Cotizacion solo referencia; no arranca el flujo (D11)

- **Quien:** Lupe.
- **Archivo y minuto:** `transcripcion-2026-08-20-tarde-lupe-mario.md` `[02:21]` `[05:48]` `[03:26]`.
- **Que pasa:** Las areas cotizan afuera. Compras **solo genera la OC**. La cotizacion puede ir como referencia (tipo/folio/fecha) o adjunto; no es documento con cadena propia.
- **Documento:** OC con referencia opcional a cotizacion.
- **Datos que entran:** Folio/fecha cotizacion no obligatorio.
- **Datos que salen:** OC en cadena de compras.
- **Area / modulo / rol:** Compras; Elena Rojas.
- **Que debe quedar:** Sin menu Cotizaciones ni cotiz > OC como arranque.

### CU-COMPRAS-17. Factura contra OC no aprobada: destacar, no rechazar auto

- **Quien:** Cliente confirma segunda opcion (Sergio pregunta; respuesta "lo segundo").
- **Archivo y minuto:** `transcripcion-2026-08-20-tarde-lupe-mario.md` `[10:35]` (Sergio) y confirmacion de destacar.
- **Que pasa:** Puede llegar factura referenciando OC aun no aprobada. Se **destaca**. No rechazo automatico.
- **Documento:** Libro de compras + OC pendiente.
- **Datos que entran:** DTE proveedor + OC no APROBADO.
- **Datos que salen:** Marca `ocNoAprobada` o equivalente.
- **Area / modulo / rol:** Compras; Elena Rojas / Clara Vidal.
- **Que debe quedar:** Visible para el operador. No es cadena PIN de OV.

### CU-COMPRAS-18. No contabilizar ni pagar hasta OC aprobada

- **Quien:** Lupe.
- **Archivo y minuto:** `transcripcion-2026-08-20-tarde-lupe-mario.md` `[10:15]` a `[10:27]`.
- **Que pasa:** Si solo un eslabon viso y la cadena pide mas, **no** se contabiliza. La OC tiene que estar aprobada.
- **Documento:** OC + libro + tesoreria pago.
- **Datos que entran:** OC incompleta vs APROBADO.
- **Datos que salen:** Bloqueo contabilizar/pagar.
- **Area / modulo / rol:** Compras + Tesoreria (Irene Soto no paga esa factura).
- **Que debe quedar:** Coherente con CU-COMPRAS-13.

### CU-COMPRAS-19. Nota de cobro gasto directo: pasa por aprobacion y al visar contabiliza

- **Quien:** MJ y Fran.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[01:15:03]` `[01:16:35]` `[01:17:37]` a `[01:18:02]` `[01:37:07]`.
- **Que pasa:** Fran no contabiliza en borrador. La nota **pasa por aprobaciones**. Al aprobarse, **contabiliza automatico** (doble check: MJ visa, el asiento sale).
- **Documento:** Compras > Notas de cobro > gasto directo.
- **Datos que entran:** Lineas con cuenta, CC, precio; moneda por linea; IVA en peso al TC del documento (`[01:12:56]` a `[01:13:34]`).
- **Datos que salen:** Estado aprobado + asiento.
- **Area / modulo / rol:** Compras; emisor Elena Rojas; aprobador Natalia Bravo.
- **Que debe quedar:** Cadena del area del gasto (mismo criterio que OC). Topes **Pendiente de dato**.

### CU-COMPRAS-20. Nota de embarcador: misma regla de aprobacion y asiento al visar

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[01:42:16]` a `[01:42:38]`.
- **Que pasa:** Nota embarcador (OPB paga a varios proveedores) tambien **pasa por aprobacion** y al aprobar **contabiliza**.
- **Documento:** Nota de embarcador.
- **Datos que entran:** Embarcador, facturas seleccionadas, imputacion debe proveedores / haber quien pago (`[01:41:58]`).
- **Datos que salen:** Aprobado + asiento.
- **Area / modulo / rol:** Compras / Comex operativo; Elena Rojas; Natalia Bravo.
- **Que debe quedar:** Total informativo vs seleccion (`[01:37:46]`). Cadena analoga a gasto directo.

### CU-COMPRAS-21. No mezclar OC servicio, OC insumos, OC activo fijo y proformas en una factura

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:28:03]` a `[01:28:20]`.
- **Que pasa:** Una factura no se asocia a la vez a OC normales, de insumo, de activo fijo y proformas. **No se mezclan entre si.**
- **Documento:** Libro de compras / asociacion.
- **Datos que entran:** Factura + candidatos de distinto tipo.
- **Datos que salen:** Asociacion homogenea por tipo.
- **Area / modulo / rol:** Compras + Contratistas + Insumos + Activo fijo.
- **Que debe quedar:** Gate de asociacion, no de cadena PIN.

### CU-COMPRAS-22. OC de activo fijo es tipo distinto; modulo AF no se cerro en sala 18/11

- **Quien:** MJ (tipos de OC el 10/11); MJ (18/11 deja AF para otra reunion).
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:28:20]`; `transcripcion-2026-11-18-reunion.md` `[02:34:32]` a `[02:35:03]`.
- **Que pasa:** Existe OC de **activo fijo** como tipo que no se mezcla. La sala del 18/11 **no** recorrio el modulo AF ni nombro la cadena PIN especifica de AF.
- **Documento:** OC tipo activo fijo.
- **Datos que entran:** Tipo AF; area del bien.
- **Datos que salen:** Cadena = area del documento (analogo CU-COMPRAS-03/05) **salvo** dato nuevo del cliente.
- **Area / modulo / rol:** Activo fijo + Compras.
- **Que debe quedar:** No inventar tope ni jefe de AF. Marca **Pendiente de dato** el organigrama AF.

### CU-COMPRAS-23. Sigrid crea OC para Mario; permisos distintos de Fran

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:12:56]` a `[02:13:23]`; `transcripcion-2026-11-05-reunion.md` `[01:00:41]` a `[01:00:50]` (cadena control gestion: Sigrid, Mario, Agustin, Nico).
- **Que pasa:** Sigrid solo crea OC para Mario (control de gestion). Fran contabiliza y revisa. Mismo titulo "analista", **roles distintos**.
- **Documento:** OC area Control de gestion.
- **Datos que entran:** Emisor analogo de Sigrid (no hay usuario Sigrid en la lista EXPORT; no inventar cuenta). Usar Elena Rojas **solo** si se le recorta permiso conta; si no, el caso se prueba con rol creador OC sin `contabilidad:write`.
- **Datos que salen:** Cadena Sigrid > Mario > Agustin. Analogos locales: emisor sin conta; Felipe Castro como Mario; Natalia Bravo como Agustin.
- **Area / modulo / rol:** Control de gestion; Compras.
- **Que debe quedar:** Permiso por usuario, no por nombre de cargo.

### CU-COMPRAS-24. Guardar borrador no llena bandeja; enviar a aprobacion si

- **Quien:** MJ (prueba 18/11); analogo operativo OC.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:21:35]` a `[02:21:50]` (guardo borrador y luego envio; notificacion fallida pero quedo en bandeja al enviar).
- **Que pasa:** Borrador no es solicitud. Enviar a aprobacion crea el pendiente del primer eslabon.
- **Documento:** OC BORRADOR vs PENDIENTE_APROBACION.
- **Datos que entran:** Guardar vs Enviar.
- **Datos que salen:** Bandeja solo con enviadas.
- **Area / modulo / rol:** Compras; Elena Rojas.
- **Que debe quedar:** Distinto de "Enviar a aprobacion" de contratistas (CU-CTR-01).

---

## CU-INSUMOS. OC de insumos y bodega

### CU-INSUMOS-01. OC insumos: primer eslabon Jose Tomas (no MJ)

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:51:34]` a `[01:52:30]`; `transcripcion-2026-11-18-reunion.md` `[02:00:39]`.
- **Que pasa:** Compras de insumos las aprueba **Jose Tomas**. Analogos: emisor Elena Rojas o Paula si tiene compras; aprobador Bruno Lagos.
- **Documento:** OC tipo insumos.
- **Datos que entran:** Lineas de insumo; area abastecimiento.
- **Datos que salen:** Bandeja Bruno Lagos.
- **Area / modulo / rol:** Abastecimiento / Insumos; modulo Compras (documento OC) + Insumos (stock).
- **Que debe quedar:** No usar cadena Comex ni cadena conta.

### CU-INSUMOS-02. Tope de JT en insumos distinto del tope en contratistas

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:51:34]` ("los montos son totalmente diferentes"); `transcripcion-2026-11-18-reunion.md` `[01:55:00]` `[02:06:15]` (tope por modulo).
- **Que pasa:** Misma persona (JT / Bruno Lagos) tiene **dos limites**. Una OC insumos de monto X puede cerrar en JT; una proforma del mismo X puede exigir escala, o al reves. Cifras **Pendiente de dato**.
- **Documento:** Tab topes por modulo (usuario Bruno).
- **Datos que entran:** Modulo Insumos/Compras vs modulo Contratistas.
- **Datos que salen:** Dos topes independientes.
- **Area / modulo / rol:** JT en ambos.
- **Que debe quedar:** No un tope global por persona. El 50M de `[02:00:39]` es ejemplo, no carga.

### CU-INSUMOS-03. OC insumos sobre tope JT escala a Martin (su jefe), no a MJ

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:00:39]` `[02:07:57]` a `[02:08:18]` ("si Jose Tomas no puede, lo vera con su jefatura"; "pasteler a sus pasteles").
- **Que pasa:** Si el monto supera a JT, visan JT y **Martin** (Gerencia Comercial). No backup GAF/conta como regla general.
- **Documento:** OC insumos sobre tope.
- **Datos que entran:** Monto **Pendiente de dato**; tope JT insumos **Pendiente de dato**.
- **Datos que salen:** Segundo eslabon Natalia Bravo como analogo Martin (o el usuario que se parametrice como gerencia comercial).
- **Area / modulo / rol:** Insumos > Comercial.
- **Que debe quedar:** Sin cruzar a Clara Vidal por ser conta.

### CU-INSUMOS-04. Reapertura de insumos: primer VB jefe, ejecuta contabilidad

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[11:04]` `[39:56]` `[37:39]` a `[38:15]`.
- **Que pasa:** Modulos con reapertura: **contratistas e insumos**. El jefe de abastecimiento pide; **no** controla el candado. Contabilidad abre. Identificar al jefe de insumos en organigrama.
- **Documento:** Insumos > cierre de mes / solicitud reapertura.
- **Datos que entran:** Periodo cerrado; motivo; usuario Bruno Lagos (VB1) y Clara Vidal (abre).
- **Datos que salen:** Periodo reabierto para movimientos; asiento de cierre avisado.
- **Area / modulo / rol:** Insumos + Contabilidad.
- **Que debe quedar:** Mortales solicitan; jefe VB; conta ejecuta (CU-CTR-08 paralelo).

### CU-INSUMOS-05. Recepcion de mercaderia por hija de despacho (no el mismo gesto que servicio)

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[02:03:33]` a `[02:04:04]`.
- **Que pasa:** En insumos la recepcion es **instantanea** al crear la hija de despacho. En servicio puede quedar aprobada uno o dos meses.
- **Documento:** OC insumos + guia/hija.
- **Datos que entran:** OC insumos APROBADO; despacho.
- **Datos que salen:** Recepcion marcada con la hija.
- **Area / modulo / rol:** Insumos; Sebastian Lagos / Elena Rojas segun permiso bodega.
- **Que debe quedar:** No exigir el mismo boton de recepcion de OC servicio.

### CU-INSUMOS-06. Imputacion rigida: insumos van a una cuenta; no el arbol de subcuentas de OC servicio

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:27:18]` a `[02:27:26]`.
- **Que pasa:** OC insumo (y contratista) va a **una** cuenta contable. El detalle fino no es subcuenta libre de fletes.
- **Documento:** Lineas OC insumos.
- **Datos que entran:** Cuenta unica parametrizada.
- **Datos que salen:** Aprobador ve esa cuenta, no un combo de subcuentas de servicio.
- **Area / modulo / rol:** Insumos; Compras.
- **Que debe quedar:** Distinto de CU-COMPRAS-15 en OC servicio (cuenta + subcuenta por linea).

---

## CU-CTR. Proformas y contratistas

### CU-CTR-01. Proforma al jefe de area (JT); no primer clic paralelo

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[01:58:25]` a `[01:59:56]`.
- **Que pasa:** En la practica la proforma la aprueba **Jose Tomas**. No llega a MJ y JT a la vez para que gane el primero.
- **Documento:** Proforma contratistas, envio a aprobacion.
- **Datos que entran:** Proforma de Paula Mendez; area Contratistas.
- **Datos que salen:** Bandeja Bruno Lagos.
- **Area / modulo / rol:** Contratistas; digitador Paula; jefe Bruno.
- **Que debe quedar:** Gana 18/11 sobre corte 21/08 sin bandeja PIN.

### CU-CTR-02. Si JT no cubre el monto o no puede, escala a Martin

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:00:39]` `[02:07:57]` a `[02:08:24]`; Reu6 Agustin `[14:52]` (JT depende de Martin).
- **Que pasa:** Tope de contratistas (distinto de insumos, CU-INSUMOS-02). Si se pasa o JT no esta (sin desvio explicito), escala a **Martin**, no a MJ de otra gerencia.
- **Documento:** Proforma sobre tope o con JT ausente.
- **Datos que entran:** Monto **Pendiente de dato**.
- **Datos que salen:** Segundo eslabon gerencia comercial (Natalia Bravo analogo Martin).
- **Area / modulo / rol:** Contratistas > Comercial.
- **Que debe quedar:** Sin backup cruzado GAF como regla.

### CU-CTR-03. MJ puede visar en suplencia solo con destinatario o backup, no en paralelo

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[01:58:52]` `[01:59:37]`.
- **Que pasa:** MJ no quiere dejarlo rigido si JT no puede: **ella podria aprobar**. Mecanismo: selector de destinatario / backup, no dos bandejas simultaneas.
- **Documento:** Envio proforma con destinatario MJ.
- **Datos que entran:** Default JT; desvio Natalia Bravo.
- **Datos que salen:** Una bandeja.
- **Area / modulo / rol:** Contratistas; Paula emite.
- **Que debe quedar:** Igual patron que CU-COMPRAS-08.

### CU-CTR-04. Aprobacion de proforma con PIN de jefatura

- **Quien:** MJ (usa PIN en sala 10/11).
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:18:38]` a `[01:19:00]` `[01:24:43]`.
- **Que pasa:** El jefe ingresa PIN y la proforma queda aprobada / definitiva segun el flujo vigente de esa sala.
- **Documento:** Bandeja Contratistas > Aprobaciones.
- **Datos que entran:** PIN `4821` de Bruno Lagos (local).
- **Datos que salen:** Proforma aprobada; emisor la ve al recargar (18/11 `[33:31]`).
- **Area / modulo / rol:** Contratistas; Bruno Lagos.
- **Que debe quedar:** Digitador Paula no firma el PIN de jefe.

### CU-CTR-05. Modificacion de proforma via con el envio (no VB ciego y despues editar)

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[32:19]` a `[34:11]`; `transcripcion-2026-11-18-reunion.md` `[26:02]` a `[26:50]`.
- **Que pasa:** Antes: pides reversa, te aprueban, despues pones "cualquier cabeza de pescado". Ahora: la **modificacion via junto con la aprobacion** (antes/despues). Reu3 ya pedia que editar vuelva a pedir autorizacion (`transcripcion-reunion3.md` Speaker 01 `[03:45:40]`).
- **Documento:** Proforma DEFINITIVA > modificar.
- **Datos que entran:** Diff de lineas + motivo.
- **Datos que salen:** Solicitud con antes/despues; trazabilidad en ficha.
- **Area / modulo / rol:** Contratistas; Paula solicita; Bruno visa.
- **Que debe quedar:** Si el periodo esta cerrado, entra CU-REVERSA / reapertura, no este atajo.

### CU-CTR-06. Varias proformas a una factura; no mezclar con OC

- **Quien:** MJ (Reu3 y 10/11).
- **Archivo y minuto:** `transcripcion-reunion3.md` Speaker 01 `[03:54:41]`; `transcripcion-2026-11-10-reunion.md` `[01:25:31]` `[01:27:32]` `[01:28:20]`.
- **Que pasa:** Una factura puede agrupar varias proformas del mismo contratista. No asociar esas proformas a una OC de insumos en el mismo acto.
- **Documento:** Proformas + factura libro compras.
- **Datos que entran:** Varias proformas aprobadas; un DTE.
- **Datos que salen:** Factura con saldo disponible para mas proformas.
- **Area / modulo / rol:** Contratistas + Compras (asociacion); Elena Rojas asocia DTE.
- **Que debe quedar:** As-is Agrosoft conservado. Gate CU-COMPRAS-21.

### CU-CTR-07. Cierre de contratistas independiente del periodo de otros modulos

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[07:42]` a `[08:44]` `[11:04]`.
- **Que pasa:** Contratistas tiene cierre propio (el 10/11 cerraron contratistas). Insumos tambien. Compra/venta/tesoreria se atan al periodo contable (CU-TESORERIA-01).
- **Documento:** Contratistas > traspaso y cierre de mes.
- **Datos que entran:** Mes a cerrar; proformas aprobadas.
- **Datos que salen:** Modulo cerrado (rojo); no nuevos ingresos sin reapertura.
- **Area / modulo / rol:** Contratistas; no lo ejecuta Paula si el rol es de cierre (sala: conta/jefe segun CU-INSUMOS-04).
- **Que debe quedar:** Cierre independiente.

### CU-CTR-08. Usuario normal solicita reapertura; jefe+conta ejecutan

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[34:49]` a `[35:18]` `[37:26]` a `[37:42]`.
- **Que pasa:** Mortales: boton **solicitar** reapertura. Los dos marcados (jefe abastecimiento/contratistas y contabilidad): **realizar** reapertura con motivo. Jefe es primer VB; conta abre porque ela cerro el mes.
- **Documento:** Cierre contratistas.
- **Datos que entran:** Motivo; Paula solicita; Bruno VB; Clara Vidal abre.
- **Datos que salen:** Periodo abierto para adjuntar mas proformas (`[36:07]`); asiento de centralizacion se rehara al volver a cerrar (`[36:36]`).
- **Area / modulo / rol:** Contratistas + Contabilidad.
- **Que debe quedar:** Notificacion a conta (`[37:18]`).

### CU-CTR-09. Fran no ve parametrizacion de contratistas

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[06:28]` `[12:52]`.
- **Que pasa:** A Francisca le aparece un modulo que no le corresponde: parametrizacion de contratista. Debe ir al panel operativo.
- **Documento:** Menu Contratistas de Elena Rojas (analogo Fran).
- **Datos que entran:** Login Elena / Fran.
- **Datos que salen:** Sin item Parametrizacion contratista.
- **Area / modulo / rol:** Permisos usuario; no es nodo de escala.
- **Que debe quedar:** Fran puede emitir proforma/OC segun permiso, no parametrizar el maestro.

### CU-CTR-10. El ingreso diario no lleva PIN; el VB esta en la proforma

- **Quien:** Practica de sala 18/11 y 10/11 (MJ/Fran cargan ingresos y recien ahi arman proforma).
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[17:29]` a `[19:07]`; `transcripcion-2026-11-10-reunion.md` `[59:30]` a `[01:00:07]` (enviar al proveedor **cuando la proforma este aprobada**, no al crear).
- **Que pasa:** Ingresos diarios se cargan sin cadena. La proforma agrupa y **ahi** corre JT. El correo al contratista sale al quedar aprobada.
- **Documento:** Ingreso diario + proforma.
- **Datos que entran:** Dos ingresos; nueva proforma.
- **Datos que salen:** Proforma PENDIENTE_APROBACION en bandeja Bruno; proveedor no recibe PDF antes.
- **Area / modulo / rol:** Contratistas; Paula Mendez.
- **Que debe quedar:** No bandeja por cada jornal.

---

## CU-REVERSA. Vistos buenos cruzados (contratistas + contabilidad)

### CU-REVERSA-01. Reversa de proforma: VB jefe contratistas y despues contabilidad

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[30:48]` a `[31:47]` `[01:32:00]` a `[01:32:47]` `[01:59:11]` a `[02:00:16]`.
- **Que pasa:** La solicitud **no** llega a reversa de conta hasta que el **jefe de contratistas** visa. Luego notificacion a conta: "el jefe ya aprobo, falta VB contabilidad". MJ aclara que le llega **como jefatura de contabilidad**, no porque este en el mismo rango 2 que JT (`[02:00:08]`).
- **Documento:** Solicitud de reversa / modificacion de proforma en periodo sensible.
- **Datos que entran:** Proforma cerrada o definitiva; motivo.
- **Datos que salen:** VB1 Bruno Lagos; VB2 Clara Vidal.
- **Area / modulo / rol:** Contratistas + Contabilidad; no es escala de monto.
- **Que debe quedar:** Doble check obligatorio. No OR de "el mas rapido" (`[02:02:09]` aplica a proforma por tope, **no** a reversa).

### CU-REVERSA-02. Identificar esos dos VB con modulos vinculados, no con el nombre de la rama

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:42:52]` a `[01:46:51]` `[01:49:56]`.
- **Que pasa:** El texto "rama contratistas y servicios" es un **nombre**. Lo que liga es el check de **modulos vinculados** (compras, insumos, contratistas). Hay que marcar quien es jefatura de proformas y quien es jefatura de contabilidad para la reversa.
- **Documento:** Edicion de rama / rango (parametrizacion).
- **Datos que entran:** Modulos vinculados; identificador de aprobador de reversa.
- **Datos que salen:** JT = VB contratistas; MJ = VB conta.
- **Area / modulo / rol:** Organigrama operativo.
- **Que debe quedar:** Usuarios en varias ramas ven ambos topes/jefaturas (`[01:56:51]`).

### CU-REVERSA-03. El solicitante no reingresa PIN extra despues de los dos VB

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:39:46]` a `[01:41:17]`.
- **Que pasa:** Pedirle PIN al solicitante al ejecutar es **paso adicional**. MJ lo entendio como si el sistema la tomara por jefatura. Con los dos VB, la modificacion **se ejecuta**.
- **Documento:** Ejecutar reversa.
- **Datos que entran:** Dos VB ya dados.
- **Datos que salen:** Proforma editable/aplicada sin PIN de Paula.
- **Area / modulo / rol:** Contratistas; Paula Mendez solicitante.
- **Que debe quedar:** PIN solo en los VB de jefe y conta, no al digitador al final.

### CU-REVERSA-04. Si quien solicita es a la vez jefatura, igual falta el VB conta

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:33:35]` a `[01:34:06]` `[01:40:56]` (en la demo los dos VB cayeron en Agustin por mala rama; MJ lo marca como error).
- **Que pasa:** No mezclar las reglas nuevas con las viejas. Un VB de jefe **no** cierra los dos. Si Fran hubiera pedido, pasaria por MJ, no por Agustin de casualidad.
- **Documento:** Reversa.
- **Datos que entran:** Solicitante = jefe o digitador.
- **Datos que salen:** Siempre segundo VB de **rol contabilidad**.
- **Area / modulo / rol:** Clara Vidal obligatorio.
- **Que debe quedar:** Auto-aprobacion del emisor no sustituye conta.

### CU-REVERSA-05. Notificar contabilidad al reabrir y al re-cerrar

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[36:59]` `[37:18]` `[46:05]`.
- **Que pasa:** Reapertura avisa que el asiento de cierre puede cambiar. Tras modificar y cerrar el modulo, notificar a conta para el cierre contable.
- **Documento:** Notificacion / campana conta.
- **Datos que entran:** Evento reapertura o re-cierre.
- **Datos que salen:** Aviso a Clara Vidal / Natalia Bravo.
- **Area / modulo / rol:** Contabilidad.
- **Que debe quedar:** Auditoria de quien solicito (`[46:50]`). No hace falta marcar el periodo como "sucio" (`[46:50]` MJ: no es necesario).

### CU-REVERSA-06. Indicio en la ficha de que la proforma fue modificada

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[24:12]` `[26:21]` a `[26:50]`.
- **Que pasa:** Al abrir la proforma no se ve rastro de la modificacion. Debe haber indicio en ficha y trazabilidad con antes/despues al enviar.
- **Documento:** Ficha proforma + auditoria.
- **Datos que entran:** Proforma post reversa.
- **Datos que salen:** Rotulo o historial visible para Fran y para el aprobador.
- **Area / modulo / rol:** Contratistas.
- **Que debe quedar:** Complemento de CU-CTR-05.

---

## CU-ORG. Cruce de organigrama que el flujo operativo necesita (sin copiar CU-ORG del 18/11)

### CU-ORG-01. La cadena sigue el area del documento, no el area HR del emisor

- **Quien:** MJ (10/11 y 18/11) + Agustin (Reu6).
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[12:50]`; `transcripcion-2026-11-18-reunion.md` `[02:09:44]` a `[02:10:52]`; `transcripcion-reunion6.md` `[16:04]`.
- **Que pasa:** Digitador en Contratistas y aprobador en Compras (ejemplo MJ). Al moverse de modulo, cambia el rol. La OC/proforma toma la rama del **modulo/area del documento**.
- **Documento:** Cualquier envio a aprobacion.
- **Datos que entran:** `areaId` / modulo del documento + `usuarioId` emisor.
- **Datos que salen:** Cadena resuelta.
- **Area / modulo / rol:** Multimodulo.
- **Que debe quedar:** Casos CU-COMPRAS-03 y CU-COMPRAS-02 conviven.

### CU-ORG-02. Modulos vinculados de la rama = donde se emite y se visa

- **Quien:** MJ confirma el check; pide identificar jefatura aparte.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:42:58]` `[01:44:21]`.
- **Que pasa:** En la rama, compras / insumos / contratistas marcan acceso a generar OC y a ser aprobador segun rango. Un jefe puede tener acceso a otros modulos.
- **Documento:** Editar rama.
- **Datos que entran:** Checks de modulo.
- **Datos que salen:** Universo de documentos que esa rama visan.
- **Area / modulo / rol:** Organigrama.
- **Que debe quedar:** Nombre de rama no basta.

### CU-ORG-03. JT figura en jefatura de insumos y de contratistas a la vez

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[01:51:34]` `[01:56:51]` a `[01:57:22]`.
- **Que pasa:** Jose Tomas es jefe de insumos (con gerencia arriba) y de contratistas (sin gerencia de area; rango 2 = jefatura). El usuario debe mostrar **las dos** jefaturas.
- **Documento:** Ficha usuario Bruno Lagos.
- **Datos que entran:** Dos ramas.
- **Datos que salen:** Dos lineas de tope/jefatura.
- **Area / modulo / rol:** Insumos + Contratistas.
- **Que debe quedar:** Alimenta CU-INSUMOS-02.

### CU-ORG-04. Topes en el usuario, por modulo y moneda; organigrama es jerarquia

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[21:57]` a `[23:02]`; `transcripcion-2026-11-18-reunion.md` `[01:55:00]` `[02:03:34]`.
- **Que pasa:** Mario, MJ y Lupe dependen de Agustin pero **no tienen el mismo monto**. El tope vive en el usuario (tab), por modulo y moneda. El arbol muestra dependencia.
- **Documento:** Usuario > tab organigrama/topes.
- **Datos que entran:** Monedas del catalogo (`[11:47]` 10/11).
- **Datos que salen:** Matriz tope. Cifras **Pendiente de dato**. El 30 millones default de gerencia (`[25:13]` 10/11) es hipotesis de Carlos; MJ no lo contradice como cifra de negocio. No usar 30M como tope Almahue.
- **Area / modulo / rol:** Admin usuarios; Natalia Bravo vs Felipe Castro.
- **Que debe quedar:** Titular y backup del **mismo eslabon** heredan el mismo tope (18/11 `[02:06:44]`) para no dejar al backup en 5M vs 50M.

### CU-ORG-05. Control de gestion no se cuelga de Agricola

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-10-reunion.md` `[09:15]` `[12:25]` `[13:25]` `[14:17]` a `[14:28]`.
- **Que pasa:** Mario va a Administracion y Finanzas. Lupe, MJ y Mario son rango 3 bajo Agustin (rango 2). Si Mario emite OC "para probar un rango superior" mal colgado, **no** debe caer en gerencia agricola.
- **Documento:** Organigrama + OC de Mario analogo Felipe Castro.
- **Datos que entran:** Rama Admin/Finanzas.
- **Datos que salen:** Escalamiento a Agustin (Natalia Bravo analogo GAF), no a Daniela Fuentes.
- **Area / modulo / rol:** Admin; Compras.
- **Que debe quedar:** Daniela Fuentes solo si el **documento** es Agricola.

### CU-ORG-06. Permisos por usuario; Fran distinta de Sigrid

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[02:12:51]` a `[02:13:31]`.
- **Que pasa:** No heredar rol "analista" a todo el rango. Fran: contabilizacion y revision. Sigrid: solo crear OC para Mario.
- **Documento:** Admin > usuario > permisos.
- **Datos que entran:** Elena Rojas vs un creador OC recortado.
- **Datos que salen:** Matrices distintas.
- **Area / modulo / rol:** Contabilidad vs Control de gestion.
- **Que debe quedar:** Organigrama no pisa RBAC.

---

## CU-TESORERIA. Solo lo que la transcripcion ata a periodo/aprobacion

### CU-TESORERIA-01. Compra, venta y tesoreria no tienen cierre propio: las ata el periodo contable

- **Quien:** MJ.
- **Archivo y minuto:** `transcripcion-2026-11-18-reunion.md` `[40:08]` a `[40:27]`.
- **Que pasa:** A diferencia de contratistas/insumos, tesoreria (e Irene Soto) no cierra un candado de modulo. Si el **mes contable** esta cerrado, no hay ingreso en tesoreria.
- **Documento:** Periodo contable + Cartolas/Pagos.
- **Datos que entran:** Periodo cerrado.
- **Datos que salen:** Bloqueo operativo tesoreria.
- **Area / modulo / rol:** Tesoreria; Irene Soto. VB de reapertura: conta (CU-REVERSA-05), no PIN de OC.
- **Que debe quedar:** No inventar cadena PIN de cartola. Lupe 20/08 usa cartola para **conciliar** (`[22:29]`), no para visar OC.

### CU-TESORERIA-02. Pago de factura de compra exige OC aprobada (cruce con Lupe)

- **Quien:** Lupe (no contabilizar sin OC aprobada); tesoreria es quien paga.
- **Archivo y minuto:** `transcripcion-2026-08-20-tarde-lupe-mario.md` `[10:27]`.
- **Que pasa:** Irene Soto no debe poder pagar un DTE cuya OC sigue pendiente de cadena.
- **Documento:** Tesoreria > Pagos + OC.
- **Datos que entran:** DTE asociado a OC no APROBADO.
- **Datos que salen:** Pago bloqueado.
- **Area / modulo / rol:** Tesoreria + Compras.
- **Que debe quedar:** Mismo gate que CU-COMPRAS-18. No emitir DTE ni pagar en la corrida de este paquete.

---

## Explicitamente fuera de este paquete

- **Cadena PIN de Orden de venta / comercial:** D4. Valentina Diaz y Andres Pino operan ventas **sin** bandeja de aprobacion OV. Reu6 nombro comercial en la demo de Carlos; Lupe/Mario 20/08 cortan a compras.
- **Reu5.**
- **Topes del PDF / 50M / 30M default** como cifras de aceptacion.
- **Nombre del jefe de packing** y **cadena AF detallada:** silencio o aplazamiento de sala.
- **EMP-BOOT** (Laura Soto y demas): no usar en evidencia.

## Recuento

| Prefijo | Cantidad |
|---|---:|
| CU-COMPRAS | 24 |
| CU-INSUMOS | 6 |
| CU-CTR | 10 |
| CU-REVERSA | 6 |
| CU-ORG | 6 |
| CU-TESORERIA | 2 |
| **Total** | **54** |
