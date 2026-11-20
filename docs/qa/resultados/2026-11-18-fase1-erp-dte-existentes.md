# Fase 1 - ERP y DTE existentes (2026-11-18)

**Entorno:** local front 5174, API 3001, billing-gateway 3040 sandbox. `BILLING_STUB_INLINE=false`.
**Seed:** `reset:superadmin` + `seed:qa-holding` (EMP-EXPORT / EMP-SERVICES). Procesos con operadores, no admin.
**Periodo de trabajo:** `2026-11` lo abre Clara (EXPORT) y Patricio (SERVICES) en Contabilidad > Periodos. El seed solo deja `2026-08`.
**Reunion 17/11:** sin audio en `docs/reuniones/medios`. DTE de ayer citados de `PLAN-PRUEBAS-GOSOCKET-EMISION-2026-10-06.md` (110 folios 74-76 ACE). Tras el reset esos GID **no** estan en Libro local; viven en GoSocket.

| ID | Resultado | Usuario | Evidencia |
|---|---|---|---|
| PREP-login-admin | PASS | admin | http://localhost:5174/ |
| PREP-usuario-ui | BLOCKED | admin | locator.click: Timeout 20000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /Nuevo usuario/i })
    - locator resolved to <button class="inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/30 bg-[var(--color-accent)] text-white shadow-sm hover:bg-[var(--color-accent-2)] h-10 px-5 text-sm rounded-full">…</button>
  - a |
| PREP-usd | PASS | admin | intento alta USD |
| F1-periodos-seed | PASS | admin | Admin solo lista; el periodo de trabajo lo abre Clara. |
| SESSION | BLOCKED | cvidal | locator.fill: Timeout 20000ms exceeded.
Call log:
  - waiting for getByLabel(/Código \(aaaa-mm\)/Código/i).first()
 |
| SESSION | BLOCKED | phenriquez | locator.fill: Timeout 20000ms exceeded.
Call log:
  - waiting for getByLabel(/Código \(aaaa-mm\)/Código/i).first()
 |
| F1-rbac-bodega-oc | PASS | hsaez | http://localhost:5174/ |
| SESSION | BLOCKED | erojas | locator.click: Timeout 20000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /Guardar/Enviar a aprobación/i }).last()
    - locator resolved to <button disabled type="button" class="inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/30 bg-[var(--color-accent)] text-white shadow-sm hover:bg-[var(--color-accent-2)] h-10 |
| F1-oc-bandeja | BLOCKED | fcastro | ALMAHUE ERP
Panel operativo
Parametrización
!
Monedas
Unidades de medida
Familias y subfamilias
Temporadas
Bancos
Centros de costo
Elementos de costo
Áreas de n |
| F1-ctr-ingreso | PASS | pmendez | http://localhost:5174/contratistas/ingreso-diario |
| F1-insumos-maestro | BLOCKED | hsaez | http://localhost:5174/insumos/maestro |
| F1-insumos-stock | BLOCKED | hsaez | Cargando sesión… |
| F1-mayor | BLOCKED | cvidal | http://localhost:5174/contabilidad/mayor |
| F1-er | BLOCKED | cvidal | http://localhost:5174/contabilidad/estado-resultados |
| F1-libro-ventas-existentes | BLOCKED | cvidal | Tras reset no hay DTE ERP; GoSocket 17/11 vive en portal. Cargando sesión… |
| F1-cartola | BLOCKED | isoto | http://localhost:5174/tesoreria/cartola |
| SESSION | BLOCKED | vdiaz | locator.click: Timeout 20000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /^Guardar$/ })
    - locator resolved to <button disabled type="button" class="inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/30 bg-[var(--color-accent)] text-white shadow-sm hover:bg-[var(--color-accent-2)] h-10 px-5 text-sm rounded-full |

## Conteos

PASS 5 / FAIL 0 / BLOCKED 12
