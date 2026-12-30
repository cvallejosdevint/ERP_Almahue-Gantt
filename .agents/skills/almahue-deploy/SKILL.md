---
name: almahue-deploy
description: Deploy, seed y SSH del ERP Almahue al servidor nuevo (205.234.243.145). Use when deploying, rebuilding Docker, prisma migrate, seeding prod/local, or using remote.ps1 / connect-ssh.
---

# Deploy ERP Almahue

## Host

Destino por defecto: **servidor nuevo** `205.234.243.145` (srv.devint.cl). **No** deployar a vnd `45.7.229.46` salvo pedido explicito (vnd = origen historico / dump).

- Dir: `/opt/almahue_erp`
- Compose: `docker-compose.prod.yml` + `.env` (**nunca sobrescribir `.env`**)
- URL: `http://205.234.243.145/almahue-erp/`
- SSH: alias `erp-deploy` en `ERP/.deploy/ssh_config` (HostName `205.234.243.145`, Port `4577`, User `deploy`, IdentityFile `almahue_deploy_cvallejos`) · `ERP/scripts/remote.ps1`
- Informe: `docs/qa/resultados/2026-12-29-deploy-devint.md`

```powershell
cd ERP
.\scripts\remote.ps1 -- bash -lc "cd /opt/almahue_erp && docker compose -f docker-compose.prod.yml --env-file .env up -d --build"
```

Bake front: `VITE_BASE_PATH=/almahue-erp/`, `VITE_API_URL=/almahue-erp/api/v1`. Rebuild `web` si cambian.

## Migraciones

Solo `prisma/migrations/`. `RUN_MIGRATE=true` al boot. No dejar DDL en `prisma/sql/`. En prod verificar, antes de demo de ventas/aprobaciones: `20260813230000_stock_ov_ficha` y `20260818180000_comercial_aprobacion_piloto_on` (H14: no asumir).

QA local (`localhost:5433`, schema `erp`): `_prisma_migrations` puede estar **vacía** con objetos ya creados. **Prohibido** `migrate deploy` o `resolve --applied` sobre esa BD sin backup + BD desechable + diff vs las 50 SQL. El usuario `almahue` no tiene `CREATEDB` hasta que un superusuario lo otorgue. No copiar filas desde `public._prisma_migrations` (otro historial). Informe 19/08: `docs/qa/resultados/2026-08-19-prisma-drift-local.md`.

Smoke post-deploy: checklist en `ERP/DEPLOY-PROD-FASE2.md` §5–6. Mínimo: health 200; `GET /grupos-aprobacion` sin token → **401** (404 = imagen vieja); AdminConcepto re-login.

## Seed

`npm run seed` + `seed:aprobaciones-f2` **destruye** config de aprobaciones EMP-1. No en prod con datos reales sin acuerdo.

## Build front

`npx tsc -b` pasa en local. El Dockerfile web sigue con `npx vite build` (bake más corto); no implica deuda de tipos.

## Additional resources

- Comandos y checklist: [reference.md](reference.md)
- `ERP/DEPLOY.md`, `ERP/DEPLOY-PROD-FASE2.md`
