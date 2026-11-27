# -*- coding: utf-8 -*-
"""Arma CSV de matriz de acuerdos con resumen COUNTIF y N correlativo 1-61."""
from __future__ import annotations

import csv
from pathlib import Path

from docx import Document

SRC = Path(r"E:\source\repos\Almahue\docs\requerimientos\_drive-informe-live-2026-11-16.docx")
OUT = Path(r"E:\source\repos\Almahue\docs\requerimientos\matriz-acuerdos-estados.csv")


def main() -> None:
    doc = Document(str(SRC))
    table = doc.tables[2]
    rows: list[list[str]] = []
    for r in table.rows[1:]:
        cells = [" ".join(x.text.split()) for x in r.cells]
        rows.append(cells)

    out_rows: list[list[str]] = []
    for i, cells in enumerate(rows, start=1):
        _n, dia, acuerdo, sol, mod, est = cells
        out_rows.append([str(i), dia, acuerdo, sol, mod, est])

    if len(out_rows) != 61:
        raise SystemExit(f"esperaba 61 filas, hay {len(out_rows)}")
    if not out_rows[41][2].startswith("UX modales"):
        raise SystemExit("fila 42 no es UX modales")
    if not out_rows[42][2].startswith("Orden de aplicacion"):
        raise SystemExit("fila 43 no es OA")
    if not out_rows[57][2].startswith("Consumo por packing"):
        raise SystemExit("fila 58 no es packing")

    rng = "$F$13:$F$200"
    tot = "$B$10"
    with OUT.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["ERP ALMAHUE - Matriz de acuerdos (totalizado automatico)"])
        w.writerow(
            [
                "Cambiar el Estado en la columna F. El resumen de arriba se recalcula solo. "
                "No editar las formulas de Cantidad ni %."
            ]
        )
        w.writerow([])
        w.writerow(["Resumen por estado"])
        w.writerow(["Estado", "Cantidad", "%"])
        w.writerow(
            [
                "En QA",
                f"=COUNTIF({rng},A6)",
                f'=IF({tot}=0,"0%",ROUND(100*B6/{tot},0)&"%")',
            ]
        )
        w.writerow(
            [
                "testeado y listo",
                f"=COUNTIF({rng},A7)",
                f'=IF({tot}=0,"0%",ROUND(100*B7/{tot},0)&"%")',
            ]
        )
        w.writerow(
            [
                "Codeado sin revision",
                f"=COUNTIF({rng},A8)",
                f'=IF({tot}=0,"0%",ROUND(100*B8/{tot},0)&"%")',
            ]
        )
        w.writerow(
            [
                "Pendiente de codigo",
                f"=COUNTIF({rng},A9)",
                f'=IF({tot}=0,"0%",ROUND(100*B9/{tot},0)&"%")',
            ]
        )
        w.writerow(
            [
                "Total",
                f"=COUNTA({rng})",
                f'=IF({tot}=0,"0%","100%")',
            ]
        )
        w.writerow([])
        w.writerow(
            [
                "N",
                "Dia",
                "Acuerdo / Requerimiento Auditado",
                "Solicitante",
                "Modulo",
                "Estado",
            ]
        )
        for r in out_rows:
            w.writerow(r)

    print("wrote", OUT, "rows", len(out_rows))


if __name__ == "__main__":
    main()
