# Inventario permisos (ola 1) - 2026-11-18

## Nest `@RequirePermissions` (conteo por controller)

| Controller | Decoradores |
|---|---|
| contratistas | 91 |
| insumos | 60 |
| tesoreria | 54 |
| contabilidad | 49 |
| catalogos | 29 |
| comercial | 26 |
| admin | 24 |
| compras | 23 |
| activo-fijo | 22 |
| notas-cobro | 8 |
| reporteria | 6 |
| comex | 2 |
| oc-hijas | 1 (read anyOf + write) |
| purchase-emails | 1 |
| monedas | 1 |

## Sin permiso de modulo (solo sesion)

- `auth.controller` login/PIN
- `health.controller`
- `historial.controller` (gap)
- `ui.controller` preferencias de grilla
- `dashboard.controller` usa `RequireAuthenticatedSession`

## Front `ProtectedRoute`

Rutas de negocio en `App.tsx` con `permission`, `anyOf`, `pantalla` o `bandejaModulo`. Compras read no abre write en API; el boton Guardar de OC sigue visible si hay write en el rol (Nora no lo tiene).

## Roles seed QA

`ROL-COMPRAS-READ`, `ROL-CONTA-READ`, `ROL-FRAN-JEF`, `ROL-GERENCIA` sin `*`. Superadmin U-1 no cierra cadenas.
