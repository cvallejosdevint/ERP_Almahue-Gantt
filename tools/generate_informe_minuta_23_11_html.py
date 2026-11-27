# -*- coding: utf-8 -*-
"""Genera HTML minuta sala 23/11 con el mismo estilo visual que informe unificado."""
from __future__ import annotations

import html
from pathlib import Path

OUT = Path(r"E:\source\repos\Almahue\docs\reuniones\minutas\_informe_23_11.html")

PEND = '<table border="0" cellpadding="3" cellspacing="0"><tr><td bgcolor="#FADBD8"><font color="#922B21"><b>Pendiente de codigo</b></font></td></tr></table>'
EN_QA = '<table border="0" cellpadding="3" cellspacing="0"><tr><td bgcolor="#D4E6F1"><font color="#1A5276"><b>En QA</b></font></td></tr></table>'
LISTO = '<table border="0" cellpadding="3" cellspacing="0"><tr><td bgcolor="#D5F5E3"><font color="#145A32"><b>testeado y listo</b></font></td></tr></table>'
CODEADO = '<table border="0" cellpadding="3" cellspacing="0"><tr><td bgcolor="#FCF3CF"><font color="#7D6608"><b>Codeado sin revision</b></font></td></tr></table>'
PDATO = '<table border="0" cellpadding="3" cellspacing="0"><tr><td bgcolor="#E8DAEF"><font color="#6C3483"><b>Pendiente de dato</b></font></td></tr></table>'

STATUS_SUMMARY = [
    ("En QA", "#D4E6F1", EN_QA),
    ("testeado y listo", "#D5F5E3", LISTO),
    ("Codeado sin revision", "#FCF3CF", CODEADO),
    ("Pendiente de codigo", "#FADBD8", PEND),
    ("Pendiente de dato", "#E8DAEF", PDATO),
]

ROWS = [
    (1, "23/11", "Duplicar o importar parametrizacion entre empresas; sin sync cruzado automatico de maestros.", "MJ / Fran", "Admin / Multiempresa", PEND),
    (2, "23/11", "Facturar DTE desde guia emitida (libro de guias), mismo wizard que OV con datos precargados.", "Fran", "Ventas / Guias", PEND),
    (3, "23/11", "Libro de ventas sin guias; libro de guias con emitidas y recibidas; boton Facturar en emitidas.", "Fran / MJ", "Ventas / Guias", PEND),
    (4, "23/11", "Tipo de traslado: solo constituye venta habilita Facturar; traslado interno no es venta.", "MJ", "Guias / DTE", PEND),
    (5, "23/11", "Guia aceptada no se edita; anular y reemitir con nuevo folio.", "Fran", "Guias", PEND),
    (6, "23/11", "Sincronizar libros GoSocket acotado al mes de sesion (relacionado 18/11 #40 periodo activo).", "Fran", "Compras / Ventas", PEND),
    (7, "23/11", "Amplia 18/11 #1 y #11: fechas de emision alineadas al mes de sesion (OV, DTE, listados).", "Fran / MJ", "Ventas / Periodo", PEND),
    (8, "23/11", "Maestro articulo: MAYUSCULAS, codigo automatico por familia, alta sin movimiento de stock.", "Fran / MJ", "Insumos", PEND),
    (9, "23/11", "OC insumos: aprueba gerencia; recepcion solicitante o jefe (no aprobacion en jefe de area).", "Fran", "Insumos / Aprobaciones", PEND),
    (10, "23/11", "Bodega especial AlmaWeb: stock negativo controlado; cierre a cero al calzar factura ALM.", "MJ", "Insumos / Bodega", PEND),
    (11, "23/11", "Modales: clic fuera no cierra ni pierde datos (insumos, notas de cobro).", "Mario / Fran", "UI", PEND),
    (12, "23/11", "Complemento 18/11 #14: notas de cobro - PIN 4 digitos y UX anulacion (gate aprobacion en 18/11).", "Mario / Fran", "Compras", PEND),
    (13, "23/11", "Reporteria OC: estado global, columnas solicitante/aprobador/CC/codigo; match OC-factura.", "Fran / MJ", "Reporteria", PEND),
    (14, "23/11", "Amplia 18/11 #21: OV export - existencias, Comex limpio, tipos de bultos editables.", "Fran", "Ventas / OV", PEND),
    (15, "23/11", "Activo fijo desde OC aprobada; maestro alimentado por parametrizacion.", "Fran", "Activo fijo", PEND),
    (16, "23/11", "Continuidad 18/11 #28-#38: carga maestros reales y usuarios (correo, area, cargo, topes).", "MJ / Fran", "Admin", PDATO),
    (17, "23/11", "Facturar desde guia: cantidad fija en traslado; wizard solo monto/precio editable.", "Fran", "Ventas / Guias", PEND),
    (18, "23/11", "Varias guias a una factura: referencias DTE en cabecera, no por linea de detalle.", "Fran", "Ventas / DTE", PEND),
    (19, "23/11", "Consolidar lineas multi-guia: match codigo+nombre; doble check y override por tipeo.", "Fran", "Ventas / Guias", PEND),
    (20, "23/11", "Libro de guias: columna y filtro tipo de traslado (constituye venta vs no venta).", "MJ / Fran", "Guias", PEND),
    (21, "23/11", "Codigo articulo no editable; familia/subfamilia con correlativo heredado.", "Fran", "Insumos", PEND),
    (22, "23/11", "Guia constituye venta: monto simbolico en traslado; ajuste al liquidar.", "MJ / Fran", "Guias", PEND),
    (23, "23/11", "AlmaWeb: ventas facturacion desde insumos y movimiento de bodega.", "MJ", "Insumos / Ventas", PEND),
    (24, "23/11", "Relacionado 18/11 #34: usuario en grupo de emision OC sin bandeja aprobacion Compras.", "Fran", "Compras / Org", PEND),
]

# Cruces con informe 18/11 (Drive 1LBjDRT). No son filas nuevas duplicadas: continuidad o delta de la misma sala anterior.
CROSS_REUNION_NOTE = (
    "Este informe es solo sala 23/11 (doc aparte del 18/11). "
    "No incluye contratistas, cierre ni organigrama #26-#44 del 18/11. "
    "Cruces con 18/11: #6 ~ #40; #7 extiende #1/#11; #12 delta sobre #14; #14 extiende #21; "
    "#16 ejecuta #28-#38; #24 caso vivo de #34. El resto (guias, insumos, activo fijo) es nuevo en 23/11."
)


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def status_counts() -> dict[str, int]:
    counts = {badge: 0 for _, _, badge in STATUS_SUMMARY}
    for *_, estado in ROWS:
        if estado in counts:
            counts[estado] += 1
    return counts


def status_summary_table(n: int) -> str:
    counts = status_counts()
    parts = [
        '<table border="1" cellpadding="4" cellspacing="0" width="480" '
        'style="border-collapse:collapse;font-family:Arial;font-size:10pt">',
        '<tr><td bgcolor="#5D6D7E" valign="top" align="center"><b>Estado</b></td>'
        '<td bgcolor="#5D6D7E" valign="top" align="center"><b>Cantidad</b></td>'
        '<td bgcolor="#5D6D7E" valign="top" align="center"><b>%</b></td></tr>',
    ]
    for label, bg, badge in STATUS_SUMMARY:
        c = counts[badge]
        pct = round(100 * c / n) if n else 0
        parts.append(
            f'<tr><td bgcolor="{bg}" valign="top" align="left"><b>{esc(label)}</b></td>'
            f'<td valign="top" align="center">{c}</td>'
            f'<td valign="top" align="center">{pct}%</td></tr>'
        )
    parts.append(
        f'<tr><td bgcolor="#D5F5E3" valign="top" align="left"><b>Total</b></td>'
        f'<td bgcolor="#D5F5E3" valign="top" align="center"><b>{n}</b></td>'
        f'<td bgcolor="#D5F5E3" valign="top" align="center"><b>100%</b></td></tr>'
    )
    parts.append("</table>")
    return "".join(parts)


def matrix_rows() -> str:
    parts = []
    for n, dia, acuerdo, sol, mod, estado in ROWS:
        parts.append(
            f'<tr><td bgcolor="#F4F6F7" valign="top" align="center">{n}</td>'
            f'<td valign="top" align="center">{esc(dia)}</td>'
            f'<td valign="top" align="left">{esc(acuerdo)}</td>'
            f'<td valign="top" align="left">{esc(sol)}</td>'
            f'<td valign="top" align="left">{esc(mod)}</td>'
            f'<td bgcolor="#FADBD8" valign="top" align="center">{estado if "Pendiente" in estado or "En QA" in estado or "dato" in estado else PEND}</td></tr>'
        )
    return "".join(parts)


DETAIL_BLOCKS = [
    (1, PEND, "Duplicar o importar parametrizacion entre empresas; sin sync cruzado automatico.", "[02:32] [03:20]", "Admin / Multiempresa", "MJ / Fran", "MJ acepta exportar-importar; no espejo entre ALM y AlmaWeb."),
    (2, PEND, "Facturar DTE desde guia emitida con wizard de tres pasos.", "[12:17] [15:08]", "Ventas / Guias", "Fran", "Caso vivo ALM > AlmaWeb: no aparece guia al facturar."),
    (3, PEND, "Separar libro de guias del libro de ventas.", "[20:06] [20:23]", "Ventas", "Fran / MJ", "Guias emitidas con Facturar; ventas solo FACTURA/NC/ND."),
    (4, PEND, "Tipo traslado condiciona boton Facturar.", "[30:02]", "Guias", "MJ", "Traslado interno bins/totes no constituye venta."),
    (5, PEND, "Varias guias a una factura; consolidar lineas iguales.", "[17:20] [02:09:50]", "Ventas", "Fran", "Match codigo + nombre."),
    (6, PEND, "Sincronizar GoSocket solo mes de sesion.", "[10:28]", "Libros", "Fran", "Excel fila 41."),
    (7, PEND, "Periodo de trabajo al login para todos los usuarios.", "[06:21]", "Admin", "Fran", "Inconsistencia Fran vs Mari."),
    (8, PEND, "Maestro: mayusculas, codigo auto, sin stock en alta.", "[32:02] [38:25]", "Insumos", "Fran", "Excel filas 43-44."),
    (9, PEND, "Aprobaciones insumos vs compras por modulo.", "[43:46] [44:42]", "Aprobaciones", "Fran", "Gerencia aprueba OC insumos."),
    (10, PEND, "Bodega AlmaWeb y stock negativo controlado.", "[52:55]", "Insumos", "MJ", "Venta cajas antes de factura fin de mes."),
    (11, PEND, "OV exportacion: limpiar Comex, TC, tipo DTE correcto.", "[01:28:15] [01:44:49]", "Ventas", "Fran", "Bug tipo 33 en rechazo en vivo."),
    (12, PEND, "Reporteria OC y match con factura.", "[02:01:18] [02:07:55]", "Compras", "Fran", "Excel filas 49-50."),
    (13, PEND, "Notas de cobro: gate aprobacion y UX PIN.", "[01:54:26] [01:55:08]", "Compras", "Mario", "Sin contabilizar desde borrador."),
    (14, PEND, "Modales sin perdida por clic exterior.", "[57:35]", "UI", "Mario", "Regla transversal."),
    (15, PEND, "Activo fijo vinculado a OC.", "[01:14:06]", "Activo fijo", "Fran", "Compra interempresa."),
    (16, PDATO, "Carga maestros reales, usuarios organigrama y matrices reporteria.", "[02:13:31] [02:05:16]", "Admin", "MJ / Fran", "Pendiente Excel y tabla usuarios con topes."),
    (17, PEND, "Cantidad fija al facturar guia; solo monto editable en wizard.", "[49:49] [50:06]", "Ventas / Guias", "Fran", "Segunda pasada transcripcion A15."),
    (18, PEND, "Referencias de guias en cabecera del DTE consolidado.", "[02:10:19] [02:10:32]", "Ventas / DTE", "Fran", "No por linea de detalle."),
    (19, PEND, "Consolidacion con doble check codigo+nombre.", "[02:10:43] [02:11:34]", "Ventas", "Fran", "Override si proveedor externo tipea distinto."),
    (20, PEND, "Columna y filtro tipo de traslado en libro de guias.", "[28:54] [29:14]", "Guias", "MJ", "Filtro dinamico sin pantalla nueva."),
    (21, PEND, "Codigo no editable; correlativo familia/subfamilia.", "[34:45] [37:48]", "Insumos", "Fran", "Evitar duplicidad."),
    (22, PEND, "Monto simbolico en guia venta y liquidacion posterior.", "[21:50] [22:32]", "Guias", "MJ / Fran", "Bins/totes antes de factura fin de mes."),
    (23, PEND, "Operacion venta AlmaWeb desde modulo insumos.", "[51:03] [51:36]", "Insumos", "MJ", "Vision Agustin en sala."),
    (24, PEND, "Grupo de emision OC para solicitantes sin bandeja aprobacion Compras.", "[01:18:13]", "Compras / Org", "Fran", "Demo activo fijo en vivo."),
]


def detail_section() -> str:
    lines = [
        "<h2>2. Detalle Pormenorizado por Dia de Reunion con el Cliente</h2>",
        "<h2>SEMANA 23 DE NOVIEMBRE 2026 (Reunion sala cliente - insumos, guias, activos fijos)</h2>",
        "<h3>Lunes 23 de Noviembre de 2026 - Insumos y activos fijos</h3>",
        "<p>Cliente / Solicitante(s) en Reunion: Maria Jesus Vial (MJ), Francisca (Fran / AFRAN), Mario (cierre notas de cobro). Devint en la demo.</p>",
        "<p>Fuente: transcripcion-2026-11-23-reunion.md, minuta reunion-2026-11-23-cliente.md, Excel cliente filas 40-50.</p>",
        "<p>Contexto: recorrido guiado de guias interempresa ALM/AlmaWeb, maestro de articulos, ventas exportacion, reporteria compras.</p>",
        "<p><b>Acuerdos Formales de la Reunion:</b></p>",
    ]
    for n, badge, title, minuto, modulo, sol, nota in DETAIL_BLOCKS:
        lines.append(f"<p><b>[#{n} - </b>{badge}<b>]</b> {esc(title)}</p>")
        lines.append(f"<p>Minuto: {esc(minuto)}. Modulo: {esc(modulo)}. Solicitante: {esc(sol)}.</p>")
        lines.append(f"<p>{esc(nota)}</p>")
    lines.append("<p>Notas de la sala: D4 (sin cadena OV) y D11 (OC arranque compras) vigentes. No emitir DTE live en este informe.</p>")
    lines.append("<p>Excel cliente 23/11 filas 40-50 trazadas en transcripcion. Filas #17-#24: segunda pasada transcripcion (A15-A22 minuta).</p>")
    return "\n".join(lines)


def main() -> None:
    n = len(ROWS)
    c = status_counts()
    pend, pdato = c[PEND], c[PDATO]
    en_qa, listo, codeado = c[EN_QA], c[LISTO], c[CODEADO]
    pct = lambda x: round(100 * x / n) if n else 0
    body = f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;font-size:10pt">
<table width="100%" cellpadding="12"><tr>
<td bgcolor="#1B4F72" align="center">
<font color="#FFFFFF"><b>ERP ALMAHUE - CONTROL EJECUTIVO Y AUDITORIA DE REUNIONES</b><br>
Minuta e Informe de Acuerdos - Sala 23/11/2026<br>
<i>Lunes 23/11 - Insumos, guias de despacho y activos fijos. Numeracion local #1 a #{n}.</i></font>
</td></tr></table>
<p>Nota metodologica: acuerdos con cliente verificados (MJ, Fran, Mario). Carlos y Sergio son hipotesis. Gana la transcripcion.</p>
<p><b>Contraste con reunion 18/11</b> (Google Doc 1LBjDRTvkXwgnxruf6GWaDGsvX2aaNVGjMOC57fy6qOs): {esc(CROSS_REUNION_NOTE)}</p>
<p><b>Convencion:</b></p>
<table border="0" cellpadding="4" cellspacing="4"><tr>
<td bgcolor="#D4E6F1"><font color="#1A5276"><b>En QA</b></font></td>
<td bgcolor="#D5F5E3"><font color="#145A32"><b>testeado y listo</b></font></td>
<td bgcolor="#FCF3CF"><font color="#7D6608"><b>Codeado sin revision</b></font></td>
<td bgcolor="#FADBD8"><font color="#922B21"><b>Pendiente de codigo</b></font></td>
<td bgcolor="#E8DAEF"><font color="#6C3483"><b>Pendiente de dato</b></font></td>
</tr></table>
<h1>1. Matriz de Cumplimiento</h1>
<p><b>Total: {n}</b> - {pend} Pendiente de codigo ({pct(pend)}%), {pdato} Pendiente de dato ({pct(pdato)}%), {en_qa} En QA, {listo} testeado, {codeado} codeado.</p>
<p><b>Resumen por estado</b></p>
{status_summary_table(n)}
<p></p>
<table border="1" cellpadding="4" cellspacing="0" width="100%" style="border-collapse:collapse;font-family:Arial;font-size:9pt">
<tr><td bgcolor="#5D6D7E" valign="top" align="center"><b>N</b></td><td bgcolor="#5D6D7E" valign="top" align="center"><b>Dia</b></td><td bgcolor="#5D6D7E" valign="top" align="center"><b>Acuerdo / Requerimiento Auditado</b></td><td bgcolor="#5D6D7E" valign="top" align="center"><b>Solicitante</b></td><td bgcolor="#5D6D7E" valign="top" align="center"><b>Modulo</b></td><td bgcolor="#5D6D7E" valign="top" align="center"><b>Estado</b></td></tr>
{matrix_rows()}
</table>
{detail_section()}
</body></html>"""
    OUT.write_text(body, encoding="utf-8")
    print(f"WROTE {OUT} ({len(body)} chars)")


if __name__ == "__main__":
    main()