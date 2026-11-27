# -*- coding: utf-8 -*-
"""Inserta tabla de totales por estado en el informe unificado."""
from __future__ import annotations

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import nsdecls
from docx.oxml import parse_xml
from docx.shared import Pt, RGBColor

SRC = r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx"

GREEN = RGBColor(0x38, 0x76, 0x1D)
BLUE = RGBColor(0x29, 0x80, 0xB9)
AMBER = RGBColor(0xB4, 0x53, 0x09)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
TEXT = RGBColor(0x1F, 0x29, 0x37)


def set_shading(cell, color_hex: str) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    for old in tcPr.findall("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}shd"):
        tcPr.remove(old)
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}" w:val="clear"/>'))


def set_cell(cell, text: str, *, bold=False, size=9, color=None, fill=None, center=False):
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER if center else WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(text)
    r.font.name = "Segoe UI"
    r.font.size = Pt(size)
    r.bold = bold
    r.font.color.rgb = color or TEXT
    if fill:
        set_shading(cell, fill)


def main() -> None:
    doc = Document(SRC)
    matrix = doc.tables[1] if len(doc.tables) > 1 else doc.tables[0]
    counts: dict[str, int] = {}
    for row in matrix.rows[1:]:
        st = " ".join(row.cells[5].text.split())
        if st:
            counts[st] = counts.get(st, 0) + 1
    n_qa = counts.get("En QA", 0)
    n_ok = counts.get("testeado y listo", 0)
    n_code = counts.get("Codeado sin revision", 0)
    total = n_qa + n_ok + n_code
    if total == 0:
        raise SystemExit("matriz sin estados")

    def pct(n: int) -> str:
        return f"{round(100 * n / total)}%"

    # Evitar duplicar si ya existe.
    for p in doc.paragraphs:
        if p.text.strip().lower() == "resumen por estado":
            print("ya existe resumen; no duplico")
            return

    total_p = None
    for p in doc.paragraphs:
        if p.text.startswith("Total:"):
            total_p = p
            break
    if total_p is None:
        raise SystemExit("no hallé el parrafo Total:")

    cap = doc.add_paragraph()
    cap.paragraph_format.space_before = Pt(8)
    cap.paragraph_format.space_after = Pt(4)
    cr = cap.add_run("Resumen por estado")
    cr.bold = True
    cr.font.name = "Segoe UI"
    cr.font.size = Pt(11)
    cr.font.color.rgb = RGBColor(0x0F, 0x51, 0x32)

    tbl = doc.add_table(rows=5, cols=3)
    tbl.style = "Table Grid"
    headers = ("Estado", "Cantidad", "%")
    for i, h in enumerate(headers):
        set_cell(tbl.rows[0].cells[i], h, bold=True, size=9, color=WHITE, fill="15803D", center=True)

    rows = [
        ("En QA", n_qa, pct(n_qa), AMBER, "FEF3C7"),
        ("testeado y listo", n_ok, pct(n_ok), GREEN, "DCFCE7"),
        ("Codeado sin revision", n_code, pct(n_code), BLUE, "E0F2FE"),
        ("Total", total, "100%", TEXT, "F0FDF4"),
    ]
    for i, (name, n, p, col, fill) in enumerate(rows, start=1):
        set_cell(tbl.rows[i].cells[0], name, bold=True, color=col, fill=fill)
        set_cell(tbl.rows[i].cells[1], str(n), bold=True, color=col, fill=fill, center=True)
        set_cell(tbl.rows[i].cells[2], p, bold=True, color=col, fill=fill, center=True)

    total_p._p.addnext(tbl._tbl)
    total_p._p.addnext(cap._p)

    total_p.text = ""
    r0 = total_p.add_run(
        f"Total: {total} acuerdos con respaldo de reunion cliente. "
        f"Incluye #40-#41 de la sala 10/11 (P5 auto-reversa y P7 servicio fuera de centralizacion)."
    )
    r0.font.name = "Segoe UI"
    r0.font.size = Pt(10)

    doc.save(SRC)
    print("counts", {"En QA": n_qa, "testeado y listo": n_ok, "Codeado sin revision": n_code, "Total": total})


if __name__ == "__main__":
    main()
