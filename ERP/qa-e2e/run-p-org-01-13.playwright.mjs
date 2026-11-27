/**
 * Launcher CLI · P-ORG-ADMIN + P-ORG-01..13
 *
 *   cd ERP/qa-e2e && npm run test:p-org-01-13
 */
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const runPOrg = require('./run-p-org-01-13.playwright.js');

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
    for (const uid of ['U-1', 'U-EX-MJ', 'U-EX-MARIO', 'U-EX-FRAN', 'U-24', 'U-EX-BASTIAN']) {
      localStorage.setItem(`almahue-erp-periodo-prompted:${uid}`, '1');
    }
  });
}

function writeReport(payload) {
  const { stamp, base, results, summary, tag } = payload;
  const md = [
    `# P-ORG E2E ADMIN + 01..13 - ${stamp}`,
    '',
    `Entorno: ${base} · EMP-EXPORT · modo real · Playwright Chromium pagina completa.`,
    `Glosa envio OC: \`${tag}-01\` / \`${tag}-06\`.`,
    '',
    '| Caso | Resultado | Detalle | Evidencia |',
    '|:---:|:---:|:---|:---|',
    ...results.map((r) => {
      const det = r.detalle.replace(/\|/g, '/').replace(/\n/g, ' ').slice(0, 420);
      const ev = (r.evidencia || '-').replace(/\|/g, '/');
      return `| ${r.id} | ${r.result} | ${det} | ${ev} |`;
    }),
    '',
    `Resumen: PASS=${summary.pass} FAIL=${summary.fail} PARTIAL=${summary.partial} BLOCKED=${summary.blocked}`,
    '',
    'Plan: `docs/requerimientos/organigrama-escalas-2026-11-18/plan-pruebas.md`.',
    '',
    'Precondicion: `npm run seed:organigrama-mj-export` en erp_back si faltan operadores MJ/GAF.',
  ].join('\n');

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const out = path.join(OUT_DIR, `${stamp}-p-org-e2e-01-13.md`);
  fs.writeFileSync(out, md, 'utf8');
  console.log(`\nInforme: ${out}`);
  return out;
}

async function main() {
  const headed = process.env.PLAYWRIGHT_HEADED === '1' || process.env.HEADLESS === '0';
  const browser = await chromium.launch({
    headless: !headed,
    slowMo: headed ? Number(process.env.PLAYWRIGHT_SLOW_MS || 40) : 0,
  });
  const context = await browser.newContext({
    viewport: null,
    deviceScaleFactor: undefined,
  });
  await withInit(context);
  const page = await context.newPage();

  try {
    const payload = await runPOrg(page, { base: BASE });
    writeReport(payload);
    if (payload.summary.fail > 0) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();