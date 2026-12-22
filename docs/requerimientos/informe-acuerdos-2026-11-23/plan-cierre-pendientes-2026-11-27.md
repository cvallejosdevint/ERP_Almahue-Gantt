# Plan cierre pendientes 18/11 + 23/11 (27/11/2026)

**Supersedido como backlog vivo el 22/12/2026.** Usar [`../pendientes-cliente-2026-12-22.md`](../pendientes-cliente-2026-12-22.md). Este archivo queda como historial 27/11.

Reanudacion tras corte por limite de modelo. Transcript subagente `2dd9f723` sin trabajo previo (solo error).

## Exclusiones (usuario)

| Informe | # | Motivo |
|---|---|---|
| 18/11 | 25 | Stock exportadora: pendiente Agustin |
| 23/11 | 9 | Escalas OC insumos: dato organigrama |
| 23/11 | 23 | AlmaWeb ventas desde insumos: fuera de alcance |

## Alcance (13 items)

| Ref | Tema | Orden | Dependencias |
|---|---|---|---|
| 23#2,#4,#5,#17-19,#22 | Guias / wizard factura | 1 | Seeds `GD-INFORME-*`, mes 2026-10 |
| 23#10 | Stock negativo + calce | 2 | Seed `BOD-NEG-INF`, factura ALM manual (sin auto) |
| 23#1 | F0 traspaso + catalogos tenant | 3 | Migracion `20261127180000_*` sin migrate deploy a ciegas |
| 18#13 | NCB TC multimoneda / IVA CLP | 4 | Jest `nota-cobro-moneda.util` + aprobacion |
| 23#6 | Sync GoSocket mes sesion | 5 | Playwright modal P-06 |
| 23#16 | Maestros reales | 6 | Solo checklist / harness si faltan archivos |
| 23#24 | Emisor OC sin bandeja | 6 | Harness `seed-organigrama-prod-real` + usuario prod |

## Mes QA canon

**2026-10** (octubre). Login admin `admin@almahue.local` / EMP-EXPORT. P-10: `bmolina@almservices.cl` / EMP-SERVICES.

## Comandos (orden)

```powershell
cd ERP/erp_back
node scripts/seed-informe-guias-export.mjs
node scripts/seed-informe-p10-p24.mjs
node scripts/apply-migraciones-pendientes.mjs   # DDL idempotente local

npx jest --runInBand --testPathPattern="guias-factura|guia-constituye|canonical-builder|libro-compras-sync|nota-cobro-moneda|notas-cobro.aprobacion|stock-bodega|admin.service.spec" --testNamePattern="traspasar|"

cd ERP/erp_front
node --experimental-strip-types --test src/features/comercial/guias-factura.node.spec.ts src/features/comercial/guia-constituye-venta.node.spec.ts

cd ERP/qa-e2e
node run-informe-acuerdos-p04-p06.mjs
node run-informe-p17-p22.mjs
node run-informe-p10-p24.mjs
node run-informe-p01-traspaso.mjs
```

## Criterio listo

- **testeado y listo**: Jest + Playwright PASS sin BLOQUEO de dato.
- **En QA**: parcial documentado con evidencia y retest claro.
- **Pendiente de dato**: #16 / #24 sin archivos Fran; codigo listo.

## Entregables

- Este plan
- `matriz-cumplimiento-local.md`
- `resultados-pruebas.md`
- Tabla cierre en respuesta al usuario (sin commit salvo todo verde parcial acordado)