from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).with_name("despues-libro-bh.png")

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=True,
        executable_path=r"C:\Users\c\AppData\Local\ms-playwright\chromium-1248\chrome-win64\chrome.exe",
    )
    page = browser.new_page(viewport={"width": 1536, "height": 960})
    page.goto("http://localhost:5174/", wait_until="domcontentloaded")
    page.wait_for_timeout(500)
    email = page.locator('input[type="email"], input[name="email"]')
    if email.count():
        email.first.fill("admin@almahue.local")
        page.locator('input[type="password"], input[name="password"]').first.fill("Admin123!")
        page.locator('button[type="submit"]').first.click()
        page.wait_for_timeout(1500)
    page.goto("http://localhost:5174/compras/registro", wait_until="networkidle")
    page.wait_for_timeout(1200)
    confirmar = page.get_by_role("button", name="Confirmar 2026-08")
    if confirmar.count():
        confirmar.first.click()
        page.wait_for_timeout(800)
    page.screenshot(path=str(OUT))
    boxes = page.evaluate(
        """() => {
          const ths = [...document.querySelectorAll('th, [role="columnheader"]')];
          return ths.map((el) => {
            const r = el.getBoundingClientRect();
            return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), t: (el.innerText || '').trim().replace(/\\s+/g, ' ') };
          }).filter((b) => b.w > 8 && b.h > 8);
        }"""
    )
    print("boxes", boxes)
    browser.close()
print("wrote", OUT)
