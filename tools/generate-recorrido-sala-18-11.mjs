#!/usr/bin/env node
/**
 * Genera recorridos de testing sala 18/11 desde matriz Drive + olas del informe.
 */
import fs from 'fs';
import path from 'path';

const ROOT = 'E:/source/repos/Almahue';
const MATRIX = path.join(ROOT, 'docs/requerimientos/_matrix-18-11-from-drive.json');
const OUT_DIR = path.join(ROOT, 'docs/requerimientos/ajustes-sala-2026-11-18/recorrido-testing');
const ORG_DIR = path.join(ROOT, 'docs/requerimientos/organigrama-escalas-2026-11-18');

const rows = JSON.parse(fs.readFileSync(MATRIX, 'utf8'));
const byN = Object.fromEntries(rows.map((r) => [r.n, r]));

const OLAS = {
  1: {
    title: 'Ola 1 - Bugs sala',
    ids: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '22', '24', '39', '40'],
    plan: '../plan-pruebas.md',
    script: 'ERP/qa-e2e/run-ajustes-sala-2026-11-18.mjs',
  },
  2: {
    title: 'Ola 2 - Notas de cobro',
    ids: ['12', '13', '14', '15', '42'],
    plan: '../plan-pruebas.md',
    script: 'ERP/qa-e2e/run-ncb-cadena-aprobacion.playwright.mjs',
  },
  3: {
    title: 'Ola 3 - Cierre y reapertura',
    ids: ['16', '17', '18', '19', '20', '41'],
    plan: '../plan-pruebas.md',
    script: 'ERP/qa-e2e/run-validacion-item-17-20-trazabilidad.mjs',
  },
  4: {
    title: 'Ola 4 - COMEX / inventario',
    ids: ['21', '25'],
    plan: '../plan-pruebas.md',
    script: 'ERP/qa-e2e/run-ajustes-sala-2026-11-18.mjs (P-16, P-27 limite)',
  },
  5: {
    title: 'Ola 5 - Subcuentas y lineas OC',
    ids: ['23', '43', '44'],
    plan: '../plan-pruebas.md',
    script: 'ERP/qa-e2e/run-items-42-43-44.mjs',
  },
  6: {
    title: 'Ola 6 - Organigrama y escalas',
    ids: [
      '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38',
    ],
    plan: '../../organigrama-escalas-2026-11-18/plan-pruebas.md',
    script: 'ERP/qa-e2e/run-p-org-01-13.playwright.mjs',
  },
};

const PRUEBA = {
  1: 'P-01',
  2: 'P-02',
  3: 'P-03',
  4: 'P-04',
  5: 'P-05',
  6: 'P-06',
  7: 'P-07',
  8: 'P-08',
  9: 'P-09',
  10: 'P-21',
  11: 'P-22',
  12: 'P-17',
  13: 'P-18',
  14: 'P-19',
  15: 'P-20',
  16: 'P-10',
  17: 'P-11',
  18: 'P-12',
  19: 'P-13 (limite)',
  20: 'P-14',
  21: 'P-16',
  22: 'P-23',
  23: 'P-24',
  24: 'P-15',
  25: 'P-27 / dato cliente',
  26: 'P-ORG-01',
  27: 'P-ORG-02',
  28: 'P-ORG-03',
  29: 'P-ORG-04',
  30: 'P-ORG-05',
  31: 'P-ORG-06',
  32: 'P-ORG-07',
  33: 'P-ORG-08',
  34: 'P-ORG-09',
  35: 'P-ORG-10',
  36: 'P-ORG-11',
  37: 'P-ORG-12',
  38: 'P-ORG-13',
  39: 'P-ORG-14',
  40: 'P-ORG-15',
  41: 'P-ORG-16',
  42: 'P-ORG-17',
  43: 'P-ORG-18',
  44: 'P-ORG-19',
};

const RUTA = {
  1: 'Login > modal periodo (Fran y Mari, contextos distintos)',
  2: 'Contratistas (menu Fran sin Parametrizacion)',
  3: 'Contratistas > Ingreso diario',
  4: 'Contratistas > Ingreso diario (segundo registro)',
  5: 'Contratistas > Proformas',
  6: 'Contratistas > Auditoria',
  7: 'Contratistas > Reversa / PDF modificacion',
  8: 'Contratistas > Ir al documento',
  9: 'Contratistas > Ficha proforma',
  10: 'Compras > Orden de compra > Enviar aprobacion + bandeja Mari',
  11: 'Compras > OC nueva (aviso fecha vs periodo sesion)',
  12: 'Compras > Notas de cobro gasto directo',
  13: 'Compras > Nota cobro (moneda por linea, TC, IVA peso)',
  14: 'Compras > Notas aprobacion + contabilizar al aprobar',
  15: 'Compras > Nota embarcador',
  16: 'Contratistas e Insumos > Cierre modulo (UI reapertura)',
  17: 'Traspaso reapertura (usuario > jefatura > contabilidad)',
  18: 'Compras / Ventas / Tesoreria con mes contable cerrado',
  19: 'Contabilidad > dos aperturas (limite documentado)',
  20: 'Contabilidad > notificaciones e icono auditoria',
  21: 'Ventas > OV exportacion paso 1 COMEX',
  22: 'Compras > Bandeja aprobacion OC (detalle linea)',
  23: 'Parametrizacion > Plan de cuentas + subcuentas',
  24: 'Sesion idle / cierre pestanas ERP',
  25: 'Ventas > OV exportacion (definicion stock - espera Agustin)',
  26: 'Admin > Escalas / primer eslabon OC OR',
  27: 'Admin > Organigrama ramas jerarquicas',
  28: 'Admin > Organigrama areas',
  29: 'Admin > Usuario tab topes por modulo',
  30: 'Admin > Topes titular y backup',
  31: 'Compras > Cadena por monto OC',
  32: 'Contratistas > Proforma a jefe (no paralelo)',
  33: 'Enviar aprobacion > selector destinatario',
  34: 'Admin > Ramas por modulo',
  35: 'Admin > Roles Fran vs Sigrid',
  36: 'Admin > Vista organigrama informativa',
  37: 'Admin > Arbol cargos sin personas',
  38: 'Admin > Organigrama PDF + parametrizacion',
  39: 'Contratistas > Ingreso (un selector contratista)',
  40: 'Compras > Bandeja OC periodo activo',
  41: 'Insumos > Reapertura jefatura',
  42: 'Compras > Nota embarcador total y orden facturas',
  43: 'Compras > OC wizard dos elementos costo',
  44: 'Compras OC insumos subcuenta + Contratistas labor',
};

function modClass(mod) {
  const m = (mod || '').toLowerCase();
  if (m.includes('compras')) return 'compras';
  if (m.includes('ventas') || m.includes('comex')) return 'ventas';
  if (m.includes('contabilidad') || m.includes('tesorer')) return m.includes('tesorer') ? 'teso' : 'conta';
  if (m.includes('insumo')) return 'param';
  return 'param';
}

function estadoBadge(est) {
  const e = (est || '').toLowerCase();
  if (e.includes('en qa')) return 'badge-qa';
  if (e.includes('pendiente de dato')) return 'badge-dato';
  if (e.includes('testeado')) return 'badge-ok';
  return 'badge-otro';
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSteps(olaKey) {
  const ola = OLAS[olaKey];
  return ola.ids.map((id) => {
    const r = byN[id];
    const prueba = PRUEBA[id] || '-';
    const rut = RUTA[id] || r.mod;
    const cls = modClass(r.mod);
    const check =
      `Estado Drive: ${r.est}. Prueba: ${prueba}. Ruta: ${rut}. Operador: holding ALMAHUE EXPORT (Fran / Mari / contabilidad segun caso). Ver plan ${ola.plan} seccion ${prueba}.`;
  return {
      id,
      cls,
      title: `#${id} - ${r.ac.slice(0, 72)}${r.ac.length > 72 ? '...' : ''}`,
      estado: r.est,
      badge: estadoBadge(r.est),
      pins: [
        {
          x: 50,
          y: 42,
          t: `${prueba} (#${id})`,
          d: check,
        },
      ],
    };
  });
}

function htmlRecorrido(olaKey, steps, menuHref) {
  const ola = OLAS[olaKey];
  const title = `${ola.title} - testing sala 18/11`;
  const stepsJson = JSON.stringify(steps, null, 2);
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root { --bg: #f4f1ea; --ink: #1c1917; --muted: #57534e; --line: #e7e5e4; --card: #fff;
      --compras: #9a3412; --ventas: #166534; --conta: #1d4ed8; --teso: #b45309; --param: #0f766e; }
    * { box-sizing: border-box; }
    body { margin: 0; font: 15px/1.35 "Segoe UI", sans-serif; background: var(--bg); color: var(--ink); }
    header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
      padding: 8px 16px 0; max-width: 1280px; margin: 0 auto; }
    h1 { font-size: 1.05rem; margin: 0; }
    .meta { font-size: 13px; color: var(--muted); margin: 4px 0 0; max-width: 720px; }
    .layout { display: grid; grid-template-columns: 260px 1fr; gap: 10px; max-width: 1280px; margin: 0 auto;
      padding: 6px 16px 10px; align-items: start; }
    nav { position: sticky; top: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 12px;
      padding: 4px; max-height: calc(100vh - 24px); overflow: auto; }
    nav button.step { display: grid; grid-template-columns: 28px 1fr; gap: 8px; width: 100%; text-align: left;
      border: 0; background: transparent; border-radius: 8px; padding: 4px 6px; cursor: pointer; color: inherit; font: inherit; }
    nav button.step.on { background: #f5f5f4; }
    .n { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; color: #fff;
      font-size: 11px; font-weight: 700; }
    .mod { font-size: 10px; letter-spacing: .04em; text-transform: uppercase; color: var(--muted); }
    .ttl { font-weight: 650; font-size: 13px; line-height: 1.2; }
    .compras { background: var(--compras); } .ventas { background: var(--ventas); }
    .conta { background: var(--conta); } .teso { background: var(--teso); } .param { background: var(--param); }
    main { min-width: 0; }
    .bar { display: flex; align-items: center; gap: 12px; margin: 0; flex-wrap: wrap; }
    .bar h2 { margin: 0; font-size: 1rem; }
    .actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .actions button, .actions a.menu { font: inherit; cursor: pointer; border: 1px solid var(--line);
      background: var(--card); border-radius: 8px; padding: 6px 12px; color: inherit; text-decoration: none; }
    .actions a.menu { background: #1c1917; color: #fafaf9; border-color: #1c1917; }
    .placeholder { background: linear-gradient(135deg, #e7e5e4 0%, #fafaf9 50%, #e7e5e4 100%);
      border: 1px dashed var(--line); border-radius: 10px; min-height: 200px; display: grid; place-items: center;
      color: var(--muted); font-size: 14px; padding: 24px; text-align: center; }
    .card { margin-top: 6px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; }
    .card h3 { margin: 0 0 6px; font-size: 0.95rem; }
    .card p { margin: 0; line-height: 1.45; }
    .badge { display: inline-block; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; margin-bottom: 6px; }
    .badge-ok { background: #dcfce7; color: #166534; }
    .badge-qa { background: #fef9c3; color: #854d0e; }
    .badge-dato { background: #fee2e2; color: #991b1b; }
    .badge-otro { background: #f5f5f4; color: var(--muted); }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } nav { position: static; max-height: none; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${escapeHtml(title)}</h1>
      <p class="meta">Matriz Drive 26/11/2026. Local: http://localhost:5174. Automatizacion: <code>${escapeHtml(ola.script)}</code>.
      Plan: <a href="${ola.plan}">${escapeHtml(ola.plan)}</a>.</p>
    </div>
    <div class="bar">
      <h2 id="title"></h2>
      <div class="actions">
        <a class="menu" href="${menuHref}">Menu olas</a>
        <button type="button" id="prev">Anterior</button>
        <button type="button" id="next">Siguiente</button>
      </div>
    </div>
  </header>
  <div class="layout">
    <nav id="nav"></nav>
    <main>
      <div id="stage"></div>
      <article class="card" id="card"></article>
    </main>
  </div>
  <script>
    const steps = ${stepsJson};
    let step = 0;
    let pin = 0;
    const nav = document.getElementById("nav");
    const stage = document.getElementById("stage");
    const card = document.getElementById("card");
    const title = document.getElementById("title");
    const prev = document.getElementById("prev");
    const next = document.getElementById("next");
    const badgeClass = { "testeado y listo": "badge-ok", "En QA": "badge-qa", "Pendiente de dato": "badge-dato" };
    steps.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "step";
      b.innerHTML = '<span class="n ' + s.cls + '">' + s.id + '</span><span><div class="mod">#' + s.id + '</div><div class="ttl">' + s.title.replace(/</g, "") + '</div></span>';
      b.addEventListener("click", () => show(i, 0));
      nav.appendChild(b);
    });
    function show(i, p) {
      step = i; pin = p;
      nav.querySelectorAll(".step").forEach((el, j) => el.classList.toggle("on", j === i));
      const s = steps[i];
      title.textContent = "Paso " + (i + 1) + " / " + steps.length;
      stage.innerHTML = '<div class="placeholder">Checklist manual o corrida Playwright.<br/>Captura opcional en <code>../evidencia/</code> (skill almahue-antes-despues).</div>';
      const item = s.pins[p];
      const bc = badgeClass[s.estado] || "badge-otro";
      card.innerHTML = '<span class="badge ' + bc + '">' + s.estado + '</span><h3>' + item.t + '</h3><p>' + item.d + '</p>';
    }
    function forward() {
      const s = steps[step];
      if (pin < s.pins.length - 1) show(step, pin + 1);
      else if (step < steps.length - 1) show(step + 1, 0);
    }
    function back() {
      if (pin > 0) show(step, pin - 1);
      else if (step > 0) show(step - 1, steps[step - 1].pins.length - 1);
    }
    prev.addEventListener("click", back);
    next.addEventListener("click", forward);
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") forward();
      if (ev.key === "ArrowLeft") back();
    });
    show(0, 0);
  </script>
</body>
</html>`;
}

function indexHtml() {
  const cards = Object.entries(OLAS)
    .map(
      ([k, o]) => {
        const n = o.ids.length;
        const enQa = o.ids.filter((id) => byN[id]?.est === 'En QA').length;
        const dato = o.ids.filter((id) => byN[id]?.est === 'Pendiente de dato').length;
        return `<a class="ola" href="recorrido-ola-${k}.html">
  <h2>Ola ${k}</h2>
  <p>${escapeHtml(o.title)}</p>
  <p class="count">${n} acuerdos · En QA: ${enQa} · Pendiente dato: ${dato}</p>
  <p class="script">${escapeHtml(o.script)}</p>
</a>`;
      },
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Recorridos testing - sala 18/11/2026</title>
  <style>
    body { font: 16px/1.4 "Segoe UI", sans-serif; margin: 0; background: #f4f1ea; color: #1c1917; padding: 24px; }
    h1 { margin: 0 0 8px; font-size: 1.35rem; }
    .sub { color: #57534e; margin-bottom: 20px; max-width: 640px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; max-width: 1100px; }
    a.ola { display: block; background: #fff; border: 1px solid #e7e5e4; border-radius: 12px; padding: 14px 16px;
      text-decoration: none; color: inherit; }
    a.ola:hover { border-color: #a8a29e; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    a.ola h2 { margin: 0 0 4px; font-size: 1.1rem; }
    a.ola .count { font-size: 13px; color: #57534e; }
    a.ola .script { font-size: 12px; color: #78716c; font-family: Consolas, monospace; margin-top: 8px; }
    .links { margin-top: 24px; font-size: 14px; }
    .links a { color: #1d4ed8; }
  </style>
</head>
<body>
  <h1>Recorridos de testing - reunion 18/11/2026</h1>
  <p class="sub">Estados sincronizados con Google Drive (26/11/2026): 42 testeado y listo, 1 En QA (#13), 1 Pendiente de dato (#25).
  Informe: <a href="../../informe-acuerdos-2026-11-18.md">informe-acuerdos-2026-11-18.md</a>.</p>
  <div class="grid">
${cards}
  </div>
  <p class="links">
    <a href="../RECORRIDO-TESTING-SALA-18-11.md">Checklist markdown (tablas por ola)</a> ·
    <a href="../plan-pruebas.md">Plan P-01..P-28</a> ·
    <a href="../../organigrama-escalas-2026-11-18/plan-pruebas.md">Plan P-ORG</a>
  </p>
</body>
</html>`;
}

function markdownIndex() {
  const lines = [
    '# Recorrido de testing - sala 18/11/2026',
    '',
    'Estados: sincronizado Drive 26/11/2026. HTML interactivo: [recorrido-testing/index.html](recorrido-testing/index.html).',
    '',
    'Empresa **ALMAHUE EXPORT SPA**. Front `http://localhost:5174`. No emitir DTE ni cerrar mes salvo caso explicito en plan.',
    '',
  ];
  for (const [k, ola] of Object.entries(OLAS)) {
    lines.push(`## Ola ${k} - ${ola.title}`);
    lines.push('');
    lines.push(`Script sugerido: \`${ola.script}\`. Plan: [${path.basename(ola.plan)}](${ola.plan.replace(/^\.\.\//, '')}).`);
    lines.push('');
    lines.push('| # | Estado | Prueba | Ruta rapida |');
    lines.push('| :---: | :--- | :--- | :--- |');
    for (const id of ola.ids) {
      const r = byN[id];
      lines.push(`| ${id} | ${r.est} | ${PRUEBA[id] || '-'} | ${RUTA[id] || r.mod} |`);
    }
    lines.push('');
    lines.push(`Recorrido HTML: [recorrido-ola-${k}.html](recorrido-testing/recorrido-ola-${k}.html).`);
    lines.push('');
  }
  return lines.join('\n');
}

fs.mkdirSync(OUT_DIR, { recursive: true });

fs.writeFileSync(path.join(OUT_DIR, 'index.html'), indexHtml());

const SKIP_VISUAL_OLAS = new Set(['1', '2', '3', '4', '5', '6']);

for (const key of Object.keys(OLAS)) {
  if (SKIP_VISUAL_OLAS.has(key)) continue;
  const steps = buildSteps(key);
  fs.writeFileSync(
    path.join(OUT_DIR, `recorrido-ola-${key}.html`),
    htmlRecorrido(key, steps, 'index.html'),
  );
}

fs.writeFileSync(
  path.join(ROOT, 'docs/requerimientos/ajustes-sala-2026-11-18/RECORRIDO-TESTING-SALA-18-11.md'),
  markdownIndex(),
);

fs.writeFileSync(
  path.join(ORG_DIR, 'recorrido-testing-enlace.md'),
  `# Enlace recorridos organigrama (ola 6)

Ola 6 (#26 a #38): [recorrido-ola-6.html](../ajustes-sala-2026-11-18/recorrido-testing/recorrido-ola-6.html).

Plan P-ORG: [plan-pruebas.md](plan-pruebas.md). Script: \`ERP/qa-e2e/run-p-org-01-13.playwright.mjs\`.
`,
);

console.log('Recorridos generados en', OUT_DIR);