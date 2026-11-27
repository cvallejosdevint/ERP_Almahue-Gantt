# Fase 3: organigrama 100% desde el front

Operador: rol Administrador (Maria Jesus o equivalente holding). **Nunca** parametrizar ramas/cargos/topes con `admin@almahue.local`.

Empresa: **ALMAHUE EXPORT SPA** (EMP-EXPORT). ALM Services (EMP-SERVICES) solo si el tenant existe: repetir 2-5. Si falla el alta de rama: STOPPER, no SQL.

## Bootstrap (solo si no hay Administrador != admin@)

**Holding QA (recomendado):** tras `npm run seed:qa-holding` en `erp_back`:

| Operador | Email | Rol | Clave | PIN |
|----------|-------|-----|-------|-----|
| MJ organigrama (P-ORG-ADMIN) | `mjrodriguez@almahuexport.cl` | Administrador de negocio (`ROL-ADMIN-NEG`, `admin:write`) | `demo123` | `4821` |

No usar `admin@` para cargar ramas del PDF.

**Bootstrap manual (empresa demo EMP-1):**

1. Login `admin@almahue.local` (unica cuenta con ROL-1 hoy).
2. Admin > Roles: verificar rol **Administrador de negocio** (`ROL-6`, permisos `admin:read` + `admin:write`).
3. Admin > Usuarios: crear usuario MJ con ese rol (no ROL-1 `*`).
4. Logout. El resto de esta lista es con ese usuario.

## Pasos pantalla (Export)

1. Login holding, empresa Export. Periodo de sesion coherente con el folio (noviembre si OC noviembre).
2. Admin > Organigrama > Esquema de Ramas: crear areas/subareas con nombres literales del PDF (`docs/requerimientos/organigrama-mj-2026-11-18/transcripcion-cajas.md`).
3. Crear cargos: Analista Comex, Jefe Comex, Gerencia Comercial, Analista contable, Jefe contabilidad, GAF, Jefe Abastecimiento, etc. Padre = jefe del PDF. Topes: dejar vacio o cifra MJ; no inventar. Si JT opera Insumos y Contratistas, cargar topes por modulo.
4. Usuarios: Fran, Mari, Mario, Lupe, Sigrid, Agustin, Jose Tomas, Pia, Bastian, etc. Area + cargo. Fran != Sigrid en rol/permisos.
5. Backup transversal: Analista conta / Jefe conta / GAF como suplente de otras areas **sin** moverlos de su rama.
6. Si tenant ALM existe: repetir 2-5 con cajas ALM **solo si MJ las envia**. Si no hay PDF ALM: fila en errores-corrida, no inventar.

400/403/500 al guardar rama = STOPPER.
