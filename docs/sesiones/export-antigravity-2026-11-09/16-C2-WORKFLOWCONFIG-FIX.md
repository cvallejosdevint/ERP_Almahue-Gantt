# C2 cerrado · [Quitar fallback workflowConfig](61aab277-cf74-4ff0-aabf-fb0b85065262)

`workflowConfig` ya no participa en resolucion de cadena (simular / previewCadena OC).

## Cambios

- `admin.service.ts`: `simularAprobacion` > `resolveGrupoSolicitante`; sin grupo > 400. `resolveAprobadorForMonto` `@deprecated`.
- `compras.service.ts`: `computeCadenaAprobacion` usa `poolFromNodosEscalas` (sin `workflowConfig.findMany`).
- Specs compras/parcial actualizados a mocks grupo+nodo.

## Legacy que queda (fuera de cadena)

CRUD `workflows-admin`, `pin-aprobacion` pool, seeds/scripts.

## Verificacion PM

- `workflowConfig` en `compras.service.ts` cadena: ausente en path de compute.
- CRUD admin workflows sigue (esperado hasta higiene UI).
- Jest `-t previewCadena`: ejecutar en oleada QA local.
