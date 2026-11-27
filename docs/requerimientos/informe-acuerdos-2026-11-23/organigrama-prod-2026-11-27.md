# Organigrama prod EMP-1 (27/11/2026)

## Diagnostico

En produccion (`45.7.229.46`, tenant **EMP-1**) el resumen mostraba contadores (areas / eslabones) pero el canvas quedaba vacio en **Direccion General** con el texto «Area sin eslabones configurados aun». La API tenia datos; el fallo era doble:

1. **Estructura incompleta:** solo 5 ramas / 13 cargos del script reducido [`sync-organigrama-estructura-sin-titulares.mjs`](../../../ERP/scripts/sync-organigrama-estructura-sin-titulares.mjs) (nombres `ADMINISTRACION`, `AGRICOLA`, `PACKING`), no el arbol de referencia localhost (**EMP-EXPORT**: 13 areas, 25 eslabones activos, subareas GAF/COMEX/Abastecimiento, etc.).
2. **UI sin titulares (corregido en front):** `cargosPorRamaVista` en `EsquemaRamasAprobacion.tsx` omitia eslabones sin `usuariosAsignados`, por eso con `miembroIds: []` el arbol no pintaba nada aunque la API respondiera bien.

Canon exportado desde local: [`ERP/scripts/organigrama-canon-export.json`](../../../ERP/scripts/organigrama-canon-export.json) (`export-organigrama-api.mjs` sobre `EMP-EXPORT`).

## Antes / despues (API EMP-1)

| Metrica | Antes | Despues import |
|---------|-------|----------------|
| Ramas activas | 5 (`DIRECCION`, `ADMINISTRACION`, `AGRICOLA`, `PACKING`, `CONTRATISTAS`) | 13 (`DIRECCION`, `GAF`, `COMERCIAL`, `ABASTECIMIENTO`, `COMEX`, subareas GAF, `PROD-AGR`, `INDUSTRIAL`, `CONTRATISTAS`, `COMPRAS`, ...) |
| Cargos activos | 13 (codigos `ADM-*`, `AGR-*`, `PCK-*`, `CTR-*`, `GG-01`) | 25 (mismos codigos que localhost: `GAF-GER`, `GER_COMERCIAL`, `JEF-INS`, `EXPORT-MGR`, etc.) |
| Titulares | 0 | 12 asignados 27/11 tarde (resto vacio si no hay cuenta en prod) |

Ramas desactivadas (no borradas): `ADMINISTRACION`, `AGRICOLA`, `PACKING`. Cargos legacy desactivados: `ADM-GER`, `AGR-GER`, `PCK-GER`, `CTR-GER`, y resto del set de 13 anteriores.

Jerarquia padre/hijo y `padreRamaId` / `padreCargoId` alineados al canon JSON. `POST ramas-jerarquicas/sync-escalas` ejecutado OK.

## Scripts

| Accion | Comando |
|--------|---------|
| Export canon desde local | `SOURCE_EMPRESA=EMP-EXPORT node ERP/scripts/export-organigrama-api.mjs` |
| Import a prod (idempotente) | `BASE=http://45.7.229.46/almahue-erp/api/v1 EMPRESA_ID=EMP-1 EMAIL=admin@almahue.local PASS=Admin123! node ERP/scripts/sync-organigrama-import-canon.mjs` |
| Titulares (match email local/prod) | `SOURCE_BASE=http://127.0.0.1:3001/api/v1 SOURCE_EMPRESA=EMP-EXPORT BASE=http://45.7.229.46/almahue-erp/api/v1 EMPRESA_ID=EMP-1 node ERP/scripts/sync-organigrama-assign-titulares.mjs` |
| Simulacion | agregar `DRY_RUN=1` |
| Script reducido anterior (solo 5 ramas) | `node ERP/scripts/sync-organigrama-estructura-sin-titulares.mjs` |

## UI y deploy

- **Datos prod:** aplicados el 27/11/2026 con `sync-organigrama-import-canon.mjs`.
- **Canvas con titulares vacios:** requiere desplegar `erp_front` con el fix en `EsquemaRamasAprobacion.tsx` (mostrar eslabones aunque `usuariosAsignados` este vacio). Rebuild imagen `web` en el host (`almahue-deploy`).

**UI prod:** [http://45.7.229.46/almahue-erp/admin/organigrama](http://45.7.229.46/almahue-erp/admin/organigrama) (login admin, empresa ALMAHUE EXPORT).