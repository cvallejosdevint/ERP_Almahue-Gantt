# Hallazgos CTR retest (vivo EMP-EXPORT)

Fecha: 2026-11-20 (tarde). Tenant `EMP-EXPORT` / ALMAHUE EXPORT SPA. Front `http://localhost:5174`. API health `db=ok`. Playwright plugin, viewport 1536x960. Operadores `demo123`. PIN `4821` ingresado solo por Bruno (API 400). No migrate, no DTE, no pago, no cierre de mes, no commit. Emisor vivo: **Paula Mendez** (`pmendez@almahuexport.cl`), no `admin@`.

Paula **re-login** en contexto aislado. JWT de Paula: `contratistas:capture`, `finalize`, `reverse`, `read`, `close`, `reopen`, `transfer`, `invoice`, `catalogs`, `rates`, `rate-override`, `audit`. **Sin** `contratistas:write`. Tras el parche `usuarioPuedeEscribirPantalla` el front muestra **Nuevo ingreso** y **Nueva proforma**.

Periodo de sesion: **2026-08 ABIERTO**. Documentos CTR vivos en **2026-11** (aviso: noviembre abierto, se puede guardar). Listados filtran el mes de sesion hasta marcar **Todos**.

Bruno al login abre **MODO DEMO**; se paso a **Modo real** a mano. Paula en esta corrida quedo en Modo real.

## Conteo (IDs pedidos)

| PASS | FAIL | HUECO | LIMIT |
|---|---|---|---|
| 1 (P-CTR10) | 2 (P-CTR01, P-CTR04 destinatario) | 1 (P-REV01 UI) | PIN Bruno no cierra folio |

## Folio vivo de esta tanda

| Folio | Estado | Monto | Periodo | Cadena / visado | Solicitante |
|---|---|---|---|---|---|
| **PF-00003** | `PENDIENTE_APROBACION` | $100.000 CLP | 2026-11 | 0/1 **Oscar Nunez** (`U-SV-OSCAR`), no Bruno | Paula Mendez |
| Ingreso 20-11-2026 | PENDIENTE (luego asociado a PF-00003) | $100.000 (8 HR x $12.500) | 2026-11 | sin PIN | Paula Mendez |
| PF-00001 / PF-00002 | DEFINITIVA (historico Admin) | $146.000 / $125.000 | 2026-11 | Oscar / Grupo de contratistas | Admin Almahue |

POST ingreso `201`. POST proforma `201`. POST `.../definitiva` `201`. POST `.../aprobar` Bruno `400`.

## Casos

| ID | Resultado | Evidencia |
|---|---|---|
| P-CTR10 | **PASS** | Paula, Modo real, `/contratistas/ingreso-diario`: hay **Nuevo ingreso**. Copy: "La aprobacion queda en la proforma, no en cada ingreso." Formulario sin PIN. POST 201. KPI Pendientes de proforma 1 / $100.000. Contratista existente Cuadrillas Packing Export Ltda. |
| P-CTR01 | **FAIL** (destinatario) | Paula emite PF-00003 y envia a visado. Preview cadena (default emisor y area Contratistas y Servicios): **Oscar Nunez**, tope $2.000.000, grupo Rama Contratistas y Servicios. **Bruno no aparece**. Bandeja: Solicitado a Oscar Nunez. |
| P-CTR04 | **FAIL** destinatario + **PASS parcial** no auto-visa | Paula no auto-aprobo al emitir (folio sigue pendiente). En ficha de bandeja Paula **si** ve PIN + Aprobar ("Registra tu PIN en Mi Perfil"). Bruno abre la misma PF, ingresa PIN 4821, Aprobar: HTTP **400** `Esta proforma la aprueba el eslabon pendiente de su grupo`. Folio sigue pendiente. |
| P-REV01 | **HUECO** UI | Ficha PF-00001 DEFINITIVA: texto "solicite la reversa con los dos VºBº" pero **no hay boton Solicitar reversa**. Acciones: Trazabilidad, PDF, Enviar a contratista, Notificar, Corregir proforma. El boton de reversa en codigo solo sale si el periodo CTR esta cerrado. Periodo CTR noviembre **abierto**. No se cerro el mes. No se uso Clara. |

## 1) Paula emite y envia a visado

**Alta de ingreso y proforma: PASS de permiso. Cadena: FAIL vs sala (JT = Bruno).**

- Login `pmendez@almahuexport.cl`. Re-login. Empresa ALMAHUE EXPORT SPA. Modo real.
- Ingreso diario: **Nuevo ingreso** visible (antes FAIL por falta de `capture` en UI). Fecha 2026-11-20 (sesion 2026-08; aviso de periodo distinto, noviembre abierto). Contratista Cuadrillas Packing Export Ltda, labor PACK-CER, actividad SEL-CER, CC PACK, 8 HR, tarifa 12.500. Crear sin PIN.
- Proformas: **Nueva proforma** visible. Numero propuesto **PF-00003**. Periodo editado a 2026-11. Ingreso pendiente marcado auto. Combo **Area del documento** si existe: "Area del emisor (default)" y opciones Direccion General / Area Contratistas y Servicios. En ambas el preview sigue en **Oscar Nunez**, no Bruno.
- No se tildo "Enviar a contratista al crear". Crear > fila BORRADOR > **Solicitar aprobacion** > Enviar. Estado **PENDIENTE APROBACION**.

## 2) Bruno aprueba con PIN; Paula no auto-aprobar

**Paula no cierra la cadena al emitir. El visador de la PF viva no es Bruno.**

- Paula `/contratistas/aprobaciones`: PF-00003 Pendiente, solicitante Paula, solicitado a Oscar. Clic abre detalle. Campo PIN y boton Aprobar visibles (digitador ve la UI de jefatura). No se ingreso PIN de Paula. Folio no paso a DEFINITIVA sola.
- Login `blagos@almahuexport.cl`. Hubo que apagar Modo demo. Misma bandeja: PF-00003 pendiente a Oscar. Detalle con PIN. PIN 4821 > Aprobar > **400** eslabon del grupo (Oscar). No DEFINITIVA.

## 3) Reversa

**HUECO operativo con periodo CTR abierto. No se completo cierre.**

- Ficha PF-00001 (Paula): no hay **Solicitar reversa**. Hay copy de protocolo dos VB y **Corregir proforma**.
- No se pulso Centralizar / Cerrar mes. No se firmo historico con Clara ni admin@.

## Bugs / huecos de esta corrida

1. Cadena CTR de Paula resuelve **Oscar Nunez**, no Bruno Lagos (dato de organigrama / grupo Rama Contratistas y Servicios). Area del documento no cambia el visador.
2. Digitador y JT ven la misma bandeja y el modal ofrece PIN aunque el eslabon sea otro usuario; el API si recorta a Bruno (400). Paula ademas ve "Registra tu PIN en Mi Perfil".
3. Login operadores (Bruno) abre en Modo demo.
4. Listado ingreso/proforma del mes de sesion oculta noviembre hasta Todos.
5. Solicitar reversa no aparece en ficha con periodo CTR abierto (boton atado a cierre).

## Notas

- No se contabilizo, no se pago, no se cerro mes, no se emitio DTE, no se uso `admin@` como emisor de PF-00003.
- PIN 4821 se uso solo en el intento de Bruno (rechazado). No se documenta JWT.
- Historicos PF-00001/02 y SOL-REV-* siguen siendo Admin; no se usaron como evidencia de esta tanda.
