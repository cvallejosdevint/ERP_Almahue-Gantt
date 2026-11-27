#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const ROOT = 'E:/source/repos/Almahue';
const MANIFEST = path.join(ROOT, 'docs/requerimientos/ajustes-sala-2026-11-18/recorrido-testing/olas-capturas-manifest.json');
const MATRIX = path.join(ROOT, 'docs/requerimientos/_matrix-18-11-from-drive.json');
const OUT_DIR = path.join(ROOT, 'docs/requerimientos/ajustes-sala-2026-11-18/recorrido-testing');

const OLAS_META = {
  1: { title: 'Ola 1 - Bugs sala', plan: '../plan-pruebas.md', script: 'ERP/qa-e2e/run-recorrido-olas-capturas.mjs' },
  2: { title: 'Ola 2 - Notas de cobro', plan: '../plan-pruebas.md', script: 'ERP/qa-e2e/run-recorrido-ola-2-capturas.mjs' },
  3: { title: 'Ola 3 - Cierre y reapertura', plan: '../plan-pruebas.md', script: 'ERP/qa-e2e/run-recorrido-olas-capturas.mjs' },
  4: { title: 'Ola 4 - COMEX / inventario', plan: '../plan-pruebas.md', script: 'ERP/qa-e2e/run-recorrido-olas-capturas.mjs' },
  5: { title: 'Ola 5 - Subcuentas y lineas OC', plan: '../plan-pruebas.md', script: 'ERP/qa-e2e/run-items-42-43-44.mjs' },
  6: { title: 'Ola 6 - Organigrama y escalas', plan: '../../organigrama-escalas-2026-11-18/plan-pruebas.md', script: 'ERP/qa-e2e/run-p-org-01-13.playwright.mjs' },
};

const byN = Object.fromEntries(JSON.parse(fs.readFileSync(MATRIX, 'utf8')).map((r) => [r.n, r]));

function estadoForIds(ids) {
  const sts = [...new Set(ids.map((id) => byN[id]?.est).filter(Boolean))];
  if (sts.length === 1) return sts[0];
  if (sts.some((s) => s === 'En QA')) return 'En QA (parcial)';
  if (sts.some((s) => s === 'Pendiente de dato')) return 'Pendiente de dato (parcial)';
  return sts.join(' / ') || '-';
}

function htmlOla(key, steps, meta) {
  const title = `${meta.title} (con capturas)`;
  const stepsJson = JSON.stringify(
    steps.map((s, i) => ({
      mod: s.mod,
      cls: s.cls || 'param',
      title: s.title || `${i + 1}. ${s.prueba || ''}`,
      estado: estadoForIds(s.ids || []),
      img: s.img,
      alt: s.alt || 'Captura ERP sin guardar',
      pins: s.pins || [{ x: 50, y: 50, t: 'Pantalla', d: s.desc || 'Ver plan de pruebas.' }],
    })),
    null,
    2,
  );

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    :root { --bg: #f4f1ea; --ink: #1c1917; --muted: #57534e; --line: #e7e5e4; --card: #fff; --compras: #9a3412; --ventas: #166534; --conta: #1d4ed8; --teso: #b45309; --param: #0f766e; }
    * { box-sizing: border-box; }
    body { margin: 0; font: 15px/1.35 "Segoe UI", sans-serif; background: var(--bg); color: var(--ink); }
    header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 16px 0; max-width: 1280px; margin: 0 auto; flex-wrap: wrap; }
    h1 { font-size: 1.05rem; margin: 0; }
    .sub { font-size: 13px; color: var(--muted); margin: 2px 0 0; max-width: 720px; }
    .layout { display: grid; grid-template-columns: 250px 1fr; gap: 10px; max-width: 1280px; margin: 0 auto; padding: 6px 16px 10px; align-items: start; }
    nav { position: sticky; top: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 4px; max-height: calc(100vh - 24px); overflow: auto; }
    nav button.step { display: grid; grid-template-columns: 28px 1fr; gap: 8px; width: 100%; text-align: left; border: 0; background: transparent; border-radius: 8px; padding: 4px 6px; cursor: pointer; color: inherit; font: inherit; }
    nav button.step.on { background: #f5f5f4; }
    .n { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-size: 12px; font-weight: 700; }
    .mod { font-size: 10px; letter-spacing: .04em; text-transform: uppercase; color: var(--muted); }
    .ttl { font-weight: 650; font-size: 13px; line-height: 1.2; }
    .compras { background: var(--compras); } .ventas { background: var(--ventas); }
    .conta { background: var(--conta); } .teso { background: var(--teso); } .param { background: var(--param); }
    main { min-width: 0; }
    .bar { display: flex; align-items: center; gap: 12px; margin: 0; flex-wrap: wrap; }
    .bar h2 { margin: 0; font-size: 1rem; }
    .actions { display: flex; gap: 8px; align-items: center; }
    .actions button, .actions a.menu { font: inherit; cursor: pointer; border: 1px solid var(--line); background: var(--card); border-radius: 8px; padding: 6px 12px; color: inherit; text-decoration: none; }
    .actions a.menu { background: #1c1917; color: #fafaf9; border-color: #1c1917; }
    .frame { position: relative; display: inline-block; max-width: 100%; }
    .frame img { display: block; width: auto; max-width: 100%; max-height: calc(100vh - 168px); height: auto; border-radius: 10px; border: 1px solid var(--line); }
    button.pin { position: absolute; width: 26px; height: 26px; margin: -13px 0 0 -13px; padding: 0; border-radius: 50%; border: 2px solid #fff; color: #fff; font-weight: 700; font-size: 13px; box-shadow: 0 1px 3px rgba(0,0,0,.4); z-index: 1; opacity: .45; cursor: pointer; }
    button.pin.on { width: 36px; height: 36px; margin: -18px 0 0 -18px; font-size: 16px; opacity: .85; outline: 3px solid #facc15; z-index: 2; }
    .card { margin-top: 6px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; }
    .card h3 { margin: 0 0 2px; font-size: 0.95rem; }
    .card p { margin: 0; line-height: 1.45; }
    .estado { font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 4px; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } nav { position: static; max-height: none; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${title}</h1>
      <p class="sub">Capturas 1536x960. Plan: <a href="${meta.plan}">${meta.plan}</a>. Script: <code>${meta.script}</code>. Acuerdos: ${(steps[0]?.ids && steps.flatMap((s) => s.ids)) ? [...new Set(steps.flatMap((s) => s.ids || []))].join(', ') : ''}.</p>
    </div>
    <div class="bar">
      <h2 id="title"></h2>
      <div class="actions">
        <a class="menu" href="index.html">Menu olas</a>
        <button type="button" id="prev">Anterior</button>
        <button type="button" id="next">Siguiente</button>
      </div>
    </div>
  </header>
  <div class="layout">
    <nav id="rail"></nav>
    <main>
      <div id="stage"></div>
      <div class="card" id="card"></div>
    </main>
  </div>
  <script>
    const steps = ${stepsJson};
    let step = 0, pin = 0;
    const rail = document.getElementById("rail");
    const stage = document.getElementById("stage");
    const card = document.getElementById("card");
    const title = document.getElementById("title");
    const prev = document.getElementById("prev");
    const next = document.getElementById("next");
    steps.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "step";
      b.innerHTML = '<span class="n ' + s.cls + '">' + (i+1) + '</span><span><span class="mod">' + s.mod + '</span><br><span class="ttl">' + s.title.replace(/^\\d+\\.\\s/, "") + '</span></span>';
      b.addEventListener("click", () => show(i, 0));
      rail.appendChild(b);
    });
    function show(i, p) {
      step = i; pin = p;
      const s = steps[i];
      title.textContent = s.title;
      prev.disabled = i === 0 && p === 0;
      next.disabled = i === steps.length - 1 && p === s.pins.length - 1;
      [...rail.children].forEach((el, idx) => el.classList.toggle("on", idx === i));
      stage.innerHTML = "";
      const frame = document.createElement("div");
      frame.className = "frame";
      const img = document.createElement("img");
      img.src = s.img;
      img.alt = s.alt;
      frame.appendChild(img);
      s.pins.forEach((item, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pin " + s.cls + (idx === p ? " on" : "");
        b.style.left = item.x + "%";
        b.style.top = item.y + "%";
        b.textContent = String(idx + 1);
        b.title = item.t;
        b.addEventListener("click", () => show(i, idx));
        frame.appendChild(b);
      });
      stage.appendChild(frame);
      const item = s.pins[p];
      card.innerHTML = '<div class="estado">Estado informe: ' + s.estado + '</div><h3>' + item.t + '</h3><p>' + item.d + '</p>';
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

if (!fs.existsSync(MANIFEST)) {
  console.error('Falta manifest. Corra: node ERP/qa-e2e/run-recorrido-olas-capturas.mjs');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));

for (const key of Object.keys(OLAS_META)) {
  const steps = data.olas[key];
  if (!steps?.length) {
    console.warn('Ola', key, 'sin pasos en manifest');
    continue;
  }
  const out = path.join(OUT_DIR, `recorrido-ola-${key}.html`);
  fs.writeFileSync(out, htmlOla(key, steps, OLAS_META[key]));
  console.log('Wrote', out);
}