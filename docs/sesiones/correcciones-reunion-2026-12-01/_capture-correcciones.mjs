/**
 * Sesion correcciones 2026-12-01 - pares 1536x960, stash HEAD para antes.
 * Sin Guardar / Enviar / Contabilizar / Emitir / Pagar.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const OUT = path.resolve('E:/source/repos/Almahue/docs/sesiones/correcciones-reunion-2026-12-01');
const FRONT = path.resolve('E:/source/repos/Almahue/ERP/erp_front');
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = 'http://localhost:5174';
const VW = { width: 1536, height: 960 };

const manifest = {
  pins: {},
  boxes: {},
  soloDespues: [],
};

fs.mkdirSync(OUT, { recursive: true });

function verifyPng(filePath) {
  const b = fs.readFileSync(filePath);
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  if (w !== 1536 || h !== 960) throw new Error(`${path.basename(filePath)} mide ${w}x${h}`);
}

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

async function seedSession(page) {
  await page.addInitScript(() => {
    localStorage.setItem('almahue-erp-demo-mode', 'true');
    localStorage.setItem('almahue-erp-selected-empresa', 'EMP-1');
    localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({
      temporada: '2026',
      mesContable: '08',
      mesRemuneracion: '08',
      codigo: '2026-08',
    }));
  });
}

async function login(page) {
  await seedSession(page);
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  const email = page.locator('input[type="email"], input[name="email"]').first();
  if (await email.isVisible().catch(() => false)) {
    await email.fill('admin@almahue.local');
    await page.locator('input[type="password"]').first().fill('Admin123!');
    await page.getByRole('button', { name: /Entrar con clave/i }).click();
    await page.waitForURL(/\/(?!login)/, { timeout: 60_000 });
  }
  await page.waitForTimeout(800);
}

async function shot(page, fileName) {
  await page.setViewportSize(VW);
  const dest = path.join(OUT, fileName);
  await page.screenshot({ path: dest, clip: { x: 0, y: 0, ...VW } });
  verifyPng(dest);
  console.log('OK', fileName);
  return dest;
}

async function boxFromHandle(page, h) {
  if (!h) return null;
  return page.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  }, h);
}

async function boxLocator(page, loc) {
  if (!(await loc.isVisible().catch(() => false))) return null;
  const h = await loc.elementHandle();
  return boxFromHandle(page, h);
}

function pinPct(box) {
  if (!box) return null;
  return {
    x: +(((box.x + box.w / 2) / VW.width) * 100).toFixed(1),
    y: +(((box.y + box.h / 2) / VW.height) * 100).toFixed(1),
  };
}

function writeBoxes(slug, boxes) {
  const filtered = boxes.filter(Boolean);
  if (!filtered.length) return;
  manifest.boxes[slug] = filtered.map((b) => `${b.x},${b.y},${b.w},${b.h}`).join(';');
  fs.writeFileSync(path.join(OUT, `boxes-${slug}.txt`), manifest.boxes[slug]);
}

async function openOcDetalleRica(page) {
  await page.goto(`${BASE}/compras/ordenes`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  const todos = page.getByRole('button', { name: /^Todos$/i }).first();
  if (await todos.isVisible().catch(() => false)) await todos.click().catch(() => {});
  await page.waitForTimeout(500);
  await page.locator('table tbody tr').first().waitFor({ timeout: 45_000 });
  const row = page.locator('table tbody tr').filter({ hasText: 'OC-2026-MJ-010' }).first();
  await row.click();
  await page.getByRole('heading', { name: /Orden de compra/i }).waitFor({ timeout: 20_000 });
  const dialog = page.locator('[role="dialog"]').last();
  await dialog.evaluate((el) => {
    const scroller = el.querySelector('[class*="overflow"]') || el;
    scroller.scrollTop = 0;
  }).catch(() => {});
  await page.waitForTimeout(400);
}

async function measureOcDetalle(page, isDespues) {
  const tipoRow = page.locator('dt', { hasText: 'Tipo de orden' }).locator('xpath=..');
  const origenRow = page.locator('dt', { hasText: 'Origen' }).locator('xpath=..');
  const monedaRow = page.locator('dt', { hasText: 'Moneda' }).locator('xpath=..');
  const badge = page.locator('span').filter({ hasText: /^Servicio$/ }).last();
  const boxes = [];
  if (isDespues) {
    const bTipo = await boxLocator(page, tipoRow);
    const bOrigen = await boxLocator(page, origenRow);
    const bBadge = await boxLocator(page, badge);
    if (bTipo) boxes.push(bTipo);
    if (bOrigen) boxes.push(bOrigen);
    if (bBadge) boxes.push(bBadge);
    const pins = [];
    if (bBadge) pins.push({ ...pinPct(bBadge), t: 'Tipo Servicio', d: 'Badge en cabecera de la ficha OC-2026-MJ-010. Sin Editar datos.' });
    if (bTipo) pins.push({ ...pinPct(bTipo), t: 'Tipo de orden', d: 'Fila en grilla RICA junto a Origen y Moneda.' });
    if (bOrigen) pins.push({ ...pinPct(bOrigen), t: 'Origen', d: 'Etiqueta Origen en cabecera (Compra vs Insumos). No se notifico.' });
    manifest.pins['oc-detalle'] = pins;
  } else {
    const bOrigen = await boxLocator(page, origenRow);
    const bMon = await boxLocator(page, monedaRow);
    if (bOrigen) boxes.push(bOrigen);
    if (bMon) boxes.push(bMon);
  }
  writeBoxes('oc-detalle', boxes);
}

async function openOvPreview(page) {
  await page.route('**/documentos/**', async (route) => {
    const url = route.request().url();
    if (route.request().method() !== 'GET') return route.continue();
    const res = await route.fetch();
    const ct = res.headers()['content-type'] || '';
    if (!ct.includes('json')) return route.fulfill({ response: res });
    let body = await res.json();
    const patchDoc = (doc) => {
      if (!doc || typeof doc !== 'object') return doc;
      if (doc.folio === 'OV-2026-446' || doc.id === 'DOC-MJ-OV-BORR') {
        doc.fechaVencimiento = doc.fechaVencimiento || '2026-09-15';
        doc.lineas = (doc.lineas || []).map((ln, i) => ({
          ...ln,
          tipoLinea: i === 1 || /FLETE/i.test(ln.descripcion || '') ? 'FLETE' : (ln.tipoLinea || 'PRODUCTO'),
          bodegaNombre: ln.bodegaNombre || (i === 0 ? 'BODEGA CENTRAL PACKING' : ln.bodegaNombre),
        }));
      }
      return doc;
    };
    if (Array.isArray(body)) body = body.map(patchDoc);
    else if (body?.lineas) body = patchDoc(body);
    else if (body?.data) body.data = patchDoc(body.data);
    await route.fulfill({ json: body });
  });
  await page.goto(`${BASE}/comercial/ordenes-venta`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  await page.locator('table tbody tr').first().waitFor({ timeout: 45_000 });
  const row = page.locator('table tbody tr').filter({ hasText: 'OV-2026-446' }).first();
  await (await row.count() > 0 ? row : page.locator('table tbody tr').first()).click();
  await page.getByText(/Vencimiento|Ítems|Items/i).first().waitFor({ timeout: 20_000 });
  await page.waitForTimeout(500);
}

async function measureOvPreview(page, isDespues) {
  const venc = page.getByText('Vencimiento:', { exact: false }).locator('xpath=..');
  const tabla = page.locator('table').filter({ hasText: /Bodega/i }).first();
  const boxes = [];
  const pins = [];
  if (isDespues) {
    const bVenc = await boxLocator(page, venc);
    const bTab = await boxLocator(page, tabla);
    const fleteCell = page.locator('table tbody tr').filter({ hasText: /Flete|FLETE/i }).locator('td').first();
    const bFlete = await boxLocator(page, fleteCell);
    if (bVenc) { boxes.push(bVenc); pins.push({ ...pinPct(bVenc), t: 'Vencimiento', d: 'Campo en grilla cabecera del preview OV/DTE. No Emitir.' }); }
    if (bTab) { boxes.push(bTab); pins.push({ ...pinPct(bTab), t: 'Lineas DataTable', d: 'Columnas Tipo y Bodega visibles en ficha lectura.' }); }
    if (bFlete) { boxes.push(bFlete); pins.push({ ...pinPct(bFlete), t: 'Linea flete', d: 'Fila tipo FLETE en la grilla de items.' }); }
    manifest.pins['ov-preview'] = pins;
    writeBoxes('ov-preview', boxes);
  }
}

async function openAfFicha(page, isDespues) {
  if (isDespues) {
    await page.route('**/activo-fijo/activos/AF-1**', async (route) => {
      const res = await route.fetch();
      const body = await res.json();
      body.ordenCompraNumero = body.ordenCompraNumero || 'OC-2026-MJ-001';
      body.ordenCompraId = body.ordenCompraId || 'OC-MJ-APROB';
      await route.fulfill({ json: body });
    });
  }
  await page.goto(`${BASE}/activo-fijo/maestro`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  await page.locator('table tbody tr').first().waitFor({ timeout: 45_000 });
  const row = page.locator('table tbody tr').filter({ hasText: 'AF-0001' }).first();
  await (await row.count() > 0 ? row : page.locator('table tbody tr').first()).click();
  await page.getByRole('heading', { name: /Activo fijo|AF-0001/i }).waitFor({ timeout: 15_000 }).catch(() => {});
  await page.getByText(/Tractor|Calibradora/i).first().waitFor({ timeout: 15_000 });
  await page.waitForTimeout(500);
}

async function measureAfFicha(page, isDespues) {
  if (!isDespues) return;
  const ocLink = page
    .locator('button, a, span')
    .filter({ hasText: /^OC-2026/ })
    .first();
  const ocField = page.locator('label, span').filter({ hasText: /Orden de compra de activo fijo/i }).first().locator('xpath=..');
  const bLink = await boxLocator(page, ocLink);
  const bField = await boxLocator(page, ocField);
  const boxes = [bLink || bField].filter(Boolean);
  writeBoxes('af-ficha', boxes);
  if (bLink) {
    manifest.pins['af-ficha'] = [{
      ...pinPct(bLink),
      t: 'Enlace OC',
      d: 'DocumentoRefLink en ficha lectura AF-0001. No Guardar ni Alta.',
    }];
  }
}

async function openLibroDiario(page) {
  await page.goto(`${BASE}/contabilidad/libro-diario`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  await page.getByRole('heading', { name: /Libro diario/i }).waitFor({ timeout: 20_000 }).catch(() => {});
  await page.locator('table thead th').filter({ hasText: /^Origen$/i }).first().waitFor({ timeout: 45_000 }).catch(async () => {
    await page.locator('table tbody tr').first().waitFor({ timeout: 45_000 });
  });
  const ocCell = page.locator('table tbody tr').filter({ hasText: /OC-/i }).first();
  if (await ocCell.isVisible().catch(() => false)) {
    await ocCell.scrollIntoViewIfNeeded();
  }
  await page.waitForTimeout(500);
}

async function measureLibroDiario(page, isDespues) {
  const origenTh = page.locator('table thead th').filter({ hasText: /^Origen$/i }).first();
  const ocLink = page.locator('table tbody').getByText(/OC-\d{4}/i).first();
  const boxes = [];
  const pins = [];
  if (isDespues) {
    const bTh = await boxLocator(page, origenTh);
    const bOc = await boxLocator(page, ocLink);
    if (bTh) { boxes.push(bTh); pins.push({ ...pinPct(bTh), t: 'Columna Origen', d: 'C10 con enlaces a OC y documento fuente. Sin contabilizar.' }); }
    if (bOc) { boxes.push(bOc); pins.push({ ...pinPct(bOc), t: 'Enlace OC', d: 'Celda Origen con OC trazable en libro diario.' }); }
    manifest.pins['libro-diario'] = pins;
    writeBoxes('libro-diario', boxes);
  }
}

async function openCartola(page) {
  await page.goto(`${BASE}/tesoreria/cartolas`, { waitUntil: 'networkidle' });
  await dismissPeriodo(page);
  await page.locator('table tbody tr').first().waitFor({ timeout: 45_000 });
  await page.waitForTimeout(400);
}

async function measureCartola(page, isDespues) {
  if (!isDespues) return;
  const table = page.locator('table').first();
  const b = await boxLocator(page, table);
  if (b) {
    writeBoxes('cartola', [b]);
    manifest.pins['cartola'] = [{
      ...pinPct(b),
      t: 'DataTable cartolas',
      d: 'Listado C3 tesoreria. Sin importar ni conciliar.',
    }];
  }
}

async function capturePhase(browser, phase) {
  const isDespues = phase === 'despues';
  const prefix = isDespues ? 'despues' : 'antes';
  const page = await browser.newPage();
  await page.setViewportSize(VW);
  await login(page);
  await dismissPeriodo(page);

  await openOcDetalleRica(page);
  await shot(page, `${prefix}-oc-detalle.png`);
  await measureOcDetalle(page, isDespues);

  await openOvPreview(page);
  await shot(page, `${prefix}-ov-preview.png`);
  await measureOvPreview(page, isDespues);

  await openAfFicha(page, isDespues);
  await shot(page, `${prefix}-af-ficha.png`);
  await measureAfFicha(page, isDespues);
  if (!isDespues) manifest.soloDespues.push('af-ficha');

  await openLibroDiario(page);
  await shot(page, `${prefix}-libro-diario.png`);
  await measureLibroDiario(page, isDespues);

  await openCartola(page);
  await shot(page, `${prefix}-cartola.png`);
  await measureCartola(page, isDespues);

  await page.close();
}

function stashPush() {
  const status = execSync('git status --porcelain', { cwd: FRONT, encoding: 'utf8' });
  if (!status.trim()) return false;
  execSync('git stash push -u -m "capture-correcciones-2026-12-01"', { cwd: FRONT, stdio: 'inherit' });
  return true;
}

function stashPop() {
  execSync('git stash pop', { cwd: FRONT, stdio: 'inherit' });
}

function runMarcar() {
  const mark = path.resolve('E:/source/repos/Almahue/.cursor/skills/almahue-antes-despues/marcar-nuevo.ps1');
  for (const [slug, boxStr] of Object.entries(manifest.boxes)) {
    const src = path.join(OUT, `despues-${slug}.png`);
    if (!fs.existsSync(src) || !boxStr) continue;
    const dest = path.join(OUT, `despues-${slug}-marcado.png`);
    const cmd = `powershell -NoProfile -ExecutionPolicy Bypass -File "${mark}" -Image "${src}" -Scale 1 -Boxes "${boxStr}"`;
    execSync(cmd, { stdio: 'inherit' });
    if (fs.existsSync(dest)) verifyPng(dest);
  }
}

async function main() {
  if (!fs.existsSync(CHROME)) throw new Error('Chrome Playwright no encontrado');

  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  let stashed = false;
  try {
    stashed = stashPush();
    if (stashed) {
      console.log('--- ANTES (HEAD) ---');
      await pageWaitDev();
      await capturePhase(browser, 'antes');
      stashPop();
      stashed = false;
      console.log('--- DESPUES (working tree) ---');
      await pageWaitDev();
    } else {
      console.log('Working tree limpio: solo capturas despues y nota sin antes global.');
    }
    await capturePhase(browser, 'despues');
  } finally {
    if (stashed) {
      try { stashPop(); } catch (e) { console.error('stash pop fallo', e.message); }
    }
    await browser.close();
  }

  fs.writeFileSync(path.join(OUT, 'pins-manifest.json'), JSON.stringify(manifest, null, 2));
  runMarcar();
  console.log('Manifest', path.join(OUT, 'pins-manifest.json'));
}

async function pageWaitDev() {
  await new Promise((r) => setTimeout(r, 4000));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});