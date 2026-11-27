# Ola C - huecos vigentes (post Ola A)

Fecha: 2026-11-23. Fuente: sala 18/11 `[02:15:05]` notas cobro; 13/11 consumo packing; matriz ola A filas C.

## Prioridad PM

| # | Tema | Estado codigo | Siguiente paso |
|---|------|---------------|----------------|
| G10 / #14 | Notas de cobro | `contabilizarNotaCobro` exige primer eslabon; **no** hay `PENDIENTE_APROBACION` ni bandeja | Migracion enum/campos cadena; `enviarNotaCobro`; bandeja Compras; contabilizar solo post-PIN |
| G18 | Consumo packing | packing.service sin motor Insumos | Cablear aprobar consumo a escala Insumos (bandeja + PIN) |
| G19 | VB reversa | solicitud-reversa paralela | Fuera de `NodoEscalaAprobacion`; paquete aparte |

## Notas de cobro - diseno minimo (antes de migrar)

1. Paridad proforma: `ramaDocumentoId`, `aprobadorId`, `aprobacionCadenaIds`, estado `PENDIENTE_APROBACION`.
2. Fran emite > preview Compras > enviar; visador PIN en bandeja (o accion Contabilizar renombrada a Visar).
3. Post `DEFINITIVA`/`CONTABILIZADA`: asiento + aging (hoy mezclado en un clic desde BORRADOR).

## Consumo packing

Reusar `resolverCadenaOrganigrama` modulo `Insumos`; bandeja insumos ya comparte criterio periodo (G11).

## Pruebas

- P-C19 / P-C20 (multimodulo compras).
- Fase 4 plan organigrama «consumo packing».

**Gate:** completar **Ola B** (P-ORG-ADMIN + PDF por UI) antes de migracion notas cobro en entorno compartido.