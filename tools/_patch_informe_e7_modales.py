# -*- coding: utf-8 -*-
"""Informe unificado: E7 modales apilados (sala 10/11 y 13/11, cierre 16/11)."""
from __future__ import annotations

import copy
from pathlib import Path

from docx import Document
from docx.shared import RGBColor

SRC = Path(r"E:\source\repos\Almahue\docs\requerimientos\_informe_drive_tmp.docx")
OUT = Path(
    r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)

E7_PARA = (
    "[E7 - testeado y listo - cierre 16/11/2026] Confirmaciones y avisos del sistema "
    "quedan visibles encima del modal de edicion (sin cancelar el padre). En sala organigrama "
    "10/11 [17:06] y reaparicion insumos 13/11 [37:18] el mensaje quedaba detras de la ventana. "
    "Touch: modal.tsx (portal a body) + modal-stack.ts; E2E test-modal-avisos-sistema.mjs. "
    "Detalle: docs/requerimientos/cierre-2026-11-16-organigrama-modales-escala.md y "
    "docs/sesiones/reunion-2026-11-10-validacion-errores/README.md."
)

E7_ACUERDO = (
    "UX modales: confirmaciones y avisos encima del modal padre (organigrama, insumos y demas). "
    "Correccion sala [17:06] 10/11 y [37:18] 13/11."
)

GREEN = RGBColor(0x38, 0x76, 0x1D)
MARKER = "E7 - testeado y listo - cierre 16/11/2026"


def set_cell_status(cell, text: str = "testeado y listo") -> None:
    p = cell.paragraphs[0]
    for r in p.runs:
        r.text = ""
    run = p.add_run(text)
    run.bold = True
    run.font.color.rgb = GREEN


def insert_row_after(table, after_index: int) -> None:
    tr = table.rows[after_index]._tr
    new_tr = copy.deepcopy(tr)
    table._tbl.insert(table._tbl.index(tr) + 1, new_tr)


def main() -> None:
    if not SRC.is_file():
        raise SystemExit(f"Falta fuente descargada de Drive: {SRC}")
    doc = Document(str(SRC))

    matrix = doc.tables[2]
    if matrix.rows[41].cells[0].text.strip() != "41":
        raise SystemExit("Fila 41 de matriz no coincide con #41; revisar estructura del informe.")

    if any(MARKER in p.text for p in doc.paragraphs):
        print("E7 ya presente en parrafos; omitiendo duplicado.")
    else:
        for i, p in enumerate(doc.paragraphs):
            if p.text.startswith("[#41 -") and "centralizacion" in p.text:
                new_p = doc.paragraphs[i + 1].insert_paragraph_before(E7_PARA)
                for r in new_p.runs:
                    if "testeado y listo" in r.text:
                        r.bold = True
                        r.font.color.rgb = GREEN
                break
        else:
            raise SystemExit("No se encontro parrafo #41 en detalle SEMANA 4.")

    if any(r.cells[0].text.strip() == "E7" for r in matrix.rows):
        print("E7 ya presente en matriz; omitiendo fila.")
    else:
        insert_row_after(matrix, 41)
        row = matrix.rows[42]
        row.cells[0].text = "E7"
        row.cells[1].text = "10/11 (fix 16/11)"
        row.cells[2].text = E7_ACUERDO
        row.cells[3].text = "Devint [17:06]"
        row.cells[4].text = "Admin / UI"
        set_cell_status(row.cells[5])

    for i, p in enumerate(doc.paragraphs):
        if p.text.startswith("Nota de cierre 11/11/2026"):
            p.text = (
                "Nota de cierre 11/11/2026: deploy prod + migrate; detalle local en "
                "docs/sesiones/reunion-2026-11-10-validacion-errores/README.md (E1-E7). "
                "E7 modales apilados corregido 16/11/2026."
            )
            break

    doc.save(str(OUT))
    print(f"OK -> {OUT}")


if __name__ == "__main__":
    main()