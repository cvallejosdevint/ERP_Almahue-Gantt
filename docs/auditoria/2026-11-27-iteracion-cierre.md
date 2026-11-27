# Iteracion cierre auditoria 27/11/2026

Rama: `qa/roles-organigrama-testeados-2026-11`. **Sin deploy** prod.

## SHAs (despues de esta iteracion)

| Repo | Antes | Despues | Mensaje |
|---|---|---|---|
| erp_back | `d321fde` | `b6319e3` | fix(audit): seguridad sync GoSocket, historial y PIN |
| erp_front | `94db039` | `9262aa5` | fix(audit): sync GoSocket UI y accesibilidad modales |
| Monorepo | `6d1e46d` | (pendiente puntero submodulos + docs) | - |

## Antes / despues por tema

### Seguridad (oleada 5 + iteracion)

| ID | Antes | Despues |
|---|---|---|
| C1 monedas tenant | Corregido `d321fde` | Sin cambio |
| W2 historial sin permiso | Cualquier JWT autenticado | `RequireAnyPermission` lectura modulo |
| W4 PIN sin rate limit | Ilimitado | 8 intentos / min por usuario en `verificar-pin-aprobacion` |
| Sync GoSocket fuera de mes | Solo UI readonly compras | API rechaza rango (compras + guias); front envia `periodoYm`; guias bloquea mes sin admin |
| npm audit front | 15 vulns | **0** (`npm audit fix`) |
| npm audit back | 41 vulns | 28 (resto Nest/webpack/xlsx exige `--force` o bump mayor) |

### Producto informe 23/11

| # | Antes | Despues | Prueba |
|---|---|---|---|
| 1 F0 catalogos tenant | Migracion no en script local | `apply-migraciones-pendientes.mjs` incluye `20261127180000_*` **OK** en BD local | DDL OK 27/11 |
| 4 wizard GUIA paso 3 | Playwright no encontraba label | `htmlFor` + `id` en Tipo de traslado | Pendiente Playwright con stack arriba |
| 6 sync mes sesion | Parcial (UI + compras) | Parcial **mejorado**: back + guias + `periodoYm` | Jest `gosocket-sync-period` 4/4 PASS |
| 10 calce fin mes AlmaWeb | Solo `permiteStockNegativo` | **Bloqueo diseno**: calce manual `ENTRADA_PROVEEDOR` (plan integracion #10) | stock-bodega PASS |
| 17-19 wizard guias | Jest PASS; E2E datos | Sin cambio producto; harness estable con seeds | Jest PASS |
| 22 precio simbolico | 1 CLP al elegir ind 1/9 | Sin cambio logica (ya en `PRECIO_SIMBOLICO_GUIA_VENTA_CLP`) | node spec PASS |

### 18/11 #13 NCB multimoneda

| Antes | Despues |
|---|---|
| PARCIAL (solo Jest) | **testeado y listo** a nivel util + aprobacion (`nota-cobro-moneda`, `notas-cobro.aprobacion`) 52 tests PASS en corrida informe |

### Consistencia submodulos

| Item | Accion |
|---|---|
| Sync guias vs compras | Alineado: mismo modal mes + gate API |
| Modales `htmlFor` sync | IDs Desde/Hasta compras y guias |

### Dependencias

| Accion | Resultado |
|---|---|
| `npm audit fix` front | 0 vulnerabilidades |
| `npm audit fix` back | Reduccion parcial; no `--force` (Nest 12 / prisma downgrade) |

## Bloqueos documentados (sin deploy)

| Ref | Motivo |
|---|---|
| 18#25 | Excluido usuario |
| 23#9, #23 | Excluido / fuera alcance |
| 23#16, #24 | Pendiente dato organigrama Fran |
| 23#10 calce cero ALM | No automatico por acuerdo plan integracion; operacion manual libro compras + movimiento |
| npm audit back alto | Bump mayor Nest/cli; branch dedicada recomendada |
| Playwright P-04/P-06/P-17-22 | Requiere API+front local en corrida (no ejecutada en esta iteracion tras commits) |

## Comandos de retest

```powershell
cd ERP/erp_back
node scripts/apply-migraciones-pendientes.mjs
npx jest --runInBand gosocket-sync-period.util.spec.ts monedas.service.spec.ts nota-cobro-moneda.util.spec.ts

cd ERP/erp_front
node --experimental-strip-types --test src/features/comercial/guias-factura.node.spec.ts

# Con stack arriba (:3001, :5174)
cd ERP/qa-e2e
node run-informe-acuerdos-p04-p06.mjs
```

## Archivos clave tocados

- Back: `src/common/gosocket-sync-period.util.ts`, `historial.controller.ts`, `auth.service.ts`, DTOs sync
- Front: `Sincronizar*GoSocketModal.tsx`, `Field` `htmlFor`, `EmitirDocumentoPage.tsx` (tipo traslado id)