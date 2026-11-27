# Plan de integracion - Reapertura modulo VB + PIN (ola 1)

Lee `casos-de-uso.md` del mismo paquete. No ejecutar cierre ni `migrate deploy` en produccion sin deploy explicito.

## Modulos tocados

| Capa | Piezas |
|------|--------|
| Prisma | `Empresa.vbReaperturaInsumosUsuarioId` + FK Usuario; migracion en `erp_back/prisma/migrations/` |
| Admin | `admin.dto.ts`, `admin.service.ts` get/put vb-reversa-param; `dashboard.service.ts` parametros-faltantes (opcional 3er designado) |
| Contratistas | `contratistas.dto.ts` `ReabrirCierreContratistaDto` + `pin`; `contratistas.service.ts` `reabrirCierre`; `contratistas.controller.ts` quitar solo-permiso-reopen o combinar con designado |
| Insumos | `insumos.dto.ts` `ReabrirCierreBodegaDto` + `pin`; `insumos.service.ts` `reabrirCierreBodega` |
| Auth | `assertPinAprobacion` (ya en erp_back) |
| Front Admin | `VbReversaParamPage.tsx`, `api.ts` real/mock, `UsuariosPage` tags |
| Front CTR | `ContratistasPages.tsx` (traspaso): boton Reabrir, modal motivo+PIN, llamada API |
| Front INS | `CierreBodegaPage.tsx`: idem |

## Por CU

### CU-01 Tercer designado Insumos

| | |
|---|---|
| Entra hoy | Dos campos `vbReversa*` en `Empresa`; pantalla con FormGrid 2 combos |
| Deja el codigo | Sin designado reapertura insumos |
| Pide ola 1 | Columna + PUT + label "VB reapertura Insumos (modulo)" |
| Depende de | migracion DB |

### CU-02 Gate Contratistas

| | |
|---|---|
| Entra hoy | `reabrirCierre` con `@RequirePermissions(P.reopen)` |
| Deja el codigo | Cualquier usuario con permiso |
| Pide ola 1 | `user.sub === emp.vbReversaContratistasUsuarioId` o `isSuperAdmin` / admin empresa |
| Depende de | CU-01 no bloquea; lectura Empresa en servicio |

Helper sugerido: `assertVbReaperturaModulo(empresaId, user, 'CONTRATISTAS' | 'INSUMOS')` en modulo admin o shared.

### CU-03 UI + API Contratistas

| | |
|---|---|
| Entra hoy | API sin PIN; sin boton visible en front (QA P-10 falla) |
| Pide ola 1 | Modal + `reabrirCierreContratista(periodo, { motivo, pin })` |
| Depende de | CU-02, PIN en DTO |

Ubicacion UI: bloque donde `cierreActual?.cerrado` y `traspasoHecho`; boton `outline` o `danger` segun diseno; no en banner color custom.

### CU-04 UI + API Insumos

| | |
|---|---|
| Entra hoy | `reabrirCierreBodega` motivo only |
| Pide ola 1 | Mismo modal; gate `vbReaperturaInsumosUsuarioId` |
| Depende de | CU-01 |

### CU-05 Periodo contable

| | |
|---|---|
| Entra hoy | `ConflictException` en ambos servicios |
| Pide ola 1 | **CONSERVAR**; front captura 409 y muestra `PageAviso` |

### CU-06 403

| | |
|---|---|
| Pide ola 1 | `ForbiddenException` si PIN ok pero no designado |

### CU-07 Copy

| | |
|---|---|
| Pide ola 1 | Titulo modal "Reabrir periodo del modulo"; no usar "Reversa" |

## Orden de implementacion sugerido

1. Migracion Prisma + `almahue-db` review (solo Critical).
2. Admin API + front tercer combo (sin romper PUT existente).
3. Backend PIN + assert designado (CTR e INS).
4. Front modales y API client.
5. Mock API paridad demo mode.
6. `almahue-security` si toca PIN/RBAC.

## Riesgos / no hacer en ola 1

- No reutilizar `SolicitudReversaEdicion.crear` para reapertura de modulo.
- No cambiar `abrirPeriodoContable` (texto #16 27/10) en esta ola.
- No implementar solicitud mortal ni notificaciones CU-14.

## Pruebas manuales minimas (post-codigo)

1. Admin: guardar tercer designado Insumos.
2. Contratistas cerrado + contable abierto: designado reabre con PIN; operador random no ve boton.
3. Insumos cerrado: designado Insumos reabre con PIN.
4. Contable cerrado: 409 en ambos.
5. PIN invalido: 400/401 sin cambiar estado.