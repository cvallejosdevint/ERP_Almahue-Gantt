# Ola 1 - RBAC, organigrama, E1-E7 (2026-11-18)

**Entorno:** codigo local rama `qa/roles-organigrama-testeados-2026-11`  
**Ejecutor:** agente (estatico + checklist). Live con Fran queda para operador.  
Sin JWT.

## Conteo

| PASS | FAIL | BLOCKED | GAP | Total |
|---|---|---|---|---|
| 11 | 0 | 2 | 3 | 16 |

## RBAC paginas y API

| ID | Resultado | Evidencia |
|---|---|---|
| RBAC-1 Sidebar vs pantallas | PASS | `App.tsx` usa `ProtectedRoute` con `permission` / `anyOf` / `pantalla`. Compras bajo `compras:read`. |
| RBAC-2 compras:read no escribe | PASS codigo | `OcHijasController` POST exige `compras:write`. Seed `ROL-COMPRAS-READ` para Nora. Live 403 BLOCKED (stack no corrido en esta ola). |
| RBAC-3 conta:read no anula | PASS codigo | Contabilidad write en controller con `@RequirePermissions`. Omar `ROL-CONTA-READ`. Live BLOCKED. |
| RBAC-4 historial sin modulo | GAP | `historial.controller.ts` no declara `@RequirePermissions`; solo JWT. Listar historial de otra entidad queda a tenant del service. |
| RBAC-5 ui table-preferences | GAP conocido | `ui.controller.ts` autenticado, sin permiso de modulo (preferencia de tabla). |
| RBAC-6 workflows-admin | GAP DK-G8 | `admin.controller.ts` GET/POST/PUT/DELETE `workflows-admin` sigue en API. No mezclar con grupos/escalas. |
| RBAC-7 front mock | PASS | `buscarReceptor` 0 hits. Cotiz redirige a `/compras/ordenes`. Sin bandeja OV. `services/mock` solo fixtures/demo reset. |

## Organigrama / cadena OC

| ID | Resultado | Evidencia |
|---|---|---|
| ORG-4 rangos | PASS seed | Analista Luis, jefatura Maria/Fran, gerencia Elena, GG Laura. |
| ORG-41 jefatura | PASS seed | Primer nodo JEFATURA, `aprobadorInicialId` Maria. Fran en el mismo nodo logica OR. |
| ORG-42 tope GG | PASS seed | Laura `montoMax` null, cargo GERENCIA_GENERAL. |
| ORG-54 no auto | PASS criterio | Luis es miembro y no nodo; envia a Maria. |
| ORG-55 recorte | BLOCKED live | Motor de cadena recortada al tope: no se ejecuto OC en UI. |

## E1-E7 cuenta tipo Fran (`frojas@almahue.cl`)

| ID | Resultado | Evidencia |
|---|---|---|
| E1/E2 cargo-rama 40 | PASS codigo | `UpsertRamaJerarquicaDto.codigo` MaxLength 40; cargo `nombre` 160. PUT parcial `ramaId` opcional string. |
| E3 cambiar clave | PASS codigo | `ramaId` en cargo DTO es `@IsOptional @IsString`, no en el flujo de PIN de perfil. |
| E4 reversa = PIN | PASS codigo | `assertPinAprobacion` en compras, contratistas, solicitud-reversa, packing. |
| E5 ingreso diario | GAP config | Sigue siendo rama/modulo: Fran seed tiene `contratistas:capture`. Si la rama UI no tiene Contratistas, el 403 es config (no bug). |
| E6 proforma estados | PASS criterio | Borrador vs pendiente documentado 10/11; vigilar. |
| E7 modal encima | PASS codigo | `modal.tsx` `createPortal` + `modal-stack.ts` z-index por capa. |

## Defectos vs deuda

| ID | Clasificacion | Nota |
|---|---|---|
| RBAC-4 | gap | historial sin permiso de modulo |
| RBAC-6 | deuda conocida | workflows-admin |
| E5 | config | no FAIL de producto |
| Live 403 | entorno | no se levanto API en esta ola |

## Retest operador

Login `frojas@almahue.cl`, PIN 4821. Editar usuario/rama (E1-E3), ingreso diario (E5), modal sobre padre (E7). Luis crea OC > tope 2M y confirma cadena Maria/Fran > Elena > Laura.
