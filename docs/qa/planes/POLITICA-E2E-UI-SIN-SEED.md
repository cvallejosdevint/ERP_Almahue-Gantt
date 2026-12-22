# Politica QA E2E - solo UI, sin seed en corridas

**Vigente desde acuerdo Carlos 2026-12-02.**

## Regla

Las pruebas que validan producto **no** deben preparar datos con `npm run seed:*` ni SQL directo en la BD local entre una corrida y otra.

| Permitido | Prohibido en corridas de prueba |
|---|---|
| Levantar stack (Postgres, API, front, billing-gateway) | `seed:e2e-multicuenta`, `seed:qa-holding` u otros seed como **precondicion** de un test |
| Login por **formulario** en `/login` (Playwright). Auditoria 2026-12-10 no usa `loginAs` | Crear usuarios, roles, nodos de escala, OV u OC via Prisma/seed/API helper para "rellenar" el caso |
| Alta de usuarios, claves, parametros, documentos **desde el front** (Admin, wizards) | `ensureOvConfirmadaE2e` y similares que POSTean documentos fuera del flujo UI |
| DTE reales en sandbox entre **ALMAHUE EXPORT** (`77.032.638-9`) y **ALM SERVICES** (`77.032.639-7`) para cazar errores de emision | DTE/OC inventados solo en BD sin pasar por Emitir y partner |
| Jest del motor (ej. `approval-engine`) sin tocar BD de negocio | Asumir que `e2e.*@almahue.local` existen porque corriste seed |

## Datos de partida

Usar el inventario de **FASE 0** del [plan multicuenta](2026-12-02-e2e-multicuenta.md): empresas holding, operadores con clave conocida del seed historico de entorno (`demo123`, `Admin123!`), o **crear** cuentas nuevas en **Admin > Usuarios** durante el recorrido Playwright.

## Scripts harness

- **Canal cliente:** Playwright (`run-front-cliente-e2e.mjs`, `run-cadena-front-back.mjs`, `ui-flows.mjs`).
- **Smoke API** (`preview-cadena`, health): solo lectura/ preview con sesion ya obtenida por login; no sustituye UI.
- El archivo `prisma/seed-e2e-multicuenta.ts` queda como utilidad **dev puntual**, no como paso del plan QA.

## DTE interempresa

Flujo esperado: OV/FACTURA en UI en EMP-EXPORT, receptor EMP-SERVICES (cliente maestro), emision via **Ventas > Emitir DTE** y billing-gateway sandbox; comprobar folio/partner y libro, no marcar PASS solo por estado en API.