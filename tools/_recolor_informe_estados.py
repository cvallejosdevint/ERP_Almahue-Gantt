# -*- coding: utf-8 -*-
"""Recolorea badges de estado en el informe unificado y marca #23-28 como testeado."""
from __future__ import annotations

import re
from docx import Document
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor

SRC = r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx"

GREEN = RGBColor(0x38, 0x76, 0x1D)  # testeado y listo
BLUE = RGBColor(0x29, 0x80, 0xB9)  # Codeado sin revision
AMBER = RGBColor(0xB4, 0x53, 0x09)  # En QA
TEXT = RGBColor(0x1F, 0x29, 0x37)

TESTEADOS = {23, 24, 25, 26, 27, 28}
KEYS_23_28 = [
    "No reabrir periodo contable desde Traspaso",
    "Wizard de reversa",
    "Grilla de proformas filtrada por mes exacto",
    "Libro de Compras: no mostrar botón",
    "Hijas de insumos: solo la última guía",
    "Calce de guías por código",
]
PAT = re.compile(r"^\[#(\d+)\s*[-–·]\s*([^\]]+)\]\s*(.*)$")


def clear_runs(para) -> None:
    for r in list(para.runs):
        r._element.getparent().remove(r._element)


def add_run(para, text: str, *, bold: bool = False, color=None, size: float = 8.5):
    r = para.add_run(text)
    r.font.name = "Segoe UI"
    r.font.size = Pt(size)
    r.bold = bold
    if color is not None:
        r.font.color.rgb = color
    return r


def status_color(estado: str):
    e = estado.lower()
    if "testeado" in e:
        return GREEN
    if "qa" in e:
        return AMBER
    return BLUE


def normalize_estado(raw: str, num: int | None = None) -> str:
    if num in TESTEADOS:
        return "testeado y listo"
    e = raw.replace("💻", "").strip()
    low = e.lower()
    if "testeado" in low:
        return "testeado y listo"
    if "qa" in low:
        return e
    return "Codeado sin revision"


def main() -> None:
    d = Document(SRC)
    changed = 0
    for para in d.paragraphs:
        t = para.text.strip()
        m = PAT.match(t)
        if not m:
            continue
        num = int(m.group(1))
        rest = m.group(3).strip()
        estado = normalize_estado(m.group(2), num)
        clear_runs(para)
        add_run(para, f"[#{num} - ", bold=False, color=TEXT)
        add_run(para, estado, bold=True, color=status_color(estado))
        add_run(para, f"] {rest}", bold=False, color=TEXT)
        changed += 1

    tbl_n = 0
    for tbl in d.tables:
        if len(tbl.rows) < 2:
            continue
        for row in tbl.rows[1:]:
            acuerdo = " | ".join(c.text.strip() for c in row.cells)
            is_testeado = any(k.lower() in acuerdo.lower() for k in KEYS_23_28)
            cell = row.cells[-1]
            txt = cell.text.strip()
            if not txt and not is_testeado:
                continue
            low = f"{txt} {acuerdo}".lower()
            if is_testeado or "testeado" in low:
                label, col = "testeado y listo", GREEN
            elif "qa" in txt.lower():
                label, col = txt, AMBER
            elif "codeado" in txt.lower() or txt:
                label, col = "Codeado sin revision", BLUE
            else:
                continue
            for p in cell.paragraphs:
                for r in list(p.runs):
                    r._element.getparent().remove(r._element)
            p0 = cell.paragraphs[0]
            r = p0.add_run(label)
            r.font.name = "Segoe UI"
            r.font.size = Pt(8.5)
            r.bold = True
            r.font.color.rgb = col
            tbl_n += 1

    d.save(SRC)
    print(f"paras={changed} table_cells={tbl_n}")

    d2 = Document(SRC)
    for para in d2.paragraphs:
        if re.search(r"\[#(2[3-8])", para.text):
            cols = []
            for r in para.runs:
                if not r.text.strip():
                    continue
                rPr = r._element.find(qn("w:rPr"))
                c = None
                if rPr is not None:
                    ce = rPr.find(qn("w:color"))
                    c = ce.get(qn("w:val")) if ce is not None else None
                cols.append((r.text[:40], c, r.bold))
            print(para.text[:72], "=>", cols)


if __name__ == "__main__":
    main()
