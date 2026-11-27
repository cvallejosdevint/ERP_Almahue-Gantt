# Notas de implementacion sala 18/11

Codeado para revision personal. No se emitio DTE ni se cerro el mes.

## Ola 1 (listo para recorrer)

- #1 Periodo por usuario + al logout se vuelve a preguntar.
- #2 Parametrizacion > Contratista solo con `contratistas:catalogs` o admin.
- #3 Ingreso diario sin 400 de catalogo vacio y sin anio 2026 suelto.
- #4 Segundo alta: selects vacios (no el primer maestro).
- #5 Bandeja contratistas: lo reciente arriba.
- #6 Auditoria/bandeja: rotulo Modificada (solicitud de reversa #16 se conserva).
- #7 PDF y trazabilidad con antes/despues.
- #8 `?id=` abre la proforma aunque el mes de sesion sea otro.
- #9 Badge Modificada en la lista.
- #10 Bandeja OC: pendientes siempre visibles (sin Todos). Deep link `?open=` activa Todos si el folio es de otro mes.
- #11 Aviso al enviar OC fuera del mes de sesion.
- #22 Detalle de aprobacion: cuenta, centro de costo, elemento de costo.
- #24 Idle 20 min y cierre al no quedar pestanas (flag local).

## Ola 2 (pantalla; cadena de aprobacion pendiente)

- Gasto directo: Proveedor, Glosa, sin descripcion gemela, sin cantidad.
- Gasto directo #13: moneda y TC por linea; TC BC informativo; IVA opcional en CLP; contabilizar con CLP + paralelo USD/CNY al TC del documento.
- Embarcador: linea fija Debe proveedores / Haber embarcador.
- #14 CU-19: BORRADOR > enviar aprobacion (cadena Compras) > visar con PIN > asiento automatico. POST contabilizar desde borrador bloqueado. Bandeja Compras (`/compras/aprobaciones`) mezcla OC COMPRAS + notas NCB-BANDEJA; Insumos sigue aparte.

## Organigrama MJ 18/11 (Fase 2 codigo; Fase 3 datos pendiente)

- Tope por modulo, area del documento, una fila OR, selector destinatario. Ver `docs/requerimientos/organigrama-escalas-2026-11-18/`.

## Ola 4 (listo para recorrer)

- Indicador Exportacion + bloque COMEX visibles en el paso 1 si se elige exportacion.

## Ola 3 y Ola 5 (no sprint de schema en esta tanda)

- Reapertura de modulo (solicitud + VB + actualizar asiento) toca Prisma. El #16 de linea sigue.
- Subcuentas: Carlos se reservo la pantalla. No hay entidad nueva.
