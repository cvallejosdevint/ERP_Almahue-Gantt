/**
 * Biblioteca Playwright P-ORG evaluacion 100% front (copiar cuerpo en browser_run_code_unsafe).
 * Convencion glosa: QA-E2E-P-ORG-{caso}-2026-11-23
 */
export const PORG_E2E = {
  BASE: 'http://localhost:5174',
  PASS: 'demo123',
  PIN: '4821',
  EVID: 'E:/source/repos/Almahue/docs/qa/resultados/evidencia',
  RUN: '2026-11-23-e2e',
  tag: (caso) => `QA-E2E-P-ORG-${caso}-2026-11-23`,
  users: {
    bastian: 'bpozo@almahuexport.cl',
    fran: 'fvasquez@almahuexport.cl',
    pia: 'pmaulen@almahuexport.cl',
    martin: 'mclaro@almahuexport.cl',
    mj: 'mjrodriguez@almahuexport.cl',
  },
};