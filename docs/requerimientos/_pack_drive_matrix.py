import json
from pathlib import Path

html = Path(__file__).with_name("_informe_drive_matrix.html").read_text(encoding="utf-8")
html = html.replace('"', "'")
obj = {
    "title": "informe-unificado-acuerdos-por-semana-erp-almahue-v3-estilos-2026-11-17",
    "textContent": html,
    "contentMimeType": "text/html",
    "targetMimeType": "application/vnd.google-apps.document",
    "parentId": "1M0I_jKSt4SC3MUx8qRd1uv1okjUvECin",
}
p = Path(r"C:\Users\c\.cursor\projects\e-source-repos-Almahue\agent-tools\drive_v3_matrix.json")
p.write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8")
print(len(html), p.stat().st_size)
