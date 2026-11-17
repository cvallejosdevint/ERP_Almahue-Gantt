# -*- coding: utf-8 -*-
"""Marca #29-#39 como 'testeado y listo' en lista y detalle del informe unificado."""
from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.shared import RGBColor

SRC = Path(r"E:\source\repos\Almahue\docs\requerimientos\_drive-informe-actual.docx")
OUT = Path(
    r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)
OUT2 = Path(
    r"E:\source\repos\Almahue\docs\sesiones\revision-semana-2026-10-27-a-2026-11-05\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)

GREEN = RGBColor(0x38, 0x76, 0x1D)
STATUS = "testeado y listo"
TARGET_NUMS = set(range(29, 40))  # 29..39
OLD_BADGES = ("En QA", "Codeado sin revision", "listo", STATUS)


def set_status_run(run, text: str = STATUS) -> None:
    run.text = text
    run.bold = True
    run.font.color.rgb = GREEN


def replace_badge_in_paragraph(p) -> bool:
    runs = p.runs
    for r in runs:
        t = r.text or ""
        if t in OLD_BADGES:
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


def main() -> None:
    doc = Document(str(SRC))
    table = doc.tables[1]

    updated_table: list[int] = []
    for row in table.rows[1:]:
        n_txt = row.cells[0].text.strip()
        if not n_txt.isdigit():
            continue
        n = int(n_txt)
        if n not in TARGET_NUMS:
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
        updated_table.append(n)

    updated_detail: list[int] = []
    for p in doc.paragraphs:
        m = re.match(r"\[#(\d+)\s*-", p.text.strip())
        if not m:
            continue
        n = int(m.group(1))
        if n not in TARGET_NUMS:
            continue
        if replace_badge_in_paragraph(p):
            updated_detail.append(n)

    # Totales desde la matriz
    counts: dict[str, int] = {}
    for row in table.rows[1:]:
        st = row.cells[5].text.strip()
        counts[st] = counts.get(st, 0) + 1
    parts = [f"{v} {k}" for k, v in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))]
    new_total = f"Total: 39 acuerdos con respaldo de reunion cliente ({', '.join(parts)})"
    for p in doc.paragraphs:
        if p.text.startswith("Total: 39 acuerdos"):
            if p.runs:
                p.runs[0].text = new_total
                for r in p.runs[1:]:
                    r.text = ""
            else:
                p.add_run(new_total)

    # Leyenda
    has_legend = any("testeado y listo:" in (p.text or "").lower() for p in doc.paragraphs)
    if not has_legend:
        codeado_p = None
        for p in doc.paragraphs:
            if "Codeado sin revision:" in p.text:
                codeado_p = p
                break
        if codeado_p is not None:
            new_para = codeado_p.insert_paragraph_before("")
            for r in list(new_para.runs):
                r.text = ""
            new_para.add_run("  ")
            r1 = new_para.add_run("testeado y listo")
            set_status_run(r1, "testeado y listo")
            new_para.add_run(
                ": Verificados en pruebas funcionales (QA) e implementados; listos para cierre operativo."
            )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT2.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(OUT))
    doc.save(str(OUT2))
    doc.save(str(SRC))

    print("updated_table", updated_table)
    print("updated_detail", updated_detail)
    print("counts", counts)
    print("total", new_total)

    doc2 = Document(str(OUT))
    print("--- verify detail ---")
    for p in doc2.paragraphs:
        if re.match(r"\[#(29|33|37|39)\b", p.text.strip()):
            print(p.text[:140])
    print("--- verify table ---")
    for row in doc2.tables[1].rows[29:40]:
        print(row.cells[0].text, "|", row.cells[5].text)
    for p in doc2.paragraphs:
        if p.text.startswith("Total:") or "testeado y listo:" in p.text:
            print("SUM", p.text)


if __name__ == "__main__":
    main()
