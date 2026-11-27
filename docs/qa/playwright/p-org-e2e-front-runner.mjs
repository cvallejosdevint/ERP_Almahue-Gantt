/**
 * Runner Playwright P-ORG (solo front, sin API de aprobacion).
 * Ejecutar por bloques con MCP browser_run_code_unsafe.
 *
 * Convencion: glosa QA-E2E-P-ORG-{caso}-2026-11-23
 * Proveedor: Buscar proveedor… > 76.210 > Insumos Packing Sur
 * Area: boton area > comercio exterior
 * Items: cuenta compra, centro PACK, **elemento** (ej. 1501; si no, modal bloquea Enviar), cant 1, precio = neto (15.000.000 o 15000000)
 * P-ORG-25: preferir Compras + tipo Insumos (no solo /insumos/ordenes/nueva si emisor no es jefe de area). Aprobacion JT: /insumos/aprobaciones
 */
export async function pickSearch(page, triggerNameRe, filter, optionRe) {
  await page.getByRole('button', { name: triggerNameRe }).click();
  await page.getByPlaceholder(/Escribe para filtrar/i).fill(filter);
  await page.waitForTimeout(400);
  await page.getByRole('option', { name: optionRe }).first().click();
}

export async function loginFront(page, email, pass = 'demo123') {
  const BASE = 'http://localhost:5174';
  await page.context().clearCookies();
  await page.goto(`${BASE}/login`);
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('almahue-erp-demo-mode', 'false');
  });
  await page.reload();
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(pass);
  await page.getByRole('button', { name: 'Entrar con clave' }).click();
  await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 30000 });
  const conf = page.getByRole('button', { name: 'Confirmar 2026-11' });
  if (await conf.isVisible().catch(() => false)) await conf.click();
}

export async function createOcComex(page, { tag, netoFormatted, fecha, vacaciones }) {
  const BASE = 'http://localhost:5174';
  await page.goto(`${BASE}/compras/ordenes/nueva`);
  await page.waitForTimeout(1500);
  await pickSearch(page, /Buscar proveedor/, '76.210', /Insumos Packing/i);
  if (fecha) {
    const f = page.locator('input[type="date"]').first();
    if (await f.count()) await f.fill(fecha);
  }
  await pickSearch(page, /Seleccione area|Comercio|area del gasto/i, 'comercio', /comercio exterior/i);
  if (vacaciones) {
    const vac = page.getByRole('button', { name: /Jefe del area|vacaciones/i }).first();
    const label = await vac.textContent();
    if (label?.includes('Jefe del area')) {
      await vac.click();
      await page.getByRole('option').nth(1).click().catch(() => {});
    }
  }
  await page.getByRole('button', { name: '2. Ítems' }).click();
  await page.waitForTimeout(800);
  const line = page.locator('.rounded.border').first();
  await line.getByRole('textbox').first().fill(tag);
  const cuentaBtn = line.getByRole('button', { name: /Seleccionar|5-1|6-1/ }).first();
  if ((await cuentaBtn.textContent())?.includes('Seleccionar')) {
    await cuentaBtn.click();
    await page.getByPlaceholder(/Escribe para filtrar/i).fill('mano de obra');
    await page.getByRole('option', { name: /Gasto mano de obra/i }).first().click();
  }
  const ccBtn = line.getByRole('button', { name: /^Seleccionar|PACK/ }).filter({ hasNotText: 'ASESORIA' }).first();
  if ((await ccBtn.textContent())?.includes('Seleccionar')) {
    await ccBtn.click();
    await page.getByPlaceholder(/Escribe para filtrar/i).fill('PACK');
    await page.getByRole('option', { name: /PACK/i }).first().click();
  }
  const elBtn = line.locator('button').filter({ hasText: /Seleccionar|SERVICIO PACKING|Elemento/ }).last();
  if ((await elBtn.textContent())?.includes('Seleccionar')) {
    await elBtn.click();
    await page.getByRole('option').first().click();
  }
  await line.getByRole('spinbutton').fill('1');
  await line.getByRole('textbox').nth(1).fill(netoFormatted);
  await page.getByRole('button', { name: 'Enviar a aprobación' }).click();
  await page.waitForTimeout(8000);
  const txt = await page.locator('main').innerText();
  return txt.match(/OC-2026-\d{4}/)?.[0] ?? null;
}

export async function aprobarPendientesFront(page, { approverEmail, folioPrefix = 'OC-2026', pin = '4821' }) {
  const BASE = 'http://localhost:5174';
  await loginFront(page, approverEmail);
  let n = 0;
  for (let i = 0; i < 15; i++) {
    await page.goto(`${BASE}/compras/aprobaciones?estado=PENDIENTE`);
    await page.waitForTimeout(2000);
    await page.getByPlaceholder(/Buscar OC/i).fill('');
    const row = page.locator('table tbody tr').filter({ hasText: folioPrefix }).first();
    if (!(await row.count())) break;
    const monto = await row.innerText();
    if (!/PENDIENTE/i.test(monto)) break;
    await row.getByRole('button', { name: 'Aprobar' }).click();
    await page.waitForTimeout(500);
    await page.locator('input[maxlength="4"]').first().fill(pin);
    await page.getByRole('button', { name: 'Aprobar', exact: true }).last().click();
    await page.waitForTimeout(4000);
    n++;
  }
  return n;
}