# -*- coding: utf-8 -*-
"""HTML compacto para importar a Google Docs con colores de tabla."""
import html
import json
from pathlib import Path

rows = json.loads(
    Path(r"C:\Users\c\.cursor\projects\e-source-repos-Almahue\agent-tools\matrix_69.json").read_text(
        encoding="utf-8"
    )
)
for r in rows:
    r[2] = r[2].replace("por hectare", "por hectarea.").replace("(#55)", "(#64)")

STATUS_BG = {
    "En QA": "#D4E6F1",
    "testeado y listo": "#D5F5E3",
    "Codeado sin revision": "#FCF3CF",
    "Pendiente de codigo": "#FADBD8",
}


def e(s):
    return html.escape(s)


STATUS_FG = {
    "En QA": "#1A5276",
    "testeado y listo": "#145A32",
    "Codeado sin revision": "#7D6608",
    "Pendiente de codigo": "#922B21",
}


def badge(status):
    bg = STATUS_BG.get(status, "#FFFFFF")
    fg = STATUS_FG.get(status, "#000000")
    return (
        f'<table border="0" cellpadding="3" cellspacing="0">'
        f'<tr><td bgcolor="{bg}"><font color="{fg}"><b>{e(status)}</b></font></td></tr>'
        f"</table>"
    )


def html_with_badges(text):
    names = sorted(STATUS_BG.keys(), key=len, reverse=True)
    out = []
    i = 0
    while i < len(text):
        hit = None
        for st in names:
            if text.startswith(st, i):
                hit = st
                break
        if hit:
            out.append(badge(hit))
            i += len(hit)
        else:
            j = i + 1
            while j < len(text) and not any(text.startswith(st, j) for st in names):
                j += 1
            out.append(e(text[i:j]))
            i = j
    return "".join(out)


def cell(text, bg=None, bold=False, align="left"):
    b = f' bgcolor="{bg}"' if bg else ""
    fnt = "<b>" + e(text) + "</b>" if bold else e(text)
    return f'<td{b} valign="top" align="{align}">{fnt}</td>'


header, body = rows[0], rows[1:]
tr = [
    "<tr>"
    + "".join(cell(h, bg="#5D6D7E", bold=True, align="center") for h in header)
    + "</tr>"
]
for r in body:
    tr.append(
        "<tr>"
        + cell(r[0], bg="#F4F6F7", align="center")
        + cell(r[1], align="center")
        + cell(r[2])
        + cell(r[3])
        + cell(r[4])
        + cell(r[5], bg=STATUS_BG.get(r[5], "#FFFFFF"), bold=True, align="center")
        + "</tr>"
    )
matrix = (
    '<table border="1" cellpadding="4" cellspacing="0" width="100%" '
    'style="border-collapse:collapse;font-family:Arial;font-size:9pt">'
    + "".join(tr)
    + "</table>"
)

sum_tr = [
    "<tr>"
    + cell("Estado", bg="#5D6D7E", bold=True, align="center")
    + cell("Cantidad", bg="#5D6D7E", bold=True, align="center")
    + cell("%", bg="#5D6D7E", bold=True, align="center")
    + "</tr>"
]
for est, n, p in [
    ("En QA", "1", "1%"),
    ("testeado y listo", "44", "64%"),
    ("Codeado sin revision", "13", "19%"),
    ("Pendiente de codigo", "11", "16%"),
]:
    sum_tr.append(
        "<tr>"
        + cell(est, bg=STATUS_BG[est], bold=True)
        + cell(n, align="center")
        + cell(p, align="center")
        + "</tr>"
    )
sum_tr.append(
    "<tr>"
    + cell("Total", bg="#D5F5E3", bold=True)
    + cell("69", bg="#D5F5E3", bold=True, align="center")
    + cell("100%", bg="#D5F5E3", bold=True, align="center")
    + "</tr>"
)
summary = (
    '<table border="1" cellpadding="4" cellspacing="0" width="420" '
    'style="border-collapse:collapse;font-family:Arial;font-size:10pt">'
    + "".join(sum_tr)
    + "</table>"
)

md = Path(r"E:\source\repos\Almahue\docs\requerimientos\_informe_drive_md.md").read_text(
    encoding="utf-8"
)
idx = md.find("# 2. Detalle")
detail = md[idx:].split("\n", 1)[1]
dparts = []
for line in detail.splitlines():
    line = line.rstrip()
    if not line:
        continue
    if line.startswith("## "):
        dparts.append(f"<h2>{e(line[3:])}</h2>")
    elif line.startswith("### "):
        dparts.append(f"<h3>{e(line[4:])}</h3>")
    else:
        dparts.append(f"<p>{html_with_badges(line)}</p>")

html_doc = f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;font-size:10pt">
<table width="100%" cellpadding="12"><tr>
<td bgcolor="#1B4F72" align="center">
<font color="#FFFFFF"><b>ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES</b><br>
Informe Unificado de Acuerdos con el Cliente por Semana<br>
<i>Numeracion 17/11/2026: 8 acuerdos del 27/10 insertados despues de #17</i></font>
</td></tr></table>
<p>Nota metodologica: acuerdos con cliente verificados. Filas 18-25 = 27/10 pendientes; la numeracion posterior se desplaza.</p>
<p><b>Convencion:</b></p>
<table border="0" cellpadding="4" cellspacing="4"><tr>
<td bgcolor="#D4E6F1"><font color="#1A5276"><b>En QA</b></font></td>
<td bgcolor="#D5F5E3"><font color="#145A32"><b>testeado y listo</b></font></td>
<td bgcolor="#FCF3CF"><font color="#7D6608"><b>Codeado sin revision</b></font></td>
<td bgcolor="#FADBD8"><font color="#922B21"><b>Pendiente de codigo</b></font></td>
</tr></table>
<h1>1. Matriz de Cumplimiento</h1>
<p><b>Total: 69</b> &mdash; 44 testeado (64%), 13 codeado (19%), 11 pendiente (16%), 1 en QA (1%).</p>
<p><b>Resumen por estado</b></p>
{summary}
<p></p>
{matrix}
{''.join(dparts)}
</body></html>
"""
# avoid em dash
html_doc = html_doc.replace("&mdash;", "-")
out = Path(r"E:\source\repos\Almahue\docs\requerimientos\_informe_drive.html")
out.write_text(html_doc, encoding="utf-8")
print(out.stat().st_size)
