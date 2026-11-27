/**
 * Genera bundle autocontenido para plugin-playwright (sin require).
 * Salida: %USERPROFILE%\.playwright-mcp\almahue-ncb-cadena-suite.js
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const srcPath = path.join(import.meta.dirname, 'run-ncb-cadena-aprobacion.playwright.js');
const outDir = path.join(os.homedir(), '.playwright-mcp');
const outPath = path.join(outDir, 'almahue-ncb-cadena-suite.js');

let src = fs.readFileSync(srcPath, 'utf8');
const prefix = '/** Generado por bundle-ncb-playwright-mcp.mjs — no editar a mano */\n';
src = src.replace(/process\.env\.ERP_BASE_URL \|\| /g, '');
src = src.replace(/opts\.demo !== false && process\.env\.DEMO !== '0'/g, 'opts.demo !== false');
src = src.replace(/\|\| process\.env\.[A-Z_]+/g, '');
src = src.replace(
  'module.exports = async function runNcbCadenaAprobacion(page, opts = {}) {',
  `async (page) => {
  const opts = {
    base: 'http://localhost:5174',
    demo: true,
    log: true,
  };`,
);
src = src.replace("runner: 'playwright'", "runner: 'plugin-playwright-playwright'");
src = src.replace(/\};\s*$/, '}\n');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outPath, prefix + src, 'utf8');
console.log(`Bundle MCP: ${outPath} (${(prefix + src).length} bytes)`);