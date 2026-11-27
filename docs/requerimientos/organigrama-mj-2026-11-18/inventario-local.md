# Inventario local (Fase 0)

Consulta Prisma 20/11/2026, Postgres `localhost:5433` schema `erp`.

## Tenants

| id | Razon social | Activa | En el plan |
|---|---|---|---|
| EMP-EXPORT | ALMAHUE EXPORT SPA | Si | Siempre |
| EMP-SERVICES | ALM SERVICES SPA | Si | Parametrizar organigrama solo con dato; CAF del correo confirma empresa viva |
| EMP-BOOT | Bootstrap QA | No | Fuera |

## Administrador

Unico usuario `rolId=ROL-1`: `U-1` `admin@almahue.local`.

**Hueco / pre-stopper:** el plan exige parametrizar con Administrador **distinto** de admin@. Hoy no hay ese usuario. Fase 3 debe crear (desde el front) un Administrador operativo (p. ej. Maria Jesus) **sin** usar SQL. El primer login para **otorgar** el rol puede ser el unico uso de la cuenta raiz; despues de eso, admin@ no carga ramas ni OC. Si el front no deja a un Administrador no-raiz guardar organigrama, es stopper de producto (#47 sala `[01:46:51]`).

## Cuentas raiz prohibidas para datos de organigrama

- `admin@almahue.local`
- equivalentes protegidos `admin@almahue.cl`

## Prohibido

Seed `seed-organigrama-*.mjs`, `prisma db execute` de INSERT, SQL de ramas/cargos/usuarios.
