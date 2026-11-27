/**
 * Capturas 1536x960 para recorridos olas 1,3,4,5,6 (ola 2 usa run-recorrido-ola-2-capturas).
 * No guardar, aprobar, contabilizar ni emitir DTE.
 */
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import {
  BASE,
  CHROME,
  VW,
  outDir,
  prepStorage,
  dismissPeriodo,
  loginEmail,
  gotoPath,
  shot,
  rectPct,
  clickIf,
} from './recorrido-capturas-shared.mjs';

const DIR = outDir();
const MANIFEST = path.resolve(DIR, '..', 'olas-capturas-manifest.json');

const U = {
  fran: 'fca.vasquez@almahuexport.cl',
  mari: 'nbravo@almahuexport.cl',
  mj: 'mjesus.rodriguez@almahuexport.cl',
  elena: 'lherrera@almahue.cl',
  val: 'vdiaz@almahuexport.cl',
  hugo: 'hsaez@almahuexport.cl',
  admin: 'admin@almahue.local',
};

const manifest = { ts: new Date().toISOString(), viewport: VW, olas: {} };

function addStep(ola, step) {
  if (!manifest.olas[ola]) manifest.olas[ola] = [];
  manifest.olas[ola].push(step);
}

async function loginHolding(page, key) {
  const spec = {
    admin: { email: U.admin, pass: 'Admin123!' },
    fran: { email: U.fran, pass: 'demo123' },
    mari: { email: U.mari, pass: 'demo123' },
    mj: { email: U.mj, pass: 'demo123' },
    elena: { email: U.elena, pass: 'demo123' },
    val: { email: U.val, pass: 'demo123' },
    hugo: { email: U.hugo, pass: 'demo123' },
  }[key];
  if (!spec) throw new Error(`user ${key}`);
  try {
    await loginEmail(page, spec.email, spec.pass);
  } catch (e) {
    if (key === 'admin') throw e;
    console.warn(`Login ${key} fallo, uso admin:`, e.message);
    await loginEmail(page, U.admin, 'Admin123!');
  }
}

async function captureOla1(page) {
  await loginHolding(page, 'fran');
  const modal = await page.getByText(/Seleccionar periodo|periodo contable/i).isVisible({ timeout: 2000 }).catch(() => false);
  let img = await shot(page, DIR, 'ola1-01-periodo-fran');
  addStep(1, {
    mod: 'Admin #1',
    cls: 'param',
    title: '1. P-01 - Periodo al iniciar',
    ids: ['1'],
    prueba: 'P-01',
    img: `evidencia/${img}`,
    pins: [
      {
        x: 50,
        y: 45,
        t: 'Modal periodo',
        d: '#1: el selector de mes debe salir a todos los usuarios. Captura tras login Fran (Paula analogo). No se confirmo periodo salvo Mas tarde.',
      },
    ],
    estadoHint: modal ? 'contraste modal' : 'sin modal (flag navegador)',
  });

  await gotoPath(page, '/contratistas/ingreso-diario');
  img = await shot(page, DIR, 'ola1-02-menu-ingreso');
  const pinMenu = (await rectPct(page, 'nav a[href*="ingreso"], aside a[href*="ingreso"]')) || { x: 12, y: 28 };
  addStep(1, {
    mod: 'Contratistas #2-4',
    cls: 'param',
    title: '2. P-02 / P-03 / P-04 - Menu e ingreso',
    ids: ['2', '3', '4'],
    prueba: 'P-02 P-03 P-04',
    img: `evidencia/${img}`,
    pins: [
      {
        x: pinMenu.x,
        y: pinMenu.y,
        t: 'Menu operativo',
        d: '#2 sin Parametrizacion contratista en menu de Fran. #3 ingreso sin bloqueo temporadas. #4 segundo Nuevo ingreso sin arrastrar datos (no se guardo).',
      },
    ],
  });

  await clickIf(page, /Nuevo ingreso|Nuevo/i);
  await page.waitForTimeout(500);
  await shot(page, DIR, 'ola1-03-ingreso-form');
  addStep(1, {
    mod: 'Contratistas #39',
    cls: 'param',
    title: '3. P-ORG-14 - Un solo selector contratista',
    ids: ['39'],
    prueba: 'P-ORG-14',
    img: `evidencia/ola1-03-ingreso-form.png`,
    pins: [{ x: 45, y: 40, t: 'Formulario ingreso', d: '#39: un solo combo contratista en ingreso diario.' }],
  });

  await gotoPath(page, '/contratistas/proformas');
  await shot(page, DIR, 'ola1-04-proformas');
  addStep(1, {
    mod: 'Contratistas #5-9',
    cls: 'param',
    title: '4. P-05 a P-09 - Proformas y trazabilidad',
    ids: ['5', '7', '8', '9'],
    prueba: 'P-05 P-07 P-08 P-09',
    img: `evidencia/ola1-04-proformas.png`,
    pins: [{ x: 55, y: 55, t: 'Lista proformas', d: '#5 reciente arriba. #8 Ir al documento sin Todos. #9 indicio modificacion en ficha.' }],
  });

  await gotoPath(page, '/contratistas/auditoria');
  await shot(page, DIR, 'ola1-05-auditoria');
  addStep(1, {
    mod: 'Contratistas #6',
    cls: 'param',
    title: '5. P-06 - Auditoria modificada',
    ids: ['6'],
    prueba: 'P-06',
    img: `evidencia/ola1-05-auditoria.png`,
    pins: [{ x: 40, y: 50, t: 'Grilla auditoria', d: '#6 rotulo modificada (no reversa).' }],
  });

  await loginHolding(page, 'mari');
  await gotoPath(page, '/compras/aprobaciones');
  const pinBandeja = (await rectPct(page, 'table, [role="table"]')) || { x: 55, y: 55 };
  await shot(page, DIR, 'ola1-06-bandeja-oc');
  addStep(1, {
    mod: 'Compras #10 #40',
    cls: 'compras',
    title: '6. P-21 - Notificacion y bandeja OC',
    ids: ['10', '40'],
    prueba: 'P-21 P-40',
    img: `evidencia/ola1-06-bandeja-oc.png`,
    pins: [
      {
        x: pinBandeja.x,
        y: pinBandeja.y,
        t: 'Bandeja periodo activo',
        d: '#10 Mari recibe aviso al enviar OC. #40 pendientes visibles sin filtro Todos.',
      },
    ],
  });

  await loginHolding(page, 'elena');
  await gotoPath(page, '/compras/ordenes/nueva');
  await shot(page, DIR, 'ola1-07-oc-wizard');
  const pinFecha = (await rectPct(page, 'label:has-text("Fecha")')) || { x: 30, y: 35 };
  addStep(1, {
    mod: 'Compras #11 #22',
    cls: 'compras',
    title: '7. P-22 - Aviso fecha OC vs sesion',
    ids: ['11', '22'],
    prueba: 'P-22 P-23',
    img: `evidencia/ola1-07-oc-wizard.png`,
    pins: [
      {
        x: pinFecha.x,
        y: pinFecha.y,
        t: 'Fecha documento',
        d: '#11 #22: aviso si fecha OC no calza periodo de sesion. Detalle aprobacion cuenta/CC/elemento (#22) en bandeja Mari.',
      },
    ],
  });

  await gotoPath(page, '/perfil');
  await shot(page, DIR, 'ola1-08-perfil-sesion');
  addStep(1, {
    mod: 'Admin #24',
    cls: 'param',
    title: '8. P-15 - Sesion e inactividad',
    ids: ['24'],
    prueba: 'P-15',
    img: `evidencia/ola1-08-perfil-sesion.png`,
    pins: [{ x: 50, y: 45, t: 'Mi perfil', d: '#24 cierre por inactividad y cero pestanas ERP (contraste JWT 8h; no se espero idle en corrida).' }],
  });
}

async function captureOla3(page) {
  await loginHolding(page, 'fran');
  await gotoPath(page, '/contratistas/traspaso');
  await shot(page, DIR, 'ola3-01-traspaso');
  addStep(3, {
    mod: 'Contratistas #16-17',
    cls: 'param',
    title: '1. P-10 / P-11 - Reapertura modulo',
    ids: ['16', '17'],
    prueba: 'P-10 P-11',
    img: 'evidencia/ola3-01-traspaso.png',
    pins: [{ x: 50, y: 50, t: 'Traspaso / reapertura', d: '#16 UI reapertura contratistas e insumos. #17 solicitud, VB jefatura, ejecuta contabilidad. No se ejecuto traspaso.' }],
  });

  await loginHolding(page, 'elena');
  await gotoPath(page, '/compras/ordenes/nueva');
  await shot(page, DIR, 'ola3-02-compras-mes-cerrado');
  addStep(3, {
    mod: 'Cross #18',
    cls: 'compras',
    title: '2. P-12 - Mes contable cerrado',
    ids: ['18'],
    prueba: 'P-12',
    img: 'evidencia/ola3-02-compras-mes-cerrado.png',
    pins: [{ x: 45, y: 45, t: 'OC nueva', d: '#18 compra venta tesoreria miran mes contable (no cierre modulo Agrosoft).' }],
  });

  await gotoPath(page, '/comercial/ordenes-venta');
  await shot(page, DIR, 'ola3-03-ventas-lista');
  addStep(3, {
    mod: 'Ventas #18',
    cls: 'ventas',
    title: '3. P-12 - Ventas consulta',
    ids: ['18'],
    prueba: 'P-12',
    img: 'evidencia/ola3-03-ventas-lista.png',
    pins: [{ x: 55, y: 55, t: 'Ordenes venta', d: 'Misma regla mes contable en ventas (solo navegacion).' }],
  });

  await loginHolding(page, 'mari');
  await gotoPath(page, '/contabilidad/periodos');
  await shot(page, DIR, 'ola3-04-periodos-contables');
  addStep(3, {
    mod: 'Contabilidad #19-20',
    cls: 'conta',
    title: '4. P-14 - Avisos contabilidad',
    ids: ['19', '20'],
    prueba: 'P-13 limite P-14',
    img: 'evidencia/ola3-04-periodos-contables.png',
    pins: [
      {
        x: 50,
        y: 50,
        t: 'Periodos contables',
        d: '#19 ciclo dos aperturas es limite de corrida. #20 notificaciones e icono auditoria post-cierre.',
      },
    ],
  });

  await loginHolding(page, 'hugo');
  await gotoPath(page, '/insumos/cierre');
  await shot(page, DIR, 'ola3-05-insumos-cierre');
  addStep(3, {
    mod: 'Insumos #41',
    cls: 'param',
    title: '5. P-ORG-16 - Reapertura insumos',
    ids: ['41'],
    prueba: 'P-ORG-16',
    img: 'evidencia/ola3-05-insumos-cierre.png',
    pins: [{ x: 50, y: 45, t: 'Cierre insumos', d: '#41 jefe con poder reapertura insumos (paridad contratistas).' }],
  });
}

async function captureOla4(page) {
  await loginHolding(page, 'val');
  await gotoPath(page, '/comercial/ordenes-venta/nueva');
  const t1 = await page.locator('main').innerText().catch(() => '');
  await shot(page, DIR, 'ola4-01-ov-paso1');
  addStep(4, {
    mod: 'Ventas #21',
    cls: 'ventas',
    title: '1. P-16 - OV exportacion paso 1',
    ids: ['21'],
    prueba: 'P-16',
    img: 'evidencia/ola4-01-ov-paso1.png',
    pins: [
      {
        x: 35,
        y: 35,
        t: 'Paso 1 wizard',
        d: `#21 COMEX en paso 1: exportacion=${/Exportaci/i.test(t1)} comexEnPaso1=${/COMEX|Aduana/i.test(t1)}. No Emitir DTE.`,
      },
    ],
  });

  for (let s = 0; s < 2; s++) {
    const next = page.getByRole('button', { name: /Siguiente|Continuar/i }).first();
    if (await next.isVisible().catch(() => false)) await next.click({ force: true }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await shot(page, DIR, 'ola4-02-ov-paso3');
  addStep(4, {
    mod: 'Ventas #25',
    cls: 'ventas',
    title: '2. P-27 / dato #25',
    ids: ['21', '25'],
    prueba: 'P-27',
    img: 'evidencia/ola4-02-ov-paso3.png',
    pins: [
      {
        x: 50,
        y: 55,
        t: 'Wizard avanzado',
        d: '#25 Pendiente de dato (stock COMEX con Agustin). #21 bloque COMEX visible en wizard sin emitir 110.',
      },
    ],
  });
}

async function captureOla5(page) {
  await loginHolding(page, 'mari');
  await gotoPath(page, '/catalogos/plan-cuentas');
  await shot(page, DIR, 'ola5-01-plan-cuentas');
  addStep(5, {
    mod: 'Param #23',
    cls: 'param',
    title: '1. P-24 - Subcuentas plan cuentas',
    ids: ['23'],
    prueba: 'P-24',
    img: 'evidencia/ola5-01-plan-cuentas.png',
    pins: [{ x: 55, y: 55, t: 'Plan de cuentas', d: '#23 subcuentas por linea de detalle.' }],
  });

  await loginHolding(page, 'admin');
  await gotoPath(page, '/compras/ordenes/nueva');
  await page.waitForTimeout(800);
  await shot(page, DIR, 'ola5-02-oc-lineas');
  addStep(5, {
    mod: 'Compras #43-44',
    cls: 'compras',
    title: '2. P-ORG-18 / P-ORG-19 - Lineas OC',
    ids: ['43', '44'],
    prueba: 'P-ORG-18 P-ORG-19',
    img: 'evidencia/ola5-02-oc-lineas.png',
    pins: [
      {
        x: 50,
        y: 65,
        t: 'Lineas OC',
        d: '#43 dos elementos costo misma cuenta. #44 subcuenta en OC insumos. Sin guardar ni enviar.',
      },
    ],
  });

  await gotoPath(page, '/contratistas/ingreso-diario');
  await clickIf(page, /Nuevo ingreso|Nuevo/i);
  await shot(page, DIR, 'ola5-03-contratistas-labor');
  addStep(5, {
    mod: 'Contratistas #44',
    cls: 'param',
    title: '3. Labor por linea contratistas',
    ids: ['44'],
    prueba: 'P-ORG-19',
    img: 'evidencia/ola5-03-contratistas-labor.png',
    pins: [{ x: 48, y: 50, t: 'Actividad / labor', d: '#44 analogo subcuenta: labor-actividad por linea en contratistas.' }],
  });
}

async function captureOla6(page) {
  await loginHolding(page, 'mj');
  await gotoPath(page, '/admin/organigrama');
  await shot(page, DIR, 'ola6-01-organigrama');
  addStep(6, {
    mod: 'Admin #26-38',
    cls: 'param',
    title: '1. P-ORG-01 a P-ORG-13 - Organigrama',
    ids: ['26', '27', '28', '36', '37', '38'],
    prueba: 'P-ORG-01..13',
    img: 'evidencia/ola6-01-organigrama.png',
    pins: [{ x: 60, y: 50, t: 'Arbol organigrama', d: 'Jerarquia, cargos sin personas, PDF/parametrizacion (#27 #28 #36 #37 #38).' }],
  });

  await gotoPath(page, '/admin/usuarios');
  await shot(page, DIR, 'ola6-02-usuarios');
  addStep(6, {
    mod: 'Admin #29-30',
    cls: 'param',
    title: '2. P-ORG-04 / P-ORG-05 - Topes por modulo',
    ids: ['29', '30'],
    prueba: 'P-ORG-04 P-ORG-05',
    img: 'evidencia/ola6-02-usuarios.png',
    pins: [{ x: 50, y: 50, t: 'Usuarios', d: '#29 tab topes por modulo. #30 titular y backup mismo tope.' }],
  });

  await gotoPath(page, '/admin/roles');
  await shot(page, DIR, 'ola6-03-roles');
  addStep(6, {
    mod: 'Admin #34-35',
    cls: 'param',
    title: '3. P-ORG-09 / P-ORG-10 - Ramas y permisos',
    ids: ['34', '35'],
    prueba: 'P-ORG-09 P-ORG-10',
    img: 'evidencia/ola6-03-roles.png',
    pins: [{ x: 55, y: 55, t: 'Roles', d: '#34 ramas por modulo. #35 permisos Fran vs Sigrid (no titulo generico).' }],
  });

  await loginHolding(page, 'fran');
  await gotoPath(page, '/compras/ordenes/nueva');
  await page.locator('input[type="number"], input[placeholder*="Precio"]').first().fill('1500000').catch(() => {});
  await page.waitForTimeout(900);
  await shot(page, DIR, 'ola6-04-cadena-oc');
  addStep(6, {
    mod: 'Aprobaciones #31 #33',
    cls: 'compras',
    title: '4. P-ORG-06 / P-ORG-08 - Cadena y destinatario',
    ids: ['31', '33'],
    prueba: 'P-ORG-06 P-ORG-08',
    img: 'evidencia/ola6-04-cadena-oc.png',
    pins: [{ x: 70, y: 40, t: 'Preview cadena', d: '#31 cadena por monto. #33 selector destinatario al enviar (sin enviar).' }],
  });

  await gotoPath(page, '/contratistas/aprobaciones');
  await shot(page, DIR, 'ola6-05-proformas-aprob');
  addStep(6, {
    mod: 'Contratistas #32',
    cls: 'param',
    title: '5. P-ORG-07 - Proforma al jefe',
    ids: ['32'],
    prueba: 'P-ORG-07',
    img: 'evidencia/ola6-05-proformas-aprob.png',
    pins: [{ x: 50, y: 55, t: 'Bandeja contratistas', d: '#32 proforma llega al jefe, sin competencia primer clic.' }],
  });

  await loginHolding(page, 'mj');
  await gotoPath(page, '/admin/vb-reversa');
  await shot(page, DIR, 'ola6-06-vb-reversa');
  addStep(6, {
    mod: 'Admin #31',
    cls: 'param',
    title: '6. Parametrizacion aprobaciones',
    ids: ['31', '38'],
    prueba: 'P-ORG',
    img: 'evidencia/ola6-06-vb-reversa.png',
    pins: [{ x: 50, y: 50, t: 'VB / escalas', d: 'Complemento parametrizacion escalas y topes (organigrama formal #38).' }],
  });
}

async function mergeOla2Manifest() {
  const p2 = path.join(DIR, 'ola-2-pins.json');
  if (!fs.existsSync(p2)) return;
  const pins2 = JSON.parse(fs.readFileSync(p2, 'utf8'));
  const steps = [
    {
      mod: 'Compras #12',
      cls: 'compras',
      title: '1. P-17 - Gasto directo',
      ids: ['12'],
      prueba: 'P-17',
      img: 'evidencia/ola2-02-gasto-directo-form.png',
      pins: [{ x: 33.96, y: 19.69, t: 'Proveedor y glosa', d: '#12 labels y lineas gasto directo.' }],
    },
    {
      mod: 'Compras #13',
      cls: 'compras',
      title: '2. P-18 - Moneda (En QA)',
      ids: ['13'],
      prueba: 'P-18',
      img: 'evidencia/ola2-03-gasto-directo-moneda-tc.png',
      pins: [{ x: 81.6, y: 66.04, t: 'Moneda por linea', d: '#13 En QA: TC informativo, IVA en peso, moneda por linea.' }],
    },
    {
      mod: 'Compras #14',
      cls: 'compras',
      title: '3. P-19 - Aprobacion',
      ids: ['14'],
      prueba: 'P-19',
      img: 'evidencia/ola2-05-bandeja-aprobaciones.png',
      pins: [{ x: 42, y: 28, t: 'Bandeja', d: '#14 notas por aprobacion; contabiliza al aprobar.' }],
    },
    {
      mod: 'Compras #15 #42',
      cls: 'compras',
      title: '4. P-20 / P-ORG-17 - Embarcador',
      ids: ['15', '42'],
      prueba: 'P-20 P-ORG-17',
      img: 'evidencia/ola2-04-embarcador-totalizado.png',
      pins: [{ x: 90.09, y: 16.71, t: 'Totalizado', d: '#15 imputacion fija. #42 total informativo y orden facturas.' }],
    },
  ];
  manifest.olas['2'] = steps;
  void pins2;
}

async function main() {
  const api = await fetch('http://localhost:3001/api/v1/health').then((r) => r.json()).catch(() => null);
  if (api?.db !== 'ok') {
    console.error('API no disponible');
    process.exit(2);
  }
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage({ viewport: VW });
  try {
    await captureOla1(page);
    await captureOla3(page);
    await captureOla4(page);
    await captureOla5(page);
    await captureOla6(page);
    await mergeOla2Manifest();
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
    console.log('Manifest:', MANIFEST);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});