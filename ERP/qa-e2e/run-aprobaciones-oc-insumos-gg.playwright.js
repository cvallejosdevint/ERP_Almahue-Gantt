async (page) => {
  const BASE = 'http://localhost:5174';
  const MONTOS_PREVIEW = [
    1_000_000,
    2_000_000,
    2_000_001,
    5_000_000,
    10_000_000,
    10_000_001,
    12_000_000,
    25_000_000,
    31_000_000,
  ];

  const names = (t) => ({
    silvia: /Silvia Rios/i.test(t),
    marcos: /Marcos Tapia/i.test(t),
    renata: /Renata Vidal/i.test(t),
    admin: /admin@almahue/i.test(t),
  });

  const logout = async () => {
    const b = page.getByRole('button', { name: /Cerrar sesión/i });
    if (await b.count()) await b.click();
    await page.waitForTimeout(700);
    await page.goto(`${BASE}/login`);
    await page.locator('input[name="email"]').waitFor({ timeout: 20000 });
  };

  const login = async (email) => {
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill('demo123');
    await page.getByRole('button', { name: 'Entrar con clave' }).click();
    await page.waitForTimeout(1800);
    if (page.url().includes('/login')) throw new Error('Login fallo ' + email);
  };

  const fillLinea = async (desc, price) => {
    await page.locator('xpath=//*[contains(text(),"Descripción")]/following::input[1]').fill(desc);
    const sel = page.getByRole('button', { name: 'Seleccionar…' }).first();
    if (await sel.count()) {
      await sel.click();
      await page.getByPlaceholder('Escribe para filtrar').fill('6-1-01-01-001');
      await page.waitForTimeout(400);
      await page.getByRole('option').first().click();
      await page.waitForTimeout(400);
    }
    await page.locator('input[type="number"]').first().fill('1');
    await page.locator('xpath=//*[contains(text(),"Precio unit")]/following::input[1]').fill(String(price));
    const ccBtn = page.locator('xpath=//*[contains(text(),"Centro de costo")]/following::button[1]');
    await ccBtn.click();
    await page.getByRole('option', { name: /1002/ }).click();
    await page.waitForTimeout(400);
    const elBtn = page.locator('xpath=//*[contains(text(),"Elemento de costo")]/following::button[1]');
    if (!(await elBtn.isDisabled())) {
      await elBtn.click();
      await page.waitForTimeout(300);
      const elOpts = await page.getByRole('option').allTextContents();
      const real = elOpts.find((o) => !/solicitar|administrador/i.test(o));
      if (real) await page.getByRole('option', { name: real, exact: true }).first().click().catch(async () => {
        await page.getByRole('option').filter({ hasText: real }).first().click();
      });
    }
    await page.waitForTimeout(700);
  };

  const setPrice = async (price) => {
    const inp = page.locator('xpath=//*[contains(text(),"Precio unit")]/following::input[1]');
    await inp.fill('');
    await inp.fill(String(price));
    await page.waitForTimeout(900);
  };

  const readCadena = async () => {
    const el = page.locator('h3:has-text("Cadena de aprobación")').locator('xpath=..');
    if (!(await el.count())) return { text: '(sin cadena)', ...names('') };
    const text = (await el.innerText()).replace(/\s+/g, ' ');
    return { text, ...names(text) };
  };

  const openWizard = async (path) => {
    await page.goto(BASE + path);
    await page.waitForTimeout(1400);
    await page.getByRole('button', { name: /Buscar proveedor/i }).click();
    await page.getByRole('option', { name: /ALM SERVICES/i }).click();
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.waitForTimeout(800);
  };

  const previewTipo = async (path, label) => {
    await openWizard(path);
    await fillLinea(label + ' preview', 1_000_000);
    const out = [];
    for (const m of MONTOS_PREVIEW) {
      await setPrice(m);
      const c = await readCadena();
      out.push({ monto: m, silvia: c.silvia, marcos: c.marcos, renata: c.renata, admin: c.admin, text: c.text });
    }
    return out;
  };

  const enviar = async (path, desc, price) => {
    await openWizard(path);
    await fillLinea(desc, price);
    const cadena = await readCadena();
    const [resp] = await Promise.all([
      page.waitForResponse((r) => /ordenes-compra/.test(r.url()) && r.request().method() === 'POST', { timeout: 25000 }),
      page.getByRole('button', { name: 'Enviar a aprobación' }).click(),
    ]);
    const body = await resp.json().catch(() => ({}));
    return {
      numero: body.numero,
      estado: body.estado,
      tipo: body.tipo,
      pasos: (body.aprobacionCadena || []).length,
      cadena: cadena.text,
      error: body.message || body.error || null,
      who: names(cadena.text),
    };
  };

  const verBandeja = async (path) => {
    await page.goto(BASE + path);
    await page.waitForTimeout(900);
    const box = page.getByTitle('mostrar todos los periodos');
    if (await box.count()) {
      await box.check({ force: true }).catch(async () => { await box.click({ force: true }); });
    }
    await page.waitForTimeout(1100);
    return (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  };

  const aprobarNumero = async (bandejaPath, numero) => {
    const before = await verBandeja(bandejaPath);
    const row = page.locator('tr, [role="row"]').filter({ hasText: numero }).first();
    if (!(await row.count()) || !(await row.isVisible().catch(() => false))) {
      return { numero, ok: false, beforeHas: before.includes(numero), toast: [], afterHas: before.includes(numero), note: 'no esta en bandeja' };
    }
    await row.getByRole('button', { name: 'Aprobar' }).click();
    await page.waitForTimeout(400);
    await page.locator('input[type="password"]').first().fill('4821');
    await page.getByRole('button', { name: /Sí, aprobar OC/i }).click();
    await page.waitForTimeout(2000);
    const toast = await page.locator('[data-sonner-toast]').allInnerTexts();
    const after = await verBandeja(bandejaPath);
    return { numero, ok: true, beforeHas: before.includes(numero), afterHas: after.includes(numero), toast };
  };

  await logout().catch(() => {});
  await login('dpalma.dig@almahuexport.cl');
  const nav = await page.locator('nav').innerText();

  const previewOc = await previewTipo('/compras/ordenes/nueva', 'OC compras');
  const previewInsumos = await previewTipo('/insumos/ordenes/nueva', 'OC insumos');

  const envios = [];
  envios.push({ caso: 'OC 5M', ...(await enviar('/compras/ordenes/nueva', 'OC 5M gerencia N2', 5_000_000)) });
  envios.push({ caso: 'INS 1M', ...(await enviar('/insumos/ordenes/nueva', 'Insumos 1M jefatura', 1_000_000)) });
  envios.push({ caso: 'INS 5M', ...(await enviar('/insumos/ordenes/nueva', 'Insumos 5M gerencia N2', 5_000_000)) });
  envios.push({ caso: 'INS 12M', ...(await enviar('/insumos/ordenes/nueva', 'Insumos 12M GG', 12_000_000)) });

  const oc5 = envios.find((e) => e.caso === 'OC 5M');
  const ins1 = envios.find((e) => e.caso === 'INS 1M');
  const ins5 = envios.find((e) => e.caso === 'INS 5M');
  const ins12 = envios.find((e) => e.caso === 'INS 12M');

  const firmas = [];

  await logout();
  await login('srios.jef@almahuexport.cl');
  firmas.push({ quien: 'Silvia', bandeja: 'compras', ...(await aprobarNumero('/compras/aprobaciones', oc5.numero)) });
  firmas.push({ quien: 'Silvia', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins1.numero)) });
  firmas.push({ quien: 'Silvia', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins5.numero)) });
  firmas.push({ quien: 'Silvia', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins12.numero)) });

  await logout();
  await login('mtapia.n2@almahuexport.cl');
  const marcosCompras = await verBandeja('/compras/aprobaciones');
  const marcosInsumos = await verBandeja('/insumos/aprobaciones');
  firmas.push({ quien: 'Marcos', bandeja: 'compras', ...(await aprobarNumero('/compras/aprobaciones', oc5.numero)) });
  firmas.push({ quien: 'Marcos', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins1.numero)) });
  firmas.push({ quien: 'Marcos', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins5.numero)) });
  firmas.push({ quien: 'Marcos', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins12.numero)) });

  await logout();
  await login('rvidal.gg@almahuexport.cl');
  const renataCompras = await verBandeja('/compras/aprobaciones');
  const renataInsumos = await verBandeja('/insumos/aprobaciones');
  firmas.push({ quien: 'Renata', bandeja: 'compras', ...(await aprobarNumero('/compras/aprobaciones', oc5.numero)) });
  firmas.push({ quien: 'Renata', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins1.numero)) });
  firmas.push({ quien: 'Renata', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins5.numero)) });
  firmas.push({ quien: 'Renata', bandeja: 'insumos', ...(await aprobarNumero('/insumos/aprobaciones', ins12.numero)) });

  return {
    menuInsumos: /Órdenes de insumos|Aprobaciones/i.test(nav) && /Insumos/i.test(nav),
    previewOc,
    previewInsumos,
    envios,
    firmas,
    marcosVe: {
      oc5: marcosCompras.includes(oc5.numero),
      ins1: marcosInsumos.includes(ins1.numero),
      ins5: marcosInsumos.includes(ins5.numero),
      ins12: marcosInsumos.includes(ins12.numero),
    },
    renataVe: {
      oc5: renataCompras.includes(oc5.numero),
      ins1: renataInsumos.includes(ins1.numero),
      ins5: renataInsumos.includes(ins5.numero),
      ins12: renataInsumos.includes(ins12.numero),
    },
  };
}
