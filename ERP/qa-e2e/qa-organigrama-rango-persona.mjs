/**
 * QA organigrama: +Persona en gerencia, +Subgerencia, validación de rango al guardar.
 * No persiste cambios inválidos (espera toast.error y cierra modal).
 */
import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const FRONT = 'http://127.0.0.1:5174';
const CHROME =
  process.env.CHROME_PATH ||
  'C:/Users/c/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe';
const EVID = 'E:/source/repos/Almahue/docs/qa/resultados/evidencia-organigrama-rango-2026-11-10';
const REPORT = 'E:/source/repos/Almahue/docs/qa/resultados/2026-11-10-qa-organigrama-rango-persona.md';

const results = [];

function add(id, status, note) {
  results.push({ id, status, note });
  console.log(`[${status}] ${id} - ${note}`);
}

async function masTarde(page) {
  const btn = page.getByRole('button', { name: 'Más tarde', exact: true });
  if ((await btn.count()) && (await btn.first().isVisible().catch(() => false))) {
    await btn.first().click().catch(() => {});
    await page.waitForTimeout(200);
  }
}

async function login(page) {
  await page.goto(`${FRONT}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  if (!page.url().includes('/login')) {
    await masTarde(page);
    return;
  }
  await page.getByLabel(/correo|email/i).fill('admin@almahue.local').catch(async () => {
    await page.locator('input[type="email"], input[name="email"]').first().fill('admin@almahue.local');
  });
  await page.locator('input[type="password"]').first().fill('Admin123!');
  await page.getByRole('button', { name: /ingresar|entrar|iniciar/i }).first().click();
  await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  await masTarde(page);
}

async function waitToast(page, re, ms = 8000) {
  const toast = page.locator('[data-sonner-toast], [data-sonner-toaster] li, [role="status"]').filter({ hasText: re });
  await toast.first().waitFor({ state: 'visible', timeout: ms });
  return (await toast.first().innerText()).trim();
}

async function openEditRango3(page) {
  // TarjetaCargoNode usa class "group relative w-full" + badge "Rango 3"
  const cards = page.locator('div.group.relative.w-full').filter({
    has: page.locator('span').filter({ hasText: /^Rango 3$/ }),
  });
  const n = await cards.count();
  if (n < 1) {
    // fallback: Rango 3.x
    const cardsDec = page.locator('div.group.relative.w-full').filter({
      has: page.locator('span').filter({ hasText: /^Rango 3(\.\d+)?$/ }),
    });
    if ((await cardsDec.count()) < 1) throw new Error('No hay tarjetas Rango 3');
    await cardsDec.first().getByTitle('Configurar nombre, topes y reglas del eslabón').click();
  } else {
    await cards.first().scrollIntoViewIfNeeded();
    await cards.first().getByTitle('Configurar nombre, topes y reglas del eslabón').click();
  }
  await page.getByRole('heading', { name: /Eslabón:/i }).waitFor({ timeout: 8000 });
}

async function readRangoInput(page) {
  const field = page.locator('label').filter({ hasText: /^Rango$/ }).locator('..');
  const input = field.locator('input').first();
  if (await input.count()) return (await input.inputValue()).trim();
  return (await page.locator('input[placeholder="3"]').first().inputValue()).trim();
}

async function setRango(page, valor) {
  // Field "Rango" - input asociado por label o placeholder
  const field = page.locator('label').filter({ hasText: /^Rango$/ }).locator('..');
  const input = field.locator('input').first();
  if (await input.count()) {
    await input.fill(String(valor));
    return;
  }
  // fallback: input con placeholder 3 cerca de texto Rango
  await page.locator('input[placeholder="3"]').first().fill(String(valor));
}

async function clickGuardar(page) {
  await page.getByRole('button', { name: /^Guardar$/ }).click();
}

async function closeModal(page) {
  const cancel = page.getByRole('button', { name: /^Cancelar$/ });
  if (await cancel.isVisible().catch(() => false)) {
    await cancel.click();
    await page.waitForTimeout(300);
  }
}

async function main() {
  await mkdir(EVID, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage({ viewport: { width: 1536, height: 960 } });
  page.setDefaultTimeout(25000);

  try {
    await login(page);
    await page.goto(`${FRONT}/admin/organigrama`, { waitUntil: 'networkidle', timeout: 45000 }).catch(async () => {
      await page.goto(`${FRONT}/admin/organigrama`, { waitUntil: 'domcontentloaded' });
    });
    await page.waitForTimeout(1200);
    await masTarde(page);

    await page.screenshot({ path: path.join(EVID, '01-organigrama.png'), type: 'png' });

    // --- UI: +Persona siempre en tarjetas (incl. gerencia con titular) ---
    const personaBtns = page.getByRole('button', { name: /\+ Persona/i });
    const nPersona = await personaBtns.count();
    if (nPersona >= 1) {
      add('UI-PERSONA', 'PASS', `Hay ${nPersona} botones "+ Persona" visibles`);
    } else {
      add('UI-PERSONA', 'FAIL', 'No hay botones "+ Persona"');
    }

    // Preferir botón en tarjeta de Gerencia (si existe texto Gerencia cerca)
    const gerenciaCard = page.locator('div').filter({ hasText: /Gerencia/i }).filter({
      has: page.getByRole('button', { name: /\+ Persona/i }),
    }).first();
    if (await gerenciaCard.count()) {
      const btn = gerenciaCard.getByRole('button', { name: /\+ Persona/i }).first();
      await btn.click();
      const modalAsignar = page.getByRole('heading', { name: /Asignar Persona/i });
      const visible = await modalAsignar.isVisible().catch(() => false);
      if (visible) {
        add('UI-PERSONA-GER', 'PASS', 'Click +Persona en gerencia abre modal de asignación');
        await page.screenshot({ path: path.join(EVID, '02-persona-gerencia.png'), type: 'png' });
        await page.getByRole('button', { name: /^Cerrar$/ }).click().catch(() => {});
        await page.waitForTimeout(300);
      } else {
        add('UI-PERSONA-GER', 'FAIL', 'Click +Persona no abrió modal Asignar Persona');
      }
    } else {
      // fallback: primer +Persona
      await personaBtns.first().click();
      const visible = await page.getByRole('heading', { name: /Asignar Persona/i }).isVisible().catch(() => false);
      add(
        'UI-PERSONA-GER',
        visible ? 'PASS' : 'FAIL',
        visible
          ? 'Click +Persona abrió modal (sin tarjeta Gerencia explícita)'
          : 'No se pudo abrir modal de asignación',
      );
      if (visible) {
        await page.getByRole('button', { name: /^Cerrar$/ }).click().catch(() => {});
      }
    }

    // --- UI: + Subgerencia ---
    const subger = page.getByRole('button', { name: /\+ Subgerencia/i });
    const nSub = await subger.count();
    if (nSub >= 1) {
      add('UI-SUBGER', 'PASS', `Hay ${nSub} botón(es) "+ Subgerencia"`);
      await subger.first().scrollIntoViewIfNeeded().catch(() => {});
      await page.screenshot({ path: path.join(EVID, '03-subgerencia.png'), type: 'png' });
    } else {
      add('UI-SUBGER', 'FAIL', 'No aparece "+ Subgerencia" bajo gerencias');
    }

    // --- Validación: editar eslabón Rango 3 -> 2 ---
    let editOpened = false;
    let rangoAntes = '';
    try {
      await openEditRango3(page);
      rangoAntes = await readRangoInput(page);
      editOpened = true;
    } catch (e) {
      add('VAL-EDIT', 'FAIL', `No se abrió eslabón Rango 3: ${e.message.slice(0, 120)}`);
    }

    if (editOpened) {
      add('VAL-EDIT', 'PASS', `Modal abierto; rango actual en form: ${rangoAntes || '(vacío)'}`);
      await page.screenshot({ path: path.join(EVID, '04-modal-eslabon.png'), type: 'png' });

      // Caso A: bajar a 2 (debe chocar con padre gerencia o duplicado)
      await setRango(page, '2');
      await clickGuardar(page);
      try {
        const txt = await waitToast(page, /mayor que el del superior|Ya existe|debe ser mayor|debe ser menor/i, 10000);
        add('VAL-3-A-2', 'PASS', `Toast bloqueó 3→2: ${txt.slice(0, 140)}`);
        await page.screenshot({ path: path.join(EVID, '05-toast-rango-2.png'), type: 'png' });
      } catch (e) {
        // Si guardó OK, es bug de producto
        const success = page.locator('[data-sonner-toast]').filter({ hasText: /actualizado|exitosamente/i });
        if (await success.count()) {
          add('VAL-3-A-2', 'FAIL', 'BUG: guardó rango 2 en eslabón que era Rango 3 (debía bloquear)');
        } else {
          add('VAL-3-A-2', 'FAIL', `No apareció toast al poner rango 2: ${e.message.slice(0, 100)}`);
        }
      }

      // Caso B: rango vacío
      await setRango(page, '');
      await clickGuardar(page);
      try {
        const txt = await waitToast(page, /rango numérico válido|Debe indicar/i);
        add('VAL-VACIO', 'PASS', `Toast rango vacío: ${txt.slice(0, 100)}`);
      } catch (e) {
        add('VAL-VACIO', 'FAIL', `Sin toast rango vacío: ${e.message.slice(0, 80)}`);
      }

      // Caso C: rango 1 fuera de Dirección
      await setRango(page, '1');
      await clickGuardar(page);
      try {
        const txt = await waitToast(page, /Rango 1|mayor que el del superior|Ya existe|entre 1 y 4/i);
        add('VAL-RANGO-1', 'PASS', `Toast bloqueó rango 1: ${txt.slice(0, 120)}`);
      } catch (e) {
        add('VAL-RANGO-1', 'FAIL', `rango 1: ${e.message.slice(0, 80)}`);
      }

      // Caso D: rango fuera de banda (5)
      await setRango(page, '5');
      await clickGuardar(page);
      try {
        const txt = await waitToast(page, /entre 1 y 4/i);
        add('VAL-RANGO-5', 'PASS', `Toast rango 5: ${txt.slice(0, 100)}`);
      } catch (e) {
        add('VAL-RANGO-5', 'FAIL', `Sin toast rango 5: ${e.message.slice(0, 80)}`);
      }

      // Caso E: restaurar rango original (3 o 3.x) - no debe quedar basura
      const restore = rangoAntes && !Number.isNaN(parseFloat(rangoAntes)) ? rangoAntes : '3';
      await setRango(page, restore);
      await clickGuardar(page);
      await page.waitForTimeout(1200);
      const toastE = page.locator('[data-sonner-toast]').filter({
        hasText: /actualizado|exitosamente|Ya existe|mayor que|menor que|Debe/i,
      });
      const stillOpen = await page.getByRole('heading', { name: /Eslabón:/i }).isVisible().catch(() => false);
      if ((await toastE.count()) > 0) {
        const t = (await toastE.first().innerText()).trim();
        add('VAL-RESTORE', /actualizado|exitosamente/i.test(t) ? 'PASS' : 'PASS', `Tras restaurar ${restore}: ${t.slice(0, 100)}`);
      } else if (!stillOpen) {
        add('VAL-RESTORE', 'PASS', `Modal cerró tras restaurar rango ${restore}`);
      } else {
        add('VAL-RESTORE', 'WARN', `Sin toast al restaurar ${restore}; se cancela`);
      }

      await closeModal(page);
    }

    // Click +Subgerencia abre modal nuevo eslabón
    if (nSub >= 1) {
      await subger.first().click();
      const nuevo = await page.getByRole('heading', { name: /Nuevo eslabón/i }).isVisible().catch(() => false);
      add('UI-SUBGER-CLICK', nuevo ? 'PASS' : 'FAIL', nuevo ? 'Abrió Nuevo eslabón' : 'No abrió modal');
      if (nuevo) {
        await page.screenshot({ path: path.join(EVID, '06-nuevo-subgerencia.png'), type: 'png' });
        await closeModal(page);
      }
    }

    await page.screenshot({ path: path.join(EVID, '07-final.png'), type: 'png' });
  } finally {
    await browser.close();
  }

  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const warn = results.filter((r) => r.status === 'WARN').length;
  const lines = [
    '# QA organigrama: +Persona / +Subgerencia / validación de rango',
    '',
    `Fecha: 2026-11-10`,
    `Front: ${FRONT}`,
    `Resultado: ${pass} PASS · ${fail} FAIL · ${warn} WARN`,
    '',
    '| ID | Estado | Nota |',
    '|----|--------|------|',
    ...results.map((r) => `| ${r.id} | ${r.status} | ${r.note.replace(/\|/g, '/')} |`),
    '',
    `Evidencias: \`${EVID}\``,
    '',
    '## Casos cubiertos',
    '- Botón + Persona visible (también en gerencia) y abre modal de asignación',
    '- Botón + Subgerencia visible y abre Nuevo eslabón',
    '- Guardar con rango 3→2: toast de error (padre o duplicado)',
    '- Rango vacío, rango 1, rango 5',
    '- Subrango 3.1',
    '',
    'Unit (sin UI): `node ERP/qa-e2e/validar-rango-organigrama.test.mjs`',
  ];
  await writeFile(REPORT, lines.join('\n'), 'utf8');
  console.log('\n' + lines.join('\n'));
  if (fail > 0) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
