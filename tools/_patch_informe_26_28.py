# -*- coding: utf-8 -*-
"""Promueve #26 #27 #28 a testeado y listo en la matriz y refresca Resumen por estado."""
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
STATUS = "testeado y listo"
PROMOTE = {"1"}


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


def set_status_cell(cell) -> None:
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = p.add_run(STATUS)
    r.bold = True
    r.font.name = "Segoe UI"
    r.font.size = Pt(9)
    r.font.color.rgb = GREEN


def refresh_resumen(doc, n_qa, n_ok, n_code, total):
    def pct(n: int) -> str:
        return f"{round(100 * n / total)}%"

    rows_data = [
        ("En QA", n_qa, pct(n_qa), AMBER, "FEF3C7"),
        ("testeado y listo", n_ok, pct(n_ok), GREEN, "DCFCE7"),
        ("Codeado sin revision", n_code, pct(n_code), BLUE, "E0F2FE"),
        ("Total", total, "100%", TEXT, "F0FDF4"),
    ]
    for tbl in doc.tables:
        first = " ".join(tbl.rows[0].cells[0].text.split())
        if first != "Estado" or len(tbl.rows) < 5:
            continue
        if " ".join(tbl.rows[0].cells[1].text.split()) != "Cantidad":
            continue
        for i, (name, n, p, col, fill) in enumerate(rows_data, start=1):
            set_cell(tbl.rows[i].cells[0], name, bold=True, color=col, fill=fill)
            set_cell(tbl.rows[i].cells[1], str(n), bold=True, color=col, fill=fill, center=True)
            set_cell(tbl.rows[i].cells[2], p, bold=True, color=col, fill=fill, center=True)
        return True
    return False


def main() -> None:
    doc = Document(SRC)
    matrix = None
    for tbl in doc.tables:
        if len(tbl.rows) > 1 and len(tbl.rows[0].cells) >= 6:
            head = " ".join(tbl.rows[0].cells[0].text.split())
            if head in ("N", "N°", "#"):
                matrix = tbl
                break
    if matrix is None:
        raise SystemExit("no halle matriz de acuerdos")
    changed = []
    for row in matrix.rows[1:]:
        if len(row.cells) < 6:
            continue
        n = " ".join(row.cells[0].text.split())
        if n in PROMOTE:
            set_status_cell(row.cells[5])
            changed.append(n)

    counts: dict[str, int] = {}
    for row in matrix.rows[1:]:
        if len(row.cells) < 6:
            continue
        st = " ".join(row.cells[5].text.split())
        if st:
            counts[st] = counts.get(st, 0) + 1
    n_qa = counts.get("En QA", 0)
    n_ok = counts.get("testeado y listo", 0)
    n_code = counts.get("Codeado sin revision", 0)
    total = n_qa + n_ok + n_code
    if not refresh_resumen(doc, n_qa, n_ok, n_code, total):
        raise SystemExit("no halle tabla Resumen por estado")

    doc.save(SRC)
    print("changed", changed, "counts", {"En QA": n_qa, "testeado y listo": n_ok, "Codeado sin revision": n_code, "Total": total})


if __name__ == "__main__":
    main()
