# Validacion item #17 - CU-11 Reapertura de modulo (rol y cadena)

Agente: QA TI Composer. Fecha documento: 2026-11-25.

Fuente de requisito: transcripcion sala 18/11/2026 (`casos-de-uso.md` CU-11). Contraste codigo: `contraste-codigo.md`, `plan-integracion.md`.

**Relacion con el plan maestro:** el caso ejecutable del paquete sala es **P-11** en [`plan-pruebas.md`](plan-pruebas.md) (CU-11, item #17). Los identificadores **P-17-01..n** de este archivo son la descomposicion del mismo item #17; **no** confundir con **P-17** del indice del plan maestro (ese es CU-17 / nota de cobro gasto directo).

## Objetivo

Comprobar que el flujo de reapertura de **modulo** (contratistas e insumos) respeta la cadena de la sala:

1. Usuario normal **solicita** (no ejecuta).
2. Jefatura del modulo da el **primer VB** con motivo (no "tiene el control del modulo" [38:15]).
3. **Contabilidad** ejecuta abrir y cerrar el modulo.

Sin abrir el mes contable en la corrida de contrasto compartida (misma regla que P-11).

## Contraste con P-11 (`plan-pruebas.md`)

| Aspecto | P-11 plan maestro | Este plan (P-17-01..n) |
|---|---|---|
| CU / item | CU-11 / #17 | Igual |
| Precondicion de roles | Fran (usuario), Mari (jefatura CTR/insumos), contabilidad | Mapeo seed holding: Paula digitadora, Bruno jefe CTR (designado VB reapertura), Clara contabilidad; Hugo insumos |
| Entrada | UI: boton solicitar reapertura de **modulo** (sin folio proforma), primer VB jefe, control contabilidad | Mismas pantallas + contratos HTTP explicitos para API |
| Limite corrida | **No** ejecutar la apertura | P-17-09 solo en entorno desechable; resto inspeccion UI/API sin `reabrir` |
| No acredita | `SolicitudReversaEdicion` atada a proforma (P-25 / #16) | Casos negativos P-17-03, P-17-10 |

## Estado ACTUAL esperado (codigo local vs sala)

Parcial desde corrida documentada en `resultados-pruebas.md` (P-11 falla) y evolucion posterior (`SolicitudReaperturaModulo`, UI `CierreMesHeaderActions`).

| Rol / paso | Resultado esperado (sala) | Resultado ACTUAL esperado al correr hoy |
|---|---|---|
| Usuario normal | Boton **Solicitar reapertura** de modulo; POST sin exigir proforma | **Parcial:** en `/contratistas/traspaso` e `/insumos/cierre`, si el modulo esta cerrado, el periodo contable ABIERTO y el usuario no es designado, aparece **Solicitar reapertura** y `POST /reapertura-modulo/solicitud` acepta `{ modulo, periodo, motivo }` sin proforma. Si el modulo esta abierto o el contable CERRADO, no aplica |
| Jefatura (primer VB) | **Realizar reapertura** + motivo como **primer visto bueno**; no ejecuta el cierre del modulo | **No cumple:** el designado (`vbReversaContratistasUsuarioId` / `vbReaperturaInsumosUsuarioId`) ve **Reabrir mes** y ejecuta `reabrirCierre` / `reabrirCierreBodega` con PIN. No hay registro formal de "1er VB jefatura" ni cola aparte del tramite #16 |
| Contabilidad | Control de **abrir y cerrar** el modulo (2do escalon / ejecucion) | **No cumple:** contabilidad no tiene paso dedicado en `reapertura-modulo`. El designado de modulo (hoy suele ser jefatura CTR, no contabilidad) anula el asiento al reabrir. `vb-contabilidad` en `contabilidad/solicitudes-reversa` sigue atado a **proforma** (#16) |
| POST legacy `contratistas/solicitar-reapertura` | No usar como reapertura de modulo | **Sin cambio de criterio:** sin `proformaId` responde 404 *Proforma no encontrada para la solicitud* |
| Cerrar modulo tras reapertura | Contabilidad cierra (sala [39:05] insumos tambien depende de contabilidad) | **No contrastado como cumple:** cerrar sigue en pantalla de modulo con permisos `contratistas:close` / `insumos:write`, no rol contable exclusivo |

Leyenda de veredicto por caso: **Pasa sala** | **Pasa parcial** | **Falla** | **Limite no corrido**.

## Armado comun

| Campo | Valor |
|---|---|
| Empresa | ALMAHUE EXPORT SPA (`EMP-EXPORT`), header `x-empresa-id: EMP-EXPORT` |
| URLs | Front `http://localhost:5174`, API `http://localhost:3001/api/v1` |
| Credenciales QA holding | `demo123`; PIN aprobacion `4821` donde el caso lo pida |
| Operadores sugeridos | Paula Mendez (`pmendez@almahuexport.cl`) digitadora CTR; Bruno Lagos (`blagos@almahuexport.cl`) jefe/designado CTR; Clara Vidal (`cvidal@almahuexport.cl`) contabilidad; Hugo Saez insumos |
| Periodo de prueba | Un `YYYY-MM` con **cierre de contratistas CERRADO** y periodo contable **ABIERTO** (en demo historico: noviembre 2026-11 si existe cierre 10/11). Anotar el codigo real al correr |
| Playwright | Pantalla completa; no achicar viewport (`almahue-playwright.mdc`) |
| Prohibido en corrida compartida | `POST .../reabrir`, `traspasoCierre`, `cerrarBodega`, `abrirPeriodoContable`, completar VB que auto-revierte proforma |

Designados: verificar en Admin o `GET /vb-reversa-param` que `vbReversaContratistasUsuarioId` y `vbReaperturaInsumosUsuarioId` apuntan al jefe esperado (seed E2E suele dejar Bruno en CTR).

---

## P-17-01. Usuario ve Solicitar reapertura con modulo cerrado

| Campo | Contenido |
|---|---|
| CU | CU-11 |
| Tipo | UI |
| Precondicion | Login Paula en EMP-EXPORT. Modulo contratistas del periodo elegido **cerrado** (`PeriodoCierreContratista.cerrado = true`). Periodo contable del mismo codigo **ABIERTO**. Paula no es el designado de reapertura |
| Pasos | 1. Ir a Contratistas > Traspaso / cierre (`/contratistas/traspaso`). 2. Seleccionar el periodo cerrado. 3. Leer acciones del encabezado (`CierreMesHeaderActions`) |
| Esperado (sala) | Boton **Solicitar reapertura** visible para el usuario normal. Sin boton **Reabrir mes** para este rol |
| API (opcional) | Ninguna llamada destructiva |
| ACTUAL esperado | **Pasa parcial** si aparece **Solicitar reapertura** y no **Reabrir mes**. **Falla** si solo existe el camino Traspaso / reversa de proforma (#16) o ningun boton de solicitud de modulo |
| Contraste P-11 | Misma entrada UI; P-11 no detalla operador seed |

---

## P-17-02. API crear solicitud de modulo sin proforma

| Campo | Contenido |
|---|---|
| CU | CU-11 |
| Tipo | API |
| Precondicion | Token Paula. Modulo CTR cerrado y contable abierto (mismo periodo que P-17-01). Sin solicitud `PENDIENTE` previa para ese modulo/periodo |
| Pasos | `POST /reapertura-modulo/solicitud` body `{"modulo":"CONTRATISTAS","periodo":"<YYYY-MM>","motivo":"QA CU-11 solicitud modulo"}` |
| Esperado (sala) | 201/200 con `estado: PENDIENTE`, `solicitanteId` del usuario, `motivo` persistido. Sin campo obligatorio `proformaId` |
| UI correlato | Tras el POST, en Traspaso texto tipo *Solicitud pendiente* o ausencia del boton solicitar hasta resolver |
| ACTUAL esperado | **Pasa parcial** si 200/201 y fila en `SolicitudReaperturaModulo`. **Falla** si 404 o mensaje de proforma |
| Contraste P-11 | P-11 dice que hoy el POST legacy exige proforma; este caso valida el **camino nuevo** |

---

## P-17-03. API legacy solicitar-reapertura sin proforma (negativo)

| Campo | Contenido |
|---|---|
| CU | CU-11 (limite #16) |
| Tipo | API |
| Precondicion | Token Paula. Periodo y proforma **no** enviados |
| Pasos | `POST /contratistas/solicitar-reapertura` body `{"periodo":"<YYYY-MM>","motivo":"QA sin proforma"}` |
| Esperado (sala) | Error claro: no es el tramite de reapertura de modulo. No crear `SolicitudReversaEdicion` util para CU-11 |
| ACTUAL esperado | **Pasa** como control negativo si 404 *Proforma no encontrada para la solicitud* (o equivalente). Un 200 aqui **no acredita** CU-11 ni P-11 |
| Contraste P-11 | Explicito en tabla P-11: POST crea reversa y exige proforma |

---

## P-17-04. Designado ve Reabrir mes, no primer VB formal

| Campo | Contenido |
|---|---|
| CU | CU-11 |
| Tipo | UI |
| Precondicion | Login Bruno (designado CTR). Mismo periodo cerrado. Contable abierto. Puede existir solicitud PENDIENTE de P-17-02 |
| Pasos | 1. `/contratistas/traspaso`, periodo cerrado. 2. Leer botones del encabezado. 3. Abrir modal de reabrir (sin confirmar en corrida compartida) |
| Esperado (sala) | Jefatura: accion **Realizar reapertura** / primer VB con motivo, **sin** ejecutar aun el cambio de estado del modulo. Contabilidad quien abre |
| ACTUAL esperado | **Falla sala:** boton **Reabrir mes**, modal pide motivo + PIN y llama ejecucion directa. Hint UI (`cierre-mes-copy.ts`): *El designado ejecuta Reabrir mes con PIN*. No pantalla de "1er VB" separada |
| API correlato | Permiso efectivo: `assertUsuarioVbReaperturaModulo` en `reabrirCierre`, no en un endpoint `vb-jefatura-modulo` |
| Contraste P-11 | Fila "Jefe" del plan maestro |

---

## P-17-05. Contabilidad sin paso de ejecucion de modulo

| Campo | Contenido |
|---|---|
| CU | CU-11 |
| Tipo | UI + API |
| Precondicion | Login Clara (`contabilidad:read/write`). Solicitud PENDIENTE de reapertura modulo CTR del periodo |
| Pasos | 1. Buscar en menu Contabilidad pantalla para **aprobar reapertura de modulo** (no Solicitudes de reversa de proforma). 2. `GET /reapertura-modulo/solicitud?modulo=CONTRATISTAS&periodo=<YYYY-MM>` con token Clara. 3. Revisar si existe `POST` bajo contabilidad para ejecutar apertura de modulo |
| Esperado (sala) | Contabilidad ve la solicitud, da VB y/o ejecuta abrir modulo. Insumos misma dependencia [39:05] |
| ACTUAL esperado | **Falla:** `GET` puede devolver la solicitud activa, pero no hay accion contable de ejecucion. Contabilidad > Solicitudes de reversa lista `SolicitudReversaEdicion` (#16). Clara no es quien dispara `reabrirCierre` salvo que sea designada en empresa |
| Contraste P-11 | Fila "Contabilidad" del plan maestro |

---

## P-17-06. Insumos: solicitud y designado (espejo CTR)

| Campo | Contenido |
|---|---|
| CU | CU-11 |
| Tipo | UI + API |
| Precondicion | Cierre bodega **cerrado** para `<YYYY-MM>`. Contable abierto. Hugo lector; designado insumos (`vbReaperturaInsumosUsuarioId`) configurado |
| Pasos | UI: Hugo en `/insumos/cierre` > **Solicitar reapertura** (motivo >= 5 caracteres) sin confirmar reabrir. API: `POST /reapertura-modulo/solicitud` con `"modulo":"INSUMOS"` |
| Esperado (sala) | Misma cadena tres roles que contratistas |
| ACTUAL esperado | **Pasa parcial** en solicitud + notificacion al designado. **Falla** en primer VB formal y ejecucion por contabilidad (mismo hueco P-17-04/05) |
| Contraste P-11 | P-11 menciona par insumos; P-11 no abre caso aparte |

---

## P-17-07. Designado no puede solicitar (debe reabrir)

| Campo | Contenido |
|---|---|
| CU | CU-11 |
| Tipo | API |
| Precondicion | Token Bruno. Modulo cerrado, sin solicitud pendiente |
| Pasos | `POST /reapertura-modulo/solicitud` con motivo valido |
| Esperado (sala) | El jefe no usa "solicitar" como usuario: da VB o deriva a contabilidad segun reglas de negocio |
| ACTUAL esperado | **Pasa parcial** operativo: 400 *Usted es designado de reapertura: use Reabrir mes directamente*. No modela VB, solo bloquea solicitud |
| UI | Bruno no ve **Solicitar reapertura**; ve **Reabrir mes** |

---

## P-17-08. Periodo contable CERRADO bloquea solicitud de modulo

| Campo | Contenido |
|---|---|
| CU | CU-11 / acota CU-13 |
| Tipo | API |
| Precondicion | Modulo CTR cerrado y **mismo** periodo contable en estado `CERRADO` (solo anotar si no hay dato en QA; no cerrar contable en corrida compartida) |
| Pasos | `POST /reapertura-modulo/solicitud` desde usuario normal |
| Esperado (sala) | No iniciar reapertura de modulo sin orden contable (CU-13: abrir contable primero) |
| ACTUAL esperado | **Pasa parcial:** 409 *Primero debe reabrirse el periodo contable*. UI en insumos/CTR muestra aviso de ir a Contabilidad > Periodos |
| Contraste P-11 | P-11 dice "sin abrir el mes"; este caso documenta el candado |

---

## P-17-09. Ejecutar reabrir marca solicitud y notifica (solo entorno desechable)

| Campo | Contenido |
|---|---|
| CU | CU-11 |
| Tipo | API + UI |
| Precondicion | **Entorno desechable.** Solicitud PENDIENTE. Designado con PIN. No usar en corrida compartida P-11 |
| Pasos | `POST /contratistas/traspaso-cierre/<YYYY-MM>/reabrir` body `{"motivo":"QA ejecutar","pin":"4821"}`. Luego `GET /reapertura-modulo/solicitud?...` |
| Esperado (sala) | Tras VB jefatura + contabilidad, modulo ABIERTO, auditoria de quien pidio y quien abrio, **sin** anular comprobante fuera de CU-13 (P-26) |
| ACTUAL esperado | **Falla sala / acota P-26:** solicitud pasa a `EJECUTADA`, notificacion `REAPERTURA_MODULO_RESULTADO` al solicitante; `reabrirCierre` **anula** asiento de cierre y crea reversa. Un 200 **no** acredita P-11 ni CU-13 |
| Contraste P-11 | P-11 prohíbe ejecutar en corrida de contraste |

---

## P-17-10. Tramite #16 con dos VB no acredita CU-11

| Campo | Contenido |
|---|---|
| CU | CU-11 (limite P-25) |
| Tipo | UI |
| Precondicion | Proforma DEFINITIVA del periodo en cierre cerrado |
| Pasos | 1. Desde Traspaso, camino solicitud de reversa / modificacion de **folio** (wizard con proforma). 2. Observar bandeja Contabilidad > Solicitudes de reversa. 3. No completar ambos VB en corrida compartida |
| Esperado (sala) | Distinto de reapertura para **movimientos nuevos** del mes |
| ACTUAL esperado | **Pasa** como limite: flujo existe (`aprobarVbContratistas` + `vb-contabilidad` auto-reversa proforma). **No** sustituye P-17-01..08 |
| Contraste P-11 | Ultima fila P-11: reversa de folio no es este caso |

---

## P-17-11. Notificacion al designado tras solicitud

| Campo | Contenido |
|---|---|
| CU | CU-11 (acota CU-14) |
| Tipo | UI |
| Precondicion | P-17-02 ejecutado. Login Bruno |
| Pasos | 1. Campana dashboard. 2. Buscar titulo tipo *Solicitud reapertura Contratistas* |
| Esperado (sala) | Jefatura informada para primer VB; contabilidad tambien en ciclo completo (CU-14) |
| ACTUAL esperado | **Pasa parcial:** notificacion `REAPERTURA_MODULO_PENDIENTE` al designado de modulo, no necesariamente a contabilidad |
| API | `NotificacionesService.upsert` con `refKey` `reapertura-pend:...` |

---

## P-17-12. Cerrar modulo tras reapertura: rol contabilidad (hueco)

| Campo | Contenido |
|---|---|
| CU | CU-11 |
| Tipo | UI |
| Precondicion | Inspeccion de permisos sin ejecutar cierre. Leer `contratistas:close` / quien ve **Cerrar mes** / **Centralizar** |
| Pasos | Contrastar usuarios Paula, Bruno y Clara en `/contratistas/traspaso` con modulo ABIERTO (estado leido de KPI, sin togglear) |
| Esperado (sala) | Contabilidad controla cerrar el modulo [37:38] [39:05] |
| ACTUAL esperado | **Falla:** cierre de traspaso sigue atado a permisos de modulo (`contratistas:close` / transfer), no exclusivo contabilidad |
| Contraste P-11 | P-11 no desglosa cierre; CU-11 texto completo si |

---

## Matriz resumen (veredicto ACTUAL esperado)

| ID | Foco | Veredicto ACTUAL esperado |
|---|---|---|
| P-17-01 | UI solicitar usuario | Pasa parcial |
| P-17-02 | API solicitud modulo | Pasa parcial |
| P-17-03 | API legacy sin proforma | Pasa (negativo) |
| P-17-04 | Jefe ejecuta vs 1er VB | Falla |
| P-17-05 | Contabilidad ejecuta | Falla |
| P-17-06 | Insumos espejo | Pasa parcial |
| P-17-07 | Designado no solicita | Pasa parcial |
| P-17-08 | Contable cerrado | Pasa parcial |
| P-17-09 | Ejecutar reabrir | Limite / Falla sala |
| P-17-10 | #16 no acredita | Pasa (limite) |
| P-17-11 | Notificacion designado | Pasa parcial |
| P-17-12 | Cerrar = contabilidad | Falla |

## Orden sugerido de ejecucion

1. P-17-01, P-17-02, P-17-03 (CTR, sin reabrir).
2. P-17-04, P-17-05, P-17-11 (roles Bruno / Clara).
3. P-17-06, P-17-07, P-17-08 (insumos y candados).
4. P-17-10, P-17-12 (limites y huecos).
5. P-17-09 solo al final y solo en BD desechable.

## Registro de corrida

Completar en `resultados-pruebas.md` o anexo propio: fecha, commit `erp_back` / `erp_front`, periodo usado, designados VB, capturas Playwright en `evidencia/` (prefijo `p17-`).