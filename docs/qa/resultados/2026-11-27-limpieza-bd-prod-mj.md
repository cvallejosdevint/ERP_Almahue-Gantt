# Limpieza BD produccion - MJ (27/11/2026)

## Pedido cliente

WhatsApp Maria Jesus (27/11/2026):

- **No borrar:** centros de costo, elementos, cuentas contables (parametrizacion contable).
- **Si borrar:** movimientos transaccionales (OC, OV/DTE, asientos, cartolas, pagos, stock movimientos, libros, etc.).
- **Abrir** meses cerrados en `PeriodoContable`.

## Alcance tecnico

Script: `ERP/erp_back/scripts/purge-transaccional-prod.sql`

- Tenants: `EMP-1`, `EMP-2` (tabla temporal `purge_empresas`).
- `DELETE ... WHERE empresaId IN (...)` en tablas operativas.
- **No toca:** `Usuario`, organigrama (`RamaJerarquica`, `CargoJerarquico`), grupos/escalas, `CuentaContable`, `CentroCosto`, `ElementoCosto`, maestros cliente/proveedor/insumo.
- `UPDATE PeriodoContable` estado `CERRADO` > `ABIERTO` por tenant.
- Stock: `StockInsumoBodega.cantidad = 1000` por tenant (maestro intacto).

## Procedimiento en 45.7.229.46

```powershell
cd E:\source\repos\Almahue\ERP

# 1) Backup
.\scripts\remote.ps1 -- bash -lc "docker exec almahue_erp_postgres pg_dump -U erp -d erp -n erp -Fc -f /tmp/erp-backup-pre-limpieza-mj-2026-11-27.dump"

# 2) Subir SQL
scp -F .deploy/ssh_config erp_back/scripts/purge-transaccional-prod.sql erp-deploy:/tmp/

# 3) Ejecutar
.\scripts\remote.ps1 -- bash -lc "docker exec -i almahue_erp_postgres psql -U erp -d erp -v ON_ERROR_STOP=1 < /tmp/purge-transaccional-prod.sql"

# 4) Verificacion
.\scripts\remote.ps1 -- bash -lc "docker exec almahue_erp_postgres psql -U erp -d erp -c \"
SELECT 'Asiento' AS tabla, COUNT(*) FROM erp.\\\"Asiento\\\" WHERE \\\"empresaId\\\" IN ('EMP-1','EMP-2')
UNION ALL SELECT 'OrdenCompra', COUNT(*) FROM erp.\\\"OrdenCompra\\\" WHERE \\\"empresaId\\\" IN ('EMP-1','EMP-2')
UNION ALL SELECT 'DocumentoComercial', COUNT(*) FROM erp.\\\"DocumentoComercial\\\" WHERE \\\"empresaId\\\" IN ('EMP-1','EMP-2')
UNION ALL SELECT 'CuentaContable', COUNT(*) FROM erp.\\\"CuentaContable\\\" WHERE \\\"empresaId\\\" IN ('EMP-1','EMP-2')
UNION ALL SELECT 'CentroCosto', COUNT(*) FROM erp.\\\"CentroCosto\\\" WHERE \\\"empresaId\\\" IN ('EMP-1','EMP-2')
UNION ALL SELECT 'ElementoCosto', COUNT(*) FROM erp.\\\"ElementoCosto\\\" WHERE \\\"empresaId\\\" IN ('EMP-1','EMP-2')
UNION ALL SELECT 'PeriodoCERRADO', COUNT(*) FROM erp.\\\"PeriodoContable\\\" WHERE \\\"empresaId\\\" IN ('EMP-1','EMP-2') AND estado = 'CERRADO';
\""
```

## Resultado ejecucion

Ejecutado **27/11/2026** en `45.7.229.46` (contenedor `almahue_erp_postgres`).

| Tabla | Conteo post-purge |
|-------|-------------------|
| Asiento | 0 |
| OrdenCompra | 0 |
| DocumentoComercial | 0 |
| MovimientoBodega | 0 |
| CuentaContable | 792 |
| CentroCosto | 98 |
| ElementoCosto | 262 |
| PeriodoCERRADO | 0 |

- Periodos reabiertos: **3** filas (`UPDATE` CERRADO > ABIERTO).
- Stock reset: **7** filas `StockInsumoBodega` a cantidad 1000 (EMP-1/EMP-2).
- Backup: `/tmp/erp-backup-pre-limpieza-mj-2026-11-27.dump` (~613 KB dentro del contenedor postgres).

Conservado sin cambios: **17** usuarios, **16** ramas organigrama EMP-1, **37** cargos, **28** grupos aprobacion EMP-1.

## Commits

- Repo padre: scripts organigrama + canon sin `SUP-BOD`.
- `erp_back`: purge extendido con filtro `empresaId` y reapertura de periodos.