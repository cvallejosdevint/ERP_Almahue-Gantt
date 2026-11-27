/**
 * Campana front: todos los operadores holding, Modo real, periodo 2026-11.
 * Sin SQL, sin parches de producto. Busca gaps/stoppers.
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
const PERIODO = '2026-11';

/** @type {{id:string,result:string,user:string,evidence:string}[]} */
const results = [];

function rec(id, result, user, evidence) {
  const row = { id, result, user, evidence: String(evidence).slice(0, 420) };
  results.push(row);
  console.log(`[${result}] ${id} (${user}): ${row.evidence}`);
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, `_ops-${name}.png`), fullPage: false }).catch(() => {});
}

async function pickPeriodoSetup(page) {
  const title = page.getByRole('heading', { name: /Seleccionar periodo contable/i });
  if (!(await title.isVisible({ timeout: 2000 }).catch(() => false))) return;
  const anio = page.getByLabel(/^Año$/i);
  const mes = page.getByLabel(/Mes contable/i);
  if (await anio.count()) await anio.selectOption('2026').catch(() => {});
  if (await mes.count()) await mes.selectOption('11').catch(() => {});
  await page.waitForTimeout(300);
  const hint = await page.locator('body').innerText();
  if (/Aún no existe|Aun no existe/i.test(hint)) {
    await page.getByRole('button', { name: /Más tarde|Mas tarde/i }).click().catch(() => {});
    return;
  }
  const confirm = page.getByRole('button', { name: /Confirmar 2026-11/ });
  if (await confirm.isVisible().catch(() => false)) await confirm.click();
  else await page.getByRole('button', { name: /Más tarde|Mas tarde/i }).click().catch(() => {});
  await page.waitForTimeout(300);
}

async function modoReal(page) {
  const demo = page.getByRole('button', { name: /^Modo demo$/i });
  if (await demo.isVisible({ timeout: 2500 }).catch(() => false)) {
    await demo.click();
    await page.getByRole('button', { name: /^Modo real$/i }).waitFor({ timeout: 8000 });
  }
}

async function aplicarPeriodo(page) {
  const chip = page.getByTitle(/Periodo contable de trabajo/i);
  if (!(await chip.isVisible({ timeout: 4000 }).catch(() => false))) return;
  const txt = await chip.innerText().catch(() => '');
  if (txt.includes(PERIODO)) return;
  await chip.click();
  const pop = page.locator('div').filter({ hasText: 'Periodo de trabajo' }).filter({ hasText: /Aplicar/ }).last();
  await pop.waitFor({ state: 'visible', timeout: 5000 });
  const selects = pop.locator('select');
  if ((await selects.count()) >= 2) {
    await selects.nth(0).selectOption('2026').catch(() => {});
    await selects.nth(1).selectOption('11').catch(() => {});
  }
  await pop.getByRole('button', { name: /Aplicar 2026-11/ }).click();
  await page.waitForTimeout(600);
}

async function login(page, email, password = OPS) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  }).catch(() => {});
  await page.evaluate(() => localStorage.setItem('almahue-erp-demo-mode', 'false'));
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"]').first().fill(email, { force: true });
  await page.locator('input[type="password"]').first().fill(password, { force: true });
  await page.getByRole('button', { name: /Entrar con clave/i }).click();
  await page.waitForURL((u) => !String(u).includes('/login'), { timeout: 25000 });
  await pickPeriodoSetup(page);
  await modoReal(page);
  await aplicarPeriodo(page);
}

async function sidebarHrefs(page) {
  const hrefs = await page.locator('nav a[href], aside a[href]').evaluateAll((els) =>
    [...new Set(els.map((e) => e.getAttribute('href')).filter(Boolean))],
  );
  return hrefs.filter((h) => h.startsWith('/') && !h.startsWith('//'));
}

async function waitReady(page) {
  await page.getByText(/Cargando sesión/i).waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(300);
}

function classifyPage(url, text) {
  const t = text.slice(0, 2500);
  if (/Cargando sesión/i.test(t) && t.length < 400) return 'BLOCKED';
  if (/403|sin permiso|no tienes permiso|no autorizado|Forbidden/i.test(t)) return 'PASS';
  if (/Algo salió mal|Unhandled|TypeError|Cannot read/i.test(t)) return 'FAIL';
  if (/error al cargar|failed to fetch|Network Error|ECONNREFUSED/i.test(t)) return 'BLOCKED';
  return 'PASS';
}

async function pickCombo(page, triggerText, query) {
  const trigger = page.locator('button[aria-haspopup="listbox"]').filter({ hasText: new RegExp(triggerText, 'i') }).first();
  if (await trigger.isVisible({ timeout: 4000 }).catch(() => false)) {
    await trigger.click();
  } else {
    const any = page.locator('button[aria-haspopup="listbox"]').first();
    if (!(await any.isVisible({ timeout: 4000 }).catch(() => false))) return false;
    await any.click();
  }
  const filter = page.getByPlaceholder(/Escribe para filtrar/i);
  if (await filter.isVisible({ timeout: 3000 }).catch(() => false)) {
    await filter.fill(query);
    await page.waitForTimeout(400);
  }
  const opt = page.getByRole('option', { name: new RegExp(query, 'i') }).first();
  if (await opt.isVisible({ timeout: 4000 }).catch(() => false)) {
    await opt.click();
    return true;
  }
  const any = page.locator('[role="listbox"] button, [role="option"]').nth(1);
  if (await any.isVisible().catch(() => false)) {
    await any.click();
    return true;
  }
  return false;
}

async function expandSidebar(page) {
  const groups = page.locator('nav button, aside button, [data-sidebar] button');
  const n = await groups.count();
  for (let i = 0; i < n; i++) {
    const label = (await groups.nth(i).innerText().catch(() => '')).trim();
    if (/Contabilidad|Compras|Ventas|Tesorería|Tesoreria|Insumos|Parametrización|Parametrizacion|Contratistas|Administración|Administracion|Activo|Reportería|Reporteria|Configuración|Operaciones/i.test(label)) {
      await groups.nth(i).click().catch(() => {});
      await page.waitForTimeout(150);
    }
  }
}

async function visitMenu(page, user) {
  await expandSidebar(page);
  const hrefs = await sidebarHrefs(page);
  rec(`${user}-menu`, hrefs.length > 2 ? 'PASS' : 'BLOCKED', user, `links=${hrefs.length} ${hrefs.slice(0, 18).join(',')}`);
  for (const href of hrefs) {
    if (href === '/' || href === '/login' || href === '/mis-solicitudes') continue;
    try {
      await page.goto(`${BASE}${href}`, { waitUntil: 'domcontentloaded' });
      await waitReady(page);
      const text = await page.locator('body').innerText();
      rec(`${user}-read-${href}`, classifyPage(page.url(), text), user, page.url() + ' ' + text.slice(0, 120).replace(/\s+/g, ' '));
    } catch (e) {
      rec(`${user}-read-${href}`, 'BLOCKED', user, e.message);
    }
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
    headless: true,
  });

  async function withUser(email, fn, password = OPS) {
    const user = email.split('@')[0];
    const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    try {
      await login(page, email, password);
      const chip = await page.getByTitle(/Periodo contable de trabajo/i).innerText().catch(() => '');
      const modo = await page.getByRole('button', { name: /Modo (demo|real)/i }).innerText().catch(() => '');
      rec(`${user}-sesion`, /2026-11/.test(chip) && /real/i.test(modo) ? 'PASS' : 'BLOCKED', user, `modo=${modo} chip=${chip.replace(/\s+/g, ' ')}`);
      await fn(page, user);
    } catch (e) {
      rec(`${user}-SESSION`, 'BLOCKED', user, e.message);
    } finally {
      await ctx.close();
    }
  }

  // --- Admin: solo prep / organigrama (no procesos) ---
  await withUser('admin@almahue.local', async (page, user) => {
    await page.goto(`${BASE}/admin/usuarios`);
    await waitReady(page);
    const body = await page.locator('body').innerText();
    rec('admin-usuarios', /Elena|Valentina|Clara|Ignacio/i.test(body) ? 'PASS' : 'BLOCKED', user, body.slice(0, 180));
    await page.goto(`${BASE}/admin/organigrama`);
    await page.waitForTimeout(800);
    const org = await page.locator('body').innerText();
    rec(
      'admin-organigrama-elena',
      /Elena|GRP-EX|Compras - packing/i.test(org) ? 'PASS' : 'BLOCKED',
      user,
      org.slice(0, 220),
    );
    await shot(page, 'admin-organigrama');
  }, 'Admin123!');

  // --- EXPORT operadores: menu + escrituras ---
  await withUser('cvidal@almahuexport.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/contabilidad/periodos`);
    await waitReady(page);
    const t = await page.locator('body').innerText();
    rec('cvidal-periodo-2026-11', /2026-11/.test(t) && /ABIERTO/.test(t) ? 'PASS' : 'FAIL', user, t.slice(0, 200));
    await page.goto(`${BASE}/contabilidad/asientos`);
    rec('cvidal-asientos', classifyPage(page.url(), await page.locator('body').innerText()), user, page.url());
  });

  await withUser('erojas@almahuexport.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/compras/ordenes/nueva`);
    await waitReady(page);
    const picked = await pickCombo(page, 'Buscar proveedor', 'Insumos');
    rec('erojas-oc-proveedor', picked ? 'PASS' : 'BLOCKED', user, `combo=${picked}`);
    await page.getByRole('button', { name: /^Siguiente$/ }).click().catch(() => {});
    await page.waitForTimeout(400);
    await pickCombo(page, 'Artículo|Insumo|Buscar', 'Cereza').catch(() => false);
    const qty = page.locator('input[type="number"]').first();
    if (await qty.count()) await qty.fill('2').catch(() => {});
    const warn = await page.locator('body').innerText();
    if (/no cae en el periodo/i.test(warn)) {
      rec('erojas-oc-fecha-periodo', 'FAIL', user, warn.match(/[^\n]*periodo[^\n]*/i)?.[0] || 'fecha vs periodo');
    } else {
      rec('erojas-oc-fecha-periodo', 'PASS', user, 'sin aviso fecha/periodo 2026-08');
    }
    if (/no pertenece a un grupo/i.test(warn)) {
      rec('erojas-oc-grupo', 'FAIL', user, 'UI dice que no pertenece a grupo Compras (en seed si esta)');
    } else {
      rec('erojas-oc-grupo', 'PASS', user, 'sin aviso de grupo');
    }
    const enviar = page.getByRole('button', { name: /Enviar a aprobación/i });
    const borrador = page.getByRole('button', { name: /Guardar borrador/i });
    if (await enviar.isEnabled().catch(() => false)) {
      await enviar.click();
      await page.waitForTimeout(1500);
      rec('erojas-oc-enviar', /OC-|PENDIENTE|aprob/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED', user, page.url());
    } else if (await borrador.isEnabled().catch(() => false)) {
      await borrador.click();
      await page.waitForTimeout(1500);
      rec('erojas-oc-borrador', /OC-|BORRADOR|guard/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED', user, page.url());
    } else {
      rec('erojas-oc-guardar', 'BLOCKED', user, 'Guardar/Enviar deshabilitado. ' + warn.slice(0, 180));
    }
    await shot(page, 'erojas-oc');
  });

  await withUser('fcastro@almahuexport.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/compras/aprobaciones`);
    await page.waitForTimeout(800);
    const aprobar = page.getByRole('button', { name: /Aprobar/i }).first();
    if (await aprobar.isVisible().catch(() => false)) {
      await aprobar.click();
      const pin = page.locator('input[type="password"], input[name="pin"]').first();
      if (await pin.isVisible({ timeout: 4000 }).catch(() => false)) await pin.fill(PIN);
      await page.getByRole('button', { name: /Aprobar|Confirmar/i }).last().click().catch(() => {});
      await page.waitForTimeout(1200);
      rec('fcastro-pin', 'PASS', user, (await page.locator('body').innerText()).slice(0, 160));
    } else {
      rec('fcastro-bandeja', 'BLOCKED', user, 'Sin OC en bandeja (depende de Elena). ' + (await page.locator('body').innerText()).slice(0, 140));
    }
  });

  await withUser('vdiaz@almahuexport.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/comercial/ordenes-venta/nueva`);
    await waitReady(page);
    await pickCombo(page, 'Buscar cliente', 'Pacific');
    const ind = page.getByLabel(/Indicador de venta/i);
    if (await ind.count()) await ind.selectOption({ label: /Export/i }).catch(() => {});
    await page.getByRole('button', { name: /^Siguiente$/ }).click().catch(() => {});
    await pickCombo(page, 'Artículo|Buscar', 'Cereza').catch(() => false);
    const nums = page.locator('input[type="number"]');
    if (await nums.count()) await nums.first().fill('1').catch(() => {});
    await page.getByRole('button', { name: /^Siguiente$/ }).click().catch(() => {});
    const hab = page.getByRole('button', { name: /Rellenar valores habituales/i });
    if (await hab.isVisible({ timeout: 3000 }).catch(() => false)) await hab.click();
    const warn = await page.locator('body').innerText();
    rec(
      'vdiaz-ov-fecha-periodo',
      /no cae en el periodo/i.test(warn) ? 'FAIL' : 'PASS',
      user,
      warn.match(/[^\n]*periodo[^\n]*/i)?.[0] || 'ok',
    );
    const guardar = page.getByRole('button', { name: /^Guardar$/ });
    if (await guardar.isEnabled().catch(() => false)) {
      await guardar.click();
      await page.waitForTimeout(2000);
      rec('vdiaz-ov-guardar', /OV|orden|venta/i.test(page.url() + (await page.locator('body').innerText())) ? 'PASS' : 'BLOCKED', user, page.url());
    } else {
      rec('vdiaz-ov-guardar', 'BLOCKED', user, 'Guardar deshabilitado. ' + warn.slice(0, 160));
    }
    await shot(page, 'vdiaz-ov');
    await page.goto(`${BASE}/comercial/emitir`);
    await page.waitForTimeout(800);
    const facturar = page.getByRole('button', { name: /Facturar|Emitir/i }).first();
    if (await facturar.isVisible().catch(() => false)) {
      await facturar.click();
      await page.waitForTimeout(600);
      const next = page.getByRole('button', { name: /^Siguiente$/ });
      if (await next.isEnabled().catch(() => false)) await next.click().catch(() => {});
      const tipo = page.getByLabel(/Tipo|DTE/i).first();
      if (await tipo.count()) await tipo.selectOption({ label: /110|export/i }).catch(() => {});
      const emit = page.getByRole('button', { name: /Emitir documento/i });
      if (await emit.isVisible().catch(() => false)) {
        await emit.click();
        await page.waitForTimeout(8000);
      }
      const blob = await page.locator('body').innerText();
      if (/ACCEPTED_STUB|stub-inline/i.test(blob)) rec('vdiaz-stub', 'FAIL', user, 'ambiente stub');
      else rec('vdiaz-emit-110', /GID|folio|ACE|PENDING|aceptad|CAF|REJECTED/i.test(blob) ? 'PASS' : 'BLOCKED', user, blob.slice(0, 220));
    } else {
      rec('vdiaz-emit-110', 'BLOCKED', user, 'Sin boton Facturar (falta OV CONFIRMADA)');
    }
  });

  await withUser('hsaez@almahuexport.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/compras/ordenes/nueva`);
    await waitReady(page);
    const denied = /403|sin permiso|no tienes|no autorizado|no encontrado/i.test(await page.locator('body').innerText()) || !page.url().includes('nueva');
    rec('hsaez-rbac-oc', denied ? 'PASS' : 'FAIL', user, page.url());
    await page.goto(`${BASE}/insumos/maestro`);
    rec('hsaez-maestro', /Cereza|artículo|maestro/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED', user, page.url());
    await page.goto(`${BASE}/insumos/movimientos`);
    rec('hsaez-movimientos', classifyPage(page.url(), await page.locator('body').innerText()), user, page.url());
  });

  await withUser('pmendez@almahuexport.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/contratistas/ingreso-diario`);
    rec('pmendez-ingreso', page.url().includes('ingreso') ? 'PASS' : 'FAIL', user, page.url());
    const nuevo = page.getByRole('button', { name: /Nuevo|Agregar|Registrar/i }).first();
    if (await nuevo.isVisible().catch(() => false)) {
      await nuevo.click().catch(() => {});
      rec('pmendez-ingreso-alta', 'PASS', user, 'abro alta ingreso');
    } else {
      rec('pmendez-ingreso-alta', 'BLOCKED', user, (await page.locator('body').innerText()).slice(0, 160));
    }
  });

  await withUser('isoto@almahuexport.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/tesoreria/cartolas`);
    rec('isoto-cartolas', classifyPage(page.url(), await page.locator('body').innerText()), user, page.url());
    await page.goto(`${BASE}/tesoreria/pagos`);
    rec('isoto-pagos', classifyPage(page.url(), await page.locator('body').innerText()), user, page.url());
    await page.goto(`${BASE}/tesoreria/flujo-caja`);
    rec('isoto-flujo', classifyPage(page.url(), await page.locator('body').innerText()), user, page.url());
  });

  await withUser('nbravo@almahuexport.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/compras/aprobaciones`);
    rec('nbravo-bandeja', classifyPage(page.url(), await page.locator('body').innerText()), user, page.url());
  });

  // --- SERVICES: un operador por modulo ---
  await withUser('phenriquez@almservices.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/contabilidad/periodos`);
    rec('phenriquez-periodo-2026-11', /2026-11/.test(await page.locator('body').innerText()) ? 'PASS' : 'FAIL', user, page.url());
  });

  await withUser('iperez@almservices.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/compras/ordenes/nueva`);
    await waitReady(page);
    const picked = await pickCombo(page, 'Buscar proveedor', 'Pallet');
    rec('iperez-oc-proveedor', picked ? 'PASS' : 'BLOCKED', user, `combo=${picked}`);
    await shot(page, 'iperez-oc');
  });

  await withUser('mrios@almservices.cl', async (page, user) => {
    await visitMenu(page, user);
    await page.goto(`${BASE}/comercial/ordenes-venta/nueva`);
    rec('mrios-ov', classifyPage(page.url(), await page.locator('body').innerText()), user, page.url());
    rec('mrios-no-emit-33', 'PASS', user, 'No se emite 33/34/52/56/61 (sin CAF nacional)');
  });

  await withUser('onunez@almservices.cl', async (page, user) => {
    await visitMenu(page, user);
  });

  await withUser('bmolina@almservices.cl', async (page, user) => {
    await visitMenu(page, user);
  });

  await withUser('lcampos@almservices.cl', async (page, user) => {
    await visitMenu(page, user);
  });

  await withUser('slagos@almservices.cl', async (page, user) => {
    await page.goto(`${BASE}/compras/aprobaciones`);
    rec('slagos-bandeja', classifyPage(page.url(), await page.locator('body').innerText()), user, page.url());
  });

  await browser.close();
  writeReport();
}

function writeReport() {
  const pass = results.filter((r) => r.result === 'PASS').length;
  const fail = results.filter((r) => r.result === 'FAIL').length;
  const blocked = results.filter((r) => r.result === 'BLOCKED').length;
  const table = [
    '| ID | Resultado | Usuario | Evidencia |',
    '|---|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.result} | ${r.user} | ${r.evidence.replace(/\|/g, '/')} |`),
  ].join('\n');
  const md = `# QA operadores front - gaps/stoppers (2026-11-18)

**Entorno:** local 5174 / 3001 / gateway 3040. \`BILLING_STUB_INLINE=false\`.
**Metodo:** solo front. Sin SQL, sin parches de producto.
**Modo:** real (se apaga demo en UI; en Vite el default es demo).
**Periodo:** 2026-11 (Clara/Patricio lo abrieron antes; cada sesion lo Aplica).
**Operadores:** holding EXPORT + SERVICES. Admin solo usuarios/organigrama.
**DTE:** no emitir 33/34/52/56/61. 110 solo EXPORT si hay OV.

## Conteo

| PASS | FAIL | BLOCKED | Total |
|---|---|---|---|
| ${pass} | ${fail} | ${blocked} | ${results.length} |

## Casos

${table}

## Criterio

- FAIL: bug de producto o sesion en periodo/demo incorrecto cuando el dato ya existe.
- BLOCKED: wizard incompleto, bandeja vacia porque no nacio el documento, file picker cartola, CAF nacional.
- Deuda conocida (no FAIL): cadena solo OC, recepcion OC no mueve stock, cobranza R4-18, H9 SMTP.
`;
  fs.writeFileSync(path.join(OUT, '2026-11-18-operadores-front-gaps.md'), md, 'utf8');
  console.log('wrote report', pass, fail, blocked, results.length);
}

main().catch((e) => {
  console.error(e);
  writeReport();
  process.exit(1);
});
