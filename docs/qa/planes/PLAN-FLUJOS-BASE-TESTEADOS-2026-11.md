# Plan de flujos base (testeados) - 2026-11

Campana sobre lo **testeado y listo** de la matriz (63 items). Fuera de alcance: #9 #15 #21 #22 #23 #26, SII live, SMTP PIN, cadena OV.

Operadores: `docs/qa/resultados/2026-11-18-usuarios-organigrama.md`. Un gap no detiene la ola siguiente.

## Olas

1. Auth / RBAC / organigrama / E1-E7 cuenta Fran
2. Compras + aprobaciones OC
3. Insumos + contratistas (sin cadena OV)
4. Tesoreria + contabilidad
5. Activo fijo + reportes ER/ESF/mayor

## Runbooks por modulo

### Compras

- Entrada: Luis crea OC; Maria o Fran visan (#41); Elena/Laura segun tope (#42 #55).
- Reglas: solicitante que tambien aprueba envia, no auto-aprueba (#54). Imputacion multiple (#11). Recepcion antes de factura (#68).
- Salida: OC APROBADO; recepcion; libro de compras (sin contabilizar si falta asociacion #34).

### Contratistas

- Entrada: Fran/Diego ingreso diario con rama Contratistas (E5).
- Reglas: proforma DEFINITIVA con write; sin bandeja OV. Reversa PIN de aprobacion (E4), no clave aparte.
- Salida: proforma > traspaso mes; periodo cerrado no se reabre (#16 #31).

### Insumos

- Entrada: Tomas/Luis guia y stock.
- Reglas: stock al confirmar recepcion; consumo packing baja al aprobar; orden aplicacion bodega por linea.
- Salida: stock, receta embalaje en parametrizacion.

### Tesoreria

- Entrada: Ana importa cartola.
- Reglas: asiento banco = cartola; pagos calce sin asiento PAGO. #26 (En QA) no se cierra aqui.
- Salida: CC / aging al contabilizar.

### Contabilidad

- Entrada: Claudia write; Omar solo read (no anula, no carga masiva).
- Reglas: mayor solo CONTABILIZADO (#5); comentario aparte (#6); ER mes vs ESF corte (#8).
- Salida: reportes PDF/Excel.

### Activo fijo

- Entrada: OC tipo AF recepcionada.
- Reglas: sin alta libre; cuentas TAF en parametrizacion (#23 sigue En QA).

## Evidencia

Jest + Playwright + checklist operador. Plantilla: `docs/qa/resultados/PLANTILLA.md`.
Tras runner: `almahue-qa-reviewer`.
