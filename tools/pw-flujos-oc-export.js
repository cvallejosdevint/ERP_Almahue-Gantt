async (page) => {
  const BASE = 'http://localhost:5174';
  const PIN = '4821';
  const PASS = 'demo123';
  const log = [];
  const mark = (m) => { log.push(m); console.log(m); };

  async function dismissPeriod() {
    const conf = page.getByRole('button', { name: /Confirmar 2026-10/ });
    if (await conf.count()) {
      await conf.click();
      await page.waitForTimeout(400);
    }
    const later = page.getByRole('button', { name: 'Más tarde' });
    if (await later.count()) {
      await later.click();
      await page.waitForTimeout(300);
    }
  }

  async function login(email) {
    await page.goto(`${BASE}/login`);
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(PASS);
    await page.getByRole('button', { name: 'Entrar con clave' }).click();
    await page.waitForFunction(() => !location.pathname.includes('/login'), { timeout: 20000 });
    await page.waitForTimeout(600);
    await dismissPeriod();
    mark(`login ${email} -> ${page.url()}`);
  }

  async function logout() {
    const btn = page.getByRole('button', { name: 'Cerrar sesión' });
    if (await btn.count()) {
      await btn.click();
      await page.waitForURL(/\/login/, { timeout: 15000 });
    } else {
      await page.goto(`${BASE}/login`);
    }
    await page.waitForTimeout(400);
  }

  async function pickSearchable(placeholder, query) {
    await page.getByRole('button', { name: new RegExp(placeholder) }).first().click();
    const search = page.locator('input[placeholder="Buscar…"], input[placeholder*="Buscar"]').last();
    await search.fill(query);
    await page.waitForTimeout(300);
    const opt = page.getByRole('option').first();
    if (await opt.count()) {
      await opt.click();
      return;
    }
    await page.locator('[role="listbox"] button, [role="option"], div[role="option"]').first().click();
  }

  async function fillWizard({ areaContains, destContains, glosa, tipo }) {
    await page.waitForTimeout(800);
    await pickSearchable('Buscar proveedor', 'Insumos Packing');
    const fecha = page.locator('input[type="date"]').first();
    await fecha.fill('2026-10-15');
    if (tipo === 'INSUMOS') {
      await page.locator('select').filter({ has: page.locator('option[value="INSUMOS"]') }).first().selectOption('INSUMOS');
    }
    const area = page.locator('select').filter({ has: page.locator('option', { hasText: areaContains }) }).first();
    const val = await area.locator('option', { hasText: areaContains }).first().getAttribute('value');
    if (!val) throw new Error(`area no encontrada: ${areaContains}`);
    await area.selectOption(val);
    await page.waitForTimeout(800);
    if (destContains) {
      const dest = page.locator('select').filter({ has: page.locator('option', { hasText: destContains }) }).first();
      const dv = await dest.locator('option', { hasText: destContains }).first().getAttribute('value');
      if (dv) await dest.selectOption(dv);
    }
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.waitForTimeout(500);
    if (tipo === 'INSUMOS') {
      const artBtn = page.getByRole('button', { name: /código o nombre|artículo/i }).first();
      if (await artBtn.count()) {
        await artBtn.click();
        await page.waitForTimeout(200);
        const any = page.locator('[role="option"], [role="listbox"] button').first();
        if (await any.count()) await any.click();
      }
    } else {
      await page.getByLabel('Descripción').first().fill(glosa);
    }
    const desc = page.getByLabel('Descripción').first();
    if (await desc.count()) {
      const v = await desc.inputValue();
      if (!v) await desc.fill(glosa);
    }
    const qty = page.locator('input[type="number"]').first();
    if (await qty.count()) await qty.fill('1');
    const precio = page.getByLabel(/Precio|precio/).first();
    if (await precio.count()) await precio.fill('150000');
    const cta = page.locator('select').filter({ has: page.locator('option', { hasText: /5-|gasto|insumo|costo/i }) }).first();
    if (await cta.count()) {
      const cv = await cta.locator('option').nth(1).getAttribute('value');
      if (cv) await cta.selectOption(cv);
      await page.waitForTimeout(400);
    } else {
      const anyCta = page.locator('select').filter({ hasText: 'Cuenta' }).or(page.getByLabel('Cuenta contable *'));
    }
    const ctaSel = page.locator('label:has-text("Cuenta contable")').locator('xpath=following::select[1]');
    if (await ctaSel.count()) {
      const opts = await ctaSel.locator('option').allTextContents();
      const pick = opts.find((t) => t && !t.includes('Seleccionar') && t.trim());
      if (pick) {
        const ov = await ctaSel.locator('option', { hasText: pick.slice(0, 12) }).first().getAttribute('value');
        if (ov) await ctaSel.selectOption(ov);
      }
    }
    await page.waitForTimeout(400);
    const ccSel = page.locator('label:has-text("Centro de costo")').locator('xpath=following::select[1]');
    if (await ccSel.count()) {
      const opts = await ccSel.locator('option').allTextContents();
      const pick = opts.find((t) => t && !t.includes('Seleccionar') && !t.includes('Solicitar') && !t.includes('Elige'));
      if (pick) {
        const ov = await ccSel.locator('option', { hasText: pick.slice(0, 8) }).first().getAttribute('value');
        if (ov) await ccSel.selectOption(ov);
      }
    }
    const elSel = page.locator('label:has-text("Elemento")').locator('xpath=following::select[1]');
    if (await elSel.count()) {
      const disabled = await elSel.isDisabled();
      if (!disabled) {
        const opts = await elSel.locator('option').allTextContents();
        const pick = opts.find((t) => t && !t.includes('Seleccionar') && !t.includes('Solicitar') && t.trim());
        if (pick) {
          const ov = await elSel.locator('option', { hasText: pick.slice(0, 8) }).first().getAttribute('value');
          if (ov) await elSel.selectOption(ov);
        }
      }
    }
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.waitForTimeout(600);
    const cadenaTxt = await page.locator('text=Cadena de aprobación').locator('xpath=..').innerText().catch(() => '');
    mark(`cadena: ${cadenaTxt.slice(0, 400)}`);
    await page.getByRole('button', { name: 'Enviar a aprobación' }).click();
    await page.waitForTimeout(2500);
    const toast = await page.locator('[data-sonner-toast], li[role="status"]').allTextContents();
    mark(`toast: ${toast.join(' | ')}`);
    mark(`url after send: ${page.url()}`);
  }

  async function approveUntilDone(maxSteps) {
    for (let i = 0; i < maxSteps; i++) {
      await page.goto(`${BASE}/compras/aprobaciones?estado=PENDIENTE`);
      await page.waitForTimeout(800);
      await dismissPeriod();
      const aprobar = page.getByRole('button', { name: 'Aprobar' }).first();
      if (!(await aprobar.count()) || !(await aprobar.isVisible().catch(() => false))) {
        const empty = await page.locator('table').innerText().catch(() => '');
        mark(`bandeja sin Aprobar i=${i} table=${empty.slice(0, 200)}`);
        return 'vacia';
      }
      await aprobar.click();
      await page.waitForTimeout(400);
      const pin = page.locator('input[type="password"], input[autocomplete="one-time-code"], input[inputmode="numeric"]').first();
      if (await pin.count()) await pin.fill(PIN);
      else {
        const any = page.locator('input').nth(0);
        await any.fill(PIN);
      }
      await page.getByRole('button', { name: 'Aprobar' }).last().click();
      await page.waitForTimeout(2000);
      const toast = await page.locator('[data-sonner-toast], li[role="status"]').allTextContents();
      mark(`firma ${i}: ${toast.join(' | ')}`);
      if (toast.some((t) => /sigue|siguiente/i.test(t))) {
        mark('necesita otro eslabon - caller must switch user');
        return 'sigue';
      }
      if (toast.some((t) => /aprobad/i.test(t))) return 'ok';
    }
    return 'max';
  }

  // --- 1 Sigrid -> Mario (GAF Gestion)
  await login('scespedes@almahuexport.cl');
  await page.goto(`${BASE}/compras/ordenes/nueva`);
  await fillWizard({
    areaContains: 'Gestión',
    destContains: null,
    glosa: 'QA-25-11 Sigrid GAF-GEST servicio packing',
    tipo: 'SERVICIO',
  });
  await logout();
  await login('mario.ubillo@almahuexport.cl');
  let r = await approveUntilDone(2);
  mark(`mario result ${r}`);
  if (r === 'sigue') {
    await logout();
    await login('javillela@almahuexport.cl');
    r = await approveUntilDone(2);
    mark(`agustin result ${r}`);
  }
  await logout();

  // --- 2 Sigrid dest Agustin si aparece en combo
  await login('scespedes@almahuexport.cl');
  await page.goto(`${BASE}/compras/ordenes/nueva`);
  await fillWizard({
    areaContains: 'Gestión',
    destContains: 'Agustin',
    glosa: 'QA-25-11 Sigrid dest Agustin vacaciones',
    tipo: 'SERVICIO',
  });
  await logout();
  await login('javillela@almahuexport.cl');
  mark(`agustin dest ${await approveUntilDone(2)}`);
  await logout();

  // --- 3 Comex Elena -> Pia
  await login('erojas@almahuexport.cl');
  await page.goto(`${BASE}/compras/ordenes/nueva`);
  await fillWizard({
    areaContains: 'Comercio Exterior',
    destContains: null,
    glosa: 'QA-25-11 Elena Comex flete',
    tipo: 'SERVICIO',
  });
  await logout();
  await login('pmaulen@almahuexport.cl');
  r = await approveUntilDone(2);
  mark(`pia result ${r}`);
  if (r === 'sigue') {
    await logout();
    await login('mclaro@almahuexport.cl');
    mark(`martin result ${await approveUntilDone(2)}`);
  }
  await logout();

  // --- 4 Roxana abastecimiento
  await login('rgonzalez@almahuexport.cl');
  await page.goto(`${BASE}/insumos/ordenes/nueva`);
  try {
    await fillWizard({
      areaContains: 'Abastecimiento',
      destContains: null,
      glosa: 'QA-25-11 Roxana abastecimiento',
      tipo: 'INSUMOS',
    });
  } catch (e) {
    mark(`roxana insumos error ${e.message}; fallback compras servicio`);
    await page.goto(`${BASE}/compras/ordenes/nueva`);
    await fillWizard({
      areaContains: 'Abastecimiento',
      destContains: null,
      glosa: 'QA-25-11 Roxana abastecimiento servicio',
      tipo: 'SERVICIO',
    });
  }
  await logout();
  await login('blagos@almahuexport.cl');
  r = await approveUntilDone(2);
  mark(`jt compras bandeja ${r}`);
  if (r === 'vacia') {
    await page.goto(`${BASE}/insumos/aprobaciones?estado=PENDIENTE`);
    await page.waitForTimeout(800);
    const aprobar = page.getByRole('button', { name: 'Aprobar' }).first();
    if (await aprobar.count()) {
      await aprobar.click();
      const pin = page.locator('input').first();
      await pin.fill(PIN);
      await page.getByRole('button', { name: 'Aprobar' }).last().click();
      await page.waitForTimeout(1500);
      mark(`jt insumos ${(await page.locator('[data-sonner-toast]').allTextContents()).join('|')}`);
    }
  }
  if (r === 'sigue') {
    await logout();
    await login('mclaro@almahuexport.cl');
    mark(`martin insumos ${await approveUntilDone(2)}`);
  }

  return log;
}
