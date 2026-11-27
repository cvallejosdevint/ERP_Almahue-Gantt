# -*- coding: utf-8 -*-
"""Mide controles visibles y genera PNGs marcados + pins JSON."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = "http://localhost:5174"
VIEW = {"width": 1536, "height": 960}
ROOT = Path(__file__).resolve().parent
SALA = ROOT.parent / "acuerdos-sala-2026-11-06"
MARK = Path(r"E:\source\repos\Almahue\.cursor\skills\almahue-antes-despues\marcar-nuevo.ps1")
PINS = ROOT / "_pins_2026-11-10.json"


def dismiss(page) -> None:
    for _ in range(3):
        page.keyboard.press("Escape")
        page.wait_for_timeout(80)


def box_of(page, script: str):
    return page.evaluate(script)


def mark(image: Path, boxes: list[tuple[float, float, float, float]]) -> None:
    if not boxes:
        return
    spec = ";".join(f"{int(x)},{int(y)},{int(w)},{int(h)}" for x, y, w, h in boxes)
    cmd = [
        "powershell",
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        str(MARK),
        "-Image",
        str(image),
        "-Scale",
        "1",
        "-Boxes",
        spec,
    ]
    subprocess.check_call(cmd)
    print("MARKED", image.name, spec, flush=True)


def main() -> None:
    pins: dict = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, channel="chrome")
        page = browser.new_context(viewport=VIEW, device_scale_factor=1).new_page()
        page.goto(f"{BASE}/login", wait_until="domcontentloaded")
        page.evaluate(
            """() => {
          localStorage.setItem('almahue-erp-demo-mode', 'true');
          localStorage.setItem('almahue_organigrama_flujo_abierto', '1');
          localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({
            temporada: 'T2026', mesContable: '08', mesRemuneracion: '08', codigo: '2026-08'
          }));
          localStorage.setItem('almahue-erp-periodo-prompted', '1');
        }"""
        )
        page.fill('input[type="email"], input[name="email"]', "admin@almahue.local")
        page.fill('input[type="password"], input[name="password"]', "Admin123!")
        page.locator('button[type="submit"]').click()
        page.wait_for_timeout(2500)
        dismiss(page)

        # Organigrama
        page.goto(f"{BASE}/admin/organigrama", wait_until="domcontentloaded")
        page.wait_for_timeout(2000)
        dismiss(page)
        page.set_viewport_size(VIEW)
        org = box_of(
            page,
            """() => {
          const byText = (t, tag='*') => [...document.querySelectorAll(tag)].find(e => (e.innerText||'').trim()===t || (e.innerText||'').trim().startsWith(t));
          const r = (el) => { if(!el) return null; const b=el.getBoundingClientRect(); if(b.width<8||b.height<8||b.width>900) return null; return {x:b.x,y:b.y,w:b.width,h:b.height,cx:(b.x+b.width/2)/15.36, cy:(b.y+b.height/2)/9.60}; };
          return {
            nuevaRama: r(byText('+ Nueva Rama','button')),
            nuevoEslabon: r(byText('+ Nuevo Eslabón / Cargo','button') || byText('+ Nuevo Eslabón','button')),
            techo: r([...document.querySelectorAll('div,section,article')].find(e => (e.innerText||'').includes('Techo Supremo') && e.getBoundingClientRect().width<420)),
            nivel1: r([...document.querySelectorAll('div')].find(e => (e.innerText||'').includes('Gerencia General') && (e.innerText||'').includes('Rango 1') && e.getBoundingClientRect().width<520 && e.getBoundingClientRect().height<260)),
          };
        }""",
        )
        pins["organigrama"] = org
        boxes = []
        for k in ("nuevaRama", "nuevoEslabon", "techo", "nivel1"):
            b = org.get(k) if org else None
            if b:
                boxes.append((b["x"] - 4, b["y"] - 4, b["w"] + 8, b["h"] + 8))
        for dest in (ROOT, SALA):
            img = dest / "despues-organigrama.png"
            if img.exists() and boxes:
                mark(img, boxes)
                if dest is SALA:
                    mark(dest / "despues-esquema-ramas-aprobacion.png", boxes)
                    mark(dest / "despues-organigrama-jerarquia.png", boxes)

        # Eslabón modal
        page.locator('button[title="Configurar nombre, topes y reglas del eslabón"]').first.click(force=True)
        page.wait_for_timeout(1000)
        esl = box_of(
            page,
            """() => {
          const dialog = document.querySelector('[role=dialog]') || [...document.querySelectorAll('div')].find(d => (d.innerText||'').includes('Eslabón:') && (d.innerText||'').includes('TOPES'));
          const scope = dialog || document.body;
          const byIncl = (t) => [...scope.querySelectorAll('label,button,div,span,h3,h4,p,th,td')].find(e => {
            const tx=(e.innerText||'').trim(); const b=e.getBoundingClientRect();
            return tx.includes(t) && b.width>20 && b.width<700 && b.height>10 && b.height<120;
          });
          const r=(el)=>{ if(!el) return null; const b=el.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height,cx:(b.x+b.width/2)/15.36, cy:(b.y+b.height/2)/9.60}; };
          return {
            topes: r(byIncl('TOPES DE APROBACIÓN') || byIncl('Tope')),
            paralelo: r(byIncl('Paralelo (OR)') || byIncl('Visación multi')),
            hasta: r(byIncl('30000000') || byIncl('Hasta')),
            pin: r(byIncl('PIN') || byIncl('4 dígitos')),
          };
        }""",
        )
        pins["eslabon"] = esl
        boxes = []
        for k, b in (esl or {}).items():
            if b:
                boxes.append((b["x"] - 4, b["y"] - 4, b["w"] + 8, b["h"] + 8))
        mark(SALA / "despues-eslabon-configurar-modal.png", boxes[:3] or [(520, 430, 480, 180)])
        mark(SALA / "despues-reglas-eslabon.png", boxes[:3] or [(520, 430, 480, 180)])
        dismiss(page)

        # Receta detalle
        page.goto(f"{BASE}/insumos/ordenes-aplicacion", wait_until="domcontentloaded")
        page.wait_for_timeout(1600)
        dismiss(page)
        page.locator("button", has_text="Recetas embalaje").first.click(force=True)
        page.wait_for_timeout(600)
        page.locator("table tbody tr").first.click(force=True)
        page.wait_for_timeout(700)
        rec = box_of(
            page,
            """() => {
          const scope = document.querySelector('[role=dialog]') || document.body;
          const byIncl = (t) => [...scope.querySelectorAll('*')].find(e => {
            const tx=(e.innerText||'').trim(); const b=e.getBoundingClientRect();
            return tx === t || (tx.startsWith(t) && b.width>30 && b.width<600 && b.height>12 && b.height<80);
          });
          const r=(el)=>{ if(!el) return null; const b=el.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height,cx:(b.x+b.width/2)/15.36, cy:(b.y+b.height/2)/9.60}; };
          return {
            ambito: r(byIncl('Ámbito') || byIncl('Embalaje (todos los packing)')),
            cc: r(byIncl('Centro de costo') || byIncl('Sin CC')),
            total: r(byIncl('Costo materiales / caja') || byIncl('$506')),
            editar: r(byIncl('Editar datos')),
          };
        }""",
        )
        pins["receta"] = rec
        boxes = []
        for b in (rec or {}).values():
            if b:
                boxes.append((b["x"] - 4, b["y"] - 4, b["w"] + 8, b["h"] + 8))
        mark(SALA / "despues-receta-detalle.png", boxes[:3] or [(520, 250, 500, 120)])
        dismiss(page)

        # Consumo detalle
        page.locator("button", has_text="Consumo por packing").first.click(force=True)
        page.wait_for_timeout(700)
        page.locator("table tbody tr").first.locator("button").first.click(force=True)
        page.wait_for_timeout(800)
        con = box_of(
            page,
            """() => {
          const scope = document.querySelector('[role=dialog]') || document.body;
          const byIncl = (t) => [...scope.querySelectorAll('*')].find(e => {
            const tx=(e.innerText||'').trim(); const b=e.getBoundingClientRect();
            return tx.includes(t) && b.width>40 && b.width<700 && b.height>12 && b.height<90;
          });
          const r=(el)=>{ if(!el) return null; const b=el.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height,cx:(b.x+b.width/2)/15.36, cy:(b.y+b.height/2)/9.60}; };
          return {
            packing: r(byIncl('CONSUMO POR PACKING') || byIncl('Packing Demo')),
            promedio: r(byIncl('PROMEDIO BODEGA') || byIncl('MATERIALES')),
            total: r(byIncl('COSTO TOTAL') || byIncl('$606')),
          };
        }""",
        )
        pins["consumo"] = con
        boxes = []
        for b in (con or {}).values():
            if b:
                boxes.append((b["x"] - 4, b["y"] - 4, b["w"] + 8, b["h"] + 8))
        mark(SALA / "despues-consumo-detalle.png", boxes[:3] or [(480, 360, 560, 160)])
        dismiss(page)

        # Guías
        page.goto(f"{BASE}/insumos/guias-recibidas", wait_until="domcontentloaded")
        page.wait_for_timeout(1600)
        dismiss(page)
        page.locator("button", has_text="Por confirmar").first.click(force=True)
        page.wait_for_timeout(500)
        gui = box_of(
            page,
            """() => {
          const byIncl = (t) => [...document.querySelectorAll('*')].find(e => {
            const tx=(e.innerText||'').trim(); const b=e.getBoundingClientRect();
            return tx.includes(t) && b.width>40 && b.width<900 && b.height>12 && b.height<100;
          });
          const r=(el)=>{ if(!el) return null; const b=el.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height,cx:(b.x+b.width/2)/15.36, cy:(b.y+b.height/2)/9.60}; };
          return {
            aviso: r(byIncl('opcional') || byIncl('Adjuntar foto')),
            tab: r(byIncl('Por confirmar')),
            sinAdjunto: r(byIncl('Sin adjunto')),
          };
        }""",
        )
        pins["guias"] = gui
        boxes = []
        for b in (gui or {}).values():
            if b:
                boxes.append((b["x"] - 4, b["y"] - 4, b["w"] + 8, b["h"] + 8))
        mark(SALA / "despues-guias-por-confirmar.png", boxes[:3] or [(280, 120, 700, 40)])

        # Ordenes lista packing marked for weekly
        page.goto(f"{BASE}/insumos/ordenes-aplicacion", wait_until="domcontentloaded")
        page.wait_for_timeout(1400)
        dismiss(page)
        page.locator("button", has_text="Recetas embalaje").first.click(force=True)
        page.wait_for_timeout(500)
        lista = box_of(
            page,
            """() => {
          const byIncl = (t) => [...document.querySelectorAll('button,th,div,span')].find(e => {
            const tx=(e.innerText||'').trim(); const b=e.getBoundingClientRect();
            return tx.includes(t) && b.width>30 && b.width<500 && b.height>12 && b.height<80;
          });
          const r=(el)=>{ if(!el) return null; const b=el.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height,cx:(b.x+b.width/2)/15.36, cy:(b.y+b.height/2)/9.60}; };
          return {
            tab: r(byIncl('Recetas embalaje')),
            nueva: r(byIncl('Nueva receta')),
            ccCol: r(byIncl('Centro Costo') || byIncl('Centro de costo')),
          };
        }""",
        )
        pins["recetas_lista"] = lista
        boxes = []
        for b in (lista or {}).values():
            if b:
                boxes.append((b["x"] - 4, b["y"] - 4, b["w"] + 8, b["h"] + 8))
        mark(ROOT / "despues-ordenes-aplicacion-packing.png", boxes[:3] or [(300, 200, 200, 36)])
        mark(SALA / "despues-recetas-lista.png", boxes[:3] or [(300, 200, 200, 36)])

        browser.close()

    PINS.write_text(json.dumps(pins, indent=2, ensure_ascii=False), encoding="utf-8")
    print("PINS", PINS, flush=True)


if __name__ == "__main__":
    main()
