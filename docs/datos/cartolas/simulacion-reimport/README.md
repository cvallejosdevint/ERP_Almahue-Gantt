# Simulacion reimport cartola (item 18)

La muestra que dejo MJ es **junio 2026** (`06-CARTOLA_JUNIO_2026.xls`), no hay xls de julio.
Este pack arma:

| Archivo | Que es |
|---|---|
| `06-CARTOLA_JUNIO_2026-semana1-original.xls` | Copia exacta de la cartola MJ |
| `06-CARTOLA_JUNIO_2026-semana2-con-nuevos.xlsx` | Copia de la cartola MJ + lineas SIM S2 al final de cada hoja |
| `07-CARTOLA_JULIO_2026-semana1.xlsx` | Misma cartola con fechas junio > julio (para sesion mes 2026/07) |
| `07-CARTOLA_JULIO_2026-semana2-con-nuevos.xlsx` | Julio + movimientos `SIM S2` por pestaña |

Movimientos nuevos (referencia `SIM-S2-...` para que no colisionen con la llave fecha+monto+glosa):

- ALM CLP: TEF packing 1.234.567 cargo + abono cliente 2.222.000
- ALM USD: cobro broker 1.500,25
- ALMAHUE CLP: pago energia 890.000 + deposito 1.500.000
- ALMAHUE USD: venta divisa 12.500
- ALMAHUE YUAN: compra 8.800
- BANCO SCOTIABANK: TEF 450.000

## Como cargarlo a mano

1. Sesion con mes contable **junio 2026** (pack 06) o **julio 2026** (pack 07). Empresa Services o Export segun las hojas.
2. Tesoreria > Cartola bancaria > importar **semana1**. Elegir las hojas de esa empresa (ALM* Services, ALMAHUE* Export). Dejar el periodo del archivo.
3. Anotar cuantos movimientos quedaron en cada cartola.
4. Importar **semana2** del mismo banco, misma moneda y mismo mes. No borrar la cartola anterior.
5. Esperado:
   - aviso `Se omitieron N movimiento(s) ya cargados. Se agregaron M nuevos.`
   - **no** aparece una segunda cartola del mismo banco/mes
   - solo entran las lineas `SIM S2`
   - la hoja BANCO SCOTIABANK suele ir a otra cuenta; tratarla aparte si la cargas

Si el mes de sesion no coincide con las fechas del archivo, el import excluye todo (filtro de mes).
