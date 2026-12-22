# Plan operativo de auditoria integral - 2026-12-10

**Entorno:** local sandbox. Front `http://localhost:5174`. API `http://localhost:3001/api/v1`. billing-gateway `:3040`, `BILLING_STUB_INLINE=false`.

**Empresas:** EMP-EXPORT `77.032.638-9`, EMP-SERVICES `77.032.639-7`.

**Harness:** `ERP/qa-e2e/e2e-multicuenta/run-e2e-sistema-ui.mjs` y `run-auditoria-integral.mjs`.

**Inventario:** [`../inventario/2026-12-10-front-back-interacciones.md`](../inventario/2026-12-10-front-back-interacciones.md). Defectos: [`../inventario/2026-12-10-catalogo-defectos-chats.md`](../inventario/2026-12-10-catalogo-defectos-chats.md).

No migrate deploy a ciegas. No JWT en informes. Viewport 1536x960 minimo (pagina completa). Transcripciones solo si hay duda de regla (Agustin / MJ / Lupe / Mario).

## Canal obligatorio (actualizado 10/12)

Toda oleada se ejecuta **como operador en el navegador**:

1. Login por **formulario** `/login` (`uiLoginForm`). Prohibido `loginAs` / inyectar JWT como via principal.
2. Clicks en menu, Libro, Emitir, Guias, Anulación, PDF/XML/sync.
3. La API **no sustituye** el flujo. Solo se lee el XML/PDF **despues** de que el click de UI disparo el GET (mismo request del front).
4. Elegir folio con saldo (lectura) no autoriza `POST /dte/emit` ni `POST /documentos` desde el harness.
5. Reemitir un tipo que ya existe en Libro: **no**. Validar en UI (ficha, PDF, XML, sync). CAF solo si el tipo no aparece en pantalla y el caso lo exige; si el partner niega CAF: SKIP-CAF.

## Oleadas

| Id | Que | Script / fase |
|----|-----|----------------|
| O0 | Health, login formulario, periodo, demo off | `ENV-HEALTH`, fase `smoke` |
| O1 | Humo todas las rutas + crash visual | fase `cobertura` |
| O2 | Periodo / datepickers / filtros | fase `periodo` |
| O3 | Dual tenant (cambio de empresa en topbar) | fase `dual` |
| O4 | Flujos modulo UI | ventas, compras, insumos, contratistas, tesoreria, contabilidad |
| O5 | Matriz DTE en Libro/Emitir/Guias + NC/ND UI | fase `dte` |
| O6 | Negativos y regresion catalogo | fase `malos` (`E2E_NEGATIVOS=1`) |

Orquestador:

```text
node ERP/qa-e2e/e2e-multicuenta/run-auditoria-integral.mjs
# o
node ERP/qa-e2e/e2e-multicuenta/run-e2e-sistema-ui.mjs --only=cobertura,periodo,dual,dte
```

## Oraculos transversales

- Ruta: HTTP 200, sin "Something went wrong", hay shell (menu + contenido).
- Filtro fecha: valor inicial = mes/año del periodo de sesion (`PERIODO` / selector).
- Filtro select: opciones subset de valores de la tabla cargada.
- Estados: badge de cada enum visible o filtrable.
- Accion UI: el click dispara el metodo esperado; 400/403 en banner/modal, no pantalla blanca.
- Tenant: documento EXPORT no aparece en listado SERVICES (tras cambio de empresa en UI).
- DTE: tras click XML, `TipoDTE` igual al pedido; tras click PDF, magia `%PDF`; `RUTEmisor` del tenant.
- CAF_AGOTADO / REJECTED rango: SKIP producto, evidenciar banner, **reintentar el mismo tipo en el otro RUT**.
- PENDING sandbox: no FAIL. 404 artefactos: refresh UI, no reemitir.
- ALM Services + 110/111/112: negativo esperado (PASS si la UI bloquea).

## Matriz DTE (O5) - solo UI

| Caso | Tipo | Empresa primero | Donde se prueba | XML |
|------|------|-----------------|-----------------|-----|
| DTE-33 | 33 | EXPORT luego SERVICES | Libro ventas: fila, PDF, XML, sync | TipoDTE=33 |
| DTE-34 | 34 | EXPORT | Libro | TipoDTE=34, IVA=0 |
| DTE-52 | 52 | EXPORT | Libro de guias | TipoDTE=52 |
| DTE-56 | 56 | sobre 33 | Libro NC/ND | TipoDTE=56, CodRef |
| DTE-61 | 61 | sobre 33 | Libro Anulación o fila NC | TipoDTE=61, CodRef |
| DTE-110 | 110 | EXPORT; SERVICES negativo | Libro | export |
| DTE-111 | 111 | EXPORT | Libro | TipoDTE=111 |
| DTE-112 | 112 | EXPORT | Libro | TipoDTE=112 |
| DTE-ANULA-UI | 61 CodRef 1 | EXPORT | Libro > Anulación (si hay saldo 100%) | CodRef=1 |
| DTE-EMITIR-TIPOS | - | EXPORT | `/comercial/emitir` | Factura, NC, ND, Guia visibles |

## Casos caja negra (positivos / negativos)

| ID | Positivo | Negativo |
|----|----------|----------|
| AUTH | login formulario admin | credenciales invalidas en pantalla |
| TEN | listado de su empresa (topbar) | cruzar tenant en Libro |
| PER | alta en mes abierto sesion | fecha otro mes (aviso en UI) |
| OC | PIN N1 tope; N2 sobre tope | rechazo con motivo; sin bandeja OV |
| OV | confirmar stock en wizard | D16 bajo costo nacional |
| DTE | tipo pedido = XML tras click | NC sin referencia: banner; anular ERP de DTE emitido: 400 o accion oculta |
| CTR | proforma definitiva | PIN cadena OC no aplica |
| TES | pago calce | no asiento PAGO:id |

## Clasificacion de veredicto

| Resultado | Uso |
|-----------|-----|
| PASS | oraculo cumplido en UI |
| FAIL | producto o XML distinto al tipo |
| SKIP-CAF | partner rango/CAF; failover documentado |
| BLOCKED | stack caido / sin periodo abierto / login formulario no monta |
| DEUDA | catalogo no-reabrir o BIL-007 |

Evidencia: `docs/qa/resultados/2026-12-10-auditoria/`.
