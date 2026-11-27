# -*- coding: utf-8 -*-
"""Actualiza Resumen por estado del informe .docx segun la matriz, sin tocar el detalle."""
from __future__ import annotations

from collections import Counter
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
from docx.shared import Pt, RGBColor

SRC = Path(r"E:\source\repos\Almahue\docs\requerimientos\_drive-informe-live-2026-11-16.docx")
OUT = Path(r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx")

GREEN = RGBColor(0x38, 0x76, 0x1D)
BLUE = RGBColor(0x29, 0x80, 0xB9)
AMBER = RGBColor(0xB4, 0x53, 0x09)
ORANGE = RGBColor(0xC2, 0x41, 0x0C)
TEXT = RGBColor(0x1F, 0x29, 0x37)
FONT = "Quattrocento Sans"

ROWS = {
    "En QA": (AMBER, "FEF3C7"),
    "testeado y listo": (GREEN, "DCFCE7"),
    "Codeado sin revision": (BLUE, "E0F2FE"),
    "Pendiente de codigo": (ORANGE, "FFF7ED"),
    "Total": (TEXT, "F0FDF4"),
}


def set_shading(cell, color_hex: str) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    for old in tcPr.findall("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}shd"):
        tcPr.remove(old)
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}" w:val="clear"/>'))


def set_cell(cell, text: str, *, color, fill: str, center: bool) -> None:
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER if center else WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(text)
    r.font.name = FONT
    r.font.size = Pt(9)
    r.bold = True
    r.font.color.rgb = color
    set_shading(cell, fill)


def main() -> None:
    doc = Document(str(SRC))
    matrix = doc.tables[2]
    counts: Counter[str] = Counter()
    for row in matrix.rows[1:]:
        st = " ".join(row.cells[5].text.split())
        if st:
            counts[st] += 1
    n_qa = counts.get("En QA", 0)
    n_ok = counts.get("testeado y listo", 0)
    n_code = counts.get("Codeado sin revision", 0)
    n_pend = counts.get("Pendiente de codigo", 0)
    total = n_qa + n_ok + n_code + n_pend
    values = {
        "En QA": n_qa,
        "testeado y listo": n_ok,
        "Codeado sin revision": n_code,
        "Pendiente de codigo": n_pend,
        "Total": total,
    }

    resumen = doc.tables[1]
    for row in resumen.rows[1:]:
        name = " ".join(row.cells[0].text.split())
        if name not in ROWS:
            continue
        n = values[name]
        pct = "100%" if name == "Total" else f"{round(100 * n / total)}%"
        col, fill = ROWS[name]
        set_cell(row.cells[0], name, color=col, fill=fill, center=False)
        set_cell(row.cells[1], str(n), color=col, fill=fill, center=True)
        set_cell(row.cells[2], pct, color=col, fill=fill, center=True)

    for p in doc.paragraphs:
        t = p.text.strip()
        if t.startswith("Total:") and "acuerdos" in t.lower():
            for r in list(p.runs):
                r._element.getparent().remove(r._element)
            run = p.add_run(
                f"Total: {total} acuerdos con respaldo de reunion cliente. "
                "Incluye UX de modales (ex E7) como fila numerada."
            )
            run.font.name = FONT
            run.font.size = Pt(10)

    doc.save(str(OUT))
    SRC.write_bytes(OUT.read_bytes())
    print("counts", dict(counts), "total", total)


if __name__ == "__main__":
    main()
