# -*- coding: utf-8 -*-
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = "http://localhost:5174"
VIEW = {"width": 1536, "height": 960}
ROOT = Path(__file__).resolve().parent
SALA = ROOT.parent / "acuerdos-sala-2026-11-06"
NOCHE = ROOT.parent / "acuerdos-noche-packing-org-2026-11-05"


def dismiss(page) -> None:
    for _ in range(3):
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)


def main() -> None:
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
        page.wait_for_timeout(2800)
        dismiss(page)

        page.goto(f"{BASE}/insumos/ordenes-aplicacion", wait_until="domcontentloaded")
        page.wait_for_timeout(1800)
        dismiss(page)
        page.locator("button", has_text="Consumo por packing").first.click(force=True)
        page.wait_for_timeout(900)
        page.set_viewport_size(VIEW)
        page.screenshot(path=str(SALA / "despues-consumo-packing.png"), full_page=False)
        row_btn = page.locator("table tbody tr").first.locator("button").first
        if row_btn.count():
            row_btn.click(force=True)
        else:
            page.locator("table tbody tr").first.click(force=True)
        page.wait_for_timeout(900)
        page.screenshot(path=str(SALA / "despues-consumo-detalle.png"), full_page=False)
        titles = page.locator("[role='dialog'] h2, [role='dialog'] h3, .fixed h2, .fixed h3").all_text_contents()
        print("dialog titles", titles, flush=True)
        dismiss(page)

        page.locator("button", has_text="Recetas embalaje").first.click(force=True)
        page.wait_for_timeout(700)
        page.screenshot(path=str(ROOT / "despues-ordenes-aplicacion-packing.png"), full_page=False)
        page.screenshot(path=str(SALA / "despues-recetas-lista.png"), full_page=False)
        page.screenshot(path=str(NOCHE / "despues-ordenes-aplicacion-packing.png"), full_page=False)
        page.locator("table tbody tr").first.click(force=True)
        page.wait_for_timeout(700)
        page.screenshot(path=str(SALA / "despues-receta-detalle.png"), full_page=False)
        dismiss(page)

        page.goto(f"{BASE}/admin/organigrama", wait_until="domcontentloaded")
        page.wait_for_timeout(2200)
        dismiss(page)
        page.set_viewport_size(VIEW)
        for dest in (ROOT, SALA, NOCHE):
            page.screenshot(path=str(dest / "despues-organigrama.png"), full_page=False)
        org = (ROOT / "despues-organigrama.png").read_bytes()
        (SALA / "despues-esquema-ramas-aprobacion.png").write_bytes(org)
        (SALA / "despues-organigrama-jerarquia.png").write_bytes(org)

        cfg = page.locator("button", has_text="Configurar")
        print("cfg", cfg.count(), flush=True)
        if cfg.count() == 0:
            texts = page.locator("main button").evaluate_all(
                "els => els.slice(0,50).map(e => (e.innerText || e.title || e.getAttribute('aria-label') || '').trim()).filter(Boolean)"
            )
            print("buttons sample", texts[:40], flush=True)
        else:
            cfg.first.click(force=True)
            page.wait_for_timeout(1000)
            page.screenshot(path=str(SALA / "despues-eslabon-configurar-modal.png"), full_page=False)
            page.screenshot(path=str(SALA / "despues-reglas-eslabon.png"), full_page=False)
            print("OK eslabon", flush=True)

        browser.close()
        print("DONE", flush=True)


if __name__ == "__main__":
    main()
