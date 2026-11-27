import os
import re
import sys
import glob

base_dir = r"E:\source\repos\Almahue\docs\sesiones"
sessions = [
    "carlos-vs-jose-2026-10-19",
    "gosocket-emision-2026-10-20",
    "manual-cliente-2026-10-21",
    "correcciones-reunion-21-10-2026-10-22",
    "parametrizacion-formularios-2026-10-23",
    "parametrizacion-plan-oc-2026-10-27",
    "revision-semana-2026-10-27-a-2026-11-05",
    "cierre-contratistas-matriz-2x2-2026-10-29",
    "compras-mejoras-modulo2-2026-10-30",
    "gaps-reunion-03-11-2026-11-04",
    "review-cambios-cliente-2026-11-04",
    "ajuste-reversa-contable-2026-11-04",
    "tesoreria-ajuste-2026-11-04",
    "acuerdos-noche-packing-org-2026-11-05",
    "acuerdos-sala-2026-11-06"
]

missing = []
found = []

for s in sessions:
    s_dir = os.path.join(base_dir, s)
    if not os.path.isdir(s_dir):
        print(f"Directory missing: {s}")
        continue
    html_files = [f for f in os.listdir(s_dir) if f.endswith(".html")]
    for h in html_files:
        h_path = os.path.join(s_dir, h)
        with open(h_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()

        # Regex for image references
        img_pattern = re.compile(r'["\']([^"\']+\.(?:png|jpg|jpeg|webp))["\']', re.IGNORECASE)
        imgs = img_pattern.findall(content)
        
        # Filter out anything that looks like code/js variables or absolute external URLs
        filtered_imgs = set()
        for img in imgs:
            if img.startswith("http://") or img.startswith("https://") or " " in img:
                continue
            if "/" in img or "\\" in img or img.endswith(".png") or img.endswith(".jpg"):
                filtered_imgs.add(img)

        for img in filtered_imgs:
            img_path = os.path.normpath(os.path.join(s_dir, img))
            if os.path.exists(img_path) and os.path.getsize(img_path) > 0:
                found.append((s, h, img, os.path.getsize(img_path)))
            else:
                missing.append((s, h, img, img_path))

print(f"Total valid image references found: {len(found)}")
print(f"Total missing image references: {len(missing)}")

if missing:
    print("\n--- DETALLE DE IMÁGENES FALTANTES ---")
    for s, h, img, path in missing:
        print(f"[{s}] en {h}: referencia '{img}' -> NO EXISTE en {path}")
else:
    print("\nTodas las imagenes referenciadas en los HTML existen y tienen contenido valido.")

