# Contraste informes 18/11 vs 23/11 (sin duplicar reunion a reunion)

Fecha revision: 24/11/2026.

| Documento | Alcance | ID Drive |
|---|---|---|
| Sala 18/11 | Contratistas, cierre, COMEX, notas de cobro, organigrama #1-#44 | `1LBjDRTvkXwgnxruf6GWaDGsvX2aaNVGjMOC57fy6qOs` |
| Sala 23/11 | Insumos, guias interempresa, activo fijo, reporteria #1-#24 | `1sxuFUMKhksyvdE6wHgWlbWOI6_wRAs6IFbzBEcbV7ic` |

## Resultado

- **Ninguna fila del 23/11 copia texto literal** de una fila del 18/11 (comparacion Jaccard + tabla MD 44 filas).
- **Los 38 puntos** del informe 23/11 (guias, maestro, bodega AlmaWeb, activo fijo, match OC-factura, etc.) **no aparecen** en el informe 18/11: son acuerdos nuevos de esa tarde.
- **6 cruces semanticos** (mismo tema, otra sala). Deben leerse como **continuidad o delta**, no como segundo acuerdo independiente:

| 23/11 # | 18/11 # | Tipo |
|---|---|---|
| 6 | 40 | Relacionado: sincronizar libros al mes vs periodo en bandejas |
| 7 | 1, 11 | Amplia: periodo al login + fechas OV/DTE en sesion |
| 12 | 14 | Delta: gate aprobacion notas de cobro ya en 18/11; 23/11 agrega PIN y UX modal |
| 14 | 21 | Amplia: OV export / COMEX; 23/11 agrega stock, bultos, bug tipo DTE |
| 16 | 28-38 | Ejecucion: carga usuarios y maestros tras organigrama acordado 18/11 |
| 24 | 34 | Caso vivo: emision OC sin grupo aprobacion Compras (modulos separados) |

## Duplicados internos 23/11

- Matriz #2-#5, #17-#20, #8/#21: **desglose del mismo bloque guias/maestro**, no repiten filas enteras entre si (similitud textual &lt; 40%).
- Informe 23/11 etiqueta continuidades en titulo (#7, #12, #14, #16, #24) para auditoria.

## Fuera de alcance de este chequeo

- Informe **unificado** 69 acuerdos (otro documento historico).
- Paquetes `ajustes-sala-2026-11-18` y `reunion-cliente-2026-11-23` (CU); no se mezclan numeros # informe.

## Herramienta

`tools/_compare_informes_reuniones.py` (regenerar tras cambiar filas ROWS).