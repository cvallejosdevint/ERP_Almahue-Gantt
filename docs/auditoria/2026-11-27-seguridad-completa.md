# Seguridad completa (27/11/2026)

Alcance: rama `qa/roles-organigrama-testeados-2026-11`. Subagent **Security Review** + skill `almahue-security`. Sin deploy prod.

## Resumen ejecutivo

| Severidad | Cantidad | Estado |
|---|---|---|
| Critical | 1 | **Corregido en commit `d321fde`** (monedas) |
| Warning | 7 | Documentados; sin fix en esta oleada |
| Suggestion | 4 | Backlog |

## Critical (corregido)

### C1 - Monedas parametrizacion cross-tenant

- **Antes:** `resolveEmpresaId` aceptaba `X-Empresa-Id` arbitrario o primera empresa activa; `findOne` por id global.
- **Despues:** `resolveOperationalEmpresa(user, header)` en todos los endpoints; mutaciones con filtro `empresaId`.
- **Prueba:** Jest `monedas.service.spec.ts` 14/14 PASS.

## Warning (vigentes)

| ID | Tema | Riesgo |
|---|---|---|
| W1 | JWT permisos stale tras cambio rol/organigrama | Sesion 8h con permisos obsoletos |
| W2 | `historial` sin permiso de modulo | **Corregido `b6319e3`** (`RequireAnyPermission` lectura) |
| W3 | `GET ramas-jerarquicas` con permiso operativo amplio | Enumeracion organigrama |
| W4 | PIN 4 digitos sin rate limit | **Mitigado `b6319e3`** (8 intentos/min en verificar PIN) |
| W5 | `workflows-admin` legacy | Superficie API DK-G8 |
| W6 | `PASSWORD_RESET_DEV_RETURN_LINK` en example | Riesgo copia a prod |
| W7 | Credenciales demo en scripts/docs | Reuso accidental |

## JWT / tenant / RBAC / CORS

- JWT: `getRequiredJwtSecret`, guards globales - **OK**.
- Organigrama writes: `@RequireAprobacionesConfig`, tenant en mutaciones - **OK**.
- CORS prod: lista explicita - **OK**; peticiones sin `Origin` permitidas (S1).
- Secretos: `.env` gitignored; commit auditoria **excluyo** `docs/qa/credenciales-operadores-export-2026-11-25.md`.

## Proximos pasos seguridad

1. Rate limit PIN (`verificar-pin-aprobacion`).
2. Permiso en `historial.controller`.
3. Endurecer `ramas-jerarquicas` a lectura aprobaciones.
4. Auditar scripts `ERP/qa-e2e` y `ERP/scripts` sin defaults prod.