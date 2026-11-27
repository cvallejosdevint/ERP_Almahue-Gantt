# -*- coding: utf-8 -*-
"""Marca N>=23 como testeado y listo. Corrige textos Word 48 y 50. Recalcula resumen."""
from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
from docx.shared import Pt, RGBColor

SRC = Path(r"E:\source\repos\Almahue\docs\requerimientos\_drive-informe-live-2026-11-16.docx")
OUT = Path(r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx")
OUT2 = Path(
    r"E:\source\repos\Almahue\docs\sesiones\revision-semana-2026-10-27-a-2026-11-05\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)

GREEN = RGBColor(0x38, 0x76, 0x1D)
BLUE = RGBColor(0x29, 0x80, 0xB9)
AMBER = RGBColor(0xB4, 0x53, 0x09)
ORANGE = RGBColor(0xC2, 0x41, 0x0C)
TEXT = RGBColor(0x1F, 0x29, 0x37)
FONT = "Quattrocento Sans"
STATUS = "testeado y listo"

TEXT_48 = (
    "Al declarar el consumo por packing, la existencia de cada material es la suma "
    "de todas las bodegas (no el stock de una sola). [53:27] [53:47]."
)
TEXT_50 = (
    "La orden de aplicacion muestra 8 a 10 lineas de insumo en la vista "
    "(no recortar a 5). [21:49] [22:10] [22:21] no es un modulo de horas."
)

ROWS = {
    "En QA": (AMBER, "FEF3C7"),
    "testeado y listo": (GREEN, "DCFCE7"),
    "Codeado sin revision": (BLUE, "E0F2FE"),
    "Pendiente de codigo": (ORANGE, "FFF7ED"),
    "Total": (TEXT, "F0FDF4"),
}
PAT = re.compile(r"^\[#(\d+)\s*[-]\s*([^\]]+)\]\s*(.*)$", re.S)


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


def set_status_cell(cell) -> None:
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(STATUS)
    r.bold = True
    r.font.name = FONT
    r.font.size = Pt(9)
    r.font.color.rgb = GREEN
    set_shading(cell, "DCFCE7")


def set_acuerdo_cell(cell, text: str) -> None:
    cell.text = ""
    p = cell.paragraphs[0]
    r = p.add_run(text)
    r.font.name = FONT
    r.font.size = Pt(9)
    r.font.color.rgb = TEXT


def clear_runs(para) -> None:
    for r in list(para.runs):
        r._element.getparent().remove(r._element)


def paint_detail(para, num: int, rest: str) -> None:
    clear_runs(para)
    r0 = para.add_run(f"[#{num} - ")
    r0.font.name = FONT
    r0.font.size = Pt(10)
    r0.font.color.rgb = TEXT
    r1 = para.add_run(STATUS)
    r1.bold = True
    r1.font.name = FONT
    r1.font.size = Pt(10)
    r1.font.color.rgb = GREEN
    r2 = para.add_run(f"] {rest}")
    r2.font.name = FONT
    r2.font.size = Pt(10)
    r2.font.color.rgb = TEXT


def main() -> None:
    doc = Document(str(SRC))
    matrix = doc.tables[2]
    n_status = 0
    for row in matrix.rows[1:]:
        n_txt = " ".join(row.cells[0].text.split())
        if not n_txt.isdigit():
            continue
        n = int(n_txt)
        if n == 48:
            set_acuerdo_cell(row.cells[2], TEXT_48)
        if n == 50:
            set_acuerdo_cell(row.cells[2], TEXT_50)
        if n >= 23:
            set_status_cell(row.cells[5])
            n_status += 1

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
        qty = values[name]
        pct = "100%" if name == "Total" else f"{round(100 * qty / total)}%"
        col, fill = ROWS[name]
        set_cell(row.cells[0], name, color=col, fill=fill, center=False)
        set_cell(row.cells[1], str(qty), color=col, fill=fill, center=True)
        set_cell(row.cells[2], pct, color=col, fill=fill, center=True)

    for p in doc.paragraphs:
        raw = (p.text or "").strip()
        if raw.startswith("Siguen pendientes de codigo"):
            clear_runs(p)
            r = p.add_run(
                "Sala 13/11: lo pedido en esa reunion queda testeado y listo en codigo local "
                "(sin deploy de produccion en este cierre)."
            )
            r.font.name = FONT
            r.font.size = Pt(10)
        if raw.startswith("De esa misma sala, ya codeados"):
            clear_runs(p)
            r = p.add_run("Misma sala 13/11, ya revisado en local:")
            r.font.name = FONT
            r.font.size = Pt(10)
        if raw.startswith("Total:") and "acuerdos" in raw.lower():
            clear_runs(p)
            r = p.add_run(
                f"Total: {total} acuerdos con respaldo de reunion cliente. "
                f"Desde el 23 en adelante: testeado y listo. "
                f"Resumen: {n_ok} testeado y listo, {n_code} codeado sin revision, "
                f"{n_pend} pendiente de codigo, {n_qa} en QA."
            )
            r.font.name = FONT
            r.font.size = Pt(10)
        m = PAT.match(raw)
        if not m:
            continue
        num = int(m.group(1))
        rest = m.group(3).strip()
        if num == 48:
            rest = TEXT_48
        if num == 50:
            rest = TEXT_50
        if num >= 23:
            paint_detail(p, num, rest)

    doc.save(str(OUT))
    SRC.write_bytes(OUT.read_bytes())
    if OUT2.parent.exists():
        OUT2.write_bytes(OUT.read_bytes())
    print("status_rows", n_status, "counts", dict(counts), "total", total)


if __name__ == "__main__":
    main()
