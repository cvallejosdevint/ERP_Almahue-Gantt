# Analisis: multi-rol, herencia por rango y VB reversa

Fecha: 2026-11-11. Reunion de referencia: 10/11 (A7/A8 VB por rama).

## As-is

| Pieza | Estado |
|---|---|
| RBAC | 1 usuario : 1 `Usuario.rolId`. JWT lleva un solo `rolId` + `permisos` de ese rol. |
| Vigencia | `rolVigenciaDesde` / `Hasta` sobre el unico rol. |
| Organigrama | M:N cargo-usuario (`CargoJerarquicoMiembro`). Rango alimenta cadena/topes, no Rol RBAC. |
| VB reversa | `RamaJerarquica.vbReversaUsuarioId` + Select en edit rama + motor A8. No aparece en lista Usuarios ni en tarjeta de rama. |

## Pedido

1. **Rol directo (N:N):** varios roles por usuario; etiquetas en perfil; lista con nombre, origen y desde; `+` con buscador (excluye ya asignados); `X` para quitar.
2. **Rol heredado por rango:** asignar un Rol al cargo/rango; mientras el usuario este en ese rango, hereda el rol (temporal). Visible en lista de usuarios.
3. **Identificar VB de reversa:** quien esta designado por rama, visible en Usuarios y en organigrama (cierre operativo del A7).

## Diseno tecnico

### Persistencia

- Tabla `UsuarioRol` (solo origen `DIRECTO`): `usuarioId`, `rolId`, `desde`, `hasta?`, `asignadoPorId?`. Unique `(usuarioId, rolId)`.
- `Usuario.rolId` se mantiene como **rol principal** (compat JWT / login / seeds). Siempre es uno de los directos.
- `CargoJerarquico.rolHeredadoId` opcional → Rol. La herencia se **calcula** al leer (no se materializa en `UsuarioRol`): origen `HEREDADO_RANGO`, `desde` = `CargoJerarquicoMiembro.createdAt`.
- Migracion backfill: un `UsuarioRol` por cada `Usuario.rolId` actual.

### Permisos efectivos (auth)

Union de permisos (y pantallas) del rol principal + roles directos activos + roles heredados de cargos activos. Si alguno tiene `*`, gana. Claim JWT `rolId` sigue siendo el principal; se agrega `rolesIds` opcional solo si hace falta sin romper clientes.

### API / DTO

- `UpsertUsuarioDto.rolIds?: string[]` (directos). Si viene, sincroniza `UsuarioRol` y fija `rolId` = primero o el que ya era principal si sigue en la lista.
- Respuesta usuario: `roles: [{ rolId, nombre, origen, desde, hasta?, cargoId?, cargoNombre?, ramaNombre? }]`, `vbReversaRamas: [{ id, codigo, nombre }]`.
- `UpsertCargo`: `rolHeredadoId?: string | null`.

### Front (skill diseno)

- Modal Usuario (C4, `FormGrid` 3): seccion Roles con chips + lista detalle + boton `+` (popover/lista con buscador) y `X` por fila directa. Heredados solo lectura (badge muted).
- Columna lista: chips de roles + badge VB si aplica.
- Organigrama: en edit cargo, Select «Rol heredado por rango»; en tarjeta rama, badge «VB: {nombre}».

## Archivos a tocar

**Back:** `schema.prisma`, migracion nueva, `admin.dto.ts`, `admin.service.ts`, `auth.service.ts` (+ util permisos efectivos), tipos domain no.

**Front:** `domain.ts`, `UsuariosPage.tsx`, `EsquemaRamasAprobacion.tsx`, api real si tipa upsert.

## Fuera de alcance de este corte

- Historial audit completo de cambios de rol.
- Quitar fallbacks admin en VB (sigue pudiendo firmar quien tenga override; solo se identifica al designado).
- Cambiar flujo de bandeja de reversa mas alla de mostrar designado.
