# Validacion GoSocket: guias recibidas (27/11/2026)

Ambiente: billing-gateway activo (`BILLING_STUB_INLINE=false`), sandbox GoSocket.

## Mes de trabajo QA informe

| Mes | EMP-SERVICES (recibe insumos) | EMP-EXPORT (libro Ventas) |
|---|---|---|
| 2026-08 | 0 DTE 52 nuevos | sin sync (antes del fix 403) |
| 2026-10 | **2 creadas** (folios 54, 56 en corrida previa) | **10 actualizadas** + **15 recibidas** en inbox (`51`–`60`, `0000063`–`0000067`) |
| 2026-11 | **1 creada** | no corrido en esta nota |

**Periodo recomendado para Playwright y P-02–P-19:** **2026-10** (octubre abierto).

## Endpoints

| Accion | Ruta | Notas |
|---|---|---|
| Listar recibidas (Ventas) | `GET /api/v1/guias-despacho-recibidas` | Ya **no** exige `recibeInsumosConGuia` (solo lectura). |
| Sync libro Ventas | `POST /api/v1/libro-guias-despacho/sincronizar-gosocket` | `comercial:write`; sin flag insumos. Body `{ desde, hasta }`. |
| Sync insumos / bodega | `POST /api/v1/guias-despacho-recibidas/sincronizar` | Sigue exigiendo `recibeInsumosConGuia` (ALM). |

UI: Ventas > Libro de guias > pestana Recibidas > **Traer de GoSocket** (mes de sesion).

## Emitidas locales (sin nuevo DTE)

Script: `ERP/erp_back/scripts/seed-informe-guias-export.mjs` (mes `2026-10`).

| Folio | Ind traslado | Uso prueba |
|---|---|---|
| GD-INFORME-NV-01 | 6 | P-04 gate Facturar off |
| GD-INFORME-V-01 | 1 | P-02 / P-17 wizard `origen=guia` |
| GD-INFORME-ACEPT-01 | 6 + `billingStatus=ACCEPTED` | P-05 anular (sin editar) |

## Comandos utiles

```powershell
# Sync recibidas EXPORT octubre
$h = @{ Authorization = "Bearer <jwt>"; "X-Empresa-Id" = "EMP-EXPORT" }
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/libro-guias-despacho/sincronizar-gosocket" `
  -Method POST -Headers $h -ContentType "application/json" `
  -Body '{"desde":"2026-10-01","hasta":"2026-10-31"}'

# Seed emitidas QA
cd ERP/erp_back
node scripts/seed-informe-guias-export.mjs
```