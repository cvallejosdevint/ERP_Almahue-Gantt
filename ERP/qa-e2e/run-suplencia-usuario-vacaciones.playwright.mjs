/**
 * Launcher CLI · suplencia usuario (Playwright)
 *
 *   cd ERP/qa-e2e && npm run test:suplencia
 */
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const runSuplencia = require('./run-suplencia-usuario-vacaciones.playwright.js');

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
  });
}

function writeReport(payload) {
  const { stamp, results, summary, titular, suplente } = payload;
  const md = [
    `# QA suplencia usuario — ${stamp}`,
    '',
    `Entorno: ${BASE} · EMP-EXPORT · Playwright Chromium · API Nest local.`,
    titular && suplente
      ? `Par prueba: titular **${titular.nombre}** (${titular.email}) → suplente **${suplente.nombre}** (${suplente.email}).`
      : '',
    '',
    '| ID | Resultado | Detalle | Evidencia |',
    '|---|---|---|---|',
    ...results.map((r) => {
      const det = (r.detalle || '').replace(/\|/g, '/').replace(/\n/g, ' ').slice(0, 480);
      const ev = (r.evidencia || '-').replace(/\|/g, '/');
      return `| ${r.id} | ${r.result} | ${det} | ${ev} |`;
    }),
    '',
    `Resumen: PASS=${summary.pass} FAIL=${summary.fail} BLOCKED=${summary.blocked}`,
    '',
    'Suite: `ERP/qa-e2e/run-suplencia-usuario-vacaciones.playwright.js`.',
  ]
    .filter(Boolean)
    .join('\n');

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const out = path.join(OUT_DIR, `${stamp}-suplencia-usuario-e2e.md`);
  fs.writeFileSync(out, md, 'utf8');
  return out;
}

async function main() {
  const stamp = new Date().toISOString().slice(0, 10);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: null });
  await withInit(context);
  const page = await context.newPage();

  let payload;
  try {
    payload = await runSuplencia(page, { stamp, base: BASE, log: true });
  } finally {
    await browser.close();
  }

  const reportPath = writeReport(payload);
  console.log(`\nInforme: ${reportPath}`);
  console.log(`Resumen PASS=${payload.summary.pass} FAIL=${payload.summary.fail} BLOCKED=${payload.summary.blocked}`);
  process.exit(payload.summary.fail > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});