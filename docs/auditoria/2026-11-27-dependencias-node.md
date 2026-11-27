# Node y dependencias (27/11/2026)

## Versiones Node

| Entorno | Version | Fuente |
|---|---|---|
| Dev machine (auditoria) | v22.16.0 (Current) | `node -v` |
| Docker API | Node 20 (`node:20-bookworm-slim`) | `ERP/erp_back/Dockerfile` |
| Docker front build | Node 20 (stage build) | `ERP/erp_front/Dockerfile` |
| LTS oficial (nov 2026) | v24 Krypton / v22 Jod (Maintenance LTS) | nodejs.org releases |

Gap: local 22.x vs Docker 20.x. No hay `.nvmrc` ni `engines` en `package.json` de back/front.

Recomendacion:

- Anadir `.nvmrc` con `20` (alinear prod Docker) o subir Docker a 22 LTS tras smoke test.
- Declarar `"engines": { "node": ">=20 <23" }` en ambos paquetes.

## npm audit

Ejecutado 27/11 en working tree instalado.

### erp_back

- Total: **41** vulnerabilidades (2 critical, 18 high, 18 moderate, 3 low).
- **Critical:** `handlebars`, `proxy-addr` (transitivas via Nest/cli-tooling).
- **High:** `@nestjs/cli`, `glob`, `webpack`, `follow-redirects`, cadenas axios en tooling.

### erp_front

- Total: **15** vulnerabilidades (0 critical, 6 high, 9 moderate).
- **High:** `axios`, `follow-redirects` (dev server / dependencias indirectas).

## Acciones sugeridas (sin aplicar en auditoria)

| Prioridad | Accion |
|---|---|
| P1 | `npm audit fix` front; revisar breaking en back antes de `--force` |
| P1 | Bump `@nestjs/cli` / schematics en branch dedicada + CI |
| P2 | Renovate o Dependabot en repos anidados |
| P2 | Documentar Node 20 como version CI oficial |

No se ejecuto `npm audit fix` para no alterar lockfiles sin revision.