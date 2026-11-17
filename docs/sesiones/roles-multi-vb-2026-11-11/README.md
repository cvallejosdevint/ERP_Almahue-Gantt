# Roles multi, herencia por rango y VB de reversa

Fecha: 2026-11-11.

## Entregables

- `analisis.md` - as-is, diseño y archivos tocados
- `comparacion.html` - pares antes / después (imagen marcada)
- `recorrido.html` - pins sobre PNG sin marcar
- Capturas `antes-*` / `despues-*` / `despues-*-marcado.png` (1536×960)

## Qué quedó en código

1. **Multi-rol directo:** tabla `UsuarioRol`; UI en Editar Usuario (chips, lista, +, X); `rolId` sigue como principal (JWT).
2. **Rol heredado por rango:** `CargoJerarquico.rolHeredadoId`; visible en lista de usuarios como origen `HEREDADO_RANGO`.
3. **VB de reversa identificable:** columna en Usuarios + badge en encabezado de rama (designación ya existía en edit rama / motor A8).
4. **Permisos efectivos:** unión de roles directos + heredados en login/sesión.

Migración SQL: `ERP/erp_back/prisma/migrations/20261111120000_usuario_roles_y_rol_heredado_rango/`.
