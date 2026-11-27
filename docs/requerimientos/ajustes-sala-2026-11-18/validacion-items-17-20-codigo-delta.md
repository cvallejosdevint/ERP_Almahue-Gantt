# Delta de codigo - items #17 a #20 (sala 18/11/2026)

Documento de planificacion. **No implementa** cambios en repositorio.

| Campo | Valor |
|---|---|
| Fecha | 2026-11-25 |
| Fuente requisito | `casos-de-uso.md` CU-11 a CU-14 (#17 a #20) |
| Contraste as-is | `contraste-codigo.md`, `plan-integracion.md` |
| Validacion ejecutable | `validacion-item-{17,18,19,20}-plan-pruebas.md` |
| Convencion UI parcial (hoy) | `docs/requerimientos/convencion-ui-cierre-mes-vb-2026-11-25.md` |
| Paquete VB+PIN ola 1 | `docs/requerimientos/reapertura-modulo-vb-pin-2026-11-24/` |

## Resumen de brecha (hoy)

| Item | CU | Veredicto producto | Pilar del gap |
|---|---|---|---|
| #17 | CU-11 | Parcial | Solicitud mortal OK; **designado ejecuta** `reabrir*` con PIN; sin 1er VB formal ni **contabilidad ejecuta** |
| #18 | CU-12 | No cumple | `assertPeriodoAbierto` fuerte en OC; comercial/tesoreria sin gate; UI sin gris Agrosoft |
| #19 | CU-13 | No cumple | `abrirPeriodoContable` niega CERRADO (#16); `reabrirCierre` anula asiento; re-cierre crea asiento nuevo; sin recalculo atado |
| #20 | CU-14 | No cumple | Noti solo designado CU-11; `modificacionesPostCierre` = camino #16; sin aviso contabilidad ni icono ciclo reapertura |

## Orden global de implementacion (obligatorio)

Alineado a `plan-integracion.md` (pasos 4 a 6), `validacion-items-17-20-informe-pm.md` y tension #16 vs reapertura de modulo.

```text
Fase A  #17 CU-11   Cadena solicitud > 1er VB jefatura > contabilidad ejecuta reabrir/cerrar modulo
        |
Fase B  #18 CU-12   Gris / modo consulta + assert API en compra, venta, tesoreria (sin candado propio)
        |
Fase C  #19 CU-13   Ciclo contable cerrado: abrir contable (distinto #16), re-cierre actualiza asiento, recalculo
        |
Fase D  #20 CU-14   Notificaciones a contabilidad + icono post-cierre ciclo > auditoria (no flag periodo)
```

**Regla transversal:** no reutilizar `SolicitudReversaEdicion` / `solicitar-reapertura` (proforma) para CU-11 ni CU-13. El tramite #16 del 27/10 sigue intacto.

**Subagentes post-codigo (por fase):** `almahue-db` (Prisma), `almahue-security` (PIN/RBAC/tenant), `almahue-normalization` (designados seed), `almahue-patterns` (DTO/guards/front keys). QA: casos P-17..P-20 en los planes de validacion.

---

## Item #17 / CU-11 - Reapertura de modulo (rol y cadena)

### Objetivo sala

Usuario normal **solicita**. Jefatura del modulo da **primer VB** con motivo (no ejecuta el cierre del modulo). **Contabilidad** abre y cierra el modulo. Contratistas e insumos (y paridad Activo fijo si aplica). Ver MJ [35:15]-[39:05] en transcripcion 18/11.

### Estado codigo relevante (baseline)

| Pieza | Hoy | Gap vs sala |
|---|---|---|
| `POST /reapertura-modulo/solicitud` | Crea `SolicitudReaperturaModulo` PENDIENTE; noti `REAPERTURA_MODULO_PENDIENTE` al **designado de modulo** | Falta cola jefatura > contabilidad |
| `reabrirCierre` / `reabrirCierreBodega` | `assertUsuarioVbReaperturaModulo` (designado modulo) + PIN; anula asiento contratistas (#19) | Jefatura **ejecuta**, no primer VB |
| `marcarEjecutada` | Al terminar `reabrir*` del designado | Debe dispararse tras **contabilidad**, no tras PIN del jefe |
| Admin VB | `vbReversaContratistasUsuarioId`, `vbReaperturaInsumosUsuarioId`, `vbReversaContabilidadUsuarioId` | Contabilidad no tiene paso API/UI de ejecucion de modulo |
| Front | `CierreMesHeaderActions`: Solicitar / Reabrir mes | Designado ve Reabrir = ejecucion directa (`cierre-mes-copy.ts`) |

### Delta funcional

1. **Modelo de estados** en `SolicitudReaperturaModulo` (ampliar `estado` y timestamps):
   - `PENDIENTE` (solicitud mortal)
   - `VB_JEFATURA` (primer VB registrado, modulo sigue cerrado)
   - `PENDIENTE_EJECUCION` (cola contabilidad)
   - `EJECUTADA` | `RECHAZADA`
   Campos sugeridos: `vbJefaturaUsuarioId`, `vbJefaturaAt`, `vbJefaturaMotivo`, `ejecutadoPorId` (contabilidad), `rechazadoPorId`, `motivoRechazo`.

2. **API nueva** (mismo controller `reapertura-modulo`):
   - `POST /reapertura-modulo/vb-jefatura` - designado modulo (mismo mapa que hoy `assertUsuarioVbReaperturaModulo`), solo motivo, **sin** `reabrir*`.
   - `POST /reapertura-modulo/rechazar` - jefatura o contabilidad segun estado.
   - `POST /reapertura-modulo/ejecutar` - **solo** `vbReversaContabilidadUsuarioId` (o permiso contabilidad acotado) + PIN; delega a `reabrirCierre` / `reabrirCierreBodega` / equivalente AF.

3. **Gate en `reabrir*`** legacy: rechazar llamada directa si existe solicitud en curso y el caller no es contabilidad en paso `PENDIENTE_EJECUCION` (mantener bypass admin documentado). Opcion: deprecar boton Reabrir para designado modulo en front.

4. **Notificaciones (parcial CU-14):** al pasar a `PENDIENTE_EJECUCION`, upsert a contabilidad (completar en fase D con tipos dedicados).

5. **Front:** designado ve **Realizar reapertura** (modal motivo, sin PIN) > API `vb-jefatura`. Contabilidad ve **Abrir modulo** (modal motivo + PIN) > API `ejecutar`. Operador mortal sin cambio en Solicitar.

### Archivos tocados (#17)

| Orden | Capa | Archivo | Tipo de cambio |
|---|---|---|---|
| 1 | Prisma | `ERP/erp_back/prisma/schema.prisma` (`SolicitudReaperturaModulo`) | Ampliar estados y columnas VB |
| 1 | Prisma | `ERP/erp_back/prisma/migrations/<timestamp>_reapertura_modulo_cadena_cu11/` | Migracion |
| 2 | Back | `ERP/erp_back/src/modules/dashboard/dto/reapertura-modulo.dto.ts` | DTOs vb-jefatura / ejecutar / rechazar |
| 2 | Back | `ERP/erp_back/src/modules/dashboard/solicitud-reapertura-modulo.service.ts` | Maquina de estados, noti, orquestacion |
| 2 | Back | `ERP/erp_back/src/modules/dashboard/reapertura-modulo.controller.ts` | Endpoints nuevos + guards |
| 2 | Back | `ERP/erp_back/src/auth/vb-reapertura.util.ts` | `assertVbJefaturaModulo`, `assertContabilidadEjecutaReapertura` |
| 3 | Back | `ERP/erp_back/src/modules/contratistas/contratistas.service.ts` (`reabrirCierre`) | Solo invocable desde servicio de ejecucion; quitar gate designado modulo en ruta publica o validar estado solicitud |
| 3 | Back | `ERP/erp_back/src/modules/contratistas/contratistas.controller.ts` | Documentar/ajustar permisos POST `reabrir` |
| 3 | Back | `ERP/erp_back/src/modules/insumos/insumos.service.ts` (`reabrirCierreBodega`) | Idem contratistas |
| 3 | Back | `ERP/erp_back/src/modules/insumos/insumos.controller.ts` | Idem |
| 3 | Back | `ERP/erp_back/src/modules/activo-fijo/activo-fijo.service.ts` | Paridad reapertura si modulo en alcance |
| 3 | Back | `ERP/erp_back/src/modules/dashboard/dashboard.module.ts` | Providers si hace falta forwardRef a contratistas/insumos |
| 4 | Front | `ERP/erp_front/src/features/cierre-mes/cierre-mes-copy.ts` | Copy primer VB / contabilidad ejecuta |
| 4 | Front | `ERP/erp_front/src/features/cierre-mes/CierreMesHeaderActions.tsx` | Botones por rol/estado solicitud |
| 4 | Front | `ERP/erp_front/src/features/cierre-mes/CierreMesSolicitarReaperturaModal.tsx` | Sin cambio o hint estado |
| 4 | Front | **nuevo** `CierreMesVbJefaturaModal.tsx` | Motivo 1er VB |
| 4 | Front | **nuevo** `CierreMesEjecutarReaperturaModal.tsx` | Motivo + PIN contabilidad |
| 4 | Front | `ERP/erp_front/src/features/contratistas/ContratistasPages.tsx` | Cablear estados, quitar `puedeReabrirModulo` directo para jefe |
| 4 | Front | `ERP/erp_front/src/features/insumos/CierreBodegaPage.tsx` | Idem |
| 4 | Front | `ERP/erp_front/src/services/real/api.ts` | Clientes HTTP nuevos |
| 4 | Front | `ERP/erp_front/src/types/domain.ts` | Tipos solicitud / estados |
| 5 | QA | `ERP/erp_back/src/modules/dashboard/dashboard.service.spec.ts` o spec dedicado | Transiciones de estado |
| 5 | Doc | `docs/requerimientos/convencion-ui-cierre-mes-vb-2026-11-25.md` | Actualizar seccion Reapertura |

### Orden interno #17

1. Migracion + `almahue-db`.
2. Util RBAC (`vb-reapertura.util.ts`) y DTOs.
3. Servicio + controller `reapertura-modulo` (sin cablear aun `reabrir*` desde UI vieja).
4. Ajustar `reabrirCierre` / `reabrirCierreBodega` (punto de entrada unico `ejecutar`).
5. Front modales y `ContratistasPages` / `CierreBodegaPage`.
6. `almahue-security` + pruebas P-17-01..10.

### No tocar en #17

- `ERP/erp_back/src/modules/contratistas/solicitud-reversa-edicion.service.ts` (tramite #16).
- `POST contratistas/solicitar-reapertura` (debe seguir exigiendo proforma).
- Comportamiento de anulacion de asiento en `reabrirCierre` (se redefine en #19, pero la **cadena de roles** es independiente).

---

## Item #18 / CU-12 - Compra, venta y tesoreria atados al mes contable

### Objetivo sala

Sin cierre propio de modulo en esos tres. Mes contable **CERRADO**: consulta permitida, alta/edicion bloqueada (gris Agrosoft). Abierto: operan. MJ [39:45]-[43:32].

### Estado codigo relevante

| Modulo | Back | Front |
|---|---|---|
| Compras | `compras.service.ts` `assertPeriodoAbiertoParaFecha` en crear/editar OC | `OrdenCompraWizardPage.tsx` + `AvisoFechaPeriodo` modo `cierre` (texto, **sin** overlay) |
| Ventas | `comercial.service.ts` **sin** `assertPeriodoAbierto` | `EmitirDocumentoPage.tsx` wizard OV |
| Tesoreria | `tesoreria.service.ts` **sin** assert homologo | Varias paginas con `useAvisoFechaPeriodo` modo `aviso` |
| Shared | `contabilizar.service.ts` `assertPeriodoAbierto` | `lib/aviso-fecha-periodo.ts` `mensajePeriodoFechaNoOperable` ya existe |

### Delta funcional

1. **Hook compartido** `useModoConsultaPeriodo(fecha)`:
   - Consulta periodos (`getPeriodosContables`).
   - Devuelve `{ modoConsulta: boolean, mensaje, periodoMes }` si el mes de la fecha esta `CERRADO`.
   - Excepcion documentada: ventana CU-13 cuando contable reabierto temporalmente (leyer flag futuro de ciclo #19).

2. **UI gris:** wrapper `FormularioModoConsulta` (overlay + `pointer-events-none` + opacidad en contenedor del formulario; botones Guardar/Enviar `disabled`). Mantener lectura de listados y detalle.

3. **API:** inyectar `ContabilizarService.assertPeriodoAbierto` (o helper shared) en:
   - `comercial.service.ts`: crear/actualizar OV, confirmar stock, acciones de escritura relevantes.
   - `tesoreria.service.ts`: pagos, compromisos, movimientos que hoy persisten sin gate.
   - Reforzar compras en recepciones/notas si hay rutas sin assert.

4. **Tests:** extender `aviso-fecha-periodo.node.spec.ts`; specs de servicio comercial/tesoreria (mes CERRADO > 400).

### Archivos tocados (#18)

| Orden | Capa | Archivo | Tipo de cambio |
|---|---|---|---|
| 1 | Front lib | `ERP/erp_front/src/lib/aviso-fecha-periodo.ts` | Helper `esMesContableCerrado(fecha, periodos)` |
| 1 | Front hook | **nuevo** `ERP/erp_front/src/hooks/useModoConsultaPeriodo.ts` | TanStack + periodo de fecha documento |
| 1 | Front UI | **nuevo** `ERP/erp_front/src/components/common/FormularioModoConsulta.tsx` | Overlay gris |
| 2 | Front | `ERP/erp_front/src/features/compras/OrdenCompraWizardPage.tsx` | Envolver wizard |
| 2 | Front | `ERP/erp_front/src/features/comercial/EmitirDocumentoPage.tsx` | Envolver pasos de alta OV |
| 2 | Front | `ERP/erp_front/src/features/tesoreria/*` (paginas con alta: pagos, compromisos, flujo segun inventario QA P-18-06) | Wrapper + deshabilitar acciones |
| 3 | Back | `ERP/erp_back/src/modules/comercial/comercial.service.ts` | assert en mutaciones |
| 3 | Back | `ERP/erp_back/src/modules/comercial/comercial.controller.ts` | Sin cambio de ruta; validar permisos |
| 3 | Back | `ERP/erp_back/src/modules/tesoreria/tesoreria.service.ts` | assert en mutaciones |
| 3 | Back | `ERP/erp_back/src/modules/compras/compras.service.ts` | Auditar rutas sin assert (recepcion, etc.) |
| 4 | Back | `ERP/erp_back/src/modules/contabilidad/contabilizar.service.ts` | Solo si hace falta mensaje 400 unificado |
| 5 | QA | `ERP/erp_front/src/lib/aviso-fecha-periodo.node.spec.ts` | Casos CERRADO |
| 5 | QA | `ERP/erp_back/src/modules/compras/compras.service.spec.ts` (patron) + **nuevo** spec comercial/tesoreria | Gate CERRADO |

### Orden interno #18

1. Lib + hook + componente gris (compras primero: P-18-04 referencia).
2. Assert backend comercial y tesoreria (evitar falso verde solo UI).
3. Extender front ventas y tesoreria.
4. Regresion P-18-08 (mes ABIERTO).
5. Ejecutar **antes** de E2E CU-13 (#19) segun `validacion-item-18-plan-pruebas.md`.

### No hacer en #18

- No agregar `PeriodoCierre*` ni botones Reabrir en compras/ventas/tesoreria.
- No sustituir gris con solo mensaje bajo fecha (corrida P-12 fallo por `pointer-events: auto`).

---

## Item #19 / CU-13 - Ciclo con contable cerrado y asiento actualizado

### Objetivo sala

Adjuntar proformas/movimientos **nuevos** al mes ya centralizado. Si contable cerrado: abrir contable, abrir modulo; al terminar cerrar modulo y contable. Al re-cerrar, **actualizar** el asiento de centralizacion (no dejarlo viejo). Recalcular saldos periodo siguiente. MJ [36:43], [44:43]-[45:54].

### Estado codigo relevante

| Pieza | Hoy | Gap |
|---|---|---|
| `abrirPeriodoContable` | Si `CERRADO` > 400 mensaje #16 (reversas) | CU-13 necesita reapertura **operativa** ligada a solicitud de modulo |
| `reabrirCierre` | Anula asiento + reversa; limpia `asientoId` | No preserva comprobante para actualizar in-place |
| `traspasoCierre` | Crea asiento nuevo al cerrar | Debe **regenerar/actualizar** el mismo comprobante de cierre del ciclo 18/11 |
| `recentralizarPeriodo` | Camino #16 (`solicitud-reversa-edicion`) | **No** acredita CU-13 |
| Recalculo | `contabilidad.service.ts` `runCentralizacion` | No invocado al re-cierre de modulo tras ingresos nuevos |

### Delta funcional

1. **Reapertura periodo contable (ciclo CU-13):**
   - Nuevo flujo distinto de `abrirPeriodoContable` generico: p. ej. `POST contabilidad/periodos-contables/:id/reabrir-ciclo-modulo` con `solicitudReaperturaModuloId`, PIN contabilidad, motivo.
   - Registrar `PeriodoContableEvento` accion `REABRIR` (hoy `reabrir = false` en `abrirPeriodoContable`).
   - Mantener mensaje #16 para reapertura **sin** solicitud de modulo (fail-closed).

2. **Reabrir modulo (tras #17):** contabilidad ejecuta; **opcion de fase C:** diferir anulacion total a politica "soft reopen" (mantener referencia `asientoId` en estado pendiente de re-cierre) o marcar cierre en estado `REABIERTO` sin anular hasta `traspasoCierre`.

3. **`traspasoCierre` / cierre bodega:** si existe asiento de cierre previo del mismo periodo y ciclo CU-13:
   - Actualizar lineas del asiento existente (o versionar con mismo numero segun regla contable interna).
   - No depender de `recentralizarPeriodo` del #16.

4. **Post cierre:** llamar `runCentralizacion` (o job equivalente) para saldos del periodo siguiente.

5. **Orden UI/API:** validar 409 contable cerrado antes de modulo (ya existe); invertir cierre: modulo luego contable con avisos CU-14.

6. **Paridad:** `insumos.service.ts` cierre bodega; opcional activo fijo.

### Archivos tocados (#19)

| Orden | Capa | Archivo | Tipo de cambio |
|---|---|---|---|
| 1 | Prisma | `schema.prisma` | Opcional: `PeriodoCierreContratista.estadoCiclo` o flag `reabiertoEnCiclo`; eventos |
| 1 | Prisma | `migrations/<timestamp>_cu13_ciclo_reapertura/` | Solo si hay columnas nuevas |
| 2 | Back | `ERP/erp_back/src/modules/contabilidad/contabilidad.service.ts` | `reabrirPeriodoContableCicloModulo`, integracion `runCentralizacion` |
| 2 | Back | `ERP/erp_back/src/modules/contabilidad/contabilidad.controller.ts` | Ruta ciclo CU-13 |
| 2 | Back | `ERP/erp_back/src/modules/contabilidad/dto/*.ts` | DTO reapertura ciclo |
| 3 | Back | `ERP/erp_back/src/modules/contratistas/contratistas.service.ts` | `reabrirCierre`, `traspasoCierre`: politica asiento actualizado |
| 3 | Back | `ERP/erp_back/src/modules/insumos/insumos.service.ts` | Paridad cierre bodega |
| 3 | Back | `ERP/erp_back/src/modules/dashboard/solicitud-reapertura-modulo.service.ts` | Vincular ciclo CU-13 (ids, transicion) |
| 4 | Front | `ContratistasPages.tsx`, `CierreBodegaPage.tsx` | Mensajes orden dos aperturas / dos cierres |
| 4 | Front | Contabilidad periodos (pagina existente) | Accion reapertura ciclo cuando modulo en curso |
| 5 | QA | `contratistas.service.spec.ts` | Casos re-cierre sin asiento huérfano |
| 5 | QA | Solo periodo desechable: P-19-07..09 | E2E post implementacion |

### Orden interno #19

1. Diseno contable: actualizar vs anular+nuevo (decision con `almahue-contabilidad` skill).
2. Endpoint reapertura contable ciclo (depende #17 `PENDIENTE_EJECUCION`).
3. Refactor `traspasoCierre` / `reabrirCierre` (contratistas, luego insumos).
4. Hook recalculo `runCentralizacion`.
5. UI orden de pasos + pruebas P-19.

### No confundir (#19)

| Camino | Servicio | Uso |
|---|---|---|
| #16 linea | `solicitud-reversa-edicion.service.ts`, `recentralizarPeriodo` | Corregir proforma ya en cierre |
| CU-13 | `traspasoCierre` tras reapertura modulo | Movimientos **nuevos** del mes |

Un `200` de `reabrirCierre` actual **no** acredita CU-13 (P-26).

---

## Item #20 / CU-14 - Avisos a contabilidad e icono post-cierre

### Objetivo sala

Al reabrir y al re-cerrar modulo, contabilidad recibe notificacion. Icono en listas y ficha del **cierre** (no flag permanente del periodo); clic lleva a auditoria del cierre. En contabilidad y en el modulo. MJ [37:18], [46:05]-[47:50].

### Estado codigo relevante

| Pieza | Hoy | Gap |
|---|---|---|
| `NotificacionesService.upsert` | Tipos OC/proforma; `REAPERTURA_MODULO_PENDIENTE` al designado (#17 parcial) | Sin aviso a **contabilidad** en reapertura/re-cierre ciclo |
| `getCierreTraspaso` | `modificacionesPostCierre` desde `SolicitudReversaEdicion` (#16) | No es icono CU-14 |
| `PeriodoCierreContratistaEvento` | Acciones `CERRAR`, `REABRIR` en `reabrirCierre` | No expuesto como icono clic > auditoria en UI |
| Front campana | Sin copy "ya puedes cerrar contable" | P-14 Falla |

### Delta funcional

1. **Tipos de notificacion** (enum/string en campana):
   - `REAPERTURA_MODULO_CONTABILIDAD` (solicitud aprobada por jefatura, pendiente ejecutar / ejecutada).
   - `MODULO_RECIERRE_PENDIENTE_CONTABLE` (modulo re-cerrado con cambios; contabilidad debe cerrar periodo).
   Destinatario: `vbReversaContabilidadUsuarioId` (y fallback rol contabilidad si falta designado).

2. **Disparadores:**
   - Transiciones #17: `PENDIENTE_EJECUCION`, `EJECUTADA`.
   - `traspasoCierre` / cierre bodega post ciclo CU-13.
   - No duplicar noti #16 proforma.

3. **Payload API cierre:** nuevo bloque `eventosCicloReapertura` (desde `PeriodoCierreContratistaEvento` + solicitud modulo) separado de `modificacionesPostCierre` (#16).

4. **UI:** icono en header cierre (`CierreMesHeaderActions` o KPI estado) y listado contabilidad periodos; enlace a auditoria del cierre (`entidad=PERIODO`, `cierreId`). Sin `modificadaPostCierre` de proforma como sustituto.

5. **Front campana:** filtrar/mostrar tipos CU-14; regresion P-20-02 (OC no cuenta).

### Archivos tocados (#20)

| Orden | Capa | Archivo | Tipo de cambio |
|---|---|---|---|
| 1 | Back | `ERP/erp_back/src/modules/dashboard/notificaciones.service.ts` | Tipos, plantillas copy |
| 1 | Back | `ERP/erp_back/src/modules/dashboard/solicitud-reapertura-modulo.service.ts` | Upsert contabilidad en transiciones |
| 2 | Back | `ERP/erp_back/src/modules/contratistas/contratistas.service.ts` | `getCierreTraspaso`, `traspasoCierre`, `reabrirCierre` > eventos + noti |
| 2 | Back | `ERP/erp_back/src/modules/insumos/insumos.service.ts` | `CierreBodegaEvento` paridad |
| 2 | Back | `ERP/erp_back/src/modules/contabilidad/contabilidad.service.ts` | Noti al cerrar contable tras modulo |
| 3 | Front | `ERP/erp_front/src/features/contratistas/ContratistasPages.tsx` | Icono + link auditoria |
| 3 | Front | `ERP/erp_front/src/features/insumos/CierreBodegaPage.tsx` | Idem |
| 3 | Front | Contabilidad (listado periodos / asientos) | Icono post-cierre ciclo |
| 3 | Front | Componente campana / dashboard | Render tipos CU-14 |
| 4 | Front | `ERP/erp_front/src/types/domain.ts` | Tipos notificacion y payload cierre |
| 4 | Front | `ERP/erp_front/src/services/real/api.ts` | Tipos respuesta `getCierreTraspaso` |
| 5 | QA | `ERP/qa-e2e/run-ajustes-sala-2026-11-18.mjs` | Extender regex P-14 (opcional) |

### Orden interno #20

1. Contrato de tipos notificacion + copy (sin enviar en corrida compartida si destructive).
2. Cablear en servicio solicitud (#17) y en `traspasoCierre` (#19).
3. API payload + icono UI.
4. Casos P-20-01..13; P-20-12 limite no ejecutar re-cierre en datos compartidos.

### No acredita CU-14

- Indicio ficha proforma (CU-09).
- `modificacionesPostCierre` / `SolicitudReversaEdicion` (#16).
- Flag permanente en `PeriodoContable`.

---

## Matriz de dependencias entre items

| De | A | Relacion |
|---|---|---|
| #17 | #16 | Cola aparte; no mezclar entidades |
| #18 | #17 | Gris antes de E2E reapertura; ventana contable abierta en CU-13 |
| #19 | #17 | Contabilidad ejecuta `reabrir*`; solicitud en `PENDIENTE_EJECUCION` |
| #19 | #18 | Durante ciclo, reglas de consulta vs ventana operativa (P-19-09) |
| #20 | #17, #19 | Eventos en transiciones y re-cierre |
| CU-10 | #17 | Espacio de estado ya parcial en cierre-mes; copy y botones completan CU-11 |

## Checklist de cierre de documentacion (post-implementacion)

- [ ] Actualizar `contraste-codigo.md` filas CU-11 a CU-14.
- [ ] `resultados-pruebas.md` P-11..P-14 con commit `erp_back` / `erp_front`.
- [ ] `NOTAS-IMPLEMENTACION.md` mover #17-#20 de "ola 3" a ola cerrada cuando aplique.
- [ ] Evidencia Playwright prefijo `p17-`..`p20-` en `evidencia/`.

## Referencias cruzadas

- Plan maestro corrida: `plan-pruebas.md` (P-11..P-14; no confundir P-17..P-20 del indice con CU-17..CU-20 notas de cobro).
- Informe PM: `validacion-items-17-20-informe-pm.md`.
- Subagentes y skills: `almahue-tesoreria` (#18 tesoreria), `almahue-contabilidad` (#19 asiento), `almahue-aprobaciones` (solo si cadena futura cruza; hoy designados Admin).