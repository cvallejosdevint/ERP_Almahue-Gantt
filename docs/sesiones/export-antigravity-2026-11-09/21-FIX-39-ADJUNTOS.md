# FIX #39 - Stock de guias solo con adjuntos

**Acuerdo cliente 05/11** - Gap funcional #39.

## Problema

`confirmarGuiaInsumoRecibida` movia stock sin validar que la guia tuviera al menos una foto o documento adjunto. El boton Confirmar del front estaba habilitado sin importar si habia fotos.

## Cambios

### Backend (`insumos.service.ts`)

- Se agrego validacion en `confirmarGuiaInsumoRecibida`: si `guia.adjuntos` no es un array con al menos 1 elemento, lanza `BadRequestException` con mensaje claro en espanol antes de tocar stock.
- El campo `adjuntos` es `Json?` en `GuiaInsumoRecibida` (array de objetos con nombre, titulo, mime, size, contenidoBase64).

### Frontend (`GuiasInsumosRecibidasPage.tsx`)

- **Tabla de acciones**: boton Confirmar deshabilitado si `r.adjuntos === 0`. El label cambia a "Suba una foto antes de confirmar".
- **Modal detalle**: boton "Confirmar stock" deshabilitado si no hay adjuntos; se muestra hint muted "Suba una foto antes de confirmar".

### Tests

No existe `insumos.service.spec.ts` en el repo. La validacion queda cubierta por la guarda backend (400) y el disable del front.

## Archivos tocados

| Archivo | Linea aprox. |
|---|---|
| `ERP/erp_back/src/modules/insumos/insumos.service.ts` | ~1573 |
| `ERP/erp_front/src/features/insumos/GuiasInsumosRecibidasPage.tsx` | ~1148, ~1964 |
