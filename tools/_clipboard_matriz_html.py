# -*- coding: utf-8 -*-
"""Copia al portapapeles una tabla HTML con el diseno visual del informe."""
from __future__ import annotations

import csv
import ctypes
import html
from pathlib import Path

CSV_PATH = Path(r"E:\source\repos\Almahue\docs\requerimientos\matriz-acuerdos-estados.csv")

GREEN = "#15803D"
TITLE = "#0F5132"
TEXT = "#1F2937"
QA_BG, QA_FG = "#FEF3C7", "#B45309"
OK_BG, OK_FG = "#DCFCE7", "#38761D"
CODE_BG, CODE_FG = "#E0F2FE", "#2980B9"
PEND_BG, PEND_FG = "#FFF7ED", "#C2410C"
TOT_BG, TOT_FG = "#F0FDF4", TEXT
ZEBRA = "#F5F5F5"
WHITE = "#FFFFFF"


def status_style(estado: str) -> tuple[str, str]:
    e = estado.lower()
    if "testeado" in e:
        return OK_BG, OK_FG
    if "codeado" in e:
        return CODE_BG, CODE_FG
    if "pendiente" in e:
        return PEND_BG, PEND_FG
    if "qa" in e:
        return QA_BG, QA_FG
    return WHITE, TEXT


def html_escape(s: str) -> str:
    return html.escape(s, quote=True)


def build_html(rows: list[list[str]]) -> str:
    # rows: N Dia Acuerdo Solicitante Modulo Estado
    th = (
        f"background:{GREEN};color:{WHITE};font-weight:700;"
        "font-family:'Quattrocento Sans',Arial,sans-serif;font-size:12px;"
        "padding:6px 8px;border:1px solid #c5d4c8;text-align:center;"
    )
    td_base = (
        "font-family:'Quattrocento Sans',Arial,sans-serif;font-size:11px;"
        f"color:{TEXT};padding:5px 8px;border:1px solid #d9e2dc;vertical-align:top;"
    )
    cap = (
        f"font-family:'Quattrocento Sans',Arial,sans-serif;font-size:16px;"
        f"font-weight:700;color:{TITLE};padding:0 0 8px 0;"
    )
    note = (
        f"font-family:'Quattrocento Sans',Arial,sans-serif;font-size:11px;"
        "color:#4B5563;padding:0 0 12px 0;"
    )

    parts = [
        "<html><body>",
        f"<div style=\"{cap}\">ERP ALMAHUE - Matriz de acuerdos</div>",
        f"<div style=\"{note}\">Cambiar el Estado en la ultima columna. El resumen se recalcula solo.</div>",
        f"<div style=\"{cap}\">Resumen por estado</div>",
        "<table cellspacing=\"0\" cellpadding=\"0\" style=\"border-collapse:collapse;margin-bottom:18px;\">",
        "<tr>",
        f"<th style=\"{th}\">Estado</th>",
        f"<th style=\"{th}\">Cantidad</th>",
        f"<th style=\"{th}\">%</th>",
        "</tr>",
    ]
    resumen = [
        ("En QA", "=COUNTIF($F$13:$F$200,A6)", "=IF($B$10=0,\"0%\",ROUND(100*B6/$B$10,0)&\"%\")", QA_BG, QA_FG),
        ("testeado y listo", "=COUNTIF($F$13:$F$200,A7)", "=IF($B$10=0,\"0%\",ROUND(100*B7/$B$10,0)&\"%\")", OK_BG, OK_FG),
        ("Codeado sin revision", "=COUNTIF($F$13:$F$200,A8)", "=IF($B$10=0,\"0%\",ROUND(100*B8/$B$10,0)&\"%\")", CODE_BG, CODE_FG),
        ("Pendiente de codigo", "=COUNTIF($F$13:$F$200,A9)", "=IF($B$10=0,\"0%\",ROUND(100*B9/$B$10,0)&\"%\")", PEND_BG, PEND_FG),
        ("Total", "=COUNTA($F$13:$F$200)", "=IF($B$10=0,\"0%\",\"100%\")", TOT_BG, TOT_FG),
    ]
    for name, cant, pct, bg, fg in resumen:
        st = (
            f"{td_base}background:{bg};color:{fg};font-weight:700;"
        )
        stc = st + "text-align:center;"
        parts.append("<tr>")
        parts.append(f"<td style=\"{st}\">{html_escape(name)}</td>")
        parts.append(f"<td style=\"{stc}\">{html_escape(cant)}</td>")
        parts.append(f"<td style=\"{stc}\">{html_escape(pct)}</td>")
        parts.append("</tr>")
    parts.append("</table>")

    parts.append("<table cellspacing=\"0\" cellpadding=\"0\" style=\"border-collapse:collapse;\">")
    parts.append("<tr>")
    for h in ("N", "Dia", "Acuerdo / Requerimiento Auditado", "Solicitante", "Modulo", "Estado"):
        align = "text-align:left;" if "Acuerdo" in h else "text-align:center;"
        parts.append(f"<th style=\"{th}{align}\">{html_escape(h)}</th>")
    parts.append("</tr>")

    for i, row in enumerate(rows):
        bg = WHITE if i % 2 == 0 else ZEBRA
        n, dia, acuerdo, sol, mod, estado = row
        _, fg = status_style(estado)
        td = f"{td_base}background:{bg};"
        tdc = td + "text-align:center;"
        tde = td + f"color:{fg};font-weight:700;text-align:center;"
        parts.append("<tr>")
        parts.append(f"<td style=\"{tdc}\">{html_escape(n)}</td>")
        parts.append(f"<td style=\"{tdc}\">{html_escape(dia)}</td>")
        parts.append(f"<td style=\"{td}\">{html_escape(acuerdo)}</td>")
        parts.append(f"<td style=\"{td}\">{html_escape(sol)}</td>")
        parts.append(f"<td style=\"{td}\">{html_escape(mod)}</td>")
        parts.append(f"<td style=\"{tde}\">{html_escape(estado)}</td>")
        parts.append("</tr>")
    parts.append("</table></body></html>")
    return "".join(parts)


def read_rows() -> list[list[str]]:
    raw = CSV_PATH.read_text(encoding="utf-8-sig").splitlines()
    # header of matrix is the line starting with N,
    start = None
    for i, line in enumerate(raw):
        if line.startswith("N,Dia,"):
            start = i + 1
            break
    if start is None:
        raise SystemExit("no halle cabecera N,Dia")
    rows = list(csv.reader(raw[start:]))
    return [r for r in rows if r and r[0].strip()]


def copy_html(fragment: str) -> None:
    # CF_HTML requires a padded header. See MSDN HTML Clipboard Format.
    marker = "<!--StartFragment-->{body}<!--EndFragment-->"
    prefix = (
        "Version:0.9\r\n"
        "StartHTML:{start_html:08d}\r\n"
        "EndHTML:{end_html:08d}\r\n"
        "StartFragment:{start_frag:08d}\r\n"
        "EndFragment:{end_frag:08d}\r\n"
    )
    dummy = prefix.format(start_html=0, end_html=0, start_frag=0, end_frag=0)
    html_doc = "<html><body>" + marker.format(body=fragment) + "</body></html>"
    start_html = len(dummy)
    start_frag = start_html + html_doc.index("<!--StartFragment-->")
    end_frag = start_html + html_doc.index("<!--EndFragment-->") + len("<!--EndFragment-->")
    end_html = start_html + len(html_doc)
    header = prefix.format(
        start_html=start_html,
        end_html=end_html,
        start_frag=start_frag,
        end_frag=end_frag,
    )
    data = (header + html_doc).encode("utf-8")

    CF_HTML = 49368  # will register
    user32 = ctypes.windll.user32
    kernel32 = ctypes.windll.kernel32
    CF_HTML = user32.RegisterClipboardFormatW("HTML Format")
    GMEM_MOVEABLE = 0x0002
    user32.OpenClipboard(None)
    try:
        user32.EmptyClipboard()
        handle = kernel32.GlobalAlloc(GMEM_MOVEABLE, len(data) + 1)
        ptr = kernel32.GlobalLock(handle)
        ctypes.memmove(ptr, data, len(data))
        kernel32.GlobalUnlock(handle)
        user32.SetClipboardData(CF_HTML, handle)
        # also unicode text fallback
        text = "matriz acuerdos almahue"
        utext = (text + "\0").encode("utf-16le")
        h2 = kernel32.GlobalAlloc(GMEM_MOVEABLE, len(utext))
        p2 = kernel32.GlobalLock(h2)
        ctypes.memmove(p2, utext, len(utext))
        kernel32.GlobalUnlock(h2)
        CF_UNICODETEXT = 13
        user32.SetClipboardData(CF_UNICODETEXT, h2)
    finally:
        user32.CloseClipboard()


def main() -> None:
    rows = read_rows()
    fragment = build_html(rows)
    copy_html(fragment)
    print("clipboard_ok rows", len(rows), "html_len", len(fragment))


if __name__ == "__main__":
    main()
