# Validacion item #20 - CU-14 Avisos a contabilidad e icono post-cierre

Agente: QA TI Composer. Fecha documento: 2026-11-25.

Fuente de requisito: transcripcion sala 18/11/2026 (`casos-de-uso.md` CU-14, `[36:59]` a `[47:52]`). Contraste codigo: `contraste-codigo.md`, `plan-integracion.md`.

**Relacion con el plan maestro:** el caso ejecutable del paquete sala es **P-14** en [`plan-pruebas.md`](plan-pruebas.md) (CU-14, item #20). Los identificadores **P-20-01..n** de este archivo descomponen el mismo item #20; **no** confundir con **P-20** del indice del plan maestro (ese es CU-20 / nota de cobro embarcador).

Paquete posterior `reapertura-modulo-vb-pin-2026-11-24` deja explicito en **fase 2**: notificaciones a contabilidad al re-cerrar e icono modificaciones post-cierre. Los casos aqui miden **gap vs sala 18/11**, no contra la ola 1 VB+PIN.

## Objetivo

Comprobar que, cuando un modulo (contratistas / insumos) se **reabre** y se **vuelve a cerrar** con movimientos nuevos:

1. **Contabilidad** recibe aviso al reabrir y al cerrar el modulo de nuevo [37:17] [46:05].
2. Existe **icono** en listas y ficha del cierre; clic lleva a la **auditoria de ese cierre** [47:17] [47:23] en contabilidad y en el modulo.
3. **No** hay sello permanente del periodo [46:50].

Sin disparar reapertura ni re-cierre en la corrida compartida (misma regla que P-14 / P-13).

## Contraste con P-14 (`plan-pruebas.md`)

| Aspecto | P-14 plan maestro | Este plan (P-20-01..n) |
|---|---|---|
| CU / item | CU-14 / #20 | Igual |
| Precondicion | Campana, Traspaso / cierre insumos, listados contabilidad; **no** generar avisos ejecutando re-cierre | + contratos API `dashboard/notificaciones`, payload `cierre-traspaso` |
| Entrada | Buscar notificacion reapertura / "ya puedes cerrar el contable"; icono post-cierre a auditoria del **ese** cierre | UI Playwright + lectura API sin `reabrirCierre` ni `traspasoCierre` |
| No acredita | Icono #16 `SolicitudReversaEdicion`; indicio ficha proforma (P-09) | Casos negativos P-20-06, P-20-11 |
| Limite | No disparar re-cierre | P-20-12; ciclo E2E futuro P-20-13 |

## Estado ACTUAL esperado (codigo local vs sala)

| Tema | Resultado esperado (sala) | Resultado ACTUAL esperado al correr hoy |
|---|---|---|
| Aviso al **reabrir** modulo (contabilidad) | Notificacion interna para quien cierra/abre periodo contable | **Falla:** `reabrirCierre` registra `PeriodoCierreContratistaEvento` / auditoria, pero **no** `notificaciones.upsert` hacia usuario contabilidad (`vbReversaContabilidad` / Clara). Existe `REAPERTURA_MODULO_PENDIENTE` solo al **designado de modulo** vía `SolicitudReaperturaModuloService.crear` (CU-11, no CU-14) |
| Aviso al **cerrar** modulo tras reapertura | "Ya puedes cerrar el contable" o equivalente para contabilidad [46:05] | **Falla:** `traspasoCierre` / cierre bodega no emiten tipo dedicado a contabilidad; como mucho `avisarTcDiaFaltante` al operador que cierra |
| Icono post-cierre **ciclo ingresos nuevos** | En listas y ficha del cierre; clic a auditoria del cierre | **Falla / parcial #16:** `getCierreTraspaso` expone `modificacionesPostCierre` y flags `modificadaPostCierre` por proforma desde `SolicitudReversaEdicion` en `RE_CERRADA` / `APROBADA_REAPERTURA` (correccion de linea #16). No hay icono de **cierre del periodo** con enlace a eventos `REABRIR` / re-cierre del ciclo 18/11 |
| Icono en **contabilidad** | Mismo indicio en pantallas de contabilidad [47:17] | **Falla:** Contabilidad > Auditoria lista acciones genericas (`REABRIR` en `AuditoriaContabilidadPage`); no icono en listado de cierres de modulo ligado al comprobante de traspaso re-cerrado |
| Flag permanente del periodo | Mari no lo quiere [46:50] | **Pasa:** no hay campo nuevo tipo "periodo marcado" en `PeriodoContable` |
| Notificaciones OC / proforma | No sustituyen CU-14 | **Pasa como control:** `OC_PENDIENTE` / `PROFORMA_PENDIENTE` en campana no acreditan CU-14 |

Leyenda: **Pasa sala** | **Pasa parcial** | **Falla** | **Limite no corrido**.

## Armado comun

| Campo | Valor |
|---|---|
| Empresa | ALMAHUE EXPORT SPA (`EMP-EXPORT`), header `x-empresa-id: EMP-EXPORT` |
| URLs | Front `http://localhost:5174`, API `http://localhost:3001/api/v1` |
| Credenciales QA holding | `demo123` |
| Operadores sugeridos | Clara Vidal (`cvidal@almahuexport.cl`) contabilidad; Natalia Bravo (`nbravo@almahuexport.cl`) jefatura; Bruno Lagos designado reapertura CTR; Paula digitadora |
| Periodo | Un `YYYY-MM` con cierre CTR **cerrado** (historico demo) para inspeccion Traspaso. Anotar codigo real |
| Playwright | Pantalla completa (`almahue-playwright.mdc`) |
| Prohibido corrida compartida | `POST .../reabrir`, `traspasoCierre`, `cerrarBodega`, `abrirPeriodoContable`. No usar icono #16 como "pase" de CU-14 |

---

## P-20-01. Campana contabilidad: sin aviso de reapertura de modulo

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | UI |
| Precondicion | Login Clara en EMP-EXPORT. Modo real. **No** haber ejecutado reapertura en esta corrida |
| Pasos | 1. Dashboard `/`. 2. Abrir campana de notificaciones. 3. Buscar texto *reapertura*, *modulo*, *contratistas*, *insumos*, *cerrar el contable* |
| Esperado (sala) | Tras un evento real de reapertura (fuera de esta corrida), contabilidad ve aviso accionable. En contrastes sin evento: documentar ausencia del tipo pedido |
| ACTUAL esperado | **Falla:** corrida `resultados-pruebas` (P-14): campana Natalia sin copy de reapertura ni "ya puedes cerrar el contable". Tipos visibles son OC/proforma, no CU-14 |
| API correlato | `GET /dashboard/notificaciones/resumen` sin filas `tipo` dedicado contabilidad-reapertura |

---

## P-20-02. Campana: notificaciones existentes no acreditan CU-14

| Campo | Contenido |
|---|---|
| CU | CU-14 (control negativo) |
| Tipo | UI + API |
| Precondicion | Sesion con OC pendiente o `REAPERTURA_MODULO_PENDIENTE` al designado (si P-17-02 corrio en el mismo ambiente) |
| Pasos | 1. Campana Clara y Bruno por separado. 2. Anotar `tipo` / titulo de cada notificacion |
| Esperado (sala) | Solo avisos CU-14 (reapertura/re-cierre) cuentan |
| ACTUAL esperado | **Pasa control:** `OC_PENDIENTE` no sustituye. `REAPERTURA_MODULO_PENDIENTE` en Bruno es **CU-11**, no aviso a contabilidad; **Falla** si se marca CU-14 como pase |

---

## P-20-03. Codigo: reabrir modulo sin upsert a contabilidad

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | API (lectura estatica + opcional grep) |
| Precondicion | Repo local `erp_back` |
| Pasos | Revisar `contratistas.service.ts` `reabrirCierre` (aprox. 6410-6511): tras transaccion, solo `marcarEjecutada` de solicitud modulo. Sin `notificaciones.upsert` a `vbReversaContabilidadUsuarioId` / Clara |
| Esperado (sala) | Upsert a contabilidad al reabrir |
| ACTUAL esperado | **Falla:** evento auditoria si; notificacion contabilidad no |
| Contraste P-14 | Fila avisos del plan maestro |

---

## P-20-04. Codigo: cerrar traspaso sin aviso "cierre contable"

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | API (lectura) |
| Precondicion | Repo `contratistas.service.ts` `traspasoCierre` |
| Pasos | Buscar `notificaciones` dentro del metodo. Confirmar que no hay titulo tipo *cerrar periodo contable* / *cierre contable* hacia usuario distinto del operador |
| Esperado (sala) | Contabilidad avisada al cerrar modulo de nuevo [46:05] |
| ACTUAL esperado | **Falla:** sin upsert CU-14 |

---

## P-20-05. Traspaso: payload modificacionesPostCierre = camino #16

| Campo | Contenido |
|---|---|
| CU | CU-14 vs #16 |
| Tipo | API |
| Precondicion | Token Bruno o admin. Periodo con cierre cerrado (idealmente con solicitud reversa historica) |
| Pasos | `GET /contratistas/cierre-traspaso?periodo=<YYYY-MM>` (o ruta equivalente del API real). Leer `modificacionesPostCierre` y `detalle[].modificadaPostCierre` |
| Esperado (sala) | Icono/dato refleja reapertura **ciclo ingresos nuevos** + re-cierre, no solo edicion de linea en cierre cerrado |
| ACTUAL esperado | **Falla como CU-14:** array alimentado por `SolicitudReversaEdicion` estados `RE_CERRADA` / `APROBADA_REAPERTURA`. Es el #16; no usar como pase de item #20 |
| UI | `TraspasoContratistasArbolDesglose.tsx` fusiona ese array en desglose; no icono global a auditoria del cierre |

---

## P-20-06. Traspaso UI: sin icono clic a auditoria del cierre (ciclo)

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | UI |
| Precondicion | Login Bruno o Natalia. `/contratistas/traspaso`, periodo con cierre ejecutado |
| Pasos | 1. Listado de cierres / resumen del periodo. 2. Buscar icono (badge, !, reloj) en **ficha del cierre**, no en fila de proforma. 3. Intentar clic hacia `/contratistas/auditoria` o auditoria del `cierreId` |
| Esperado (sala) | Icono visible en lista y ficha del cierre; clic abre auditoria **de ese** cierre con modificaciones post reapertura |
| ACTUAL esperado | **Falla:** hint en UI apunta a comprobantes contabilidad para algunos ajustes #16; no hay icono CU-14 en cabecera de cierre |
| Contraste P-14 | Entrada plan maestro |

---

## P-20-07. Contabilidad: listados sin icono post-cierre de modulo

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | UI |
| Precondicion | Login Clara. Contabilidad > comprobantes, mayor o panel que liste cierres / traspasos CTR si existe |
| Pasos | Navegar vistas de cierre contable. Buscar icono post-cierre enlazado a auditoria del modulo |
| Esperado (sala) | Mismo indicio en contabilidad [47:17] |
| ACTUAL esperado | **Falla:** auditoria contable es transversal (`AuditoriaContabilidadPage`); sin icono en fila de cierre de modulo |

---

## P-20-08. Insumos: paridad de ausencia de aviso contable

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | UI + codigo |
| Precondicion | `/insumos/cierre` periodo cerrado. Revisar `insumos.service.ts` `reabrirCierreBodega` / cierre analogo a CTR |
| Pasos | Campana Clara tras inspeccion; grep `notificaciones.upsert` en reapertura/cierre insumos |
| Esperado (sala) | Avisos e icono tambien en insumos [47:23] |
| ACTUAL esperado | **Falla** (mismo hueco que CTR) |

---

## P-20-09. No sello permanente del periodo

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | UI + schema |
| Precondicion | Admin o Clara en periodos contables |
| Pasos | 1. Listar periodos. 2. Confirmar que no existe badge "marcado" / flag persistente por reapertura distinto de estado ABIERTO/CERRADO |
| Esperado (sala) | Sin marcar el periodo [46:50] |
| ACTUAL esperado | **Pasa:** no inventar flag; estado contable sigue enum conocido |

---

## P-20-10. Negativo: indicio ficha proforma (P-09) no acredita CU-14

| Campo | Contenido |
|---|---|
| CU | CU-14 vs CU-09 |
| Tipo | UI |
| Precondicion | Proforma con badge Modificada (si existe en ambiente) |
| Pasos | Abrir ficha proforma. Confirmar que el indicio no enlaza auditoria del **cierre del modulo** |
| Esperado (sala) | CU-09 es ficha; CU-14 es cierre |
| ACTUAL esperado | **Pasa control negativo:** aunque exista badge P-09, no cuenta como P-14 / CU-14 |

---

## P-20-11. Eventos de cierre auditable sin notificacion (lectura)

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | API (opcional, sin reabrir) |
| Precondicion | Periodo historico con filas en `PeriodoCierreContratistaEvento` (accion `REABRIR` si hubo prueba manual previa) |
| Pasos | `GET` auditoria contratistas filtrando `entidad=PERIODO` o accion `REABRIR` |
| Esperado (sala) | La auditoria existe **y** el operador contable entra por icono desde el cierre, no solo por menu |
| ACTUAL esperado | **Pasa parcial:** evento puede existir en BD; **Falla** puente UI icono desde pantalla de cierre |

---

## P-20-12. Limite corrida: no generar avisos ejecutando re-cierre

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | Limite |
| Precondicion | Corrida compartida documentada |
| Pasos | Confirmar que no se llamo `reabrirCierre` ni `traspasoCierre` solo para poblar campana |
| Esperado (sala) | Pruebas E2E del ciclo cuando exista entorno desechable |
| ACTUAL esperado | **Pasa como limite:** anotar hueco; veredicto producto CU-14 sigue **Falla** (ver `resultados-pruebas.md` P-14) |

---

## P-20-13. Futuro: ciclo E2E contabilidad (no bloquea ola reapertura VB)

| Campo | Contenido |
|---|---|
| CU | CU-14 |
| Tipo | E2E (deshabiliatado hoy) |
| Precondicion | BD desechable; designados VB; contabilidad Clara; periodo contable y modulo cerrados, luego reabrir > ingresar proforma nueva > cerrar |
| Pasos | 1. Reabrir modulo (PIN). 2. Assert notificacion Clara. 3. Cerrar modulo. 4. Assert segundo aviso. 5. Icono en listado cierre > auditoria filtrada por `cierreId` |
| Esperado (sala) | P-14 pasa completo |
| ACTUAL esperado | **No correr** hasta implementacion fase 2 (`reapertura-modulo-vb-pin`, CU-14 explicitamente fuera ola 1) |

---

## Matriz resumen (veredicto ACTUAL esperado)

| ID | Foco | Veredicto ACTUAL esperado |
|---|---|---|
| P-20-01 | Campana contabilidad | Falla |
| P-20-02 | No confundir otros tipos | Pasa (control) |
| P-20-03 | Codigo reabrir | Falla |
| P-20-04 | Codigo cerrar traspaso | Falla |
| P-20-05 | API modificacionesPostCierre | Falla (#16) |
| P-20-06 | Icono UI Traspaso | Falla |
| P-20-07 | Icono contabilidad | Falla |
| P-20-08 | Insumos paridad | Falla |
| P-20-09 | Sin flag permanente | Pasa |
| P-20-10 | Negativo P-09 | Pasa (control) |
| P-20-11 | Auditoria existe, icono no | Pasa parcial |
| P-20-12 | Limite corrida | Pasa (limite) |
| P-20-13 | E2E futuro | Limite no corrido |

**Veredicto global item #20 (producto):** **Falla** (alineado a `resultados-pruebas.md` P-14).

## Orden sugerido de ejecucion

1. P-20-01, P-20-02 (campana Clara / Bruno, sin reabrir).
2. P-20-05, P-20-06 (Traspaso UI/API lectura).
3. P-20-07, P-20-08 (contabilidad e insumos).
4. P-20-03, P-20-04 (lectura codigo; puede hacerse sin stack).
5. P-20-09, P-20-10, P-20-11 (controles y auditoria).
6. P-20-12 (cierre de corrida). P-20-13 solo post-implementacion.

## Registro de corrida

Completar en `resultados-pruebas.md` o anexo: fecha, commit `erp_back` / `erp_front`, periodo, capturas Playwright `evidencia/` con prefijo `p20-`. Script existente `ERP/qa-e2e/run-ajustes-sala-2026-11-18.mjs` ya loguea `P-14` campana (regex reapertura / ya puedes cerrar); reutilizar o extender para P-20-01.