# Reporte Fase 2.1-2.4 motor / UI / envio

Fecha: 2026-11-20. Sin commit. Sin DTE. Sin SQL de organigrama.

## Archivos

- Migracion `ERP/erp_back/prisma/migrations/20261120140000_tope_modulo_rama_documento/`
- `tope-por-modulo.util.ts` + spec
- `organigrama-sync.ts` (tope por modulo; suplente en el mismo nodo)
- `approval-engine.ts` + spec Comex (dentro de tope / sobre tope / conta emite Comex)
- `cadena-organigrama.ts` (`ramaIdDocumento`)
- OC/proforma: `ramaDocumentoId`, destinatario primer eslabon, una fila OR
- UI: arbol simple = nombre de cargo; topes por modulo en eslabon; ficha usuario muestra matriz; wizard OC area + Enviar a

## Como probar en UI (Administrador operativo, no admin@)

1. Admin > Organigrama: vista Esquema de Ramas. Guardar cargo con tope Insumos distinto de Contratistas.
2. Usuarios: cargo + topes solo lectura por modulo.
3. Compras > OC: Area del documento = Comex aunque el emisor sea conta. Enviar a = default jefe o suplente.
4. Bandeja: una fila pendiente por paso (no triple OR).

## Errores vistos

- Unico ROL-1 local sigue siendo admin@: Fase 3 debe crear Administrador operativo desde Usuarios (bootstrap puntual de cuenta raiz solo para ese alta).
- Topes en PDF: pendiente de dato MJ.
