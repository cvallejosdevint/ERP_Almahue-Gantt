/**
 * Cadena Comex 1/2/3 eslabones + PIN
 *   cd ERP/qa-e2e && npm run test:p-org-cadena
 */
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const runCadena = require('./run-p-org-cadena-flujo.playwright.js');

const BASE = process.env.ERP_BASE_URL || 'http://localhost:5174';
const OUT_DIR = path.join('..', '..', 'docs', 'qa', 'resultados');

async function withInit(context) {
  await context.addInitScript(() => {
    localStorage.setItem('almahue-erp-demo-mode', 'false');
    localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
    const ym = new Date().toISOString().slice(0, 7);
    const mm = ym.slice(5, 7);
    localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({
      temporada: ym.slice(0, 4),
      mesContable: mm,
      mesRemuneracion: mm,
      codigo: ym,
    }));
    for (const uid of ['U-EX-ELENA', 'U-EX-NATALIA', 'U-EX-FELIPE', 'U-EX-NICOLAS', 'U-EX-MJ']) {
      localStorage.setItem(`almahue-erp-periodo-prompted:${uid}`, '1');
    }
  });
}

function writeReport(payload) {
  const { stamp, results, summary, tag } = payload;
  const md = [
    `# P-ORG cadena Comex E2E - ${stamp}`,
    '',
    `Entorno: ${BASE} · glosa base \`${tag}\` · area Comercio exterior · PIN aprobacion en bandeja.`,
    '',
    '| Caso | Resultado | Detalle | Evidencia |',
    '|:---:|:---:|:---|:---|',
    ...results.map((r) => {
      const det = r.detalle.replace(/\|/g, '/').slice(0, 480);
      return `| ${r.id} | ${r.result} | ${det} | ${r.evidencia || '-'} |`;
    }),
    '',
    `Resumen: PASS=${summary.pass} FAIL=${summary.fail} PARTIAL=${summary.partial} BLOCKED=${summary.blocked}`,
  ].join('\n');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const out = path.join(OUT_DIR, `${stamp}-p-org-cadena-comex-e2e.md`);
  fs.writeFileSync(out, md, 'utf8');
  console.log(`\nInforme: ${out}`);
}

async function main() {
  const headed = process.env.PLAYWRIGHT_HEADED === '1';
  const browser = await chromium.launch({ headless: !headed });
  const context = await browser.newContext({ viewport: null });
  await withInit(context);
  const page = await context.newPage();
  try {
    const payload = await runCadena(page, { base: BASE });
    writeReport(payload);
    if (payload.summary.fail > 0) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();