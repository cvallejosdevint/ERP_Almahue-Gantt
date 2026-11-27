/**
 * Entrada para plugin-playwright (Cursor) · browser_run_code_unsafe.
 * Asegura localStorage demo antes de delegar en la suite.
 */
async (page) => {
  const BASE = process.env.ERP_BASE_URL || 'http://localhost:5174';
  const demo = process.env.DEMO !== '0';
  const SUITE = 'E:/source/repos/Almahue/ERP/qa-e2e/run-ncb-cadena-aprobacion.playwright.js';

  if (demo) {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      localStorage.setItem('almahue-erp-demo-mode', 'true');
      localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
      localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({
        temporada: '2026/08',
        mesContable: '08',
        mesRemuneracion: '08',
        codigo: '2026-08',
      }));
      for (const uid of ['U-1', 'U-3', 'U-6', 'U-7', 'U-15']) {
        localStorage.setItem(`almahue-erp-periodo-prompted:${uid}`, '1');
      }
    });
    await page.context().addInitScript(() => {
      localStorage.setItem('almahue-erp-demo-mode', 'true');
      localStorage.setItem('almahue-erp-selected-empresa', 'EMP-EXPORT');
    });
  }

  const run = require(SUITE);
  const payload = await run(page, { base: BASE, demo, log: true });

  return {
    runner: 'plugin-playwright-playwright',
    ...payload,
  };
};