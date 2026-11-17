# Reunion Almahue - 10/11/2026 (Minuta)

| Parametro | Detalle |
|---|---|
| **Fecha** | 10/11/2026, ~17:22 (02:21:36) |
| **Fuente** | `C:\Users\c\Videos\Screen Recordings\Screen Recording 2026-11-10 172233.mp4` |
| **Transcripcion** | [`transcripcion-2026-11-10-reunion.md`](../transcripciones/transcripcion-2026-11-10-reunion.md) |
| **Modelo STT** | faster-whisper `large-v3` + lexico ERP |
| **Validacion errores** | [`docs/sesiones/reunion-2026-11-10-validacion-errores/`](../../sesiones/reunion-2026-11-10-validacion-errores/README.md) |

**Sala:** María Jesús (MJ), Francisca (Fran), Carlos (Devint). Sergio anunciado ~16:00. Demo en servidor (modo real).

**Nota:** Carlos/Sergio = hipotesis. Requisitos = MJ/Fran. Si minuta y transcripcion chocan, gana la transcripcion.

---

## 1. Contexto GoSocket / facturacion `[01:07 - 02:36]`

* MJ avanzo contrato GoSocket. Medios: API y YoFacturo. Intercambio de casillas para reparos SII. Capacitacion YoFacturo no aplica; facturan por el sistema una vez instalado. `[01:19]`, `[01:25]`, `[02:23]`
* Carlos coordina reunion tecnica la misma semana. `[01:51]`

## 2. Organigrama y aprobaciones (unificado) `[04:12 - 25:58]`

* Unifican aprobaciones + jefatura en **Organigrama y Aprobaciones**: ramas (nivel 1/2), cargos por rango, topes por moneda. `[04:27]`, `[04:42]`, `[11:47]`
* Rangos paralelos 3.1 / 3.2 para jefaturas al mismo nivel; se pueden eliminar si no deben cruzarse. MJ: las jefaturas no deberian cruzarse para aprobar. `[05:49]`, `[06:38]`
* Control de gestion depende de Administracion y Finanzas, no de Agricola. Un usuario puede estar en mas de una rama. `[09:15]`, `[13:30]`
* Roles = permisos de pagina; cargo jerarquico = arbol. Falta definir permisos especiales usuario vs jefatura. `[08:21]`, `[08:49]`
* Topes por defecto al crear gerencia (ej. 30 M) editables; conversion BC del dia informativa y fija al guardar. `[25:13]`, `[25:37]`

### Acuerdos de UX organigrama (cliente)

| # | Acuerdo | Quien | Minuto |
|---|---|---|---|
| A1 | Vista simple (nombres) + vista detalle (choclon actual) + zoom | MJ + Carlos | `[24:08]` |
| A2 | Tope de aprobacion por moneda en el **usuario** (si aprueba); organigrama muestra jerarquia | MJ | `[22:36]`, `[23:02]` |
| A3 | Rangos por **color** (no solo lineas); MJ manda paleta; 1-9 rangos anticipados | MJ / Fran | `[48:26]`, `[49:50]`, `[50:33]` |
| A4 | Colores reutilizables en cadena de OC | Carlos (propuesta aceptada) | `[49:12]` |
| A5 | Organigrama alimentado desde usuarios (sincronia ambos lados) | MJ | `[18:46]`, `[01:55:59]` |
| A6 | Usuario en dos jefaturas: detalle en usuario + organigrama | MJ | `[01:56:51]`, `[01:57:06]` |

## 3. Errores vistos en la demo (bugs) `[20:22+]`

Ver tabla completa y capturas en la validacion. Resumen:

| ID | Que paso en sala | Estado post-fix 10/11 |
|---|---|---|
| E1 | Crear usuario / cargo: validacion caracteres / DTO cargo | **Resuelto** (DTO parcial + sync usuario) |
| E2 | Asignar rama desde editar usuario: error | **Resuelto** (mismo paquete) |
| E3 | Cambiar clave usuario: toast `ramaId`/`codigo`/`nombre`/`rango` | **Resuelto** (ya no hace PUT cargo incompleto) |
| E4 | Ejecutar reversa: "Debes registrar tu clave de reversa en Mi Perfil" | **Resuelto** (PIN unificado de Mi Perfil) |
| E5 | Ingreso diario no creaba: rama sin modulo compras | **Configuracion**, no bug de codigo |
| E6 | Proforma quedo "borrador" al crear; luego aparecio pendiente | **Aclarado en sala** (envio / bandeja); no reabrir sin evidencia nueva |
| E7 | Organigrama: al eliminar eslabon, mensaje de confirmacion quedo **detras** del modal (`[17:06]`; Carlos: revisarlo) | **Resuelto** 16/11/2026 (modales en portal + z-index). Ver tambien 13/11 `[37:18]` |

## 4. Contratistas: ingreso, proforma, reversa `[51:11 - 01:42:19]`

* Flujo demo: crear periodo noviembre, ingreso diario, proforma, cadena, solicitud de reversa con 2 VºBº. `[52:00]`, `[59:30]`
* Correo al contratista: **solo cuando la proforma esta aprobada**, no al crear. Check permanece. `[01:00:03]`, `[01:00:48]`
* Tras 2 VºBº, MJ: el solicitante **no** deberia volver a poner PIN; con ambos vistos la reversa / edicion deberia ejecutarse (o no pedir PIN al solicitante). `[01:40:32]`, `[01:41:05]`
* Hoy el sistema aun pide confirmacion con PIN al ejecutar (post-fix: PIN, no clave separada). El acuerdo de auto-ejecucion sigue **pendiente de producto**.

### Acuerdos reversa / organigrama VB

| # | Acuerdo | Minuto |
|---|---|---|
| A7 | Identificar en la **rama** (edit rama) quien da VºBº de reversa (lista de jefaturas), distinto de escala por monto | `[01:49:56]`, `[01:58:14]` |
| A8 | Dos VºBº: jefatura contratistas + jefatura contabilidad (ramas distintas) | `[02:00:09]`, `[02:17:21]` |
| A9 | Rama contratistas: **sin gerencia**; rango 2 = jefatura abastecimiento (Jose Tomas); insumos si tiene gerencia | `[01:52:30]`, `[01:52:46]` |
| A10 | Escala por monto: un solo aprobador del tope basta (no ambos del mismo rango) | `[02:02:09]` |

## 5. Temporadas `[53:44 - 54:57]`

* Temporadas cortan ano (exportadora sep-ago; agricola may-abr). Mantenedor general, no solo contratistas. Carlos propone; MJ alerta no usar para "regularizar costos" sin dar vuelta. **Pendiente.** `[54:21]`, `[54:50]`

## 6. Compras: aprobacion vs recepcion `[02:02:21 - 02:12:16]`

* OC de servicio: estado **aprobado** puede quedar meses; **recepcion** marca el mes contable y habilita vincular factura. `[02:02:36]`, `[02:05:32]`
* Recepcion en mes en curso; quien recepciona: solicitante / area (Fran), jefatura puede suplir. `[02:06:17]`, `[02:07:44]`
* **Servicios no se centralizan** como modulo; al recepcionar se hace asiento individual (gasto vs facturas por recibir). Centralizan insumos y contratistas. `[02:10:05]`, `[02:10:59]`
* Aprobadas de servicio fuera de centralizacion; recepcionadas si entran al asiento. `[02:12:09]`

## 7. Compromisos de sala / proxima reunion `[02:13:20 - 02:20:42]`

1. Completar flujo contratistas > compras > contabilidad con los defectos de esta prueba. Devint. `[02:13:20]`
2. Ajustes organigrama: VB reversa (no monto), colores, tope en usuario, vistas. Devint. `[02:09:38]`, `[02:17:26]`
3. Equipo cliente simula flujos internos (Fran/MJ como Roxana / Jose Tomas) antes de la reunion. `[02:15:29]`
4. Reunion viernes AM (cita 9-12, preferencia MJ). Feedback en el grupo cuando esten los ajustes. `[02:20:05]`, `[02:19:43]`
5. Visita presencial / productivo: primera-segunda semana diciembre posible 1-2 dias; tesoreria/conta/abastecimiento. `[02:18:26]`
6. Siguiente modulo tras contratistas: **insumos**; finanzas con Lupe despues. `[02:17:53]`

---

## 8. Fuera de alcance / hipotesis Carlos sin cierre

* Zoom organigrama en pantallas chicas (Carlos revisara). `[10:41]`
* Email automatico al crear proforma (ya corregido a post-aprobacion). `[01:00:03]`
