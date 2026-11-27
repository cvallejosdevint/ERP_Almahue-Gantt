# -*- coding: utf-8 -*-
"""Informa Word con colores de tabla (cabecera gris, estados)."""
import json
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parent
MATRIX_PATH = Path(r"C:\Users\c\.cursor\projects\e-source-repos-Almahue\agent-tools\matrix_69.json")
OUT = ROOT / "_informe_drive.docx"

STATUS_FILL = {
    "En QA": "D4E6F1",
    "testeado y listo": "D5F5E3",
    "Codeado sin revision": "FCF3CF",
    "Pendiente de codigo": "FADBD8",
}
HEADER = "5D6D7E"
NUM_FILL = "F4F6F7"
BANNER = "1B4F72"


def shade(cell, hex_color):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    for old in tcPr.findall(qn("w:shd")):
        tcPr.remove(old)
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), hex_color)
    shd.set(qn("w:val"), "clear")
    tcPr.append(shd)


def set_cell_text(cell, text, *, bold=False, size=9, color=None, align="left"):
    cell.text = ""
    p = cell.paragraphs[0]
    if align == "center":
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.bold = bold
    run.font.size = Pt(size)
    run.font.name = "Arial"
    r = run._element
    rPr = r.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    rFonts.set(qn("w:ascii"), "Arial")
    rFonts.set(qn("w:hAnsi"), "Arial")
    if color:
        run.font.color.rgb = RGBColor.from_string(color)


def set_col_widths(table, widths_cm):
    table.autofit = False
    table.allow_autofit = False
    for row in table.rows:
        for i, w in enumerate(widths_cm):
            row.cells[i].width = Cm(w)


def main():
    rows = json.loads(MATRIX_PATH.read_text(encoding="utf-8"))
    doc = Document()
    for sec in doc.sections:
        sec.top_margin = Cm(1.2)
        sec.bottom_margin = Cm(1.2)
        sec.left_margin = Cm(1.2)
        sec.right_margin = Cm(1.2)

    banner = doc.add_table(rows=1, cols=1)
    banner.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = banner.cell(0, 0)
    shade(cell, BANNER)
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES\n")
    r.bold = True
    r.font.color.rgb = RGBColor(255, 255, 255)
    r.font.size = Pt(14)
    r.font.name = "Arial"
    r2 = p.add_run("Informe Unificado de Acuerdos con el Cliente por Semana\n")
    r2.font.color.rgb = RGBColor(255, 255, 255)
    r2.font.size = Pt(11)
    r3 = p.add_run("Numeracion 17/11/2026: 8 acuerdos del 27/10 insertados despues de #17")
    r3.italic = True
    r3.font.color.rgb = RGBColor(255, 255, 255)
    r3.font.size = Pt(9)

    doc.add_paragraph(
        "Nota metodologica: acuerdos con cliente verificados. Filas 18-25 = 27/10 pendientes; la numeracion posterior se desplaza."
    )
    conv = doc.add_paragraph()
    conv.add_run("Convencion: ").bold = True
    conv.add_run("En QA (azul) | testeado y listo (verde) | Codeado sin revision (amarillo) | Pendiente de codigo (rojo)")

    h = doc.add_heading("1. Matriz de Cumplimiento", level=1)
    h.runs[0].font.color.rgb = RGBColor(0x1B, 0x4F, 0x72)

    tot = doc.add_paragraph()
    tot.add_run("Total: 69").bold = True
    tot.add_run(" - 44 testeado (64%), 13 codeado (19%), 11 pendiente (16%), 1 en QA (1%).")

    doc.add_paragraph("Resumen por estado").runs[0].bold = True
    summary = [
        ("Estado", "Cantidad", "%", HEADER, True),
        ("En QA", "1", "1%", "D4E6F1", False),
        ("testeado y listo", "44", "64%", "D5F5E3", False),
        ("Codeado sin revision", "13", "19%", "FCF3CF", False),
        ("Pendiente de codigo", "11", "16%", "FADBD8", False),
        ("Total", "69", "100%", "D5F5E3", True),
    ]
    st = doc.add_table(rows=6, cols=3)
    st.style = "Table Grid"
    for i, (a, b, c, fill, bold) in enumerate(summary):
        set_cell_text(st.cell(i, 0), a, bold=True if i == 0 or bold else True, size=10, color="FFFFFF" if i == 0 else None)
        set_cell_text(st.cell(i, 1), b, bold=bold or i == 0, size=10, align="center", color="FFFFFF" if i == 0 else None)
        set_cell_text(st.cell(i, 2), c, bold=bold or i == 0, size=10, align="center", color="FFFFFF" if i == 0 else None)
        shade(st.cell(i, 0), fill)
        if i == 0:
            shade(st.cell(i, 1), HEADER)
            shade(st.cell(i, 2), HEADER)
        elif i == 5:
            shade(st.cell(i, 1), fill)
            shade(st.cell(i, 2), fill)

    doc.add_paragraph()
    header, *data = rows
    table = doc.add_table(rows=1 + len(data), cols=6)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    widths = [1.2, 2.4, 8.8, 3.2, 3.4, 3.4]
    set_col_widths(table, widths)

    for j, htxt in enumerate(header):
        set_cell_text(table.cell(0, j), htxt, bold=True, size=9, color="FFFFFF", align="center")
        shade(table.cell(0, j), HEADER)

    for i, row in enumerate(data, start=1):
        estado = row[5]
        fill_est = STATUS_FILL.get(estado, "FFFFFF")
        set_cell_text(table.cell(i, 0), row[0], bold=False, size=8, align="center")
        shade(table.cell(i, 0), NUM_FILL)
        set_cell_text(table.cell(i, 1), row[1], size=8, align="center")
        set_cell_text(table.cell(i, 2), row[2], size=8)
        set_cell_text(table.cell(i, 3), row[3], size=8)
        set_cell_text(table.cell(i, 4), row[4], size=8)
        set_cell_text(table.cell(i, 5), estado, bold=True, size=8, align="center")
        shade(table.cell(i, 5), fill_est)

    html = (ROOT / "_informe_drive.html").read_text(encoding="utf-8")
    detail = html.split("<h2>", 1)
    if len(detail) == 2:
        body = "<h2>" + detail[1]
        import re
        text = re.sub(r"<h2>(.*?)</h2>", r"\n\1\n", body)
        text = re.sub(r"<h3>(.*?)</h3>", r"\n\1\n", text)
        text = re.sub(r"<p>(.*?)</p>", r"\1\n", text)
        text = re.sub(r"<[^>]+>", "", text)
        text = text.replace("</body></html>", "").replace("&#x27;", "'")
        for para in text.split("\n"):
            para = para.strip()
            if not para:
                continue
            if para.startswith("SEMANA"):
                hp = doc.add_heading(para, level=2)
                hp.runs[0].font.color.rgb = RGBColor(0x1B, 0x4F, 0x72)
            elif para[0:7] in ("Miercol", "Jueves ", "Lunes 2", "Martes ", "Miercol"):
                doc.add_heading(para, level=3)
            else:
                doc.add_paragraph(para)

    doc.save(OUT)
    print("wrote", OUT, OUT.stat().st_size)


if __name__ == "__main__":
    main()
