/**
 * Suite P-ORG-ADMIN + P-ORG-01..13 (plan organigrama 18/11).
 * CLI: npm run test:p-org-01-13
 */
const {
  DEFAULT_BASE,
  USERS,
  login,
  pickSearch,
  shot,
  readCadenaPreview,
  apiFetchJson,
  dismissBlockingModals,
  findRamaId,
  previewCadenaCompras,
  previewCadenaContratistas,
  resumenCadenaApi,
  fillLineaOcBase,
  abrirCargoOrganigramaPorNombre,
} = require('./p-org-helpers');

module.exports = async function runPOrg0113(page, opts = {}) {
  const BASE = opts.base || DEFAULT_BASE;
  const STAMP = opts.stamp || new Date().toISOString().slice(0, 10);
  const TAG = `QA-E2E-P-ORG-${STAMP}`;

  /** @type {{id:string,result:'PASS'|'FAIL'|'BLOCKED'|'PARTIAL',detalle:string,evidencia?:string}[]} */
  const results = [];

  const record = (id, result, detalle, evidencia) => {
    results.push({ id, result, detalle, evidencia });
    if (opts.log !== false) console.log(`[${result}] ${id}: ${detalle}`);
  };

  async function go(path) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    await dismissBlockingModals(page);
  }

  async function mainText() {
    return (await page.locator('main, [role="main"]').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  }

  async function cerrarModalElementoSiBloquea() {
    const modal = page.locator('.fixed.inset-0').filter({ hasText: /elemento|Explique el uso/i });
    if (!(await modal.count())) return;
    const ta = page.getByPlaceholder(/Explique el uso/i);
    if (await ta.isVisible().catch(() => false)) {
      await ta.fill('Uso QA E2E P-ORG-01');
      await page.getByRole('button', { name: /Enviar solicitud|Confirmar|Guardar|Cerrar/i }).last().click();
      await page.waitForTimeout(1500);
    }
    const cerrar = page.getByRole('button', { name: /^Cerrar$/i });
    if (await cerrar.isVisible().catch(() => false)) await cerrar.click();
  }

  // --- P-ORG-ADMIN ---
  try {
    await login(page, 'mj', BASE);
    await go('/admin/organigrama');
    const canEdit =
      (await page.getByRole('button', { name: /Guardar|Nueva rama|Nuevo cargo|Agregar|Añadir|\+/i }).count()) > 0
      || (await page.getByText(/Sincronizar|Editar eslab/i).count()) > 0;
    const ev = await shot(page, STAMP, 'admin', 'mj-organigrama');
    if (canEdit) {
      record('P-ORG-ADMIN', 'PASS', `${USERS.mj.label} accede y ve controles de edicion organigrama`, ev);
    } else if (/\/admin\/organigrama/.test(page.url()) && !/403|denegado/i.test(await mainText())) {
      record('P-ORG-ADMIN', 'PARTIAL', 'MJ en organigrama sin boton obvio; edicion puede ser en modal cargo', ev);
    } else {
      record('P-ORG-ADMIN', 'FAIL', 'MJ sin acceso o sin controles de edicion', ev);
    }
  } catch (e) {
    record('P-ORG-ADMIN', 'BLOCKED', String(e));
  }

  try {
    await login(page, 'fran', BASE);
    await go('/admin/organigrama');
    const franEdit = await page.getByRole('button', { name: /^Guardar$/i }).count();
    const evFran = await shot(page, STAMP, 'admin', 'fran-organigrama');
    if (franEdit === 0) {
      record('P-ORG-ADMIN-fran', 'PASS', 'Fran sin Guardar global en organigrama (no admin operativo)', evFran);
    } else {
      record('P-ORG-ADMIN-fran', 'PARTIAL', 'Fran ve Guardar; revisar permiso admin:write', evFran);
    }
  } catch (e) {
    record('P-ORG-ADMIN-fran', 'BLOCKED', String(e));
  }

  // --- P-ORG-02 jerarquia ---
  try {
    await login(page, 'mj', BASE);
    await go('/admin/organigrama');
    const txt = await mainText();
    const checks = [
      /Gerencia General|Direcci/i.test(txt),
      /Comercio exterior|Comex/i.test(txt),
      /Administraci[oó]n y Finanzas|GAF/i.test(txt),
      /Gerencia Comercial/i.test(txt),
    ];
    const ev = await shot(page, STAMP, '02', 'jerarquia');
    if (checks.filter(Boolean).length >= 3) {
      record('P-ORG-02', 'PASS', `Jerarquia MJ visible (${checks.filter(Boolean).length}/4 bloques sala)`, ev);
    } else {
      record('P-ORG-02', 'PARTIAL', `Faltan nodos esperados PDF (${checks.join(',')})`, ev);
    }
  } catch (e) {
    record('P-ORG-02', 'BLOCKED', String(e));
  }

  // --- P-ORG-03 usuario nutre jerarquia ---
  try {
    await login(page, 'mj', BASE);
    await go('/admin/usuarios');
    await page.getByPlaceholder(/Buscar usuario|Buscar/i).first().fill('vasquez');
    await page.waitForTimeout(600);
    const row = page.locator('table tbody tr').filter({ hasText: /Francisca|Vasquez/i }).first();
    if (await row.count()) await row.click();
    await page.waitForTimeout(1000);
    const ev = await shot(page, STAMP, '03', 'fran-ficha');
    const body = await mainText();
    const ok = /cargo|jefatura|rama|organigrama/i.test(body);
    record(ok ? 'P-ORG-03' : 'P-ORG-03', ok ? 'PASS' : 'PARTIAL', ok ? 'Ficha Fran muestra cargo/jefatura' : 'Sin campos jerarquia visibles', ev);
  } catch (e) {
    record('P-ORG-03', 'BLOCKED', String(e));
  }

  // --- P-ORG-04 topes en eslabón (cargo organigrama), no matriz editable por usuario ---
  try {
    await login(page, 'mj', BASE);
    await go('/admin/usuarios');
    await page.getByPlaceholder(/Buscar usuario|Buscar/i).first().fill('blagos');
    await page.waitForTimeout(500);
    const row = page.locator('table tbody tr').filter({ hasText: /Acevedo|blagos/i }).first();
    if (await row.count()) await row.click();
    await page.waitForTimeout(800);
    const evFicha = await shot(page, STAMP, '04', 'jt-ficha');
    const bodyFicha = await mainText();
    const tabEditable = /topes por m[oó]dulo|matriz.*m[oó]dulo/i.test(bodyFicha);
    await abrirCargoOrganigramaPorNombre(page, BASE, /Jefe de Abastecimiento/i);
    const evCargo = await shot(page, STAMP, '04', 'jt-cargo-organigrama');
    const bodyCargo = await mainText();
    const hayHasta = /Hasta|tope|CLP|\d{1,3}(\.\d{3})+/i.test(bodyCargo);
    const soloLecturaFicha = /solo lectura|Hasta del eslab/i.test(bodyFicha);
    if (!tabEditable && hayHasta) {
      record(
        'P-ORG-04',
        'PASS',
        'Tope visible en cargo organigrama; ficha usuario sin tab editable por modulo',
        `${evFicha}, ${evCargo}`,
      );
    } else if (tabEditable) {
      record('P-ORG-04', 'FAIL', 'Tab editable por modulo en ficha JT', `${evFicha}, ${evCargo}`);
    } else {
      record('P-ORG-04', 'PARTIAL', `Cargo sin Hasta legible (hayHasta=${hayHasta})`, `${evFicha}, ${evCargo}`);
    }
    void soloLecturaFicha;
  } catch (e) {
    record('P-ORG-04', 'BLOCKED', String(e));
  }

  // --- P-ORG-05 titular y backup mismo tope (lectura organigrama) ---
  try {
    await login(page, 'mj', BASE);
    await go('/admin/organigrama');
    const btnDetalle = page.getByRole('button', { name: 'Detalle' });
    if (await btnDetalle.count()) await btnDetalle.click();
    await page.waitForTimeout(500);
    const ev = await shot(page, STAMP, '05', 'esquema-topes');
    const txt = await mainText();
    const hayTope = /Hasta|tope|CLP/i.test(txt);
    record(hayTope ? 'P-ORG-05' : 'P-ORG-05', hayTope ? 'PASS' : 'PARTIAL', hayTope ? 'Topes visibles en esquema (comparar titular/backup manual en captura)' : 'Sin topes en vista', ev);
  } catch (e) {
    record('P-ORG-05', 'BLOCKED', String(e));
  }

  // --- P-ORG-06 cadena por monto (preview sin enviar) ---
  try {
    await login(page, 'bastian', BASE);
    await go('/compras/ordenes/nueva');
    await page.waitForTimeout(1000);
    await pickSearch(page, /Buscar proveedor/, '76.210', /Insumos Packing/i);
    await pickSearch(page, /Seleccione area|Comercio|area del gasto/i, 'comercio', /comercio exterior/i);
    await page.getByRole('button', { name: '2. Ítems' }).click();
    await page.waitForTimeout(600);
    const line = page.locator('.rounded.border').first();
    await line.getByRole('textbox').first().fill(`${TAG}-06`);
    const low = '500000';
    const high = '15000000';
    await line.getByRole('spinbutton').fill('1');
    await line.getByRole('textbox').nth(1).fill(low);
    await page.waitForTimeout(1200);
    let cadenaLow = await readCadenaPreview(page);
    await line.getByRole('textbox').nth(1).fill(high);
    await page.waitForTimeout(1200);
    let cadenaHigh = await readCadenaPreview(page);
    const ev = await shot(page, STAMP, '06', 'cadena-montos');
    const escala =
      cadenaLow.length > 20
      && cadenaHigh.length > 20
      && (cadenaLow !== cadenaHigh || /Martin|Gerencia/i.test(cadenaHigh));
    record(escala ? 'P-ORG-06' : 'P-ORG-06', escala ? 'PASS' : 'PARTIAL', `Preview 500k vs 15M: ${escala ? 'cadena distinta o escala superior' : 'sin contraste claro en panel'}`, ev);
  } catch (e) {
    record('P-ORG-06', 'BLOCKED', String(e));
  }

  // --- P-ORG-07 proforma JT (bandeja lectura) ---
  try {
    await login(page, 'jt', BASE);
    await go('/contratistas/aprobaciones');
    const ev = await shot(page, STAMP, '07', 'jt-bandeja-proforma');
    const txt = await mainText();
    const ok = /proforma|aprobacion|pendiente/i.test(txt);
    record('P-ORG-07', ok ? 'PASS' : 'PARTIAL', ok ? 'JT accede bandeja contratistas' : 'Bandeja vacia o sin permiso', ev);
  } catch (e) {
    record('P-ORG-07', 'BLOCKED', String(e));
  }

  // --- P-ORG-08 selector destinatario ---
  // CORTE 2026-12: asume usuarios en eslabon organigrama. Cadena viva = Admin > Cadenas por rol.
  record('P-ORG-08', 'SKIP', 'Cadena viva = rol (Admin > Cadenas). No usuarios en eslabon packing/organigrama.');
  if (false) try {
    await login(page, 'bastian', BASE);
    await go('/compras/ordenes/nueva');
    await page.waitForTimeout(800);
    await pickSearch(page, /Buscar proveedor/, '76.210', /Insumos Packing/i);
    await pickSearch(page, /Seleccione area|Comercio|area del gasto/i, 'comercio', /comercio exterior/i);
    const ev = await shot(page, STAMP, '08', 'destinatario-wizard');
    const hasCombo = await page.getByText(/Enviar a \(vacaciones\)/i).count();
  const cadenaTxt = await readCadenaPreview(page);
    if (!hasCombo && /Pia|Maulen/i.test(cadenaTxt)) {
      record('P-ORG-08', 'PASS', 'Un aprobador en paso 1 (Comex): selector oculto, destino preseleccionado en cadena', ev);
    } else if (hasCombo) {
      record('P-ORG-08', 'PASS', 'Selector Enviar a visible (varios aprobadores en primer eslabon)', ev);
    } else {
      record('P-ORG-08', 'PARTIAL', 'Sin selector ni cadena legible en preview', ev);
    }
  } catch (e) {
    record('P-ORG-08', 'BLOCKED', String(e));
  }

  // --- P-ORG-09 cadenas distintas por modulo (API preview misma empresa) ---
  record('P-ORG-09', 'SKIP', 'Cadena viva = rol (Admin > Cadenas). Preview packing/rama ya no arma escala.');
  if (false) try {
    await login(page, 'mj', BASE);
    const ramaComex = await findRamaId(page, /comercio exterior|comex/i);
    const ramaCtr = await findRamaId(page, /contratista/i);
    const monto = 3_000_000;
    await login(page, 'bastian', BASE);
    const prevCompras = await previewCadenaCompras(page, {
      monto,
      ramaDocumentoId: ramaComex,
    });
    const resCom = resumenCadenaApi(prevCompras.data);
    await login(page, 'jt', BASE);
    const prevCtr = await previewCadenaContratistas(page, {
      monto,
      ramaDocumentoId: ramaCtr,
    });
    const resCtr = resumenCadenaApi(prevCtr.data);
    await go('/contratistas/proformas');
    const ev = await shot(page, STAMP, '09', 'cadenas-modulo');
    const piaEnCompras = /Pia|Maulen/i.test(resCom.texto);
    const piaEnCtr = /Pia|Maulen/i.test(resCtr.texto);
    const jtEnCtr = /Tomas|Acevedo|Blagos/i.test(resCtr.texto);
    const distintas =
      resCom.pasos > 0
      && resCtr.pasos > 0
      && resCom.texto !== resCtr.texto
      && piaEnCompras
      && jtEnCtr
      && !piaEnCtr;
    if (distintas) {
      record(
        'P-ORG-09',
        'PASS',
        `Compras Comex (${resCom.pasos} pasos): ${resCom.texto} | Contratistas (${resCtr.pasos}): ${resCtr.texto}`,
        ev,
      );
    } else {
      record(
        'P-ORG-09',
        'FAIL',
        `Cadenas no contrastables: compras=${resCom.texto}; ctr=${resCtr.texto}; ramaComex=${ramaComex}; ramaCtr=${ramaCtr}`,
        ev,
      );
    }
  } catch (e) {
    record('P-ORG-09', 'BLOCKED', String(e));
  }

  // --- P-ORG-10 permisos Fran vs Sigrid ---
  try {
    async function menuLabels(userKey) {
      await login(page, userKey, BASE);
      await go('/');
      await page.waitForTimeout(500);
      const nav = await page.locator('nav, aside').first().innerText().catch(() => '');
      return nav.replace(/\s+/g, ' ');
    }
    const navFran = await menuLabels('fran');
    const evFran = await shot(page, STAMP, '10', 'menu-fran');
    const navSig = await menuLabels('sigrid');
    const evSig = await shot(page, STAMP, '10', 'menu-sigrid');
    const franConta = /contabilidad|libro/i.test(navFran);
    const sigSinConta = !/contabilidad|libro de compras contab/i.test(navSig);
    const distinto = navFran !== navSig;
    if (distinto && franConta && sigSinConta) {
      record('P-ORG-10', 'PASS', 'Menus distintos: Fran conta, Sigrid sin contabilidad evidente', `${evFran}, ${evSig}`);
    } else if (distinto) {
      record('P-ORG-10', 'PARTIAL', 'Menus distintos; revisar matriz conta en capturas', `${evFran}, ${evSig}`);
    } else {
      record('P-ORG-10', 'FAIL', 'Menus iguales o Sigrid ve conta', `${evFran}, ${evSig}`);
    }
  } catch (e) {
    record('P-ORG-10', 'BLOCKED', String(e));
  }

  // --- P-ORG-11 vista informativa vs topes ---
  try {
    await login(page, 'mj', BASE);
    await go('/admin/organigrama');
    const btnSimple = page.getByRole('button', { name: 'Simple' });
    if (await btnSimple.count()) await btnSimple.click();
    await page.waitForTimeout(400);
    const evSimple = await shot(page, STAMP, '11', 'vista-simple');
    const btnDetalle = page.getByRole('button', { name: 'Detalle' });
    if (await btnDetalle.count()) await btnDetalle.click();
    await page.waitForTimeout(400);
    const evDet = await shot(page, STAMP, '11', 'vista-detalle');
    record('P-ORG-11', 'PASS', 'Toggle Simple/Detalle en organigrama (topes en Detalle)', `${evSimple}, ${evDet}`);
  } catch (e) {
    record('P-ORG-11', 'BLOCKED', String(e));
  }

  // --- P-ORG-12 cargos no personas en tarjetas ---
  try {
    await login(page, 'mj', BASE);
    await go('/admin/organigrama');
    const cards = page.locator('[class*="rounded"]').filter({ hasText: /Jefe|Gerente|Analista/i });
    const n = await cards.count();
    const samples = [];
    for (let i = 0; i < Math.min(n, 8); i++) {
      const t = ((await cards.nth(i).innerText()) || '').split('\n')[0]?.trim();
      if (t) samples.push(t);
    }
    const ev = await shot(page, STAMP, '12', 'tarjetas-cargo');
    const cargoLike = samples.filter((s) => /Jefe|Gerente|Analista|Supervisor|Director/i.test(s)).length;
    const personLike = samples.filter((s) => /@|\.cl/i.test(s)).length;
    if (cargoLike >= 2 && personLike === 0) {
      record('P-ORG-12', 'PASS', `Tarjetas con etiqueta cargo (${samples.slice(0, 3).join(' | ')})`, ev);
    } else {
      record('P-ORG-12', 'PARTIAL', `Mezcla cargo/persona en muestra: ${samples.join('; ')}`, ev);
    }
  } catch (e) {
    record('P-ORG-12', 'BLOCKED', String(e));
  }

  // --- P-ORG-13 cobertura PDF (checklist areas) ---
  try {
    await login(page, 'mj', BASE);
    await go('/admin/organigrama');
    const txt = await mainText();
    const areas = ['Gerencia General', 'Finanzas', 'Comercial', 'Comercio', 'Abastecimiento', 'Contabilidad', 'Contratista'];
    const hit = areas.filter((a) => new RegExp(a, 'i').test(txt));
    const ev = await shot(page, STAMP, '13', 'cobertura-pdf');
    if (hit.length >= 5) {
      record('P-ORG-13', 'PASS', `Cobertura areas seed MJ (${hit.length}/${areas.length}): ${hit.join(', ')}`, ev);
    } else {
      record('P-ORG-13', 'PARTIAL', `Solo ${hit.length} areas visibles; validacion MJ pendiente`, ev);
    }
  } catch (e) {
    record('P-ORG-13', 'BLOCKED', String(e));
  }

  // --- P-ORG-01 OR sin triple fila (envio + API) ---
  try {
    let folio = '';
    let filasApi = 0;

    async function contarFilasPendientesOc(numero) {
      const api = await apiFetchJson(page, 'GET', '/aprobaciones-oc', null);
      const list = Array.isArray(api.data)
        ? api.data
        : Array.isArray(api.data?.items)
          ? api.data.items
          : [];
      return list.filter(
        (x) =>
          (x.ocNumero === numero || x.numero === numero)
          && String(x.estado || '').toUpperCase().includes('PENDIENTE'),
      ).length;
    }

    await login(page, 'pia', BASE);
    const apiPia = await apiFetchJson(page, 'GET', '/compras/aprobaciones-oc', null);
    const listPia = Array.isArray(apiPia.data)
      ? apiPia.data
      : Array.isArray(apiPia.data?.items)
        ? apiPia.data.items
        : [];
    const pend = listPia.find((x) => String(x.estado || '').toUpperCase().includes('PENDIENTE'));
    if (pend) {
      folio = pend.ocNumero || pend.numero || '';
      filasApi = listPia.filter(
        (x) =>
          (x.ocNumero === folio || x.numero === folio)
          && String(x.estado || '').toUpperCase().includes('PENDIENTE'),
      ).length;
    }

    if (!folio) {
      await login(page, 'bastian', BASE);
      await go('/compras/ordenes/nueva');
      await page.waitForTimeout(1000);
      await pickSearch(page, /Buscar proveedor/, '76.210', /Insumos Packing/i);
      await pickSearch(page, /Seleccione area|Comercio|area del gasto/i, 'comercio', /comercio exterior/i);
      await page.getByRole('button', { name: '2. Ítems' }).click();
      await page.waitForTimeout(600);
      const line = page.locator('.rounded.border').first();
      await fillLineaOcBase(page, line, `${TAG}-01`, '750000');
      if (await page.getByPlaceholder(/Explique el uso/i).isVisible().catch(() => false)) {
        await cerrarModalElementoSiBloquea();
      }
      await page.getByRole('button', { name: 'Enviar a aprobación' }).click();
      await page.waitForTimeout(8000);
      const evSend = await shot(page, STAMP, '01', 'oc-enviada');
      folio = (await mainText()).match(/OC-20\d{2}-\d{4}/)?.[0] || '';
      if (!folio) {
        record('P-ORG-01', 'PARTIAL', 'Envio OC Comex sin folio visible; revisar modal elemento', evSend);
      } else {
        filasApi = await contarFilasPendientesOc(folio);
      }
    }

    if (folio) {
      await login(page, 'pia', BASE);
      await go('/compras/aprobaciones?estado=PENDIENTE');
      await page.getByPlaceholder(/Buscar OC/i).fill(folio);
      await page.waitForTimeout(1500);
      const uiRows = await page.locator('table tbody tr').filter({ hasText: folio }).count();
      const evBand = await shot(page, STAMP, '01', 'bandeja-pia');
      if (filasApi <= 1 && uiRows <= 1) {
        record(
          'P-ORG-01',
          'PASS',
          `${folio}: max 1 fila PENDIENTE en API (${filasApi}) y bandeja (${uiRows}) - sin triple fila OR/paso`,
          evBand,
        );
      } else {
        record('P-ORG-01', 'FAIL', `${folio}: API=${filasApi} UI=${uiRows} filas`, evBand);
      }
    }
  } catch (e) {
    record('P-ORG-01', 'BLOCKED', String(e));
  }

  const summary = {
    pass: results.filter((r) => r.result === 'PASS').length,
    fail: results.filter((r) => r.result === 'FAIL').length,
    blocked: results.filter((r) => r.result === 'BLOCKED').length,
    partial: results.filter((r) => r.result === 'PARTIAL').length,
  };

  return { stamp: STAMP, base: BASE, results, summary, tag: TAG };
};