/**
 * Launcher CLI · suite NCB con Playwright (misma API que plugin MCP).
 *
 *   cd ERP/qa-e2e && npm run test:ncb-cadena
 */
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const runNcbCadena = require('./run-ncb-cadena-aprobacion.playwright.js');

const BASE = process.env.ERP_BASE_URL || 'http://localhost:5174';
/** Canonico: modo real (BD). Solo mock si DEMO=1. */
const USE_DEMO = process.env.DEMO === '1';
const OUT_DIR = path.join('..', '..', 'docs', 'qa', 'resultados');

async function withInit(context) {
  await context.addInitScript((demo) => {
    localStorage.setItem('almahue-erp-demo-mode', String(demo));
    localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
    const ym = new Date().toISOString().slice(0, 7);
    const mm = ym.slice(5, 7);
    localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({
      temporada: ym.slice(0, 4),
      mesContable: mm,
      mesRemuneracion: mm,
      codigo: ym,
    }));
    for (const uid of ['U-1', 'U-3', 'U-6', 'U-7', 'U-15']) {
      localStorage.setItem(`almahue-erp-periodo-prompted:${uid}`, '1');
    }
  }, USE_DEMO);
}

function writeReport(payload) {
  const { stamp, base, useDemo, results, summary } = payload;
  const md = [
    `# QA NCB cadena aprobacion — ${stamp}`,
    '',
    `Entorno: ${base} · demo=${useDemo} · **Playwright UI** (Chromium; login real; notas/cadena ${useDemo ? 'mock sessionStorage' : 'API Nest + PostgreSQL'}).`,
    '',
    '| ID | Resultado | Detalle |',
    '|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.result} | ${r.detalle.replace(/\|/g, '/').slice(0, 500)} |`),
    '',
    `Resumen: PASS=${summary.pass} FAIL=${summary.fail} BLOCKED=${summary.blocked}`,
  ].join('\n');

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const out = path.join(OUT_DIR, `${stamp}-ncb-cadena-aprobacion-front.md`);
  fs.writeFileSync(out, md, 'utf8');
  console.log(`\nInforme: ${out}`);
  return out;
}

async function main() {
  const headed = process.env.PLAYWRIGHT_HEADED === '1' || process.env.HEADLESS === '0';
  const browser = await chromium.launch({
    headless: !headed,
    slowMo: headed ? Number(process.env.PLAYWRIGHT_SLOW_MS || 60) : 0,
  });
  if (headed) {
    console.log('[playwright] Ventana visible (PLAYWRIGHT_HEADED=1). Cierra el browser al terminar la suite.');
  }
  const context = await browser.newContext();
  await withInit(context);
  const page = await context.newPage();

  try {
    const payload = await runNcbCadena(page, { base: BASE, demo: USE_DEMO ? true : false });
    writeReport(payload);
    if (payload.summary.fail > 0) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();