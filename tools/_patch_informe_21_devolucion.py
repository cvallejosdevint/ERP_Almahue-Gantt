# -*- coding: utf-8 -*-
"""Marca #21 como testeado y listo en matriz y detalle del informe unificado."""
from __future__ import annotations

import json
import re
import uuid
from pathlib import Path

from docx import Document
from docx.shared import RGBColor

GREEN = RGBColor(0x38, 0x76, 0x1D)
STATUS = "testeado y listo"
NOTE = (
    "Nota de consolidacion: Consolida items originales #31 (28/10) y #59 (05/11). "
    "Cierre 12/11: documento nuevo Insumos > Devoluciones a proveedor; precio de guia o digitado; "
    "guia de llegada sin rebaja; DTE 52 IndTraslado 7 una por bodega; stock al CPP; NC 61 vinculada. "
    "Tests de servicio, canónico 52/7 y wizard local 12/11. Sin asiento de varianza (CU-65 espera listado). "
    "Sin emision SII live."
)
OUT = Path(
    r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)
DOWNLOAD_JSON = Path(
    r"C:\Users\c\.cursor\projects\e-source-repos-Almahue\agent-tools\d3f82f55-826d-4f51-bcfb-1bba711b98a7.txt"
)


def set_status_run(run, text: str = STATUS) -> None:
    run.text = text
    run.bold = True
    run.font.color.rgb = GREEN


def replace_badge_in_paragraph(p) -> bool:
    runs = p.runs
    for r in runs:
        t = (r.text or "").strip()
        if t in ("En QA", "Codeado sin revision", "listo", STATUS):
            set_status_run(r, STATUS)
            return True
    text = p.text
    m = re.match(r"(\[#\d+\s*-\s*)([^\]]+)(\].*)", text)
    if not m or not runs:
        return False
    for r in runs:
        r.text = ""
    runs[0].text = m.group(1)
    if len(runs) == 1:
        runs[0].text = m.group(1) + STATUS + m.group(3)
        return True
    set_status_run(runs[1], STATUS)
    if len(runs) >= 3:
        runs[2].text = m.group(3)
        for r in runs[3:]:
            r.text = ""
    else:
        runs[1].text = STATUS + m.group(3)
    return True


def load_src() -> Path:
    if DOWNLOAD_JSON.exists():
        raw = DOWNLOAD_JSON.read_text(encoding="utf-8")
        data = json.loads(raw)
        b64 = data.get("base64") or data.get("data")
        if b64:
            import base64

            tmp = Path(r"E:\source\repos\Almahue\docs\requerimientos\_drive-informe-actual.docx")
            tmp.write_bytes(base64.b64decode(b64))
            return tmp
    return OUT


def main() -> None:
    src = load_src()
    doc = Document(str(src))
    table = doc.tables[1] if len(doc.tables) > 1 else doc.tables[0]

    updated_table = []
    for row in table.rows[1:]:
        n_txt = row.cells[0].text.strip()
        if n_txt != "21":
            continue
        cell = row.cells[5]
        done = False
        for p in cell.paragraphs:
            for r in p.runs:
                if (r.text or "").strip():
                    set_status_run(r, STATUS)
                    done = True
                    break
            if done:
                break
        if not done:
            r = cell.paragraphs[0].add_run(STATUS)
            set_status_run(r, STATUS)
        updated_table.append(21)

    updated_detail = []
    for p in doc.paragraphs:
        t = p.text.strip()
        m = re.match(r"\[#(\d+)\s*-", t)
        if m and int(m.group(1)) == 21:
            if replace_badge_in_paragraph(p):
                updated_detail.append(21)
        if t.startswith("Nota de consolidacion: Consolida items originales #31"):
            if p.runs:
                p.runs[0].text = NOTE
                for r in p.runs[1:]:
                    r.text = ""
            else:
                p.add_run(NOTE)

    counts: dict[str, int] = {}
    for row in table.rows[1:]:
        st = " ".join(row.cells[5].text.split())
        if st:
            counts[st] = counts.get(st, 0) + 1
    codeado = counts.get("Codeado sin revision", 0)
    testeado = counts.get("testeado y listo", 0)
    total_n = sum(counts.values())
    new_total = (
        f"Total: {total_n} acuerdos con respaldo de reunion cliente "
        f"({codeado} Codeado sin revision, {testeado} testeado y listo). "
        f"Incluye #40-#41 de la sala 10/11 (P5 auto-reversa y P7 servicio fuera de centralizacion)."
    )
    for p in doc.paragraphs:
        if p.text.startswith("Total:"):
            if p.runs:
                p.runs[0].text = new_total
                for r in p.runs[1:]:
                    r.text = ""
            else:
                p.add_run(new_total)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(OUT))
    print("updated_table", updated_table)
    print("updated_detail", updated_detail)
    print("counts", counts)
    print("total", new_total)

    d2 = Document(str(OUT))
    for p in d2.paragraphs:
        if "[#21" in p.text or (p.text.startswith("Nota de consolidacion") and "#31" in p.text):
            print("P", p.text[:220])
        if p.text.startswith("Total:"):
            print("SUM", p.text)
    for row in d2.tables[1].rows:
        if row.cells[0].text.strip() == "21":
            print("T21", row.cells[5].text)


if __name__ == "__main__":
    main()
