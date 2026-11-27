/**
 * Referencia de flujo Playwright P-ORG (ejecutar via MCP browser_run_code_unsafe).
 * Cada OC usa glosa QA-P-ORG-{id}-{timestamp} en descripcion de linea.
 */
export const QA_TAG = (id) => `QA-P-ORG-${id}-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '')}`;
export const EVIDENCIA = 'E:/source/repos/Almahue/docs/qa/resultados/evidencia';
export const BASE = 'http://localhost:5174';
export const PIN = '4821';