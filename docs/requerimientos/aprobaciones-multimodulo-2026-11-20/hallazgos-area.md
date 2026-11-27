# Hallazgos QA LOCAL - Area del documento (EMP-EXPORT)

**Retest minimo** 2026-11-20 post-DTO `ramaDocumentoId`. IDs: **P-C02, P-C03, P-O01, P-NEG-03**. Tenant ALMAHUE EXPORT SPA (`EMP-EXPORT`). Front `http://localhost:5174`. API `http://localhost:3001/api/v1` health `db=ok`. Playwright plugin, contexto Elena. Password operadores no se copia. PIN no usado. **Modo demo OFF** (`MODO REAL`, `almahue-erp-demo-mode=false`). No `migrate`. No DTE. No pago. No cierre. No commit. No `admin@` emisor. No retest D4/D11/D16 ni PIN Felipe.

Usuario: **Elena Rojas** `erojas@almahuexport.cl`. Wizard `/compras/ordenes/nueva`, tipo **Servicio**, proveedor existente Agricola Los Naranjos Ltda (`76.210.103-3`). Preview API con neto **$200.000**. UI de combo a veces con monto $0 (misma cadena). **No se envio OC** (ningun area explicita de Comex / Admin / Agricola / Packing armo cadena distinta del default).

`admin@` / Clara (`cvidal@almahuexport.cl`) solo para **GET** `ramas-jerarquicas` (IDs). No emitieron.

## Resultado

| ID | Resultado | Evidencia (Elena salvo GET ramas) |
|---|---|---|
| **P-C02** | **FAIL** | Combo **Administracion y Finanzas** (`RAMA-ADM`). Preview 201 cadena **Felipe Castro** (grupo `Compras - packing export`), no Natalia. |
| **P-C03** | **FAIL** (combo) + **STOPPER de dato** (org live) | Combo Elena **no lista Comex**. Org live (Clara/admin GET 200): solo `RAMA-NUEVA-1795192104911` Comex + `RAMA-CTR`. Preview Elena Comex 201 **misma** cadena Felipe que el default. |
| **P-O01** | **FAIL** | Default emisor = Felipe. Admin / Agricola / Packing = Felipe. No conviven CU-COMPRAS-02 vs 03. |
| **P-NEG-03** | **MIXTO** | Combo **no** ofrece Contratistas (filtro `areaOperaModulo`). API `POST preview-cadena` con `RAMA-CTR` **201** cadena Oscar Nunez (grupo `Rama Contratistas y Servicios - Compras`), no 400. |

Folio: **ninguno**. No se invento correlativo.

## Combo UI (Elena, wizard)

`GET /api/v1/ramas-jerarquicas` con Elena: **403** Forbidden. El combo se llena con cache `localStorage['erp.real.ramas-jerarquicas']`.

Opciones visibles (tipo Servicio):

| Label UI | id cache | En combo |
|---|---|---|
| Area del emisor (default) | (vacio, no manda `ramaDocumentoId`) | si |
| Direccion · Direccion General | `RAMA-DIR` | si |
| Area · Agricola / Faena | `RAMA-AGR` | si |
| Area · Packing y Frio | `RAMA-PCK` | si |
| Area · Administracion y Finanzas | `RAMA-ADM` | si |
| Comex | - | **no** |
| Contratistas y Servicios | `RAMA-CTR` (modulos solo CONTRATISTAS) | **no** (filtro) |

## Org live (Clara / admin GET 200, no emision)

Solo 2 ramas en API:

| id | nombre | codigo | modulos |
|---|---|---|---|
| `RAMA-NUEVA-1795192104911` | Comex | COMEX | COMPRAS |
| `RAMA-CTR` | Rama Contratistas y Servicios | CONTRATISTAS | CONTRATISTAS |

IDs de cache `RAMA-ADM` / `RAMA-AGR` / `RAMA-PCK` / `RAMA-DIR` **no** aparecen en el GET live. El preview igual responde 201 y cae a packing / Felipe (no 400, no `Sin regla Compras`).

## Preview API Elena `POST /api/v1/ordenes-compra/preview-cadena`

Request comun: `{ "monto": 200000, "moneda": "CLP", "fecha": "2026-11-20", "tipo": "SERVICIO" }` (+ `ramaDocumentoId` si aplica). Header `x-empresa-id: EMP-EXPORT`. HTTP **201** en todos los casos de esta tabla. No hubo 400 de DTO.

### Default emisor (sin `ramaDocumentoId`)

Request body:

```json
{ "monto": 200000, "moneda": "CLP", "fecha": "2026-11-20", "tipo": "SERVICIO" }
```

Response body (resumen): `status: ok`, `modulo: Compras`, `grupo: { id: GRP-EX-COMPRAS, nombre: Compras - packing export }`, `solicitanteId: U-EX-ELENA`, cadena 1 paso **Felipe Castro** `U-EX-FELIPE` `montoMax: 500000`.

UI default: `Monto $0 · Grupo Compras - packing export` / PASO 1 Felipe Castro. Copy: `La cadena sigue esta area, no la del emisor.`

### Areas explicitas pedidas

| Area | ramaDocumentoId | HTTP | status | grupo | cadena | vs default |
|---|---|---|---|---|---|---|
| Comex (org live, no esta en combo Elena) | `RAMA-NUEVA-1795192104911` | 201 | ok | Compras - packing export | Felipe Castro | igual |
| Admin/Finanzas (combo) | `RAMA-ADM` | 201 | ok | Compras - packing export | Felipe Castro | igual |
| Agricola (combo) | `RAMA-AGR` | 201 | ok | Compras - packing export | Felipe Castro | igual |
| Packing (combo) | `RAMA-PCK` | 201 | ok | Compras - packing export | Felipe Castro | igual |
| Direccion (combo extra) | `RAMA-DIR` | 201 | ok | Compras - packing export | Felipe Castro | igual |
| CTR (API only, combo oculta) | `RAMA-CTR` | 201 | ok | Rama Contratistas y Servicios - Compras | Oscar Nunez | **distinta** |

UI Playwright (combo click, preview con monto 0, mismo 201):

- Admin: POST `{ monto: 0, moneda: CLP, fecha: 2026-11-20, tipo: SERVICIO, ramaDocumentoId: RAMA-ADM }` > 201 Felipe / `GRP-EX-COMPRAS`.
- Agricola: `ramaDocumentoId: RAMA-AGR` > 201 Felipe.
- Packing: `ramaDocumentoId: RAMA-PCK` > 201 Felipe.
- Comex: no hay option.

Body ejemplo Admin (UI):

```json
{
  "status": "ok",
  "modulo": "Compras",
  "monto": 0,
  "grupo": { "id": "GRP-EX-COMPRAS", "nombre": "Compras - packing export" },
  "solicitanteId": "U-EX-ELENA",
  "cadena": [{
    "id": "U-EX-FELIPE",
    "nombre": "Felipe Castro",
    "logica": "SIMPLE",
    "aprobadores": [{ "id": "U-EX-FELIPE", "nombre": "Felipe Castro" }],
    "montoMax": 500000,
    "rango": null
  }],
  "motivos": [],
  "workflowNombre": null
}
```

Body CTR (API $200.000, no enviado): `grupo.id` `cmwnxjqld0000k4tyhh74r29r`, cadena **Oscar Nunez** `U-SV-OSCAR` `montoMax: 2000000` `rango: 3`.

## Por que no hay folio

Criterio del retest: enviar solo si **una** area explicita (Comex / Admin / Agricola / Packing) arma cadena **distinta** del default. Las cuatro dan Felipe = default. CTR distinta no cuenta (negativo, y el combo no la ofrece). No se invento folio.

## Clasificacion para reviewer

| Sintoma | Clasificacion | Prio |
|---|---|---|
| Area explicita Admin/Agricola/Packing/Comex no cambia cadena (sigue packing/Felipe) | **Defecto de motor** (o fallback silencioso si la rama cache no existe en BD) | P1 |
| Elena 403 en `ramas-jerarquicas`; combo de cache vs org live (Comex API, Comex ausente en UI) | **Defecto RBAC/dato** | P1 |
| Org live EMP-EXPORT solo Comex + CTR (sin Admin/Agricola/Packing) | **Entorno / organigrama** | P1 |
| Combo oculta CTR | **PASS prevencion** P-NEG-03 UI | - |
| Preview CTR 201 Oscar (no 400 `assertRamaDocumentoParaModulo`) | **Defecto motor** P-NEG-03 API | P1 |
| Preview 400 DTO de la manana | **Cerrado** en este retest (201) | - |

No PIN. No admin@ en wizard. Login Elena abrio en demo; se dejo **MODO REAL**.
