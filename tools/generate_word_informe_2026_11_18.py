# -*- coding: utf-8 -*-
"""DOCX gemelo del informe de acuerdos sala 18/11 (plantilla Drive)."""
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
from docx.shared import Pt, RGBColor, Inches, Cm

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/requerimientos/informe-acuerdos-2026-11-18.docx"

ROWS = [
    ("1", "06:08", "Periodo de trabajo a todos los usuarios", "MJ / Fran", "Admin", "1"),
    ("2", "06:28", "Quitar parametrizacion contratistas del rol Fran", "MJ", "Permisos", "1"),
    ("3", "13:36", "Temporadas: no bloquear ingreso de labores", "MJ / Fran", "Contratistas", "1"),
    ("4", "17:22", "Segundo ingreso diario en blanco", "MJ", "Contratistas", "1"),
    ("5", "19:11", "Proformas: lo reciente arriba", "Fran / MJ", "Contratistas", "1"),
    ("6", "20:30", "Rotulo reversa a modificada", "MJ", "Contratistas", "1"),
    ("7", "21:59", "PDF con detalle de lo modificado", "MJ", "Contratistas", "1"),
    ("8", "22:11", "Ir al documento filtra la proforma", "MJ", "Contratistas", "1"),
    ("9", "24:12", "Indicio y trazabilidad de modificacion", "MJ", "Contratistas", "1"),
    ("10", "02:17:40", "Notificacion OC a Mari", "MJ", "Compras", "1"),
    ("11", "02:20:37", "Aviso fecha OC vs periodo de sesion", "MJ", "Compras", "1"),
    ("12", "01:09:15", "Gasto directo: proveedor, glosa, sin cantidad", "MJ", "Notas de cobro", "2"),
    ("13", "01:10:28", "TC, 3 monedas, moneda por linea, IVA peso", "MJ", "Notas de cobro", "2"),
    ("14", "01:18:02", "Aprobacion; al aprobar se contabiliza", "MJ / Fran", "Notas de cobro", "2"),
    ("15", "01:41:50", "Embarcador debe proveedores / haber quien paga", "MJ", "Embarcador", "2"),
    ("16", "10:26", "Reapertura modulo contratistas e insumos", "MJ", "Cierre", "3"),
    ("17", "35:18", "Solicitar vs ejecutar (jefatura + contabilidad)", "MJ", "Cierre", "3"),
    ("18", "40:08", "Compra venta tesoreria siguen mes contable", "MJ", "Contabilidad", "3"),
    ("19", "45:30", "Dos aperturas, recálculo, asiento actualizado", "MJ", "Contabilidad", "3"),
    ("20", "47:23", "Notificacion e icono post-cierre", "MJ", "Auditoria", "3"),
    ("21", "01:00:31", "Restaurar OV exportacion y COMEX; nota de venta Comex", "MJ", "Ventas", "4"),
    ("22", "02:22:27", "Detalle aprobacion OC: cuenta, CC, elemento de costo", "MJ", "Compras", "1"),
    ("23", "02:25:57", "Subcuentas por linea de detalle", "MJ", "Cuentas", "5"),
    ("24", "41:39", "Cierre de sesion por inactividad", "MJ", "Admin", "1"),
    ("25", "51:50", "Inventario export: pendiente de dato con Agustin", "MJ", "Ventas", "-"),
]


def shade(cell, hex_color: str) -> None:
    tc = cell._tc.get_or_add_tcPr()
    tc.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>'))


def main() -> None:
    doc = Document()
    for s in doc.sections:
        s.top_margin = Cm(1.5)
        s.bottom_margin = Cm(1.5)
        s.left_margin = Cm(1.5)
        s.right_margin = Cm(1.5)

    t = doc.add_paragraph()
    t.alignment = 1
    r = t.add_run("ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES")
    r.bold = True
    r.font.size = Pt(14)
    r.font.color.rgb = RGBColor(0x1B, 0x4F, 0x72)

    s = doc.add_paragraph()
    s.alignment = 1
    r = s.add_run("Informe de Acuerdos con el Cliente - Sala 18/11/2026")
    r.italic = True
    r.font.size = Pt(11)

    p = doc.add_paragraph(
        "Documento nuevo. No reenumera el unificado de 69 acuerdos. "
        "Fuente: transcripcion Whisper 18/11. Gana el audio. Carlos = hipotesis. "
        "25 pendientes de codigo. Item 25 inventario export = pendiente de dato."
    )
    p.runs[0].font.size = Pt(10)

    doc.add_paragraph("Choque con unificado #16 (27/10): la correccion de linea de proforma sigue; "
                      "el 18/11 pide ademas reapertura de modulo contratistas e insumos.")

    table = doc.add_table(rows=1 + len(ROWS), cols=6)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = ["N", "Minuto", "Acuerdo", "Solicitante", "Modulo", "Ola"]
    for i, h in enumerate(hdr):
        cell = table.rows[0].cells[i]
        cell.text = h
        for run in cell.paragraphs[0].runs:
            run.bold = True
            run.font.size = Pt(8)
            run.font.color.rgb = RGBColor(255, 255, 255)
        shade(cell, "5D6D7E")
    for i, row in enumerate(ROWS):
        for j, val in enumerate(row):
            cell = table.rows[i + 1].cells[j]
            cell.text = val
            for run in cell.paragraphs[0].runs:
                run.font.size = Pt(8)
            if j == 0:
                shade(cell, "FADBD8")

    doc.add_paragraph()
    doc.add_heading("Olas de abordaje", level=2)
    for line in (
        "Ola 1 - Bugs de sala: 1-11, 22, 24.",
        "Ola 2 - Notas de cobro: 12-15.",
        "Ola 3 - Cierre y reapertura: 16-20.",
        "Ola 4 - COMEX y OV: 21. Inventario espera a Agustin.",
        "Ola 5 - Subcuentas: 23. Primero diseno.",
    ):
        doc.add_paragraph(line, style="List Number")

    doc.add_paragraph("Paquete: docs/requerimientos/ajustes-sala-2026-11-18/")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT)
    print("WROTE", OUT)


if __name__ == "__main__":
    main()
