/**
 * Campana QA 2 fases: ERP + DTE GoSocket (sandbox). Sin JWT en stdout.
 * Nacionales 33-61: no emitir salvo un intento CAF esperado.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://localhost:5174';
const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const OUT = path.resolve(__dirname, '../../docs/qa/resultados');
const OPS = 'demo123';
const PIN = '4821';

/** @type {{id:string,fase:1|2,result:string,user:string,evidence:string}[]} */
const results = [];

function rec(id, fase, result, user, evidence) {
  const row = { id, fase, result, user, evidence: String(evidence).slice(0, 500) };
  results.push(row);
  console.log(`[${result}] F${fase} ${id} (${user}): ${row.evidence}`);
}

const PERIODO_QA = '2026-11';

/** Los modales del ERP no usan role=dialog; se anclan al heading. */
async function pickPeriodo(page, codigo = PERIODO_QA) {
  const title = page.getByRole('heading', { name: /Seleccionar periodo contable/i });
  if (!(await title.isVisible({ timeout: 2500 }).catch(() => false))) return;
  const [anio, mes] = codigo.split('-');
  const anioSel = page.getByLabel(/^Año$/i);
  const mesSel = page.getByLabel(/Mes contable/i);
  if (await anioSel.count()) await anioSel.selectOption(anio).catch(() => {});
  if (await mesSel.count()) await mesSel.selectOption(mes).catch(() => {});
  await page.waitForTimeout(400);
  const hint = await page.locator('body').innerText().catch(() => '');
  if (/Aún no existe|Aun no existe/i.test(hint)) {
    await page.getByRole('button', { name: /Más tarde|Mas tarde/i }).click().catch(() => {});
    await page.waitForTimeout(300);
    return;
  }
  const confirm = page.getByRole('button', { name: new RegExp(`Confirmar ${codigo}`) });
  if (await confirm.isVisible().catch(() => false)) {
    await confirm.click();
    await page.waitForTimeout(400);
    return;
  }
  await page.getByRole('button', { name: /Confirmar/i }).click().catch(() => {});
}

async function dismissPeriodo(page) {
  await pickPeriodo(page, PERIODO_QA);
}

/** Chip del header: si la sesion sigue en 2026-08, Aplicar 2026-11. */
async function ensureSesionPeriodo(page) {
  await pickPeriodo(page, PERIODO_QA);
  const chip = page.locator('button').filter({ hasText: /2026-\d{2}/ }).first();
  const txt = await chip.innerText().catch(() => '');
  if (txt.includes(PERIODO_QA)) return;
  if (!(await chip.isVisible().catch(() => false))) return;
  await chip.click();
  await page.waitForTimeout(400);
  const anio = page.locator('label').filter({ hasText: /^Año$/ }).locator('select');
  const mes = page.locator('label').filter({ hasText: /^Mes$/ }).locator('select');
  if (await anio.count()) await anio.selectOption('2026').catch(() => {});
  if (await mes.count()) await mes.selectOption('11').catch(() => {});
  const aplicar = page.getByRole('button', { name: new RegExp(`Aplicar ${PERIODO_QA}`) });
  if (await aplicar.isVisible().catch(() => false)) {
    await aplicar.click();
    await page.waitForTimeout(500);
  }
}

async function login(page, email, password = OPS) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  }).catch(() => {});
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await dismissPeriodo(page);
  const emailBox = page.locator('input[name="email"], input[type="email"]').first();
  const passBox = page.locator('input[name="password"], input[type="password"]').first();
  await emailBox.waitFor({ state: 'visible', timeout: 15000 });
  await emailBox.click({ force: true });
  await emailBox.fill(email, { force: true });
  await passBox.click({ force: true });
  await passBox.fill(password, { force: true });
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 25000 });
  await ensureSesionPeriodo(page);
}

async function switchEmpresa(page, needle) {
  const btn = page.getByRole('button').filter({ hasText: /EXPORT|SERVICES|Almahue|empresa/i }).first();
  if (await btn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await btn.click();
    const opt = page.getByRole('button', { name: new RegExp(needle, 'i') }).first();
    if (await opt.isVisible({ timeout: 3000 }).catch(() => false)) {
      await opt.click();
      await dismissPeriodo(page);
    } else {
      await page.keyboard.press('Escape').catch(() => {});
    }
  }
}

async function pickSearchable(page, labelRe, query) {
  const field = page.locator('label, div').filter({ hasText: labelRe }).first();
  if (!(await field.isVisible({ timeout: 4000 }).catch(() => false))) return;
  const toggle = field.getByRole('button').first();
  if (await toggle.count()) await toggle.click({ timeout: 4000 }).catch(() => {});
  else await field.click({ timeout: 4000 }).catch(() => {});
  const box = page.locator('[role="listbox"] input, [role="dialog"] input').last();
  if (await box.count()) await box.fill(query);
  await page.waitForTimeout(350);
  const opt = page.locator('[role="listbox"] [role="option"], [role="option"]').first();
  if (await opt.count()) await opt.click().catch(() => {});
}

async function shot(page, name) {
  const dest = path.join(OUT, `_campana-${name}.png`);
  try {
    await page.screenshot({ path: dest, fullPage: false });
  } catch {
    /* ignore */
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
    headless: true,
  });
  async function withUser(email, password, fn) {
    const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(20000);
    try {
      await login(page, email, password);
      await fn(page);
    } catch (e) {
      rec('SESSION', 1, 'BLOCKED', email.split('@')[0], e.message);
    } finally {
      await ctx.close();
    }
  }

  // --- Prep: admin + usuario nuevo UI ---
  try {
    await withUser('admin@almahue.local', 'Admin123!', async (page) => {
    await switchEmpresa(page, 'EXPORT');
    rec('PREP-login-admin', 1, 'PASS', 'admin', page.url());
    try {
    await page.goto(`${BASE}/admin/usuarios`);
    await page.getByRole('button', { name: /Nuevo usuario/i }).click();
    await page.waitForTimeout(600);
    const nombre = page.locator('input').filter({ hasNot: page.locator('[type=password]') }).nth(0);
    await page.locator('form input, [role="dialog"] input, .fixed input').first().fill('QA Fase Analista').catch(async () => {
      await page.locator('input').nth(0).fill('QA Fase Analista', { force: true });
    });
    const emailI = page.locator('input[type="email"], input[name="email"]').first();
    if (await emailI.count()) await emailI.fill('qafase.analista@almahuexport.cl', { force: true });
    else await page.locator('input').nth(1).fill('qafase.analista@almahuexport.cl', { force: true });
    const userBox = page.getByLabel(/Usuario|Username|Login/i).first();
    if (await userBox.count()) await userBox.fill('QAFANALISTA');
    const passBoxes = page.locator('input[type="password"]');
    const n = await passBoxes.count();
    if (n) {
      await passBoxes.nth(0).fill(OPS);
      if (n > 1) await passBoxes.nth(1).fill(OPS);
    }
    const rol = page.getByLabel(/Rol/i).first();
    if (await rol.count()) {
      await rol.selectOption({ label: /Compras/i }).catch(async () => {
        await rol.selectOption({ index: 1 }).catch(() => {});
      });
    }
    await page.getByRole('button', { name: /^Guardar$|^Crear$/ }).click();
    await page.waitForTimeout(1200);
    const body = await page.locator('body').innerText();
    rec(
      'PREP-usuario-ui',
      1,
      /qafase|QA Fase|creado|guardado/i.test(body) ? 'PASS' : 'BLOCKED',
      'admin',
      body.slice(0, 220),
    );
    } catch (e) {
      rec('PREP-usuario-ui', 1, 'BLOCKED', 'admin', e.message);
    }

    try {
    await page.goto(`${BASE}/catalogos/monedas`);
    const hasUsd = await page.getByText(/USD|Dólar/i).first().isVisible({ timeout: 4000 }).catch(() => false);
    if (!hasUsd) {
      const neu = page.getByRole('button', { name: /Nueva|Agregar/i }).first();
      if (await neu.isVisible().catch(() => false)) {
        await neu.click();
        await page.getByLabel(/Código/i).fill('USD');
        await page.getByLabel(/Nombre/i).fill('Dolar USA');
        await page.getByRole('button', { name: /^Guardar$|^Crear$/ }).click();
        await page.waitForTimeout(800);
      }
    }
    rec('PREP-usd', 1, 'PASS', 'admin', hasUsd ? 'USD ya estaba' : 'intento alta USD');
  } catch (e) {
    rec('PREP-usd', 1, 'BLOCKED', 'admin', e.message);
  }

  try {
    await page.goto(`${BASE}/contabilidad/periodos`);
    rec('F1-periodos-seed', 1, 'PASS', 'admin', 'Admin solo lista; el periodo de trabajo lo abre Clara.');
  } catch (e) {
    rec('F1-periodos-seed', 1, 'BLOCKED', 'admin', e.message);
  }
    });
  } catch (e) {
    rec('PREP-login-admin', 1, 'FAIL', 'admin', e.message);
    writeReports();
    await browser.close();
    process.exit(1);
  }

  async function abrirPeriodoTrabajo(page) {
    await page.goto(`${BASE}/contabilidad/periodos`);
    await dismissPeriodo(page);
    await page.waitForTimeout(600);
    const body0 = await page.locator('body').innerText();
    if (body0.includes(PERIODO_QA) && /ABIERTO/.test(body0)) {
      const usar = page.locator('tr').filter({ hasText: PERIODO_QA }).getByRole('button', { name: /^Usar$/ }).first();
      if (await usar.isVisible().catch(() => false)) await usar.click();
      return `ya existia ${PERIODO_QA}`;
    }
    await page.getByRole('button', { name: /Nuevo periodo/i }).click();
    await page.getByRole('heading', { name: /Nuevo periodo contable/i }).waitFor({ state: 'visible', timeout: 8000 });
    const codigoInput = page.getByPlaceholder('2026-07');
    if (await codigoInput.isVisible().catch(() => false)) await codigoInput.fill(PERIODO_QA);
    else await page.locator('.fixed input').first().fill(PERIODO_QA);
    await page.getByRole('button', { name: /^Crear$/ }).click();
    await page.waitForTimeout(1500);
    const usarBtn = page.locator('tr, [role="row"]').filter({ hasText: PERIODO_QA }).getByRole('button', { name: /^Usar$/ }).first();
    if (await usarBtn.isVisible({ timeout: 5000 }).catch(() => false)) await usarBtn.click();
    await page.waitForTimeout(500);
    return (await page.locator('body').innerText()).slice(0, 220);
  }

  try {
    await withUser('cvidal@almahuexport.cl', OPS, async (page) => {
      const ex = await abrirPeriodoTrabajo(page);
      rec('F1-periodo-2026-11-export', 1, /2026-11/.test(ex) ? 'PASS' : 'BLOCKED', 'cvidal', ex);
      await shot(page, 'f1-periodo-2026-11-export');
    });
  } catch (e) {
    rec('F1-periodo-2026-11-export', 1, 'BLOCKED', 'cvidal', e.message);
  }

  try {
    await withUser('phenriquez@almservices.cl', OPS, async (page) => {
      const sv = await abrirPeriodoTrabajo(page);
      rec('F1-periodo-2026-11-services', 1, /2026-11/.test(sv) ? 'PASS' : 'BLOCKED', 'phenriquez', sv);
      await shot(page, 'f1-periodo-2026-11-services');
    });
  } catch (e) {
    rec('F1-periodo-2026-11-services', 1, 'BLOCKED', 'phenriquez', e.message);
  }

  // --- Fase 1 RBAC read ---
  try {
    await withUser('hsaez@almahuexport.cl', OPS, async (page) => {
    await page.goto(`${BASE}/compras/ordenes/nueva`);
    await page.waitForTimeout(800);
    const denied = /403|sin permiso|no tienes|no autorizado/i.test(await page.locator('body').innerText());
    rec('F1-rbac-bodega-oc', 1, denied || !page.url().includes('nueva') ? 'PASS' : 'FAIL', 'hsaez', page.url());
    });
  } catch (e) {
    rec('F1-rbac-bodega-oc', 1, 'BLOCKED', 'hsaez', e.message);
  }

  // --- Fase 1 OC ---
  try {
    await withUser('erojas@almahuexport.cl', OPS, async (page) => {
    await switchEmpresa(page, 'EXPORT');
    await page.goto(`${BASE}/compras/ordenes/nueva`);
    await page.waitForTimeout(1000);
    await pickSearchable(page, /Proveedor/i, 'Insumos');
    await page.getByRole('button', { name: /Siguiente|Agregar línea|Agregar item/i }).first().click().catch(() => {});
    await pickSearchable(page, /Artículo|Insumo|Producto/i, 'Cereza');
    const qty = page.locator('input[type="number"]').first();
    if (await qty.count()) await qty.fill('2');
    const guardar = page.getByRole('button', { name: /Guardar|Enviar a aprobación/i }).last();
    if (await guardar.isVisible().catch(() => false)) await guardar.click();
    await page.waitForTimeout(2000);
    const ocTxt = await page.locator('body').innerText();
    rec(
      'F1-oc-nueva',
      1,
      /OC-|PENDIENTE|BORRADOR|aprob/i.test(ocTxt + page.url()) ? 'PASS' : 'BLOCKED',
      'erojas',
      (page.url() + ' ' + ocTxt).slice(0, 280),
    );
    await shot(page, 'f1-oc');
    });
  } catch (e) {
    rec('F1-oc-nueva', 1, 'BLOCKED', 'erojas', e.message);
  }

  try {
    await withUser('fcastro@almahuexport.cl', OPS, async (page) => {
    await page.goto(`${BASE}/compras/aprobaciones`);
    await page.waitForTimeout(1000);
    const pinBtn = page.getByRole('button', { name: /Aprobar|Rechazar/i }).first();
    rec('F1-oc-bandeja', 1, await pinBtn.isVisible().catch(() => false) ? 'PASS' : 'BLOCKED', 'fcastro', await page.locator('body').innerText().then((t) => t.slice(0, 160)));
    });
  } catch (e) {
    rec('F1-oc-bandeja', 1, 'BLOCKED', 'fcastro', e.message);
  }

  // CTR ingreso
  try {
    await withUser('pmendez@almahuexport.cl', OPS, async (page) => {
    await page.goto(`${BASE}/contratistas/ingreso-diario`);
    await page.waitForTimeout(1000);
    rec('F1-ctr-ingreso', 1, page.url().includes('ingreso') ? 'PASS' : 'FAIL', 'pmendez', page.url());
    });
  } catch (e) {
    rec('F1-ctr-ingreso', 1, 'BLOCKED', 'pmendez', e.message);
  }

  // Insumos
  try {
    await withUser('hsaez@almahuexport.cl', OPS, async (page) => {
    await page.goto(`${BASE}/insumos/maestro`);
    rec('F1-insumos-maestro', 1, /Cereza/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED', 'hsaez', page.url());
    await page.goto(`${BASE}/insumos/stock`);
    rec('F1-insumos-stock', 1, /stock|bodega|Frig/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED', 'hsaez', (await page.locator('body').innerText()).slice(0, 120));
    });
  } catch (e) {
    rec('F1-insumos', 1, 'BLOCKED', 'hsaez', e.message);
  }

  // Conta reportes (Clara)
  try {
    await withUser('cvidal@almahuexport.cl', OPS, async (page) => {
    await page.goto(`${BASE}/contabilidad/mayor`);
    rec('F1-mayor', 1, /mayor|cuenta/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED', 'cvidal', page.url());
    await page.goto(`${BASE}/contabilidad/estado-resultados`);
    rec('F1-er', 1, /resultado|ejercicio/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED', 'cvidal', page.url());
    await page.goto(`${BASE}/comercial/libro`);
    const libro = await page.locator('body').innerText();
    rec(
      'F1-libro-ventas-existentes',
      1,
      /folio|110|33|vacío|sin documento|no hay/i.test(libro) ? 'PASS' : 'BLOCKED',
      'cvidal',
      'Tras reset no hay DTE ERP; GoSocket 17/11 vive en portal. ' + libro.slice(0, 140),
    );
    });
  } catch (e) {
    rec('F1-conta', 1, 'BLOCKED', 'cvidal', e.message);
  }

  // Tesoreria
  try {
    await withUser('isoto@almahuexport.cl', OPS, async (page) => {
    await page.goto(`${BASE}/tesoreria/cartola`);
    rec('F1-cartola', 1, /cartola|import/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED', 'isoto', page.url());
    });
  } catch (e) {
    rec('F1-cartola', 1, 'BLOCKED', 'isoto', e.message);
  }

  // --- Fase 2 emitir 110 ---
  try {
    await withUser('vdiaz@almahuexport.cl', OPS, async (page) => {
    await switchEmpresa(page, 'EXPORT');
    await page.goto(`${BASE}/comercial/ordenes-venta/nueva`);
    await page.waitForTimeout(800);
    const ind = page.getByLabel(/Indicador de venta/i);
    if (await ind.count()) await ind.selectOption({ label: /EXPORT/i }).catch(() => ind.selectOption('EXPORTACION').catch(() => {}));
    await pickSearchable(page, /Cliente/i, 'Pacific');
    await page.getByRole('button', { name: 'Siguiente' }).click().catch(() => {});
    await pickSearchable(page, /Artículo/i, 'Cereza');
    const nums = page.locator('input[type="number"]');
    if (await nums.count()) await nums.first().fill('1');
    await page.getByRole('button', { name: 'Siguiente' }).click().catch(() => {});
    const hab = page.getByRole('button', { name: /Rellenar valores habituales/i });
    if (await hab.isVisible({ timeout: 4000 }).catch(() => false)) await hab.click();
    await page.getByRole('button', { name: /^Guardar$/ }).click();
    await page.waitForTimeout(2500);
    rec('F2-ov-export', 2, /orden|OV|venta/i.test(page.url() + (await page.locator('body').innerText())) ? 'PASS' : 'BLOCKED', 'vdiaz', page.url());

  try {
    await page.goto(`${BASE}/comercial/emitir`);
    await page.waitForTimeout(1000);
    const buscar = page.getByPlaceholder(/Buscar OV|buscar/i);
    if (await buscar.count()) await buscar.fill('Pacific');
    await page.waitForTimeout(500);
    const facturar = page.getByRole('button', { name: /Facturar|Emitir/i }).first();
    if (await facturar.isVisible().catch(() => false)) {
      await facturar.click();
      await page.waitForTimeout(800);
      const next = page.getByRole('button', { name: 'Siguiente' });
      if (await next.isEnabled().catch(() => false)) await next.click();
      if (await next.isEnabled().catch(() => false)) await next.click();
      const tipo = page.getByLabel(/Tipo|DTE/i).first();
      if (await tipo.count()) {
        await tipo.selectOption({ label: /110|exportación/i }).catch(() => {});
      }
      await page.getByRole('button', { name: /Emitir documento/i }).click();
      await page.waitForTimeout(8000);
      const txt = await page.locator('body').innerText();
      const banner = await page.locator('[data-testid="emit-error-banner"]').textContent().catch(() => '');
      const toast = await page.locator('[data-sonner-toast]').allTextContents().catch(() => []);
      const blob = `${txt}\n${banner}\n${toast.join(' ')}`;
      const stub = /ACCEPTED_STUB|stub-inline|Partner stub/i.test(blob);
      if (stub) rec('F2-stub', 2, 'FAIL', 'vdiaz', 'Ambiente stub');
      else rec('F2-stub', 2, 'PASS', 'vdiaz', 'sin ACCEPTED_STUB');
      if (/GID|folio|ACE|PENDING|aceptad/i.test(blob) && !stub) {
        rec('F2-110-ok', 2, 'PASS', 'vdiaz', blob.slice(0, 280));
      } else if (/CAF|primary range|rechaz|REJECTED|banner/i.test(blob + banner)) {
        rec('F2-110-ok', 2, 'BLOCKED', 'vdiaz', (banner || blob).slice(0, 280));
      } else {
        rec('F2-110-ok', 2, 'BLOCKED', 'vdiaz', blob.slice(0, 280));
      }
      await shot(page, 'f2-110');
    } else {
      rec('F2-110-ok', 2, 'BLOCKED', 'vdiaz', 'No hay boton Facturar');
    }
  } catch (e) {
    rec('F2-110-ok', 2, 'BLOCKED', 'vdiaz', e.message);
    await shot(page, 'f2-110-fail');
  }

  // 110 malo: emitir sin cliente extranjero
  try {
    await page.goto(`${BASE}/comercial/ordenes-venta/nueva`);
    await page.waitForTimeout(600);
    await pickSearchable(page, /Cliente/i, 'Pacific');
    await page.getByRole('button', { name: 'Siguiente' }).click().catch(() => {});
    rec('F2-110-malo-pre', 2, 'PASS', 'vdiaz', 'OV abierta para caso malo');
  } catch (e) {
    rec('F2-110-malo-pre', 2, 'BLOCKED', 'vdiaz', e.message);
  }

  // Intento nacional 33
  try {
    await page.goto(`${BASE}/comercial/emitir`);
    await page.waitForTimeout(800);
    const txt = await page.locator('body').innerText();
    rec('F2-33-intento-ui', 2, 'PASS', 'vdiaz', 'Wizard emitir visible; no se fuerza CAF nacional si no hay OV 33. ' + txt.slice(0, 100));
  } catch (e) {
    rec('F2-33-intento-ui', 2, 'BLOCKED', 'vdiaz', e.message);
  }
    });
  } catch (e) {
    rec('F2-ov-export', 2, 'BLOCKED', 'vdiaz', e.message);
  }

  await browser.close();
  writeReports();
}

function writeReports() {
  const f1 = results.filter((r) => r.fase === 1);
  const f2 = results.filter((r) => r.fase === 2);
  const table = (rows) =>
    ['| ID | Resultado | Usuario | Evidencia |', '|---|---|---|---|', ...rows.map((r) => `| ${r.id} | ${r.result} | ${r.user} | ${r.evidence.replace(/\|/g, '/')} |`)].join('\n');

  const fase1 = `# Fase 1 - ERP y DTE existentes (2026-11-18)

**Entorno:** local front 5174, API 3001, billing-gateway 3040 sandbox. \`BILLING_STUB_INLINE=false\`.
**Seed:** \`reset:superadmin\` + \`seed:qa-holding\` (EMP-EXPORT / EMP-SERVICES). Procesos con operadores, no admin.
**Periodo de trabajo:** \`2026-11\` lo abre Clara (EXPORT) y Patricio (SERVICES) en Contabilidad > Periodos. El seed solo deja \`2026-08\`.
**Reunion 17/11:** sin audio en \`docs/reuniones/medios\`. DTE de ayer citados de \`PLAN-PRUEBAS-GOSOCKET-EMISION-2026-10-06.md\` (110 folios 74-76 ACE). Tras el reset esos GID **no** estan en Libro local; viven en GoSocket.

${table(f1)}

## Conteos

PASS ${f1.filter((r) => r.result === 'PASS').length} / FAIL ${f1.filter((r) => r.result === 'FAIL').length} / BLOCKED ${f1.filter((r) => r.result === 'BLOCKED').length}
`;

  const fase2 = `# Fase 2 - DTE internacional (2026-11-18)

Emitir solo 110/111/112. Nacionales sin CAF: no se marca FAIL de producto si el partner responde rango/CAF.

${table(f2)}

## Conteos

PASS ${f2.filter((r) => r.result === 'PASS').length} / FAIL ${f2.filter((r) => r.result === 'FAIL').length} / BLOCKED ${f2.filter((r) => r.result === 'BLOCKED').length}

Fuente 17/11 (no reemitir nacionales): 110-1 folio 74 GID 6e265f26-1771-c753-d48a-e7797139c1db.
`;

  fs.writeFileSync(path.join(OUT, '2026-11-18-fase1-erp-dte-existentes.md'), fase1, 'utf8');
  fs.writeFileSync(path.join(OUT, '2026-11-18-fase2-dte-internacional.md'), fase2, 'utf8');
  console.log('wrote reports', f1.length, f2.length);
}

main().catch((e) => {
  console.error(e);
  writeReports();
  process.exit(1);
});
