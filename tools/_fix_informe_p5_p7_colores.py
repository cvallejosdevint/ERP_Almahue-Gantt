# -*- coding: utf-8 -*-
"""Colorea #40/#41 (testeado y listo) en matriz y detalle del informe unificado."""
from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor

SRC = Path(
    r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)
OUT2 = Path(
    r"E:\source\repos\Almahue\docs\sesiones\revision-semana-2026-10-27-a-2026-11-05\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)

GREEN = RGBColor(0x38, 0x76, 0x1D)
TEXT = RGBColor(0x1F, 0x29, 0x37)
HEADER_GREEN = RGBColor(0x15, 0x80, 0x3D)
STATUS = "testeado y listo"
TARGET = {40, 41}
PAT = re.compile(r"^\[#(\d+)\s*[-–·]\s*([^\]]+)\]\s*(.*)$", re.S)


def clear_runs(para) -> None:
    for r in list(para.runs):
        r._element.getparent().remove(r._element)


def add_run(para, text: str, *, bold: bool = False, color=None, size: float = 8.5):
    r = para.add_run(text)
    r.font.name = "Segoe UI"
    r._element.rPr.rFonts.set(qn("w:eastAsia"), "Segoe UI")
    r.font.size = Pt(size)
    r.bold = bold
    if color is not None:
        r.font.color.rgb = color
    return r


def paint_status_cell(cell) -> None:
    for p in cell.paragraphs:
        clear_runs(p)
    p0 = cell.paragraphs[0]
    r = add_run(p0, STATUS, bold=True, color=GREEN)
    r.bold = True


def paint_detail(para, num: int, rest: str) -> None:
    clear_runs(para)
    add_run(para, f"[#{num} - ", bold=False, color=TEXT, size=10)
    add_run(para, STATUS, bold=True, color=GREEN, size=10)
    add_run(para, f"] {rest}", bold=False, color=TEXT, size=10)


def main() -> None:
    doc = Document(str(SRC))
    table = doc.tables[1]

    table_ok: list[int] = []
    for row in table.rows[1:]:
        n_txt = (row.cells[0].text or "").strip()
        if not n_txt.isdigit():
            continue
        n = int(n_txt)
        if n not in TARGET:
            continue
        paint_status_cell(row.cells[5])
        table_ok.append(n)

    detail_ok: list[int] = []
    for para in doc.paragraphs:
        raw = (para.text or "").strip()
        m = PAT.match(raw)
        if not m:
            continue
        n = int(m.group(1))
        if n not in TARGET:
            continue
        paint_detail(para, n, m.group(3).strip())
        detail_ok.append(n)

    # Total line
    counts: dict[str, int] = {}
    for row in table.rows[1:]:
        st = (row.cells[5].text or "").strip()
        if not st:
            continue
        counts[st] = counts.get(st, 0) + 1
    total_n = sum(counts.values())
    parts = [f"{v} {k}" for k, v in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))]
    new_total = (
        f"Total: {total_n} acuerdos con respaldo de reunion cliente ({', '.join(parts)}). "
        f"Incluye #40-#41 de la sala 10/11 (P5 auto-reversa y P7 servicio fuera de centralizacion)."
    )
    for para in doc.paragraphs:
        if para.text.startswith("Total:"):
            clear_runs(para)
            add_run(para, new_total, bold=False, color=TEXT, size=10)
            break

    # Semana 4 heading color if plain
    for para in doc.paragraphs:
        if para.text.startswith("SEMANA 4: 10 NOVIEMBRE"):
            clear_runs(para)
            add_run(para, para.text if False else "SEMANA 4: 10 NOVIEMBRE 2026 (Reunion sala cliente - organigrama, reversa y compras servicio)", bold=True, color=HEADER_GREEN, size=12)
            break

    doc.save(str(SRC))
    OUT2.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(OUT2))
    print("table", table_ok)
    print("detail", detail_ok)
    print("total", new_total)

    d2 = Document(str(SRC))
    for para in d2.paragraphs:
        if re.match(r"\[#(40|41)\b", para.text.strip()):
            print("DETAIL", [(r.text, str(r.font.color.rgb) if r.font.color and r.font.color.rgb else None, r.bold) for r in para.runs])
    for row in d2.tables[1].rows[40:42]:
        cell = row.cells[5]
        runs = []
        for p in cell.paragraphs:
            for r in p.runs:
                runs.append((r.text, str(r.font.color.rgb) if r.font.color and r.font.color.rgb else None, r.bold))
        print("ROW", row.cells[0].text, runs)


if __name__ == "__main__":
    main()
