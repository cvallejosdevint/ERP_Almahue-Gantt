/**
 * Capturas 1536x960 sesion normalizacion UI F0-F8. Sin Guardar/Pagar/Contabilizar.
 * Uso: node _capture-normalizacion-ui.mjs [antes|despues]
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const phase = (process.argv[2] || 'despues').toLowerCase();
if (phase !== 'antes' && phase !== 'despues') {
  throw new Error('argv: antes | despues');
}

const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = 'http://localhost:5174';
const VW = { width: 1536, height: 960 };

async function dismissPeriodo(page) {
  for (const name of [/Confirmar \d{4}-\d{2}/, /Más tarde/i, /Mas tarde/i]) {
    const btn = page.getByRole('button', { name });
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      await page.waitForTimeout(400);
    }
  }
  await page.keyboard.press('Escape').catch(() => {});
}

async function rect(page, locator) {
  const h = await locator.first().elementHandle().catch(() => null);
  if (!h) return null;
  return page.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, h);
}

function pct(box) {
  if (!box) return null;
  return {
    x: Number((((box.x + box.w / 2) / VW.width) * 100).toFixed(2)),
    y: Number((((box.y + box.h / 2) / VW.height) * 100).toFixed(2)),
  };
}

async function shot(page, fileName) {
  await page.setViewportSize(VW);
  const dest = path.join(OUT, fileName);
  await page.screenshot({ path: dest, clip: { x: 0, y: 0, ...VW } });
  const dim = await import('node:child_process').then(({ execSync }) =>
    execSync(
      `powershell -NoProfile -Command "Add-Type -AssemblyName System.Drawing; $i=[System.Drawing.Image]::FromFile('${dest.replace(/'/g, "''")}'); Write-Output ($i.Width.ToString()+'x'+$i.Height.ToString()); $i.Dispose()"`,
      { encoding: 'utf8' },
    ).trim(),
  );
  if (dim !== '1536x960') throw new Error(`PNG ${fileName} mide ${dim}, se descarta`);
  console.log('OK', fileName, dim);
  return dest;
}

const screens = [
  {
    slug: 'dashboard',
    path: '/',
    file: `${phase}-dashboard.png`,
    pins: async (page) => {
      const header = page.locator('main h1, main [class*="PageHeader"] h1, h1').first();
      const kpi = page.locator('main [class*="grid"] > div, main [class*="kpi"]').first();
      return {
        boxes: [await rect(page, header)].filter(Boolean),
        pins: [
          { ...(pct(await rect(page, header)) || { x: 35, y: 18 }), t: 'PageHeader / titulo C1', d: 'Cabecera alineada al shell comun. Vista solo lectura; no se pulso ningun acceso rapido.' },
          { ...(pct(await rect(page, kpi)) || { x: 28, y: 42 }), t: 'Tarjetas resumen', d: 'Bloques KPI del dashboard sin banners emerald. Datos del API en modo real; sin drill que guarde.' },
        ],
      };
    },
  },
  {
    slug: 'bancos',
    path: '/catalogos/bancos',
    file: `${phase}-bancos.png`,
    pins: async (page) => {
      const header = page.locator('main h1').first();
      const table = page.locator('table, [role="table"]').first();
      const exportBtn = page.getByRole('button', { name: /Exportar|Excel/i }).first();
      const actions = page.locator('tbody tr').first().locator('button').last();
      return {
        boxes: [await rect(page, table), await rect(page, exportBtn)].filter(Boolean),
        pins: [
          { ...(pct(await rect(page, header)) || { x: 32, y: 16 }), t: 'PageHeader', d: 'Titulo y acciones del catalogo en la barra superior. No se pulso Nuevo banco ni Guardar.' },
          { ...(pct(await rect(page, table)) || { x: 50, y: 45 }), t: 'DataTable C3', d: 'Listado con click fila para detalle y columna Acciones con iconos RowActions. Solo navegacion.' },
          { ...(pct(await rect(page, exportBtn)) || { x: 72, y: 22 }), t: 'Exportar outline', d: 'Boton enableExport de la tabla. No se descargo archivo.' },
        ],
      };
    },
  },
  {
    slug: 'libro-compras',
    path: '/compras/libro',
    file: `${phase}-libro-compras.png`,
    pins: async (page) => {
      const filters = page.locator('main').getByRole('textbox').first().or(page.locator('main input[type="search"]').first());
      const badge = page.locator('tbody tr').first().locator('span, [class*="badge"], [class*="Badge"]').first();
      const table = page.locator('table, [role="table"]').first();
      return {
        boxes: [await rect(page, table), await rect(page, badge)].filter(Boolean),
        pins: [
          { ...(pct(await rect(page, filters)) || { x: 45, y: 20 }), t: 'filterBarExtra', d: 'Filtros en la barra bajo el titulo, no sueltos en el cuerpo. Sin asociar factura ni contabilizar.' },
          { ...(pct(await rect(page, badge)) || { x: 58, y: 38 }), t: 'Badges estado / contabilizacion', d: 'Dos columnas de estado con tokens del design system, sin emerald-50. Documentos reales de demo.' },
        ],
      };
    },
  },
  {
    slug: 'libro-ventas',
    path: '/comercial/libro',
    file: `${phase}-libro-ventas.png`,
    pins: async (page) => {
      const header = page.locator('main h1').first();
      const row = page.locator('tbody tr').first();
      return {
        boxes: [await rect(page, row)].filter(Boolean),
        pins: [
          { ...(pct(await rect(page, header)) || { x: 32, y: 16 }), t: 'PageHeader libro ventas', d: 'Cabecera normalizada F4. Sin emitir DTE ni contabilizar desde la lista.' },
          { ...(pct(await rect(page, row)) || { x: 50, y: 40 }), t: 'Fila DataTable', d: 'Click fila abre detalle; acciones en RowActions. No se abrio modal de cuentas.' },
        ],
      };
    },
  },
  {
    slug: 'asientos',
    path: '/contabilidad/asientos',
    file: `${phase}-asientos.png`,
    pins: async (page) => {
      const table = page.locator('table, [role="table"]').first();
      const toolbar = page.locator('main').getByRole('button', { name: /Exportar|Filtrar|Todos/i }).first();
      return {
        boxes: [await rect(page, table)].filter(Boolean),
        pins: [
          { ...(pct(await rect(page, table)) || { x: 48, y: 42 }), t: 'Lista asientos C3', d: 'Sin franjas amber-50 en filas; tonos por token. No se pulso Anular ni Contabilizar.' },
          { ...(pct(await rect(page, toolbar)) || { x: 55, y: 22 }), t: 'Barra tabla', d: 'Filtros y export en la barra del DataTable. Periodo session 2026-10 sin cambiar cierre.' },
        ],
      };
    },
  },
  {
    slug: 'conciliacion',
    path: '/tesoreria/conciliacion',
    file: `${phase}-conciliacion.png`,
    pins: async (page) => {
      const header = page.locator('main h1').first();
      const kpi = page.locator('main section, main [class*="grid"]').first();
      const table = page.locator('table, [role="table"]').first();
      return {
        boxes: [await rect(page, kpi), await rect(page, table)].filter(Boolean),
        pins: [
          { ...(pct(await rect(page, header)) || { x: 34, y: 15 }), t: 'PageHeader conciliacion', d: 'Titulo y filtros F6. No se importo cartola ni se concilio movimiento.' },
          { ...(pct(await rect(page, kpi)) || { x: 35, y: 28 }), t: 'Resumen C2', d: 'KPI en segunda fila con tokens, sin banner amber. Datos de cartola existente.' },
          { ...(pct(await rect(page, table)) || { x: 50, y: 55 }), t: 'Tabla conciliacion', d: 'Listado denso C3. Sin Vincular ni Pagar.' },
        ],
      };
    },
  },
];

const browser = await chromium.launch({
  executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
  channel: fs.existsSync(CHROME) ? undefined : 'chrome',
  headless: true,
});
const ctx = await browser.newContext({ viewport: VW, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  localStorage.setItem('almahue-erp-demo-mode', 'false');
});
const page = await ctx.newPage();
page.setDefaultTimeout(25000);

await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(600);
if (page.url().includes('/login')) {
  await page.locator('input[type="email"]').fill('admin@almahue.local');
  await page.locator('input[type="password"]').fill('Admin123!');
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 35000 });
}
await page.waitForTimeout(800);
await dismissPeriodo(page);

const manifest = { phase, vw: VW, screens: [] };

for (const sc of screens) {
  await page.goto(`${BASE}${sc.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  await dismissPeriodo(page);
  await page.waitForTimeout(1200);
  const meta = await sc.pins(page);
  await shot(page, sc.file);
  manifest.screens.push({
    slug: sc.slug,
  path: sc.path,
    file: sc.file,
    boxes: meta.boxes || [],
    pins: meta.pins || [],
  });
}

fs.writeFileSync(path.join(OUT, `manifest-${phase}.json`), JSON.stringify(manifest, null, 2));
await browser.close();
console.log('manifest-', phase);