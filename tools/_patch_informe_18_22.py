# -*- coding: utf-8 -*-
"""Corrige textos 18-22 del informe unificado (matriz + detalle)."""
from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
from docx.shared import Pt, RGBColor

SRC = Path(r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx")
OUT = SRC
OUT2 = Path(
    r"E:\source\repos\Almahue\docs\sesiones\revision-semana-2026-10-27-a-2026-11-05\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)
LIVE = Path(r"E:\source\repos\Almahue\docs\requerimientos\_drive-informe-live-2026-11-16.docx")

FONT = "Quattrocento Sans"
TEXT = RGBColor(0x1F, 0x29, 0x37)
GREEN = RGBColor(0x38, 0x76, 0x1D)
BLUE = RGBColor(0x29, 0x80, 0xB9)

TEXTS = {
    18: (
        "Cartola bancaria: no duplicar movimientos al reimportar el archivo "
        "semanal del mismo periodo; se omiten las lineas ya cargadas y se avisa cuantas. [02:18:21]"
    ),
    19: (
        "Flujo de caja: check Ver en pesos con tipo de cambio del Banco Central de hoy "
        "(informativo, no cambia saldos nativos). No es la cartola. [02:37:40] [02:39:10]"
    ),
    20: (
        "Asiento de banco anclado a la cartola (CARTOLA:{id}): el pago no genera asiento "
        "PAGO:{id} redundante. [02:30:57]"
    ),
    21: (
        "Devolucion a proveedor: precio comercial de la guia (o digitado); el stock baja "
        "al costo promedio; la guia de llegada no se desarma. [01:38:17]"
    ),
    22: (
        "Estado de cuenta por RUT (cliente, proveedor y productor). El folio abre el PDF "
        "de la factura o un modal del movimiento bancario; el historico pide rango de fechas. "
        "[02:57:46] [02:58:44] [02:59:03]"
    ),
}

PAT = re.compile(r"^\[#(\d+)\s*[-]\s*([^\]]+)\]\s*(.*)$", re.S)


def set_shading(cell, color_hex: str) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    for old in tcPr.findall("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}shd"):
        tcPr.remove(old)
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}" w:val="clear"/>'))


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


def paint_detail(para, num: int, status: str, rest: str) -> None:
    clear_runs(para)
    r0 = para.add_run(f"[#{num} - ")
    r0.font.name = FONT
    r0.font.size = Pt(10)
    r0.font.color.rgb = TEXT
    r1 = para.add_run(status)
    r1.bold = True
    r1.font.name = FONT
    r1.font.size = Pt(10)
    r1.font.color.rgb = GREEN if status == "testeado y listo" else BLUE
    r2 = para.add_run(f"] {rest}")
    r2.font.name = FONT
    r2.font.size = Pt(10)
    r2.font.color.rgb = TEXT


def patch_doc(path: Path) -> None:
    doc = Document(str(path))
    matrix = None
    for t in doc.tables:
        if len(t.columns) >= 6 and " ".join(t.rows[0].cells[0].text.split()) in ("N", "N°", "#"):
            matrix = t
            break
    if matrix is None:
        matrix = doc.tables[2] if len(doc.tables) > 2 else doc.tables[-1]
    n_ok = 0
    for row in matrix.rows[1:]:
        n_txt = " ".join(row.cells[0].text.split())
        if not n_txt.isdigit():
            continue
        n = int(n_txt)
        if n in TEXTS:
            set_acuerdo_cell(row.cells[2], TEXTS[n])
            n_ok += 1
    for p in doc.paragraphs:
        raw = (p.text or "").strip()
        m = PAT.match(raw)
        if not m:
            continue
        num = int(m.group(1))
        if num not in TEXTS:
            continue
        paint_detail(p, num, m.group(2).strip(), TEXTS[num])
    doc.save(str(path))
    print("patched", path.name, "rows", n_ok)


def main() -> None:
    targets = [SRC]
    if OUT2.exists():
        targets.append(OUT2)
    if LIVE.exists():
        targets.append(LIVE)
    for p in targets:
        patch_doc(p)


if __name__ == "__main__":
    main()
