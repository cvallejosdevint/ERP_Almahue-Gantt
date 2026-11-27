# Plan de pruebas: flujos operativos de aprobacion multimodulo

Fecha: 2026-11-20. Casos: [`casos-de-uso.md`](casos-de-uso.md) (54 CU). Encaje as-is: [`plan-integracion.md`](plan-integracion.md). Paquete hermano de estructura (no repetir arbol/PDF): [`../organigrama-escalas-2026-11-18/`](../organigrama-escalas-2026-11-18/).

Este plan **no se ejecuta aqui**. No se implementa codigo. No hay commit. No emitir DTE. No pagar. No contabilizar para destrabar. No cerrar ni reabrir mes contable, bodega ni contratistas. No `prisma migrate deploy`.

Fuente primaria: transcripciones citadas en `casos-de-uso.md`. Carlos/Sergio = hipotesis. Topes numericos de sala (50M, 30M): **Pendiente de dato**. En corrida se usa el tope que muestre la UI (preview / simulador / tab usuario), nunca esas cifras.

Pasa solo la columna **Esperado (sala)**. Un atajo del codigo de hoy no acredita el caso.

## Armado comun de corrida

| Regla | Detalle |
|---|---|
| Empresa | ALMAHUE EXPORT SPA, tenant `EMP-EXPORT`. No EMP-BOOT. |
| Front | `http://localhost:5174` |
| API | `http://localhost:3001/api/v1` (errores de red / 4xx en consola; no SQL). Health `db=ok` antes de P-PRE. |
| Playwright | Plugin Playwright. **No** navegador interno de Cursor. Pagina completa (menu + contenido + paneles). **No** achicar viewport. |
| Foto | No guardar, contabilizar ni pagar **solo para foto**. Si el caso pide enviar a aprobacion, el envio es el contraste, no la captura. |
| PIN | `4821` solo cuando el caso pide visar. Nunca PIN de `admin@almahue.local`. |
| Password operadores | `demo123` |
| admin@ | Solo parametrizacion y **Simulador**. Nunca emisor de cadena. Nunca cierra OC/proforma. |
| DTE / GoSocket / SII | Prohibido. Libro: registro ya existente o carga **manual**. |
| Pago | Irene Soto solo mira si el gate pide OC `APROBADO`. No confirma pago. |
| Cierre mes | Solo lectura de UI (botones, textos, permisos). No ejecutar cierre ni reapertura. |
| Cotizacion (D11) | Sin menu ni CRUD. Referencia opcional tipo/folio/fecha **dentro** de la OC. |
| OV (D4) | Valentina opera ventas **sin** cadena PIN. No restaurar `/comercial/aprobaciones`. |
| Borrador | `Guardar borrador` = `BORRADOR` sin bandeja. `Enviar a aprobacion` = `PENDIENTE_APROBACION`. |
| Area del documento | Combo **Area del documento** (no Area del emisor) cuando el gasto no es la rama HR de Elena. Default UI hoy = emisor: **no** acredita CU-ORG-01. |
| Stopper de datos | Si falta rama (Packing, Agricola, Control de gestion) o visador (Bruno no esta en Insumos), anotar **stopper** y no inventar usuario/tope/jefe. |

### Operadores EXPORT (obligatorios)

| Usuario | Cuenta | Uso en este plan |
|---|---|---|
| Elena Rojas | `erojas@almahuexport.cl` | Emisor OC (conta / cruzado). Nunca auto-aprueba. |
| Felipe Castro | `fcastro@almahuexport.cl` | Visador 1 (jefe Comex analogo). PIN `4821`. |
| Natalia Bravo | `nbravo@almahuexport.cl` | Visador cierre / gerencia analoga. PIN `4821`. |
| Clara Vidal | `cvidal@almahuexport.cl` | AdminConcepto Compras. VB contabilidad en reversa. |
| Paula Mendez | `pmendez@almahuexport.cl` | Emisor proforma. No firma PIN de jefe. |
| Bruno Lagos | `blagos@almahuexport.cl` | Visador CTR (JT analogo). PIN `4821`. |
| Hugo Saez | `hsaez@almahuexport.cl` | Bodega insumos. No sustituye a JT en cadena. |
| Valentina Diaz | `vdiaz@almahuexport.cl` | OV sin cadena. Control negativo D4. |
| Irene Soto | `isoto@almahuexport.cl` | Tesoreria. Solo ver gate OC `APROBADO`. No pagar. |
| Admin Almahue | `admin@almahue.local` | Parametrizacion / simulador. Nunca emisor. |

Analogos de sala no listados: Daniela Fuentes / Sebastian Lagos / Andres Pino. Usarlos **solo** si existen en seed y el caso lo nombra. No inventar cuentas. Agricola sin Daniela: stopper, no usar Natalia "porque es gerencia" salvo que el organigrama de Agricola la tenga.

### Como leer cada caso

| Columna | Significado |
|---|---|
| Esperado (sala) | Unica que da pase. |
| Hoy (codigo) | As-is de `plan-integracion.md`. Sirve para clasificar FAIL vs hueco conocido. |
| Evidencia | Estado OC/proforma, bandeja, preview de cadena. Sin JWT en informe. |
| Stopper | Corta el caso (rama ausente, 403, Pendiente de dato bloqueante). |

---

## Indice

| ID | CU | Resumen |
|---|---|---|
| P-PRE | - | Health, login EXPORT, no admin@ emisor |
| P-SIM | CU-COMPRAS-12 | admin@ solo simulador / organigrama |
| P-C01 | CU-COMPRAS-01 | Primer eslabon OR: una fila, no triple bandeja |
| P-C02 | CU-COMPRAS-02 | OC servicio Admin: Natalia, no Felipe |
| P-C03 | CU-COMPRAS-03 | OC Comex: Felipe, no Natalia por HR de Elena |
| P-C04 | CU-COMPRAS-04 | OC Comex sobre tope escala a gerencia comercial |
| P-C05 | CU-COMPRAS-05 | OC Agricola emitida por conta |
| P-C06 | CU-COMPRAS-06 | OC Admin emitida por otra rama |
| P-C07 | CU-COMPRAS-07 | OC servicio Packing (si hay rama) |
| P-C08 | CU-COMPRAS-08 | Destinatario default jefe; desvio vacaciones |
| P-C09 | CU-COMPRAS-09 | Bandeja periodo activo sin Todos |
| P-C10 | CU-COMPRAS-10 | Aviso fecha OC fuera del periodo de sesion |
| P-C11 | CU-COMPRAS-11 | Quien emite no auto-aprueba |
| P-C12 | CU-COMPRAS-12 | admin@ no es nodo de cadena |
| P-C13 | CU-COMPRAS-13 | Recepcion solo con OC APROBADO |
| P-C14 | CU-COMPRAS-14 | Recepcion la hace Elena, no Natalia por defecto |
| P-C15 | CU-COMPRAS-15 | Detalle bandeja: cuenta, CC, elemento, area |
| P-C16 | CU-COMPRAS-16 | Cotizacion solo referencia (D11) |
| P-C17 | CU-COMPRAS-17 | Factura vs OC no aprobada: destacar (sin DTE) |
| P-C18 | CU-COMPRAS-18 | No contabilizar ni pagar hasta APROBADO |
| P-C19 | CU-COMPRAS-19 | Nota gasto directo: aprobacion y asiento al visar |
| P-C20 | CU-COMPRAS-20 | Nota embarcador: misma regla (sin pagar) |
| P-C21 | CU-COMPRAS-21 | No mezclar tipos en una factura |
| P-C22 | CU-COMPRAS-22 | OC activo fijo tipo distinto |
| P-C23 | CU-COMPRAS-23 | Permisos Fran != Sigrid (sin inventar usuario) |
| P-C24 | CU-COMPRAS-24 | Borrador no llena bandeja |
| P-I01 | CU-INSUMOS-01 | OC insumos primer eslabon JT (Bruno si esta en rama) |
| P-I02 | CU-INSUMOS-02 | Tope JT insumos != contratistas |
| P-I03 | CU-INSUMOS-03 | Sobre tope insumos escala a Martin, no Clara |
| P-I04 | CU-INSUMOS-04 | UI reapertura insumos (no ejecutar cierre) |
| P-I05 | CU-INSUMOS-05 | Recepcion por guia/hija, no boton servicio |
| P-I06 | CU-INSUMOS-06 | Una cuenta, no arbol subcuentas servicio |
| P-CTR01 | CU-CTR-01 | Proforma a Bruno, no MJ+JT paralelo |
| P-CTR02 | CU-CTR-02 | Sobre tope CTR escala a Natalia analogo Martin |
| P-CTR03 | CU-CTR-03 | Suplencia MJ solo con destinatario |
| P-CTR04 | CU-CTR-04 | PIN Bruno; Paula no firma |
| P-CTR05 | CU-CTR-05 | Modificacion via con envio (antes/despues) |
| P-CTR06 | CU-CTR-06 | Varias proformas a una factura; no mezclar OC |
| P-CTR07 | CU-CTR-07 | UI cierre CTR independiente (no ejecutar) |
| P-CTR08 | CU-CTR-08 | UI solicitar vs realizar reapertura (no ejecutar) |
| P-CTR09 | CU-CTR-09 | Elena no ve parametrizacion contratista |
| P-CTR10 | CU-CTR-10 | Ingreso diario sin PIN; VB en proforma |
| P-REV01 | CU-REVERSA-01 | VB Bruno y despues Clara, no OR |
| P-REV02 | CU-REVERSA-02 | Modulos vinculados, no nombre de rama |
| P-REV03 | CU-REVERSA-03 | Paula no reingresa PIN extra |
| P-REV04 | CU-REVERSA-04 | Solicitante jefe: igual falta VB conta |
| P-REV05 | CU-REVERSA-05 | UI aviso conta (no reabrir mes) |
| P-REV06 | CU-REVERSA-06 | Indicio de modificacion en ficha |
| P-O01 | CU-ORG-01 | Cadena = area documento, no HR emisor |
| P-O02 | CU-ORG-02 | Checks modulo de la rama |
| P-O03 | CU-ORG-03 | Bruno (JT) en insumos y contratistas |
| P-O04 | CU-ORG-04 | Topes por modulo/moneda; titular=backup |
| P-O05 | CU-ORG-05 | Control de gestion no cuelga de Agricola |
| P-O06 | CU-ORG-06 | RBAC usuario; organigrama no pisa |
| P-TES01 | CU-TESORERIA-01 | Tesoreria ata periodo conta (no cerrar mes) |
| P-TES02 | CU-TESORERIA-02 | Gate pago pide OC APROBADO (no pagar) |
| P-NEG-01 | D4 | Valentina no ve bandeja OC ni cadena OV |
| P-NEG-02 | CU-COMPRAS-11 | Elena no auto-aprueba su OC |
| P-NEG-03 | CU-ORG-01 | Area errada / modulo no vinculado: rechazo |
| P-NEG-04 | CU-COMPRAS-18 | OC no aprobada: Irene no paga |

**Cantidad total de escenarios: 60** (P-PRE + P-SIM + 54 CU + 4 negativos). Los cuatro P-NEG son corrida obligatoria aunque solapen un CU.

Limites **dentro** de un caso (no suman ID): no ejecutar cierre; no DTE; no pago; Packing/AF/Sigrid = stopper de datos.

---

## P-PRE. Health y sesion EXPORT

- **Usuario:** cualquiera de la tabla; primero Elena.
- **URL:** `http://localhost:5174/login` luego dashboard.
- **Pasos UI:**
  1. Confirmar front 200 y API health `db=ok` (no SQL).
  2. Login `erojas@almahuexport.cl` / `demo123`. Tenant visible ALMAHUE EXPORT SPA.
  3. Logout. No entrar con admin@ para emitir.
- **Esperado (sala):** operadores holding, no superadmin en cadena.
- **Hoy (codigo):** seed holding EXPORT.
- **Evidencia:** captura login + nombre empresa en header. Sin JWT.
- **Stopper:** puertos caidos o tenant distinto de EMP-EXPORT. No seguir.

---

## P-SIM. admin@ solo parametrizacion y simulador

- **CU:** CU-COMPRAS-12.
- **Usuario:** `admin@almahue.local` (password de demo local; no es `demo123` de operadores).
- **URL:** `http://localhost:5174/admin/organigrama` y pantalla Simulador de cadena (Admin > Aprobaciones / simulador).
- **Pasos UI:**
  1. Login admin@. Abrir organigrama y simulador.
  2. Simular OC Compras con area Comex y un monto. Anotar eslabones.
  3. Confirmar que admin@ **no** aparece como aprobador.
  4. Logout. No enviar OC con esta cuenta.
- **Esperado (sala):** parametriza; no es nodo. Pruebas PIN con Elena/Felipe/Natalia.
- **Hoy (codigo):** `esMantenedor` salta U-1 sin tope. ROL-1 no es analogo Natalia.
- **Evidencia:** preview/simulador sin `admin@`. Lista de eslabones.
- **Stopper:** si el simulador solo existe para admin@, anotar; igual no firmar PIN.

---

## Compras (P-C01 a P-C24)

Plantilla de emision OC (salvo que el caso recorte):

1. Login Elena. Compras > Ordenes de compra > Nueva (`/compras/ordenes` wizard).
2. Tipo, proveedor, moneda, lineas minimas, **Area del documento** segun caso.
3. Mirar bloque preview de cadena **antes** de enviar.
4. Si el caso pide bandeja: Enviar a aprobacion (no solo Guardar).
5. Playwright pagina completa. No achicar.

### P-C01. Primer eslabon OR sin triple bandeja

- **Usuario:** Elena emite; Felipe o Natalia mira bandeja (segun area Admin o Comex parametrizada).
- **URL:** wizard OC; `/compras/aprobaciones`.
- **Pasos UI:**
  1. Elena arma OC servicio area Admin, monto cubierto por un eslabon.
  2. Preview: un paso, pool OR si hay varios miembros.
  3. Enviar. Abrir bandeja del visador. Contar filas de **esa** OC.
  4. No marcar PIN si basta ver una fila.
- **Esperado (sala):** una solicitud; una aprobacion cierra el eslabon; sin triple aviso Mario/Mari/Lupe.
- **Hoy (codigo):** `persistirFilasPaso` recorta OR a un aprobador. AND sigue N filas (correcto).
- **Evidencia:** preview 1 paso; bandeja 1 fila `PENDIENTE_APROBACION`; estado OC.
- **Stopper:** cargo sin miembros.

### P-C02. OC servicio Admin: Natalia, no Felipe

- **Usuario:** Elena; luego Natalia y Felipe (solo lectura bandeja).
- **URL:** `/compras/ordenes` wizard; `/compras/aprobaciones`.
- **Pasos UI:**
  1. Tipo Servicio. Area del documento = Admin/Finanzas (no default emisor si el label miente).
  2. Preview cadena.
  3. Enviar. Login Natalia: debe ver la OC. Login Felipe: no debe ser el primer pendiente **salvo** que organigrama lo ponga (entonces FAIL de sala).
- **Esperado (sala):** primer eslabon jefe conta (Natalia), no Mario (Felipe). Tope Pendiente de dato.
- **Hoy (codigo):** con `ramaDocumentoId` Admin funciona; sin area cae a rama de Elena o primer grupo.
- **Evidencia:** preview nombres; estado `PENDIENTE_APROBACION`; bandeja Natalia si / Felipe no.
- **Stopper:** rama Admin sin modulo Compras.

### P-C03. OC Comex: jefe Comex, no MJ

- **Usuario:** Elena emite; Felipe visador 1; Natalia control negativo.
- **URL:** wizard; `/compras/aprobaciones`.
- **Pasos UI:**
  1. Tipo Servicio. Area del documento = **Comex** (cambiar el default "Area del emisor").
  2. Preview: primer eslabon Felipe.
  3. Enviar. Bandeja Felipe. Bandeja Natalia: no primer pendiente.
- **Esperado (sala):** gasto Comex manda. No redirigir por jerarquia HR de Fran/Elena.
- **Hoy (codigo):** si Elena no cambia combo, cadena conta > Natalia (hueco default).
- **Evidencia:** combo Area = Comex; preview Felipe; OC `PENDIENTE_APROBACION`; bandejas.
- **Stopper:** rama Comex ausente o sin modulo Compras.

### P-C04. OC Comex sobre tope escala a gerencia comercial

- **Usuario:** Elena; preview. PIN solo si se valida segundo eslabon (Natalia analogo Martin).
- **URL:** wizard.
- **Pasos UI:**
  1. Igual P-C03. Anotar tope del primer eslabon en preview/simulador (admin@ simulador permitido).
  2. Armar monto **mayor** a ese tope (no usar 50M de sala).
  3. Preview: Felipe y despues gerencia comercial (Natalia N2), no Clara por ser conta.
- **Esperado (sala):** escala por monto a **su** gerencia. Sin "siempre MJ y JT".
- **Hoy (codigo):** sube por `escalaAId` si el arbol enlaza Comex a Comercial.
- **Evidencia:** preview 2 pasos; nombres; no PIN de admin@.
- **Stopper:** tope no visible = Pendiente de dato, no inventar cifra.

### P-C05. OC Agricola emitida por conta

- **Usuario:** Elena. Bandeja de jefatura agricola (Daniela si existe; si no, quien figure en organigrama Agricola).
- **URL:** wizard; `/compras/aprobaciones`.
- **Pasos UI:**
  1. Area del documento = Agricola.
  2. Preview. Enviar. Confirmar que Natalia **no** recibe por ser jefa de Elena.
- **Esperado (sala):** cadena Agricola. Area del documento manda.
- **Hoy (codigo):** `ramaDocumentoId` Agricola.
- **Evidencia:** preview; estado OC; bandeja.
- **Stopper:** sin rama Agricola o sin Daniela y sin titular. **No** sustituir por Natalia "porque es gerencia".

### P-C06. OC Admin emitida por otra rama

- **Usuario:** Felipe (emisor excepcional) o Elena con area Admin si Felipe no tiene `compras:write`.
- **URL:** wizard.
- **Pasos UI:**
  1. Login Felipe. Nueva OC. Area del documento = Admin.
  2. Preview: jefe Admin (Natalia / Clara segun cargo), no jefe Comex como primer eslabon por ser el emisor.
- **Esperado (sala):** backup transversal **emite**; no redefine area.
- **Hoy (codigo):** mismo motor que P-C02.
- **Evidencia:** preview; si se envia, bandeja Natalia.
- **Stopper:** Felipe sin permiso de emitir OC: anotar y repetir con Elena + area Admin (entonces no prueba emisor cruzado de usuario; marcar parcial).

### P-C07. OC servicio Packing

- **Usuario:** Elena. Area Packing. Sebastian Lagos solo si existe.
- **URL:** wizard.
- **Pasos UI:**
  1. Tipo Servicio. Area Packing.
  2. Preview. Si el combo no lista Packing, **stopper** (sala no nombro jefe ni tope).
- **Esperado (sala):** cadena del departamento del gasto. No inventar jefe.
- **Hoy (codigo):** igual patron area.
- **Evidencia:** combo / preview o captura de area ausente.
- **Stopper:** rama Packing no parametrizada. Caso no cierra. No FAIL de producto por silencio de sala.

### P-C08. Destinatario default jefe; desvio vacaciones

- **Usuario:** Elena.
- **URL:** wizard, combo `Enviar a (vacaciones)`.
- **Pasos UI:**
  1. Area Admin. Ver default del combo = jefe del area (Natalia).
  2. Abrir opciones: ¿aparece solo el pool del primer eslabon o tambien gerencia fuera (Agustin analogo)?
  3. Si Natalia esta y se puede elegir otro del mismo eslabon, enviarlo. Bandeja de ese usuario.
  4. Intento sala: mandar a Natalia cuando el default es otro, o a gerencia si MJ de vacaciones.
- **Esperado (sala):** default jefe del **area del documento**. Desvio explicito pisa escala. Una bandeja, no carrera OR.
- **Hoy (codigo):** opciones = `cadena[0].aprobadores`. Gerencia fuera del pool **no** esta (hueco).
- **Evidencia:** captura combo; si envia, una fila bandeja; estado OC.
- **Stopper:** un solo miembro en el eslabon (desvio no comprobable). Anotar.

### P-C09. Bandeja del periodo activo sin Todos

- **Usuario:** Natalia (o Felipe si el pendiente es suyo).
- **URL:** `/compras/aprobaciones`.
- **Pasos UI:**
  1. Periodo de sesion = mes de la OC de P-C02/P-C03 (pendiente vivo).
  2. Bandeja **sin** check Todos.
  3. La OC debe listarse.
- **Esperado (sala):** pendientes del mes de trabajo visibles sin Todos.
- **Hoy (codigo):** pendientes siempre visibles; historial filtra mes.
- **Evidencia:** captura bandeja sin Todos; folio/estado.
- **Stopper:** no hay OC pendiente del mes: usar P-C24+enviar, no marcar Todos para "encontrarla".

### P-C10. Aviso fecha OC fuera del periodo de sesion

- **Usuario:** Elena.
- **URL:** wizard.
- **Pasos UI:**
  1. Dejar periodo de sesion en un mes (ej. el banner).
  2. Fecha de la OC en **otro** mes **abierto** (no periodo CERRADO).
  3. Enviar a aprobacion. ¿Sale aviso (warning o bloqueo)?
- **Esperado (sala):** avisar. No fija hard-stop vs confirmacion (Pendiente de dato). La OC no debe desaparecer de la bandeja del mes real del documento sin explicacion.
- **Hoy (codigo):** no hay warning; solo bloqueo si el periodo **contable** esta CERRADO.
- **Evidencia:** captura mensaje o ausencia; estado si se envio.
- **Stopper:** no cerrar mes para forzar el 400 de periodo cerrado. Eso no acredita este CU.

### P-C11. Quien emite no auto-aprueba

- **Usuario:** Felipe emite OC area Comex (el es visador 1).
- **URL:** wizard; `/compras/aprobaciones`.
- **Pasos UI:**
  1. Login Felipe. OC Comex. Preview: ¿Felipe aparece como primer firmante de su propia OC?
  2. Enviar. Login Felipe: ¿debe PIN sobre su documento?
  3. Esperado sala: primer pendiente = jefe del emisor (Natalia analogo Martin), no auto-visado.
- **Esperado (sala):** jefatura emisora **no** se visa a si misma. Digitador nunca se auto-visa.
- **Hoy (codigo):** solicitante entra a la cadena y firma PIN (choque 13/11 vs este paquete).
- **Evidencia:** preview; bandeja; estado. Complemento P-NEG-02 (Elena digitadora).
- **Stopper:** Felipe sin `compras:write`.

### P-C12. admin@ no es nodo

- **Usuario:** Elena emite; admin@ solo lee simulador (ya P-SIM).
- **URL:** wizard Elena; preview.
- **Pasos UI:**
  1. Preview cadena OC Admin y OC Comex.
  2. Ningun eslabon = admin@ / U-1.
  3. No aprobar con PIN admin@.
- **Esperado (sala):** firman operadores EXPORT.
- **Hoy (codigo):** master sin tope se salta.
- **Evidencia:** lista de aprobadores del preview.

### P-C13. Recepcion solo despues de APROBADO

- **Usuario:** Elena.
- **URL:** Compras > Recepciones (`/compras/recepciones` o accion en ficha OC).
- **Pasos UI:**
  1. Tomar OC `PENDIENTE_APROBACION` (de P-C02/03). Intentar recepcionar.
  2. No debe habilitar. No PIN "para destrabar la foto".
  3. Si ya hay una OC `APROBADO` de corridas previas, abrir recepcion (sin inventar cierre).
- **Esperado (sala):** recepcion bloqueada hasta `APROBADO`. Estado intermedio distinto de `RECEPCIONADA`.
- **Hoy (codigo):** `createRecepcion` exige `APROBADO` o `RECEPCIONADA`. Alineado.
- **Evidencia:** mensaje/boton disabled; estados.
- **Stopper:** no aprobar una OC **solo** para fotografiar el boton de recepcion. Si no hay `APROBADO` previo, documentar bloqueo en pendiente y PASS parcial del negativo.

### P-C14. Recepcion la hace quien genero la OC

- **Usuario:** Elena (emisor). Natalia control: ¿puede?
- **URL:** recepcion OC servicio `APROBADO` existente (no crear ciclo completo si no hay).
- **Pasos UI:**
  1. Con Elena, abrir OC `APROBADO` que ella emitio. Accion recepcion visible.
  2. Con Natalia, misma OC: la sala permite que jefatura lo haga por el usuario, pero **no** es el default.
  3. No grabar recepcion solo para foto. Si el boton existe, no confirmar fecha.
- **Esperado (sala):** en rigor Elena recepciona. Mes de `fechaRecepcion`, no el de aprobacion.
- **Hoy (codigo):** permiso `compras:write`, sin gate `creadoPorId`.
- **Evidencia:** visibilidad del boton por usuario; no estado mutado si no se confirmo.
- **Stopper:** sin OC `APROBADO` del emisor: no fabricar una con PIN solo para este caso.

### P-C15. Detalle bandeja: cuenta, CC, elemento, area

- **Usuario:** Natalia o Felipe (quien tenga el pendiente).
- **URL:** `/compras/aprobaciones` > abrir detalle.
- **Pasos UI:**
  1. Abrir modal/ficha de una OC pendiente **con lineas imputadas**.
  2. Verificar las cuatro: cuenta, centro de costo, elemento de costo, area. Cotiz/factura si hay referencia.
  3. No PIN.
- **Esperado (sala):** VB no ciego. Las cuatro dimensiones por linea, no solo cabecera.
- **Hoy (codigo):** timeline + totales; imputacion a contrastar en UI.
- **Evidencia:** captura modal pagina completa.
- **Stopper:** OC sin dimensiones cargadas: completar lineas en wizard (Guardar o Enviar segun caso) **no** es foto vana, es dato del CU.

### P-C16. Cotizacion solo referencia (D11)

- **Usuario:** Elena.
- **URL:** menu Compras; wizard OC; intentar `/compras/cotizaciones`.
- **Pasos UI:**
  1. Menu: no item Cotizaciones como CRUD.
  2. Abrir `/compras/cotizaciones` y `/comercial/cotizaciones`: redirect a ordenes.
  3. En wizard, campos referencia tipo/folio/fecha opcionales. Guardar **borrador** (no enviar) basta.
- **Esperado (sala):** areas cotizan afuera; Compras solo genera OC.
- **Hoy (codigo):** campos referencia + redirect. Conservar.
- **Evidencia:** menu; URL redirect; campos en OC `BORRADOR`.
- **Stopper:** ninguno. Restaurar cotiz > OC es FAIL.

### P-C17. Factura contra OC no aprobada: destacar (sin DTE)

- **Usuario:** Elena o Clara (libro compras).
- **URL:** Libro de compras.
- **Pasos UI:**
  1. Registro de libro **ya existente** o carga **manual**. No emitir DTE ni GoSocket.
  2. Intentar vincular a OC `PENDIENTE_APROBACION`.
  3. Ver marca `ocNoAprobada` / destacar. No rechazo automatico.
- **Esperado (sala Lupe 20/08):** destacar. No rechazo auto.
- **Hoy (codigo):** insumos se asocian en pendiente y marcan flag; servicio/AF solo desde `RECEPCIONADA` (10/11, mas duro).
- **Evidencia:** UI de vinculo y marca, o mensaje que impide asociar servicio.
- **Stopper:** no hay registro manual posible: LIMIT, no disparar billing.

### P-C18. No contabilizar ni pagar hasta OC aprobada

- **Usuario:** Elena (libro); Irene Soto (tesoreria, **sin pagar**).
- **URL:** libro compras; Tesoreria > Pagos.
- **Pasos UI:**
  1. Documento ligado a OC no `APROBADO` (existente o el pendiente de P-C02).
  2. Intento contabilizar: debe bloquear. **No confirmar** asiento.
  3. Login Irene. Abrir pago/calce de esa factura. Ver mensaje/gate. **No pagar**.
- **Esperado (sala):** si falta eslabon, no asiento ni pago.
- **Hoy (codigo):** `assertOcParaRegistroCompra` / `ocPermiteContabilizarOPagar`.
- **Evidencia:** mensaje de bloqueo; estado OC sigue pendiente. Ver P-NEG-04.
- **Stopper:** no usar DTE nuevo.

### P-C19. Nota de cobro gasto directo

- **Usuario:** Elena emite; Natalia mira si hay bandeja/visado.
- **URL:** Compras > Notas de cobro.
- **Pasos UI:**
  1. Nueva nota gasto directo. Lineas con cuenta/CC. **No** pulsar contabilizar para foto.
  2. Observar si pasa por bandeja de aprobaciones (ciclo OC) o solo chequeo al contabilizar.
  3. Preview/cadena si existe. Area del gasto vs emisor.
- **Esperado (sala):** pasa por aprobaciones; al visar contabiliza. Cadena = area del gasto.
- **Hoy (codigo):** hueco grande: visado puntual al contabilizar, sin `ramaDocumentoId`, sin filas `AprobacionOc`. Superadmin salta (no usar).
- **Evidencia:** pantalla nota; ausencia/presencia de bandeja; no asiento nuevo.
- **Stopper:** no contabilizar. FAIL si Elena contabiliza desde borrador sin VB.

### P-C20. Nota embarcador

- **Usuario:** Elena.
- **URL:** Notas de cobro tipo embarcador.
- **Pasos UI:**
  1. Seleccionar facturas **ya en libro**. Ver total informativo vs seleccion.
  2. Misma regla de visado que P-C19. No contabilizar. No pagar.
- **Esperado (sala):** aprobacion + asiento al visar. Imputacion debe proveedores / haber quien pago.
- **Hoy (codigo):** mismo hueco que 19; asiento al `contabilizarNotaCobro`.
- **Evidencia:** UI totales; no asiento.
- **Stopper:** sin facturas en libro: no emitir DTE para armar el caso.

### P-C21. No mezclar tipos en una factura

- **Usuario:** Elena / Clara. Libro compras, vinculo.
- **URL:** libro, accion vincular OC / proformas.
- **Pasos UI:**
  1. Con registro existente, intentar mezclar OC servicio + insumos, o OC + proforma, en el mismo acto.
  2. No grabar vinculo mixto. Capturar rechazo o, si el codigo deja pasar, FAIL.
- **Esperado (sala):** asociacion homogenea por tipo (servicio, insumos, AF, proformas).
- **Hoy (codigo):** no mezcla SERVICIO con hijas INSUMOS; servicio una a una; falta gate OC+proforma explicito.
- **Evidencia:** mensaje UI.
- **Stopper:** sin candidatos de dos tipos: LIMIT, no crear DTE.

### P-C22. OC activo fijo tipo distinto

- **Usuario:** Elena.
- **URL:** wizard, tipo `Activo Fijo`.
- **Pasos UI:**
  1. Elegir tipo AF. Area del bien.
  2. Preview modulo Compras (hoy). No inventar jefe AF.
  3. Borrador basta si el preview ya muestra cadena. No mezclar este tipo con insumos en UI de vinculo (P-C21).
- **Esperado (sala):** tipo distinto. Cadena = area del documento salvo dato nuevo. Organigrama AF Pendiente de dato.
- **Hoy (codigo):** enum `ACTIVO_FIJO`; cadena modulo Compras.
- **Evidencia:** tipo en formulario; preview; estado `BORRADOR` o enviado.
- **Stopper:** no inventar tope AF.

### P-C23. Permisos Fran != Sigrid

- **Usuario:** Elena (Fran analogo). No inventar cuenta Sigrid.
- **URL:** menu Elena; Admin usuarios con Clara o admin@ **solo lectura de matriz** (Clara preferida).
- **Pasos UI:**
  1. Login Elena: debe tener contabilizacion/revision segun rol, no solo "crear OC".
  2. Clara/admin@: buscar un rol creador OC **sin** `contabilidad:write`. Si no existe, stopper de datos (no crear usuario SQL).
  3. Organigrama no debe igualar ambos por llamarse analista.
- **Esperado (sala):** permiso por usuario, no por nombre de cargo.
- **Hoy (codigo):** RBAC `Usuario.rolId`.
- **Evidencia:** menus distintos o matriz permisos.
- **Stopper:** no hay rol recortado en seed.

### P-C24. Borrador no llena bandeja

- **Usuario:** Elena; Natalia/Felipe bandeja.
- **URL:** wizard; `/compras/aprobaciones`.
- **Pasos UI:**
  1. Completar OC. **Guardar borrador**. Anotar folio. Estado `BORRADOR`.
  2. Login visador: esa OC **no** esta en bandeja (sin Todos ni con Todos).
  3. Volver Elena. Enviar a aprobacion. Estado `PENDIENTE_APROBACION`. Bandeja si.
- **Esperado (sala):** borrador no es solicitud.
- **Hoy (codigo):** alineado.
- **Evidencia:** dos capturas de estado + bandeja vacia/llena.

---

## Insumos (P-I01 a P-I06)

### P-I01. OC insumos: primer eslabon JT

- **Usuario:** Elena emite. Bruno visador **si** esta en rama Insumos. Hugo **no** es visador 1.
- **URL:** `/compras/ordenes` o `/insumos/ordenes` tipo Insumos.
- **Pasos UI:**
  1. Tipo Insumos. Area abastecimiento. Preview modulo Insumos.
  2. Primer eslabon debe ser Bruno (JT), no Natalia ni Felipe Comex ni Hugo.
  3. Enviar. Bandeja Bruno (o `/insumos/aprobaciones` si el front parte origen INSUMOS). Hugo: no PIN de cadena.
- **Esperado (sala):** compras de insumos las aprueba JT.
- **Hoy (codigo):** `moduloCadenaDeTipo('INSUMOS')`. Seed: Bruno es CTR; hay que confirmar membresia Insumos.
- **Evidencia:** preview; estado; bandeja Bruno vs Hugo.
- **Stopper:** Bruno no esta en rama Insumos. No promover a Hugo a JT.

### P-I02. Tope JT insumos distinto de contratistas

- **Usuario:** Clara o admin@ (parametrizacion); Bruno solo lectura ficha.
- **URL:** Admin organigrama / tab topes usuario Bruno. Esquema de ramas.
- **Pasos UI:**
  1. Abrir topes de Bruno: modulo Insumos vs Contratistas.
  2. Deben poder ser distintos. No cargar 50M.
- **Esperado (sala):** dos limites. Misma persona, no tope global.
- **Hoy (codigo):** `topesPorModulo`. Falla si un solo `topeClp`.
- **Evidencia:** captura matriz dos cajas.
- **Stopper:** una sola cifra: FAIL de CU, no inventar la segunda.

### P-I03. Sobre tope insumos escala a Martin, no MJ conta

- **Usuario:** Elena. Preview.
- **URL:** wizard tipo Insumos.
- **Pasos UI:**
  1. Monto > tope insumos de Bruno (el de la UI).
  2. Preview: Bruno y despues gerencia comercial (Natalia analogo Martin). No Clara.
- **Esperado (sala):** "pasteles a sus pasteles".
- **Hoy (codigo):** padre del cargo Insumos.
- **Evidencia:** preview 2 pasos.
- **Stopper:** igual P-I01 (membresia) o tope no visible.

### P-I04. Reapertura insumos (solo UI, no ejecutar)

- **Usuario:** Hugo (bodega); Bruno; Clara. **Nadie cierra ni reabre.**
- **URL:** Insumos > cierre / reapertura si existe.
- **Pasos UI:**
  1. Login Hugo: ¿hay boton solicitar (mortal) vs ejecutar?
  2. Bruno: VB jefe. Clara: ejecutar. Solo lectura de labels.
  3. No pulsar confirmar cierre/reapertura.
- **Esperado (sala):** jefe pide VB; conta abre; mortales solicitan.
- **Hoy (codigo):** `reabrirCierreBodega` por permiso, no doble VB organigrama. Hueco.
- **Evidencia:** captura botones/permisos por usuario.
- **Stopper:** ejecutar cierre = fuera de paquete.

### P-I05. Recepcion por guia/hija, no boton servicio

- **Usuario:** Hugo (bodega). Elena si tiene `insumos:write`.
- **URL:** Guias insumos recibidas / ordenes insumos.
- **Pasos UI:**
  1. Buscar OC insumos `APROBADO` existente. Pantalla guia/hija.
  2. Confirmar que no se exige el mismo boton Recepcion de OC servicio.
  3. No crear guia solo para foto si implica movimiento de stock no pedido. Si el alta de guia es el gesto, no confirmar guardado.
- **Esperado (sala):** recepcion instantanea con hija de despacho.
- **Hoy (codigo):** guias + `createRecepcion` rama insumos.
- **Evidencia:** UI distinta a recepcion servicio.
- **Stopper:** sin OC insumos aprobada previa: no PIN masivo para fabricarla.

### P-I06. Una cuenta, no arbol de subcuentas

- **Usuario:** Elena wizard insumos; visador abre detalle (sin PIN si basta ver).
- **URL:** wizard lineas; detalle bandeja.
- **Pasos UI:**
  1. Lineas OC insumos: cuenta unica / sin combo de subcuentas de flete de servicio.
  2. Contrastar con OC servicio (P-C15) donde si hay cuenta+elemento por linea.
- **Esperado (sala):** insumo va a una cuenta.
- **Hoy (codigo):** no hay entidad Subcuenta; cuenta parametrizada.
- **Evidencia:** captura lineas insumos vs servicio.

---

## Contratistas (P-CTR01 a P-CTR10)

### P-CTR01. Proforma al jefe JT, no paralelo

- **Usuario:** Paula emite; Bruno bandeja; Natalia control negativo.
- **URL:** Contratistas > Proformas; preview; `/contratistas/aprobaciones`.
- **Pasos UI:**
  1. Paula: proforma (ingresos ya cargados o agrupar existentes). Area Contratistas.
  2. Preview cadena. Enviar a aprobacion (no admin@).
  3. Bandeja Bruno. Natalia no ve el mismo pendiente en paralelo para "el primero que cliquea".
- **Esperado (sala):** JT. Gana 18/11 sobre corte 21/08 sin bandeja.
- **Hoy (codigo):** `resolverCadenaProforma` + recorte OR.
- **Evidencia:** preview; estado `PENDIENTE_APROBACION`; bandeja Bruno unica.
- **Stopper:** superadmin no debe dejar `DEFINITIVA` directa.

### P-CTR02. Sobre tope escala a Martin

- **Usuario:** Paula. Preview. Tope CTR de Bruno (UI), distinto de P-I02.
- **URL:** proforma wizard/preview.
- **Pasos UI:**
  1. Monto > tope contratistas de Bruno.
  2. Preview: Bruno luego Natalia (Martin). No Clara GAF.
- **Esperado (sala):** escala a su jefatura.
- **Hoy (codigo):** escala por monto.
- **Evidencia:** preview 2 pasos.

### P-CTR03. Suplencia MJ solo con destinatario

- **Usuario:** Paula.
- **URL:** combo destinatario al enviar proforma.
- **Pasos UI:**
  1. Default = Bruno.
  2. Cambiar a Natalia **si** esta en el pool o hay delegacion. Enviar.
  3. Una bandeja. No dos simultaneas.
- **Esperado (sala):** selector/backup, no paralelo.
- **Hoy (codigo):** mismo hueco que P-C08 si Natalia no esta en el primer eslabon.
- **Evidencia:** combo; bandeja unica.

### P-CTR04. PIN de jefatura

- **Usuario:** Bruno PIN `4821`. Paula no.
- **URL:** `/contratistas/aprobaciones`.
- **Pasos UI:**
  1. Login Paula: abrir pendiente; no debe visar con PIN de jefe.
  2. Login Bruno: PIN `4821`. Proforma a `DEFINITIVA` / aprobada segun flujo.
  3. Recargar con Paula: ve el estado.
- **Esperado (sala):** PIN de jefe. Digitador no firma.
- **Hoy (codigo):** bandeja + PIN. Superadmin no es evidencia.
- **Evidencia:** estado proforma; bandeja vacia para ese folio.

### P-CTR05. Modificacion via con el envio

- **Usuario:** Paula solicita; Bruno visa. **Periodo CTR abierto** (no cerrar).
- **URL:** ficha proforma `DEFINITIVA` > modificar; componente antes/despues.
- **Pasos UI:**
  1. Proponer cambio de lineas + motivo.
  2. Ver diff antes/despues **en el envio**, no "aprueban y despues editas".
  3. No usar este atajo si el periodo esta cerrado (eso es P-REV).
- **Esperado (sala):** modificacion via con la aprobacion. Reu3: editar pide autorizacion.
- **Hoy (codigo):** `modificacionPropuesta` + `ProformaCambiosAntesDespues`.
- **Evidencia:** captura diff; estado solicitud.

### P-CTR06. Varias proformas a una factura; no mezclar OC

- **Usuario:** Elena asocia en libro. **Sin DTE nuevo.**
- **URL:** libro compras / ficha proforma `facturaNumeroRef`.
- **Pasos UI:**
  1. Con registro existente, ver si se pueden agrupar dos proformas del mismo contratista.
  2. Intentar mezclar esas proformas con una OC insumos en el mismo acto (P-C21).
- **Esperado (sala):** varias proformas a una factura; no OC+proforma juntas.
- **Hoy (codigo):** `ProformaRegistroCompra`; gate mixto Pendiente de contrastar.
- **Evidencia:** UI asociacion. No emitir DTE.

### P-CTR07. Cierre contratistas independiente (no ejecutar)

- **Usuario:** Clara / Bruno (permiso close). Paula no ejecuta.
- **URL:** Contratistas > traspaso y cierre.
- **Pasos UI:**
  1. Ver UI de cierre de **modulo** distinto del banner de periodo contable.
  2. Paula: no debe ejecutar si el rol es de cierre.
  3. **No confirmar cierre.**
- **Esperado (sala):** candado propio. Compra/venta/tesoreria atan a periodo conta.
- **Hoy (codigo):** `PeriodoCierreContratista`.
- **Evidencia:** captura pantalla y permisos.

### P-CTR08. Solicitar vs realizar reapertura (no ejecutar)

- **Usuario:** Paula (mortal); Bruno; Clara.
- **URL:** misma zona cierre.
- **Pasos UI:**
  1. Labels: solicitar vs realizar. Motivo visible.
  2. No pulsar ejecutar. No reabrir.
- **Esperado (sala):** mortal solicita; jefe VB; conta abre.
- **Hoy (codigo):** un endpoint de ejecucion por permiso. Hueco vs protocolo dos VB.
- **Evidencia:** captura por usuario.

### P-CTR09. Elena no ve parametrizacion contratista

- **Usuario:** Elena.
- **URL:** menu Contratistas.
- **Pasos UI:**
  1. Login Elena. Recorrer menu. Item Parametrizacion contratista **no** debe aparecer.
  2. Clara o admin@: el item si puede existir para quien parametriza.
- **Esperado (sala):** Fran panel operativo, no maestro.
- **Hoy (codigo):** hueco si el rol tiene write generico.
- **Evidencia:** menu Elena pagina completa.

### P-CTR10. Ingreso diario sin PIN; VB en la proforma

- **Usuario:** Paula.
- **URL:** Ingreso labor diario; luego proforma.
- **Pasos UI:**
  1. Cargar o abrir un ingreso. No debe pedir PIN ni caer en bandeja como Labor.
  2. Armar/enviar proforma: ahi corre Bruno.
  3. No hay correo al contratista al crear el ingreso (si hay UI de envio, no debe habilitarse antes de aprobada).
- **Esperado (sala):** jornal sin cadena; VB en proforma.
- **Hoy (codigo):** existe `POST ingresos-labor-diario/:id/aprobar` y posible fila Labor. Hueco si aparece.
- **Evidencia:** ingreso sin PIN; proforma en bandeja Bruno.

---

## Reversa (P-REV01 a P-REV06)

Usar proforma `DEFINITIVA` **ya existente** o la de P-CTR04. No cerrar mes. Si el flujo exige periodo cerrado, **LIMIT**: solo UI de solicitud, no ejecutar reapertura de modulo.

### P-REV01. VB jefe y despues conta

- **Usuario:** Paula solicita; Bruno VB1; Clara VB2. Natalia no sustituye conta.
- **URL:** `/contratistas/aprobaciones` filas Reversa; solicitudes reversa conta.
- **Pasos UI:**
  1. Paula: solicitar reversa/modificacion con motivo.
  2. Bruno: PIN. Estado `PENDIENTE_VB_CONTABILIDAD`. Natalia no debe visar conta por ser gerencia.
  3. Clara: segundo VB. No OR "el mas rapido" en paralelo.
- **Esperado (sala):** secuencia jefe > conta. Notificacion a conta cuando el jefe ya viso.
- **Hoy (codigo):** estados en serie.
- **Evidencia:** estados de solicitud; bandejas distintas en el tiempo.

### P-REV02. Modulos vinculados, no el nombre de rama

- **Usuario:** Clara o admin@ (organigrama). Bruno ficha.
- **URL:** editar rama; checks compras/insumos/contratistas.
- **Pasos UI:**
  1. Ver checks de modulo y quien esta marcado jefatura de proformas vs contabilidad.
  2. Nombre de rama "contratistas y servicios" no basta.
- **Esperado (sala):** liga el check de modulos vinculados.
- **Hoy (codigo):** `RamaJerarquica.modulos`.
- **Evidencia:** captura checks + identificadores.

### P-REV03. Solicitante no reingresa PIN extra

- **Usuario:** Paula, despues de dos VB (P-REV01).
- **URL:** ejecutar reversa / aplicar modificacion.
- **Pasos UI:**
  1. Con ambos VB dados, ejecutar. Paula **no** debe reingresar PIN.
- **Esperado (sala):** con dos VB se ejecuta.
- **Hoy (codigo):** PIN opcional si hay solicitud con ambos VB. Alineado.
- **Evidencia:** formulario ejecutar sin PIN obligatorio.

### P-REV04. Solicitante jefe: igual falta VB conta

- **Usuario:** Bruno solicita (si el UI lo permite); Clara sigue siendo VB2.
- **URL:** misma solicitud.
- **Pasos UI:**
  1. No auto-cerrar con el VB de jefe. Clara obligatorio.
  2. No replicar el error de demo (dos VB en la misma persona Agustin).
- **Esperado (sala):** siempre segundo VB rol contabilidad.
- **Hoy (codigo):** no auto-cerrar.
- **Evidencia:** estados; Clara pendiente.

### P-REV05. Notificar conta al reabrir y re-cerrar (solo UI)

- **Usuario:** Clara / Natalia campana.
- **URL:** notificaciones.
- **Pasos UI:**
  1. Buscar textos de reapertura/cierre si hay historial. **No** disparar cierre.
  2. Confirmar que no se pide marcar periodo "sucio".
- **Esperado (sala):** aviso a conta; auditoria de quien solicito.
- **Hoy (codigo):** eventos + campana. No cerrar mes aqui.
- **Evidencia:** campana o ausencia documentada.

### P-REV06. Indicio en ficha de modificacion

- **Usuario:** Paula o Elena (Fran analogo) abre ficha.
- **URL:** ficha proforma post cambio.
- **Pasos UI:**
  1. Abrir proforma modificada (P-CTR05 o P-REV).
  2. Rotulo / historial / modal trazabilidad visible **sin** abrir auditoria detalle a detalle como unico rastro.
- **Esperado (sala):** indicio en ficha + antes/despues.
- **Hoy (codigo):** a confirmar `ProformaTrazabilidadModal` / badge.
- **Evidencia:** captura ficha pagina completa.

---

## Organigrama operativo de este paquete (P-O01 a P-O06)

No copia P-ORG del 18/11. Solo cruce de flujo. Parametrizacion: Clara (AdminConcepto Compras) o admin@ **sin emitir**.

### P-O01. Cadena = area documento, no HR emisor

- **Usuario:** Elena. Relaciona P-C02 vs P-C03.
- **URL:** wizard, dos previews seguidos **sin** enviar si basta.
- **Pasos UI:**
  1. Misma Elena. Area Admin > preview Natalia.
  2. Cambiar Area Comex > preview Felipe.
  3. Default "Area del emisor" **no** acredita el caso.
- **Esperado (sala):** conviven CU-COMPRAS-02 y 03.
- **Hoy (codigo):** campo existe; default UI contradice.
- **Evidencia:** dos previews. Cruza P-NEG-03.

### P-O02. Modulos vinculados = donde se emite y se visa

- **Usuario:** Clara/admin@.
- **URL:** editar rama Comex / Abastecimiento / Contratistas.
- **Pasos UI:**
  1. Checks compras / insumos / contratistas.
  2. Rama sin check Compras no debe ofrecerse (o debe rechazarse) para OC servicio.
- **Esperado (sala):** nombre de rama no basta.
- **Hoy (codigo):** `areaOperaModulo`.
- **Evidencia:** captura checks; combo Area del documento filtrado.

### P-O03. JT en insumos y contratistas a la vez

- **Usuario:** Bruno ficha (Clara/admin@ abre usuario).
- **URL:** Admin > Usuarios > Bruno; organigrama.
- **Pasos UI:**
  1. Dos lineas de jefatura/tope (Insumos y Contratistas).
- **Esperado (sala):** usuario muestra las dos.
- **Hoy (codigo):** alimenta P-I02. Hueco si un solo cargo.
- **Evidencia:** ficha Bruno.

### P-O04. Topes por modulo y moneda; titular = backup

- **Usuario:** Clara/admin@. Natalia vs Felipe.
- **URL:** tab topes.
- **Pasos UI:**
  1. Matriz modulo x moneda. No usar 30M/50M.
  2. Si hay backup del mismo eslabon, mismo tope.
- **Esperado (sala):** tope en usuario/eslabon; arbol = jerarquia.
- **Hoy (codigo):** `topesPorModulo`. Titular y backup deben heredar.
- **Evidencia:** captura matriz.

### P-O05. Control de gestion no se cuelga de Agricola

- **Usuario:** Felipe analogo Mario (si emite); preview area Admin/Control de gestion.
- **URL:** wizard.
- **Pasos UI:**
  1. Area Control de gestion o Admin/Finanzas. Preview escala a Natalia (GAF), **no** Daniela Agricola.
  2. Contrastar con P-C05: Agricola solo si el **documento** es Agricola.
- **Esperado (sala):** Mario no cuelga de agricola.
- **Hoy (codigo):** rama Admin/Finanzas.
- **Evidencia:** preview. Stopper si no hay rama Control de gestion: usar Admin y anotar.

### P-O06. Permisos por usuario; organigrama no pisa RBAC

- **Usuario:** Elena vs Clara. admin@ no es Clara.
- **URL:** menus; AdminConcepto Compras (Clara).
- **Pasos UI:**
  1. Clara parametriza Compras (concepto). Elena no por organigrama.
  2. Relaciona P-C23 y P-CTR09.
- **Esperado (sala):** RBAC distinto de arbol.
- **Hoy (codigo):** pantallas vs cargo.
- **Evidencia:** menus.

---

## Tesoreria (P-TES01, P-TES02)

### P-TES01. Compra/venta/tesoreria atan al periodo contable (no cerrar)

- **Usuario:** Irene Soto. Elena (compras). Valentina (ventas, sin DTE).
- **URL:** Tesoreria; Compras; Ventas.
- **Pasos UI:**
  1. Con periodo **abierto**, confirmar que tesoreria no tiene candado de modulo propio (no hay "cierre tesoreria" analogo a CTR).
  2. **No** cerrar mes para ver el bloqueo. Si el mes ya estuviera cerrado en el ambiente, Irene no ingresa; anotar y no reabrir.
- **Esperado (sala):** sin cierre propio; las ata el periodo conta. Sin cadena PIN de cartola.
- **Hoy (codigo):** sin `PeriodoCierre` tesoreria.
- **Evidencia:** menus Irene. No cartola PIN.

### P-TES02. Gate pago pide OC APROBADO (no pagar)

- **Usuario:** `isoto@almahuexport.cl`.
- **URL:** Tesoreria > Pagos.
- **Pasos UI:**
  1. Localizar factura/registro ligado a OC no `APROBADO` (el pendiente de P-C02/P-C18).
  2. Abrir pago. Leer mensaje / boton disabled / validacion.
  3. **No confirmar pago. No cartola. No conciliar para foto.**
- **Esperado (sala):** Irene no paga DTE cuya OC sigue pendiente.
- **Hoy (codigo):** `ocPermiteContabilizarOPagar`.
- **Evidencia:** captura gate + estado OC. Igual P-NEG-04.

---

## Negativos obligatorios

### P-NEG-01. Valentina no ve bandeja OC ni cadena OV (D4)

- **Usuario:** `vdiaz@almahuexport.cl`.
- **URL:** menu; `/compras/aprobaciones`; Ventas > Orden de venta; intentar `/comercial/aprobaciones`.
- **Pasos UI:**
  1. Login Valentina. Menu: no Compras > Aprobaciones (o 403 / vacio de permiso, no pendientes OC).
  2. Abrir `/compras/aprobaciones` directo: no listar ni visar OC ajenas.
  3. Ventas > Orden de venta: puede armar/guardar OV. **Guardar** deja `CONFIRMADA` si hay stock; **no** wizard PIN. No Emitir DTE.
  4. `/comercial/aprobaciones` no existe o redirect. Sin flag comercial.
- **Esperado (sala):** Lupe/Mario: PIN es de compras. No restaurar cadena OV.
- **Hoy (codigo):** D4 cerrado. OV sin `AprobacionOv`.
- **Evidencia:** menu Valentina pagina completa; estado OV si guarda; 404/redirect comercial.
- **Stopper:** no emitir DTE para "completar" la OV.

### P-NEG-02. Elena no auto-aprueba

- **Usuario:** `erojas@almahuexport.cl`.
- **URL:** wizard OC area Admin; bandeja Elena `/compras/aprobaciones`.
- **Pasos UI:**
  1. Elena emite y envia OC (P-C02 o P-C24 enviar).
  2. Login Elena: **no** debe visar su propia OC (ni auto-cierre al enviar).
  3. Preview al emitir: Elena no figura como primer PIN de si misma.
- **Esperado (sala):** rango digitador nunca se auto-visa. Complementa P-C11 (jefe que emite).
- **Hoy (codigo):** digitador no esta en el pool salvo que el cargo la ponga. Si el motor la mete, FAIL.
- **Evidencia:** preview; bandeja Elena vacia para ese folio; estado sigue `PENDIENTE_APROBACION` hasta Felipe/Natalia.

### P-NEG-03. Area errada rechazada

- **Usuario:** Elena.
- **URL:** wizard OC.
- **Pasos UI:**
  1. Tipo Servicio (modulo Compras). Intentar area que **no** opera Compras (rama solo Contratistas, o combo vacio forzado si el filtro UI lo esconde: usar preview API no es necesario si el combo ya filtra).
  2. Si el combo filtra bien: documentar que no se puede elegir area errada (PASS de prevencion).
  3. Si se puede elegir rama Insumos/CTR para OC servicio, o area sin check: Enviar. Esperado: error (`assertRamaDocumentoParaModulo` / 400), **no** cadena de otro modulo.
  4. Variante: OC tipo Insumos + area Comex (si el combo lo permite). Debe rechazar o no listar.
- **Esperado (sala):** area/modulo del documento coherentes. No colgar Control de gestion de Agricola (P-O05).
- **Hoy (codigo):** `assertRamaDocumentoParaModulo` + filtro `areaOperaModulo` en combo.
- **Evidencia:** mensaje 400/toast o combo filtrado; preview no debe mostrar jefe de otra gerencia por error.
- **Stopper:** no parchear el combo a mano en DOM.

### P-NEG-04. OC no aprobada no se paga

- **Usuario:** Irene Soto. Control: Elena no contabiliza.
- **URL:** Tesoreria pagos; libro.
- **Pasos UI:**
  1. Misma OC `PENDIENTE_APROBACION` de la corrida.
  2. Irene: gate visible. No pagar.
  3. Libro: no asiento de pago ni de compra sobre esa OC.
- **Esperado (sala):** Lupe `[10:15]`-`[10:27]`.
- **Hoy (codigo):** gate alineado.
- **Evidencia:** captura Irene + estado OC. Duplica P-TES02 a proposito (corrida negativa explicita).

---

## Orden sugerido de corrida (un operador a la vez)

1. P-PRE, P-SIM (admin@). Logout.
2. Clara: P-O02, P-O03, P-O04, P-O06, P-I02, P-REV02, P-C23 lectura.
3. Elena: P-C16, P-C24, P-C02, P-C03, P-C04 preview, P-C08, P-C10, P-C15 (tras envio), P-O01, P-NEG-02, P-NEG-03, P-C13, P-C19/20 sin contabilizar, P-CTR09, P-I01/I03/I06.
4. Felipe: P-C11, P-C06 si puede emitir, bandejas P-C01/C03.
5. Natalia: P-C09, bandejas Admin, no PIN salvo P-C04 segundo eslabon si se decide visar.
6. Paula + Bruno: P-CTR01 a P-CTR05, P-CTR10, P-CTR04 PIN, P-REV01/03/04/06.
7. Hugo: P-I04 UI, P-I05 lectura. No PIN cadena insumos.
8. Valentina: P-NEG-01. No DTE.
9. Irene: P-TES01 lectura, P-TES02 / P-NEG-04. No pagar.
10. Packing/AF/Sigrid/Agricola: P-C07, P-C22, P-C05, P-C23 stopper si falta dato.

No mezclar tenant. Re-login tras tocar grupos (Clara/admin@).

## Criterios de informe

- Cada ID: PASS / FAIL / HUECO (coincide con Hoy codigo) / STOPPER / LIMIT (DTE, cierre, pago, Pendiente de dato).
- HUECO conocido del `plan-integracion.md` (default area emisor, notas sin bandeja, emisor-jefe con PIN, combo vacaciones, aviso periodo, reapertura por permiso, Labor PIN, parametrizacion CTR, modal imputacion, servicio vs destacar Lupe) **no** se recasifica como PASS.
- Adjuntar evidencias: estado, bandeja, preview. Pagina completa. Sin secretos.

## Recuento final

| Bloque | IDs | Cantidad |
|---|---|---:|
| Pre + simulador | P-PRE, P-SIM | 2 |
| Compras | P-C01 a P-C24 | 24 |
| Insumos | P-I01 a P-I06 | 6 |
| Contratistas | P-CTR01 a P-CTR10 | 10 |
| Reversa | P-REV01 a P-REV06 | 6 |
| Organigrama operativo | P-O01 a P-O06 | 6 |
| Tesoreria | P-TES01, P-TES02 | 2 |
| Negativos | P-NEG-01 a P-NEG-04 | 4 |
| **Total escenarios** | | **60** |

Ruta del archivo: `docs/requerimientos/aprobaciones-multimodulo-2026-11-20/plan-pruebas.md`.
