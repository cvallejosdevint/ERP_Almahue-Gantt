from pathlib import Path
from playwright.sync_api import sync_playwright
BASE="http://localhost:5174"; VIEW={"width":1536,"height":960}
SALA=Path(r"docs/sesiones/acuerdos-sala-2026-11-06")
def dismiss(page):
  for _ in range(3):
    page.keyboard.press("Escape"); page.wait_for_timeout(80)
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True, channel="chrome")
  page=browser.new_context(viewport=VIEW, device_scale_factor=1).new_page()
  page.goto(BASE+"/login", wait_until="domcontentloaded")
  page.evaluate("""() => {
    localStorage.setItem('almahue-erp-demo-mode','true');
    localStorage.setItem('almahue_organigrama_flujo_abierto','1');
    localStorage.setItem('almahue-erp-periodo-contable', JSON.stringify({temporada:'T2026',mesContable:'08',mesRemuneracion:'08',codigo:'2026-08'}));
    localStorage.setItem('almahue-erp-periodo-prompted','1');
  }""")
  page.fill('input[type="email"], input[name="email"]',"admin@almahue.local")
  page.fill('input[type="password"], input[name="password"]',"Admin123!")
  page.locator('button[type="submit"]').click(); page.wait_for_timeout(2500); dismiss(page)
  page.goto(BASE+"/admin/organigrama", wait_until="domcontentloaded"); page.wait_for_timeout(2200); dismiss(page)
  page.set_viewport_size(VIEW)
  btn=page.locator('button[title="Configurar nombre, topes y reglas del eslabón"]').first
  btn.click(force=True); page.wait_for_timeout(1100)
  page.screenshot(path=str(SALA/"despues-eslabon-configurar-modal.png"), full_page=False)
  page.screenshot(path=str(SALA/"despues-reglas-eslabon.png"), full_page=False)
  # measure key controls
  data=page.evaluate("""() => {
    const pick = (txt) => {
      const els=[...document.querySelectorAll('label,button,th,td,span,div,h2,h3')];
      const el=els.find(e => (e.textContent||'').trim().includes(txt));
      if(!el) return null;
      const r=el.getBoundingClientRect();
      return {x:r.x,y:r.y,w:r.width,h:r.height,cx:(r.x+r.w/2)/1536*100, cy:(r.y+r.h/2)/960*100, t:(el.textContent||'').trim().slice(0,80)};
    };
    return {
      escalado: pick('Escalado') || pick('3.1') || pick('Subrango'),
      topeClp: pick('Tope CLP') || pick('CLP'),
      topeUsd: pick('Tope USD') || pick('USD'),
      unificar: pick('Unificar'),
      reemplazar: pick('Reemplazar'),
      cancelar: pick('Cancelar'),
      modalidad: pick('Unánime') || pick('Paralelo') || pick('AND') || pick('OR'),
    };
  }""")
  print(data)
  browser.close(); print('OK')
