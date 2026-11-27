# -*- coding: utf-8 -*-
"""Recaptura 1536x960 de pantallas actualizadas para GitHub Pages."""
from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = "http://localhost:5174"
VIEW = {"width": 1536, "height": 960}
ROOT = Path(__file__).resolve().parent
SALA = ROOT.parent / "acuerdos-sala-2026-11-06"
NOCHE = ROOT.parent / "acuerdos-noche-packing-org-2026-11-05"
MEASURES = ROOT / "_measures_2026-11-10.json"


def dismiss(page) -> None:
    for _ in range(3):
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)


def login(page) -> None:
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
    page.wait_for_timeout(2800)
    dismiss(page)
    page.evaluate("() => localStorage.setItem('almahue-erp-demo-mode', 'true')")
    page.reload(wait_until="domcontentloaded")
    page.wait_for_timeout(1800)
    dismiss(page)


def shot(page, path: str, out: Path, tab: str | None = None) -> None:
    page.goto(f"{BASE}{path}", wait_until="domcontentloaded")
    page.wait_for_timeout(1700)
    dismiss(page)
    if tab:
        b = page.locator("button", has_text=tab)
        if b.count():
            b.first.click(force=True)
            page.wait_for_timeout(600)
    page.set_viewport_size(VIEW)
    page.wait_for_timeout(200)
    out.parent.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(out), full_page=False)
    print(f"OK {out}", flush=True)


def rects(page, selectors: dict[str, str]) -> dict[str, dict]:
    out = {}
    for key, sel in selectors.items():
        loc = page.locator(sel).first
        if loc.count() == 0:
            print(f"MISS {key}: {sel}", flush=True)
            continue
        box = loc.bounding_box()
        if not box:
            print(f"NOBOX {key}", flush=True)
            continue
        out[key] = {
            "x": round(box["x"], 1),
            "y": round(box["y"], 1),
            "w": round(box["width"], 1),
            "h": round(box["height"], 1),
            "cx_pct": round((box["x"] + box["width"] / 2) / 1536 * 100, 1),
            "cy_pct": round((box["y"] + box["height"] / 2) / 960 * 100, 1),
        }
    return out


def main() -> None:
    measures: dict = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, channel="chrome")
        ctx = browser.new_context(viewport=VIEW, device_scale_factor=1)
        page = ctx.new_page()
        login(page)

        # --- Organigrama ---
        page.goto(f"{BASE}/admin/organigrama", wait_until="domcontentloaded")
        page.wait_for_timeout(2000)
        dismiss(page)
        page.set_viewport_size(VIEW)
        for dest in (ROOT, SALA, NOCHE):
            page.screenshot(path=str(dest / "despues-organigrama.png"), full_page=False)
        measures["organigrama"] = rects(
            page,
            {
                "nueva_rama": "button:has-text('+ Nueva Rama'), button:has-text('Nueva Rama')",
                "nuevo_eslabon": "button:has-text('+ Nuevo Eslabón'), button:has-text('Nuevo Eslabón'), button:has-text('Nuevo eslabón')",
                "kpi": "text=Techo Supremo, text=Ramas, text=Eslabones",
                "arbol": "[data-testid='organigrama-arbol'], .organigrama, main",
            },
        )
        print("OK organigrama x3", flush=True)

        # Intentar abrir configurar eslabón si hay botón
        cfg = page.locator("button:has-text('Configurar'), button:has-text('Editar')").first
        if cfg.count():
            cfg.click(force=True)
            page.wait_for_timeout(800)
            page.screenshot(path=str(SALA / "despues-eslabon-configurar-modal.png"), full_page=False)
            page.screenshot(path=str(SALA / "despues-reglas-eslabon.png"), full_page=False)
            measures["eslabon_modal"] = rects(
                page,
                {
                    "escalado": "text=Escalado, label:has-text('Escalado'), text=3.1",
                    "tope_clp": "text=CLP, input[name*='tope'], input[placeholder*='CLP']",
                    "unificar": "button:has-text('Unificar'), text=Unificar",
                },
            )
            dismiss(page)
            print("OK eslabon modal", flush=True)

        # --- Packings ---
        shot(page, "/insumos/packings", ROOT / "despues-packings.png")
        page.screenshot(path=str(NOCHE / "despues-packings.png"), full_page=False)

        # --- Órdenes aplicación: Recetas ---
        page.goto(f"{BASE}/insumos/ordenes-aplicacion", wait_until="domcontentloaded")
        page.wait_for_timeout(1800)
        dismiss(page)
        tab = page.locator("button", has_text="Recetas")
        if tab.count():
            tab.first.click(force=True)
            page.wait_for_timeout(700)
        page.set_viewport_size(VIEW)
        for dest in (ROOT, NOCHE, SALA):
            name = "despues-ordenes-aplicacion-packing.png" if dest != SALA else "despues-recetas-lista.png"
            page.screenshot(path=str(dest / name), full_page=False)
        measures["recetas"] = rects(
            page,
            {
                "tab_recetas": "button:has-text('Recetas')",
                "tab_consumo": "button:has-text('Consumo'), button:has-text('Producción')",
                "nueva": "button:has-text('Nueva'), button:has-text('Agregar')",
                "fila": "table tbody tr",
            },
        )
        # Detalle receta (solo lectura)
        row = page.locator("table tbody tr").first
        if row.count():
            row.click(force=True)
            page.wait_for_timeout(700)
            page.screenshot(path=str(SALA / "despues-receta-detalle.png"), full_page=False)
            measures["receta_detalle"] = rects(
                page,
                {
                    "modal": "[role='dialog'], .modal, [class*='Modal']",
                    "cc": "text=Centro de costo, text=Centro de Costo",
                    "packing": "text=Packing, text=Embalaje",
                },
            )
            dismiss(page)
            print("OK receta detalle", flush=True)

        # Consumo por packing
        tab_c = page.locator("button", has_text="Consumo")
        if tab_c.count() == 0:
            tab_c = page.locator("button", has_text="Producción")
        if tab_c.count():
            tab_c.first.click(force=True)
            page.wait_for_timeout(700)
            page.screenshot(path=str(SALA / "despues-consumo-packing.png"), full_page=False)
            row_c = page.locator("table tbody tr").first
            if row_c.count():
                row_c.click(force=True)
                page.wait_for_timeout(700)
                page.screenshot(path=str(SALA / "despues-consumo-detalle.png"), full_page=False)
                measures["consumo_detalle"] = rects(
                    page,
                    {
                        "modal": "[role='dialog'], .modal, [class*='Modal']",
                        "cajas": "text=Cajas, text=packing",
                        "materiales": "text=Material, text=Costo",
                    },
                )
                dismiss(page)
                print("OK consumo detalle", flush=True)

        # --- Guías por confirmar ---
        page.goto(f"{BASE}/insumos/guias-recibidas", wait_until="domcontentloaded")
        page.wait_for_timeout(1800)
        dismiss(page)
        tab_g = page.locator("button", has_text="Por confirmar")
        if tab_g.count():
            tab_g.first.click(force=True)
            page.wait_for_timeout(600)
        page.set_viewport_size(VIEW)
        page.screenshot(path=str(SALA / "despues-guias-por-confirmar.png"), full_page=False)
        measures["guias"] = rects(
            page,
            {
                "tab": "button:has-text('Por confirmar'), button:has-text('confirmar')",
                "confirmar": "button:has-text('Confirmar')",
                "adjuntos": "text=Adjunto, text=Foto, text=opcional",
            },
        )
        print("OK guias", flush=True)

        # --- Usuarios ---
        page.goto(f"{BASE}/admin/usuarios", wait_until="domcontentloaded")
        page.wait_for_timeout(1800)
        dismiss(page)
        page.set_viewport_size(VIEW)
        page.screenshot(path=str(SALA / "despues-usuarios-cargo-arbol.png"), full_page=False)
        page.screenshot(path=str(SALA / "despues-usuarios-bd-integrada.png"), full_page=False)
        measures["usuarios"] = rects(
            page,
            {
                "nuevo": "button:has-text('Nuevo'), button:has-text('Agregar')",
                "rama": "text=Rama, select, [aria-label*='Rama']",
                "nivel": "text=Nivel, text=Cargo",
            },
        )
        print("OK usuarios", flush=True)

        # Copiar organigrama también como esquema ramas
        org = ROOT / "despues-organigrama.png"
        if org.exists():
            (SALA / "despues-esquema-ramas-aprobacion.png").write_bytes(org.read_bytes())
            (SALA / "despues-organigrama-jerarquia.png").write_bytes(org.read_bytes())

        browser.close()

    MEASURES.write_text(json.dumps(measures, indent=2, ensure_ascii=False), encoding="utf-8")
    print("MEASURES", MEASURES, flush=True)
    print("DONE", flush=True)


if __name__ == "__main__":
    main()
