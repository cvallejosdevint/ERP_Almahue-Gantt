/**
 * Pack de simulacion: cartola original vs misma cartola + movimientos nuevos por hoja.
 * Fuente: docs/datos/cartolas/06-CARTOLA_JUNIO_2026.xls (pack MJ; no hay xls de julio).
 */
const fs = require('fs');
const path = require('path');
const XLSX = require('../ERP/erp_back/node_modules/xlsx');

const SRC = path.resolve(__dirname, '../docs/datos/cartolas/06-CARTOLA_JUNIO_2026.xls');
const OUT = path.resolve(__dirname, '../docs/datos/cartolas/simulacion-reimport');

const NUEVOS = {
  'ALM CLP ': [
    ['', '31/07/2026', '', 'SIM S2 TEF proveedor packing', '', 'Internet', 'SIM-S2-ALMCLP-1', 1_234_567, '', 400000],
    ['', '31/07/2026', '', 'SIM S2 Abono cliente export', '', 'Internet', 'SIM-S2-ALMCLP-2', '', 2_222_000, 2622000],
  ],
  'ALM USD ': [
    ['', '31/07/2026', '', 'SIM S2 Cobro broker USD', '', 'Internet', 'SIM-S2-ALMUSD-1', '', 1500.25, 11149],
  ],
  'ALMAHUE CLP': [
    ['', '31/07/2026', '', 'SIM S2 Pago energia faena', '', 'Internet', 'SIM-S2-AHCLP-1', 890_000, '', 40000],
    ['', '30/07/2026', '', 'SIM S2 Deposito cheque local', '', 'Rengo', 'SIM-S2-AHCLP-2', '', 1_500_000, 1540000],
  ],
  'ALMAHUE USD ': [
    ['', '31/07/2026', '', 'SIM S2 Venta divisa semana 2', '', 'Oficina Central', 'SIM-S2-AHUSD-1', '', 12_500, 782000],
  ],
  'ALMAHUE YUAN ': [
    ['', '31/07/2026', '', 'SIM S2 Compra yuan semana 2', '', 'Oficina Central', 'SIM-S2-AHCNY-1', 8_800, '', 900],
  ],
  'BANCO SCOTIABANK': [
    ['31-07-2026', 'SIM S2 TEF 99900011-3 QA reimport', 'NUEVA MORANDE', 5707381999, '', 450000, 450000, 'SIM-S2-SCO-1', 'detalle sim'],
  ],
};

function shiftToJuly(v) {
  if (v instanceof Date && !Number.isNaN(v.getTime()) && v.getMonth() === 5) {
    const d = new Date(v);
    d.setMonth(6);
    return d;
  }
  if (typeof v === 'string') {
    return v
      .replace(/\b(\d{1,2})\/06\/2026\b/g, '$1/07/2026')
      .replace(/\b(\d{1,2})-06-2026\b/g, '$1-07-2026');
  }
  return v;
}

function sheetToRows(wb, name) {
  return XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: true });
}

function headerIndex(rows) {
  for (let i = 0; i < Math.min(40, rows.length); i++) {
    const h = (rows[i] || []).map((c) => String(c || '').toLowerCase());
    if (h.some((x) => x.includes('fecha')) && h.some((x) => x.includes('cargo') || x.includes('abono') || x.includes('descrip'))) {
      return i;
    }
  }
  return -1;
}

function cloneWb(buf, { july, extras }) {
  const wb = XLSX.read(buf, { type: 'buffer', cellDates: true });
  const out = XLSX.utils.book_new();
  for (const name of wb.SheetNames) {
    let rows = sheetToRows(wb, name).map((row) =>
      (row || []).map((c) => (july ? shiftToJuly(c) : c)),
    );
    if (extras) {
      const hi = headerIndex(rows);
      const add = NUEVOS[name];
      if (hi >= 0 && add) {
        const mapped = add.map((r) => (july ? r : r.map((c) => {
          if (typeof c !== 'string') return c;
          return c
            .replace(/31\/07\/2026/g, '30/06/2026')
            .replace(/30\/07\/2026/g, '29/06/2026')
            .replace(/31-07-2026/g, '30-06-2026');
        })));
        rows.push(...mapped);
      }
    }
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(out, ws, name);
  }
  return out;
}

function writeXlsx(wb, dest) {
  fs.writeFileSync(dest, XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const buf = fs.readFileSync(SRC);
  fs.copyFileSync(SRC, path.join(OUT, '06-CARTOLA_JUNIO_2026-semana1-original.xls'));
  writeXlsx(cloneWb(buf, { july: false, extras: true }), path.join(OUT, '06-CARTOLA_JUNIO_2026-semana2-con-nuevos.xlsx'));
  writeXlsx(cloneWb(buf, { july: true, extras: false }), path.join(OUT, '07-CARTOLA_JULIO_2026-semana1.xlsx'));
  writeXlsx(cloneWb(buf, { july: true, extras: true }), path.join(OUT, '07-CARTOLA_JULIO_2026-semana2-con-nuevos.xlsx'));

  const readme = `# Simulacion reimport cartola (item 18)

La muestra que dejo MJ es **junio 2026** (\`06-CARTOLA_JUNIO_2026.xls\`), no hay xls de julio.
Este pack arma:

| Archivo | Que es |
|---|---|
| \`06-CARTOLA_JUNIO_2026-semana1-original.xls\` | Copia exacta de la cartola MJ |
| \`06-CARTOLA_JUNIO_2026-semana2-con-nuevos.xlsx\` | Copia de la cartola MJ + lineas SIM S2 al final de cada hoja |
| \`07-CARTOLA_JULIO_2026-semana1.xlsx\` | Misma cartola con fechas junio > julio (para sesion mes 2026/07) |
| \`07-CARTOLA_JULIO_2026-semana2-con-nuevos.xlsx\` | Julio + movimientos \`SIM S2\` por pestaña |

Movimientos nuevos (referencia \`SIM-S2-...\` para que no colisionen con la llave fecha+monto+glosa):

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
   - aviso \`Se omitieron N movimiento(s) ya cargados. Se agregaron M nuevos.\`
   - **no** aparece una segunda cartola del mismo banco/mes
   - solo entran las lineas \`SIM S2\`
   - la hoja BANCO SCOTIABANK suele ir a otra cuenta; tratarla aparte si la cargas

Si el mes de sesion no coincide con las fechas del archivo, el import excluye todo (filtro de mes).
`;
  fs.writeFileSync(path.join(OUT, 'README.md'), readme);
  console.log('ok', fs.readdirSync(OUT).join(', '));
}

main();
