# Postman: collection local (no cloud)

Fecha 30/12/2026. MCP `plugin-postman-postman`: `getAuthenticatedUser` / `searchPostmanElements` / `getWorkspaces` = **401** (API key invalida o vencida). `mcp_auth` no disponible para este subagente. No hay export de runs cloud.

Fuente local: `billing-gateway/postman/Almahue-DTE.postman_collection.json` + environment example (sin claves). Environment `.local` gitignored: no se copia.

## Coleccion

- Nombre: `Almahue DTE - emisiones entre sociedades (sandbox)`
- Base: `{{gosocket_base}}` = developers-sbx
- Auth: `Authorization: Basic {{gosocket_basic}}` (no se exporta)

## Requests relevantes (copia, sin body con secretos)

| Carpeta | Request | Metodo | URL |
|---|---|---|---|
| 1. GoSocket sandbox | ALM SERVICES > ALMAHUE EXPORT | POST | `/api/v1/Document/SendDocumentToAuthority` |
| 1 | ALMAHUE EXPORT > ALM SERVICES | POST | igual |
| 1 | GetDocument (tras emitir) | POST | `/api/v1/Document/GetDocument` |
| 1 | Download PDF/XML (si existe en env) | GET | `/api/v1/Document/DownloadDocumentPdf` |
| 3. Escala Pablo | A1. SendDocument ALM>Export CON Observaciones | POST | SendDocumentToAuthority |
| 3 | A2. GetDocument (folio oficial) | POST | GetDocument |
| 3 | A3. DownloadDocumentXml | GET | Download XML |
| 2. billing-gateway | ALM > Export CON Observaciones (glosas) | POST | `{{gateway_base}}/v1/emissions` |

A1 inyecta `ExtraInfoDoc name='Observaciones'` (placeholder). El chat 01/12 pidio **personalizado** `campoString name='Observaciones'`. Las emisiones 119 y 147 usan ese personalizado, no ExtraInfoTransporte.

Payload Send (campos, sin FileContent ni BillerId):

```json
{
  "Async": true,
  "Mapping": "11111111-1111-1111-1111-111111111111",
  "Sign": true,
  "DefaultCertificate": false,
  "IgnoreDownWorkload": false,
  "ValidateNumber": false
}
```

## Folios 118-124 y 147-151

No hay saved responses por folio en la collection. Los GID/PDF viven en `docs/sesiones/` (este paquete + dte-obs-pago + dte-obs-export + dte-obs-reinterp). No se reemitio CAF.
