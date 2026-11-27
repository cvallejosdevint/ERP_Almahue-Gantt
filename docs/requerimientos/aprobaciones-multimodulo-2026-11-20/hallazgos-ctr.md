# Hallazgos QA: Contratistas, reversa y Hugo/Elena

Fecha: 2026-11-20. Tenant `EMP-EXPORT` / ALMAHUE EXPORT SPA. Front `http://localhost:5174`. API health `db=ok`. Playwright plugin, viewport 1536x960. Password operadores `demo123`. PIN `4821` no se llego a usar (no habia pendiente de Bruno). No migrate, no DTE, no pago, no cierre de mes, no commit. No se uso `admin@almahue.local` como emisor en esta corrida (los documentos ya existentes si fueron emitidos por Admin Almahue).

Periodo de sesion visto: **2026-08 ABIERTO**. Los documentos CTR vivos estan en **2026-11** (hay que marcar Todos).

## Conteo (IDs de plan P-CTR / P-REV + puntos 4-5)

| PASS | FAIL | HUECO | LIMIT | STOPPER |
|---|---|---|---|---|
| 3 | 6 | 7 | 6 | 1 |

## Folios

| Folio | Estado | Monto | Periodo | Cadena / visado | Solicitante |
|---|---|---|---|---|---|
| PF-00001 | DEFINITIVA | $146.000 CLP | 2026-11 | 1/1 Grupo de contratistas | Admin Almahue |
| PF-00002 | DEFINITIVA | $125.000 CLP | 2026-11 | 1/1 Oscar Nunez (`U-SV-OSCAR`) | Admin Almahue |
| SOL-REV-2026-001 | CONSUMIDA | PF-00002 | 2026-11 | 1º y 2º VB: Admin Almahue | Admin Almahue (rotulo auditoria) |
| SOL-REV-2026-002 | CONSUMIDA | PF-00001 | 2026-11 | 1º y 2º VB: Admin Almahue | Admin Almahue |
| SOL-REV-2026-003 | CONSUMIDA | PF-00002 | 2026-11 | 1º y 2º VB: Admin Almahue | Admin Almahue |

Ingresos 18-11-2026 (3, $271.000, contratista Cuadrillas Packing Export Ltda): creados por **Admin Almahue**, estado ASOCIADO a PF-00001 / PF-00002. 0 pendientes de proforma.

## Casos

| ID | Resultado | Evidencia |
|---|---|---|
| P-PRE (CTR) | PASS | Health `db=ok`. Paula, Bruno, Clara, Hugo, Elena: empresa ALMAHUE EXPORT SPA. |
| P-CTR01 | FAIL | Preview/bandeja de las PF existentes: primer eslabon **Oscar Nunez** o **Grupo de contratistas**, no Bruno Lagos. Solicitante Admin, no Paula. |
| P-CTR02 | LIMIT | No se pudo armar monto sobre tope CTR de Bruno: Paula no tiene alta. |
| P-CTR03 | LIMIT | No se abrio combo destinatario/vacaciones de envio (no hay alta ni BORRADOR). |
| P-CTR04 | FAIL + LIMIT | Bruno no figura como pendiente ni tiene boton PIN. Filas ya Aprobada. Paula ve la misma bandeja de jefatura y **no** tiene PIN (no auto-aprueba esas filas). No hay corrida viva con PIN 4821. |
| P-CTR05 | HUECO | Paula/Bruno en DEFINITIVA: acciones de fila solo Trazabilidad y PDF. No hay Corregir / antes-despues. El codigo exige `contratistas:capture`. |
| P-CTR06 | LIMIT | Fuera de esta corrida (libro / DTE prohibido). |
| P-CTR07 | HUECO | Existe pantalla propia Traspaso contable y cierre de mes (distinta del periodo conta). Paula y Bruno ven **Centralizar Contratistas**. No se confirmo. Sala: Paula no ejecuta cierre. |
| P-CTR08 | HUECO | No hay labels Solicitar vs Realizar reapertura ni motivo de protocolo dos VB. Un boton de centralizar / permiso. No se ejecuto. |
| P-CTR09 | PASS | Elena Rojas: menu Parametrizacion de catalogos Compras (monedas, proveedores, etc.) **sin** item Contratista y **sin** modulo Contratistas. `/contratistas/parametrizacion` no se revalido en sesion aislada (login interceptado). Paula **si** ve Parametrizacion > Contratista (`/catalogos/contratista`, labores/actividades). |
| P-CTR10 | PASS parcial / FAIL alta | Copy de Ingreso diario: "La aprobacion queda en la proforma, no en cada ingreso." Filas ASOCIADO sin PIN. **FAIL:** Paula no tiene Nuevo ingreso (falta `contratistas:capture`). Datos actuales los cargo Admin. |
| P-REV01 | FAIL (historico) + HUECO UI | Bandeja Clara `/contabilidad/reversas`: 3 solicitudes CTR, 0 pendientes 1º y 0 pendientes 2º. 1º y 2º VB los dio **Admin Almahue**, no Bruno luego Clara. Paula no tiene accion Solicitar reversa en la ficha PF. |
| P-REV02 | LIMIT | No se abrio organigrama en esta tanda. Los VB historicos salieron de Admin, no del check de modulo de rama. |
| P-REV03 | LIMIT | No hay solicitud autorizada viva para ejecutar sin PIN. |
| P-REV04 | FAIL | Mismo actor Admin en 1º y 2º VB (error de demo tipo Agustin x2). Clara no interviene. |
| P-REV05 | LIMIT | No se cerro ni reabrio mes. Campana no recorrida. |
| P-REV06 | HUECO | Click Trazabilidad en lista Paula no abrio modal en la corrida. No hay badge Ver modificaciones en la grilla. |
| Hugo (punto 4) | ver abajo | Movimiento si. OC insumos si (wizard). Cadena no resuelve. Bandeja insumos vacia. |
| Elena (punto 5) | PASS | No ve parametrizacion contratista. |

## 1) Paula emite y envia a visado

**STOPPER de permiso + FAIL de sala sobre quien emite.**

- Login `pmendez@almahuexport.cl`. Modo real. Empresa ALMAHUE EXPORT SPA.
- Menu: Panel, Parametrizacion > Contratista, Contratistas (Listado, Ingreso diario, Proformas y facturas, Aprobaciones, Auditoria, Traspaso), Reporteria.
- `/contratistas/proformas` en 2026-08: 0 filas. Con Todos: PF-00001 y PF-00002 DEFINITIVA.
- **No existe boton Nueva proforma.** El front exige `contratistas:capture` ademas de write. QA previo del holding anota rol `ROL-CTR` con solo `contratistas:read,contratistas:write`.
- Ingreso diario: mismo hueco (no Nuevo ingreso). KPI 2026-11 $271.000 / 3 registros ya en proforma.
- Combo Area del documento: no se vio (vive en el alta de proforma).
- Preview de cadena de un envio nuevo: no aplicable. Preview historico en bandeja: Oscar Nunez / Grupo de contratistas.

## 2) Bruno aprueba con PIN; Paula no auto-aprueba

**FAIL de destinatario. LIMIT de PIN vivo.**

- Login `blagos@almahuexport.cl`. Header Contratistas. Menu extra: Compras > Aprobaciones, Insumos / Bodega > Aprobaciones.
- `/contratistas/aprobaciones`: mismas dos filas **Aprobada**. Accion: solo Trazabilidad. No campo PIN.
- Paula tampoco tiene PIN sobre esas filas (no auto-aprueba el historico). No se pudo comprobar auto-aprobacion al emitir porque no emite.
- Bruno **no** es el visador de las PF existentes.

## 3) Reversa / anular / reabrir

**HUECO de protocolo en UI operativa + FAIL en historico Admin x2.**

Lo que el sistema ofrece:

| Superficie | Que hay | Que no hay |
|---|---|---|
| Ficha/lista proforma (Paula, Bruno) | Trazabilidad, PDF | Anular, reabrir, solicitar reversa, corregir, enviar a contratista (finalize/capture/reverse) |
| Contratistas > Aprobaciones | Historial proforma aprobada. Subtitle: 1º VB aqui, 2º en Contabilidad | Filas Reversa pendientes. PIN |
| Contabilidad > Solicitudes de reversa (Clara, `/contabilidad/reversas`) | Bandeja 2º VB. 3 SOL-REV CONSUMIDA | Pendientes para firmar ahora |
| Traspaso y cierre CTR | Centralizar Contratistas, periodo CTR Abierto vs conta Abierto | Solicitar reapertura / Realizar reapertura / motivo |

No se pulso Centralizar ni Cerrar mes. No se pidio PIN 4821.

## 4) Hugo Saez: insumos / bodega

Login `hsaez@almahuexport.cl`. Rol visible: Bodega / insumos. **No** menu Compras (rutas `/compras/ordenes` y `/compras/aprobaciones` vuelven al panel).

| Accion | Resultado |
|---|---|
| Movimientos / NC | Pagina Movimientos de bodega. Boton **Nuevo movimiento** visible. No se guardo. |
| Ordenes de insumos | **Nueva OC insumos** abre wizard tipo Insumos. |
| Cadena OC insumos | **No resuelve.** Texto: "Usted no pertenece a un grupo de aprobacion Insumos. Pida que lo asignen en Admin > Reglas de aprobacion > Grupos Insumos." Area del documento = Area del emisor (default). Enviar a aprobacion visible; no se envio. |
| Aprobaciones insumos | Menu y ruta `/insumos/aprobaciones` accesibles. Lista vacia (con Todos: Sin aprobaciones). No sustituye a JT si no hay pendiente; el acceso a bandeja queda como riesgo vs sala (Hugo no es visador 1). |
| Cierre de bodega | Boton **Cerrar mes** visible. No hay Solicitar vs Ejecutar. No se pulso. |

## 5) Elena Rojas: parametrizacion contratista

**PASS respecto de la sala (Fran analogo no ve maestro CTR).**

En la sesion de Elena (header Compras, ALMAHUE EXPORT SPA): Parametrizacion lista catalogos de compra/conta (proveedores, plan de cuentas, etc.). **No** aparece Contratista. **No** aparece el modulo Contratistas. Contraste: Paula y Bruno si tienen el item Contratista y el modulo.

## Bugs

1. Digitador CTR (`ROL-CTR`) no puede crear ingreso ni proforma por el gate `contratistas:capture` / `finalize` / `reverse` (botones de flujo ausentes). Choca con Paula = emisor.
2. Cadena real de PF no apunta a Bruno (Oscar Nunez / grupo generico). Admin fue emisor y visador.
3. Digitador ve bandeja de jefatura CTR (Paula en `/contratistas/aprobaciones`).
4. Paula (mortal) ve **Centralizar Contratistas**.
5. Hugo emite OC insumos sin pertenecer al grupo Insumos; el preview no arma cadena JT.
6. Hugo tiene **Cerrar mes** de bodega (ejecutar, no solicitar).
7. Reversas CTR historicas: un solo usuario (Admin) en los dos VB.

## Huecos (alineados a contraste-codigo.md)

- Default Area del emisor en wizard insumos (CU-ORG-01 / CU-CTR area).
- Reapertura CTR/bodega por permiso unico, no protocolo mortal > jefe > conta (CU-CTR-08, CU-INSUMOS-04).
- Alta proforma/ingreso atada a permisos extra no sembrados en ROL-CTR (CU-CTR-01 operativo).
- JT no esta como visador de las PF seed (CU-CTR-01 / CU-ORG-03 dato).
- Corregir con diff solo si hay `capture` (CU-CTR-05 no ejercitable).
- Fila Labor: no aparecio en bandeja Paula/Bruno (el hueco de UI Labor no se reprodujo con estos datos; copy del ingreso diario si esta alineado).

## Notas de corrida

- Varios testers en paralelo (Compras / comercial). Se uso contexto aislado para Paula/Bruno/Hugo/Clara.
- No se contabilizo, no se pago, no se cerro mes, no se emitio DTE.
- PIN 4821 no ingresado.
