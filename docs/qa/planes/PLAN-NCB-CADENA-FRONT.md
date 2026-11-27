# Plan — Notas de cobro · cadena Compras (solo frontend)

Fecha: 2026-11-24. Automatización Playwright: `ERP/qa-e2e/run-ncb-cadena-aprobacion.playwright.js` (CLI: `run-ncb-cadena-aprobacion.playwright.mjs`; MCP: `run-ncb-cadena-aprobacion.mcp.playwright.js`).

## Alcance

- Preview de cadena en modal **Nueva nota de gasto directo** (montos en frontera de escala demo).
- Crear borrador, **Enviar a aprobación**, firma con **PIN** (registrado en **Mi Perfil**) y cierre en **CONTABILIZADA**.
- Cuentas del seed demo S1 (`fixtures-aprobaciones-demo.ts`): Luis (GRP-1), Jorge (GRP-2), María, Claudia, Admin.
- **Prohibido:** SQL, Postman directo o inyección de `aprobacionCadena` en BD. Solo UI + sesión.

## Escalones demo GRP-COMPRAS-1 (Luis)

| Tope nodo | Usuario |
|---|---|
| $1.000.000 | María González |
| $2.000.000 | Jorge Sánchez |
| $5.000.000 | Claudia Vargas |
| Cierre OR | Admin Almahue |

## Matriz preview (NCB-P-*)

Montos: 750k, 999 999, 1M, 1,5M, 2M, 2 000 001, 4,5M, 5M, 5,5M, 6,5M.

Cada fila debe mostrar bloque **Cadena de aprobación** sin `sin grupo`, con nombres coherentes al monto.

## Flujos end-to-end (NCB-F01…F04)

| ID | Solicitante | Monto | Cadena esperada (detalle) | Orden de firma |
|---|---|---:|---|---|
| NCB-F01 | Luis | 1 000 000 | María + Admin | María > Admin |
| NCB-F02 | Luis | 2 000 000 | María + Jorge + Admin | María > Jorge > Admin |
| NCB-F03 | Luis | 5 000 000 | María + Jorge + Claudia + Admin | María > Jorge > Claudia > Admin |
| NCB-F04 | Jorge | 2 500 000 | Jorge + Admin (GRP-2) | Jorge > Admin |

## Precondiciones

1. Front `http://localhost:5174` y API `http://localhost:3001` con `db=ok`.
2. **Usuarios en PostgreSQL** (el login **no** usa mock): `cd ERP/erp_back && npm run seed:ncb-cadena-qa` (tenant **EMP-EXPORT**). Correos: `lherrera@`, `mgonzalez@`, `jsanchez@`, `cvargas@almahue.cl`, clave `demo123`.
3. **Modo real** por defecto en el runner (`demo=false` > API + PostgreSQL). Mock solo si `DEMO=1`.
4. PIN **4821** en Mi Perfil para cada aprobador (lo hace el runner).

## Ejecución

```bash
cd ERP/qa-e2e
npm run test:ncb-cadena          # headless · modo real (API+BD)
# Ver Chromium mientras corre (PowerShell):
#   $env:PLAYWRIGHT_HEADED='1'; npm run test:ncb-cadena
# Mock efimero (no persiste en BD):
#   $env:DEMO='1'; npm run test:ncb-cadena
```

**Regla «desde front»:** la matriz **NCB-P-\*** + **NCB-F01…F04** + **AUTH-\*** + **PIN-\*** se ejecuta **solo con Playwright** contra `:5174` (login, Mi Perfil, modales notas, acciones de fila, modal PIN). El único uso de API es **auth/login** real (como en producción). Sin Postman, SQL ni `fetch` de negocio en el runner.

**Cursor / plugin Playwright:** `npm run test:ncb-cadena:bundle-mcp` y luego `browser_run_code_unsafe` → `filename` `C:/Users/c/.playwright-mcp/almahue-ncb-cadena-suite.js`.

Salida: `docs/qa/resultados/YYYY-MM-DD-ncb-cadena-aprobacion-front.md`.

## Extensión automatizada (Playwright)

| ID | Caso |
|---|---|
| NCB-R01 | Rechazo en bandeja Compras (motivo >= 5) → nota **Borrador** |
| NCB-BAND-00 | NCB pendiente visible en `/compras/aprobaciones` |
| NCB-BAND-01 | Detalle bandeja: tipo NCB + timeline/cadena (Jorge u otros) |
| NCB-EMB-01 | Preview cadena en modal **Nota de embarcador** con factura calzada |

## Opcional (manual / futuro)

- **Suplencia:** fecha emisión 2026-08-15 con paso María (delegación demo DEL-1).