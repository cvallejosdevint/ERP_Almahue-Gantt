# -*- coding: utf-8 -*-
"""Repara matriz 25x4 -> 25x6 (Dia, Solicitante) y shading sin reemplazar la tabla."""
from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

MATRIZ_MD = (
    Path(__file__).resolve().parents[1]
    / "docs/requerimientos/informe-acuerdos-2026-11-23/matriz-cumplimiento-local.md"
)

DOC_ID = "1sxuFUMKhksyvdE6wHgWlbWOI6_wRAs6IFbzBEcbV7ic"
TAB_ID = "t.0"
TOKEN_PATH = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")

STATE_BG = {
    "En QA": {"red": 0.831, "green": 0.902, "blue": 0.945},  # #D4E6F1
    "testeado y listo": {"red": 0.835, "green": 0.961, "blue": 0.890},  # #D5F5E3
    "Codeado sin revision": {"red": 0.988, "green": 0.953, "blue": 0.812},  # #FCF3CF
    "Pendiente de codigo": {"red": 0.980, "green": 0.855, "blue": 0.847},  # #FADBD8
    "Pendiente de dato": {"red": 0.910, "green": 0.855, "blue": 0.941},  # #E8DAEF
}
HEADER_BG = {"red": 0.365, "green": 0.427, "blue": 0.494}  # #5D6D7E
N_COL_BG = {"red": 0.957, "green": 0.965, "blue": 0.969}  # #F4F6F7

CANON_ESTADO = {
    1: "En QA",
    2: "En QA",
    3: "testeado y listo",
    4: "En QA",
    5: "En QA",
    6: "En QA",
    7: "testeado y listo",
    8: "testeado y listo",
    9: "Pendiente de dato",
    10: "En QA",
    11: "testeado y listo",
    12: "testeado y listo",
    13: "testeado y listo",
    14: "testeado y listo",
    15: "testeado y listo",
    16: "Pendiente de dato",
    17: "Codeado sin revision",
    18: "Codeado sin revision",
    19: "Codeado sin revision",
    20: "testeado y listo",
    21: "testeado y listo",
    22: "En QA",
    23: "Pendiente de codigo",
    24: "Pendiente de dato",
}

SOLICITANTE = {
    1: "MJ / Fran",
    2: "Fran",
    3: "Fran / MJ",
    4: "MJ",
    5: "Fran",
    6: "Fran",
    7: "Fran / MJ",
    8: "Fran / MJ",
    9: "Fran",
    10: "MJ",
    11: "Mario / Fran",
    12: "Mario / Fran",
    13: "Fran / MJ",
    14: "Fran",
    15: "Fran",
    16: "MJ / Fran",
    17: "Fran",
    18: "Fran",
    19: "Fran",
    20: "MJ / Fran",
    21: "Fran",
    22: "MJ / Fran",
    23: "MJ",
    24: "Fran",
}


def canon_rows_from_md() -> dict[int, dict[str, str]]:
    text = MATRIZ_MD.read_text(encoding="utf-8")
    rows: dict[int, dict[str, str]] = {}
    pattern = re.compile(
        r'<td align="center" bgcolor="#F4F6F7">(\d+)</td>\s*'
        r'<td align="center">([^<]+)</td>\s*'
        r"<td>([^<]+)</td>\s*"
        r"<td>([^<]+)</td>\s*"
        r"<td>([^<]+)</td>\s*"
        r'<td bgcolor="[^"]*" align="center"><b>([^<]+)</b></td>',
        re.DOTALL,
    )
    for m in pattern.finditer(text):
        n = int(m.group(1))
        rows[n] = {
            "dia": m.group(2).strip(),
            "acuerdo": m.group(3).strip(),
            "solicitante": m.group(4).strip(),
            "modulo": m.group(5).strip(),
            "estado": m.group(6).strip(),
        }
    return rows


def refresh_token() -> str:
    tdata = json.loads(TOKEN_PATH.read_text(encoding="utf-8"))
    body = urllib.parse.urlencode(
        {
            "client_id": tdata["client_id"],
            "client_secret": tdata["client_secret"],
            "refresh_token": tdata["token"]["refresh_token"],
            "grant_type": "refresh_token",
        }
    ).encode()
    req = urllib.request.Request("https://oauth2.googleapis.com/token", data=body, method="POST")
    with urllib.request.urlopen(req) as resp:
        tok = json.loads(resp.read().decode())
    return tok["access_token"]


def api_get(token: str, path: str) -> dict:
    req = urllib.request.Request(
        f"https://docs.googleapis.com/v1/{path}",
        headers={"Authorization": f"Bearer {token}"},
    )
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())


def batch_update(token: str, requests: list) -> dict:
    body = json.dumps({"requests": requests}).encode()
    for attempt in range(10):
        req = urllib.request.Request(
            f"https://docs.googleapis.com/v1/documents/{DOC_ID}:batchUpdate",
            data=body,
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req) as resp:
                return json.loads(resp.read().decode())
        except urllib.error.HTTPError as e:
            err = e.read().decode()
            if e.code == 429 and attempt < 9:
                time.sleep(65)
                continue
            raise RuntimeError(f"batchUpdate {e.code}: {err}") from e
    raise RuntimeError("batchUpdate: agotados reintentos")


def tab_body(doc: dict) -> dict:
    for tab in doc.get("tabs", []):
        if tab.get("tabProperties", {}).get("tabId") == TAB_ID:
            return tab.get("documentTab", {}).get("body", {})
    return doc.get("body", {})


def iter_tables(body: dict):
    for el in body.get("content", []):
        if "table" in el:
            yield el


def find_main_matrix(body: dict):
    for el in iter_tables(body):
        t = el["table"]
        rows = t.get("rows", 0)
        cols = t.get("columns", 0)
        if rows == 25 and cols in (4, 6):
            return el, t
    raise SystemExit("No encontre tabla 25x4/25x6")


def cell_text(cell: dict) -> str:
    parts = []
    for blk in cell.get("content", []):
        if "paragraph" in blk:
            for e in blk["paragraph"].get("elements", []):
                if "textRun" in e:
                    parts.append(e["textRun"].get("content", ""))
    return "".join(parts).strip()


def table_cell_loc(table_el: dict, row: int, col: int) -> dict:
    return {
        "tableCellLocation": {
            "tableStartLocation": {"index": table_el["startIndex"], "tabId": TAB_ID},
            "rowIndex": row,
            "columnIndex": col,
        }
    }


def table_range(table_el: dict, row: int, col: int) -> dict:
    return {
        "tableRange": {
            **table_cell_loc(table_el, row, col),
            "rowSpan": 1,
            "columnSpan": 1,
        }
    }


def rgb(bg: dict) -> dict:
    return {"color": {"rgbColor": bg}}


def main() -> None:
    token = refresh_token()
    doc = api_get(token, f"documents/{DOC_ID}?includeTabsContent=true")
    body = tab_body(doc)
    table_el, table = find_main_matrix(body)
    cols = table["columns"]
    print(f"Matriz actual: {table['rows']}x{cols} startIndex={table_el['startIndex']}")

    if cols == 4:
        reqs = [
            {
                "insertTableColumn": {
                    **table_cell_loc(table_el, 0, 1),
                    "insertRight": True,
                }
            },
            {
                "insertTableColumn": {
                    **table_cell_loc(table_el, 0, 3),
                    "insertRight": True,
                }
            },
        ]
        batch_update(token, reqs)
        doc = api_get(token, f"documents/{DOC_ID}?includeTabsContent=true")
        body = tab_body(doc)
        table_el, table = find_main_matrix(body)
        cols = table["columns"]
        print(f"Tras insertar columnas: {table['rows']}x{cols}")

    if cols != 6:
        raise SystemExit(f"Columnas inesperadas: {cols}")

    def cell_insert_index(cell: dict) -> int:
        for blk in cell.get("content", []):
            if "paragraph" in blk:
                for e in blk["paragraph"].get("elements", []):
                    if "textRun" in e and e["textRun"].get("content") != "\n":
                        return e["startIndex"]
                elems = blk["paragraph"].get("elements", [])
                if elems:
                    return elems[0]["startIndex"]
        return cell["startIndex"] + 1

    def set_cell_text(tok: str, table_el: dict, ri: int, ci: int, new: str) -> None:
        doc2 = api_get(tok, f"documents/{DOC_ID}?includeTabsContent=true")
        body2 = tab_body(doc2)
        _, table2 = find_main_matrix(body2)
        cell = table2["tableRows"][ri]["tableCells"][ci]
        if cell_text(cell) == new:
            return
        start = cell["startIndex"] + 1
        end = cell["endIndex"] - 1
        if end > start:
            batch_update(
                tok,
                [
                    {
                        "deleteContentRange": {
                            "range": {"startIndex": start, "endIndex": end, "tabId": TAB_ID}
                        }
                    }
                ],
            )
            time.sleep(1.05)
            doc2 = api_get(tok, f"documents/{DOC_ID}?includeTabsContent=true")
            _, table2 = find_main_matrix(tab_body(doc2))
            cell = table2["tableRows"][ri]["tableCells"][ci]
        if new:
            idx = cell_insert_index(cell)
            batch_update(tok, [{"insertText": {"location": {"index": idx, "tabId": TAB_ID}, "text": new}}])
            time.sleep(1.05)

    def fix_matrix_rows(tok: str) -> None:
        canon = canon_rows_from_md()
        if len(canon) != len(CANON_ESTADO):
            raise SystemExit(f"Canon md {len(canon)} filas != CANON_ESTADO {len(CANON_ESTADO)}")
        for n, est in CANON_ESTADO.items():
            if canon[n]["estado"] != est:
                raise SystemExit(f"Fila {n}: md estado {canon[n]['estado']!r} != CANON_ESTADO {est!r}")
            if canon[n]["solicitante"] != SOLICITANTE[n]:
                raise SystemExit(
                    f"Fila {n}: md solicitante {canon[n]['solicitante']!r} != SOLICITANTE {SOLICITANTE[n]!r}"
                )

        doc2 = api_get(tok, f"documents/{DOC_ID}?includeTabsContent=true")
        _, table2 = find_main_matrix(tab_body(doc2))
        headers = ["N", "Dia", "Acuerdo", "Solicitante", "Modulo", "Estado"]
        for ci, label in enumerate(headers):
            set_cell_text(tok, None, 0, ci, label)
        for ri in range(1, table2["rows"]):
            n_txt = cell_text(table2["tableRows"][ri]["tableCells"][0])
            try:
                n = int(n_txt)
            except ValueError:
                continue
            row = canon.get(n)
            if not row:
                continue
            set_cell_text(tok, None, ri, 1, row["dia"])
            set_cell_text(tok, None, ri, 2, row["acuerdo"])
            set_cell_text(tok, None, ri, 3, SOLICITANTE[n])
            set_cell_text(tok, None, ri, 4, row["modulo"])
            set_cell_text(tok, None, ri, 5, CANON_ESTADO[n])

    fix_matrix_rows(token)

    # Shading matriz
    doc = api_get(token, f"documents/{DOC_ID}?includeTabsContent=true")
    body = tab_body(doc)
    table_el, table = find_main_matrix(body)
    style_reqs = []
    for ri, row in enumerate(table["tableRows"]):
        for ci in range(6):
            if ri == 0:
                bg = HEADER_BG
            elif ci == 0:
                bg = N_COL_BG
            elif ci == 5:
                n = int(cell_text(row["tableCells"][0]) or "0")
                estado = CANON_ESTADO.get(n, "")
                bg = STATE_BG.get(estado, N_COL_BG)
            else:
                continue
            style_reqs.append(
                {
                    "updateTableCellStyle": {
                        "tableCellStyle": {
                            "backgroundColor": rgb(bg),
                        },
                        "fields": "backgroundColor",
                        **table_range(table_el, ri, ci),
                    }
                }
            )
    for i in range(0, len(style_reqs), 20):
        batch_update(token, style_reqs[i : i + 20])

    # Badges seccion 2: tablas 1x1 tras "[#N -"
    import re

    doc = api_get(token, f"documents/{DOC_ID}?includeTabsContent=true")
    body = tab_body(doc)
    content = body.get("content", [])
    estado_labels = set(STATE_BG.keys())

    def badge_targets(body_in: dict) -> list[tuple[dict, int]]:
        out: list[tuple[dict, int]] = []
        content_in = body_in.get("content", [])
        for i, el in enumerate(content_in):
            if "table" not in el:
                continue
            t = el["table"]
            if t.get("rows") != 1 or t.get("columns") != 1:
                continue
            txt = cell_text(t["tableRows"][0]["tableCells"][0])
            if txt not in estado_labels:
                continue
            prev = ""
            for j in range(i - 1, -1, -1):
                cel = content_in[j]
                if "paragraph" in cel:
                    for e in cel["paragraph"].get("elements", []):
                        if "textRun" in e:
                            prev += e["textRun"].get("content", "")
                    break
            m = re.search(r"\[#(\d+)\s*-\s*$", prev.strip())
            if not m:
                continue
            out.append((el, int(m.group(1))))
        return out

    for _el, n in badge_targets(body):
        want = CANON_ESTADO.get(n)
        if not want:
            continue
        doc_b = api_get(token, f"documents/{DOC_ID}?includeTabsContent=true")
        body_b = tab_body(doc_b)
        table_el = None
        cur_txt = ""
        for el in body_b.get("content", []):
            if "table" not in el:
                continue
            t = el["table"]
            if t.get("rows") != 1 or t.get("columns") != 1:
                continue
            txt = cell_text(t["tableRows"][0]["tableCells"][0])
            if txt not in estado_labels:
                continue
            prev = ""
            idx = body_b["content"].index(el)
            for j in range(idx - 1, -1, -1):
                cel = body_b["content"][j]
                if "paragraph" in cel:
                    for e in cel["paragraph"].get("elements", []):
                        if "textRun" in e:
                            prev += e["textRun"].get("content", "")
                    break
            m = re.search(r"\[#(\d+)\s*-\s*$", prev.strip())
            if m and int(m.group(1)) == n:
                table_el = el
                cur_txt = txt
                break
        if not table_el:
            continue
        cell = table_el["table"]["tableRows"][0]["tableCells"][0]
        if cur_txt == want:
            batch_update(
                token,
                [
                    {
                        "updateTableCellStyle": {
                            "tableCellStyle": {"backgroundColor": rgb(STATE_BG[want])},
                            "fields": "backgroundColor",
                            **table_range(table_el, 0, 0),
                        }
                    }
                ],
            )
            continue
        start = cell["startIndex"] + 1
        end = cell["endIndex"] - 1
        reqs: list = []
        if end > start:
            reqs.append(
                {
                    "deleteContentRange": {
                        "range": {"startIndex": start, "endIndex": end, "tabId": TAB_ID}
                    }
                }
            )
        reqs.append({"insertText": {"location": {"index": start, "tabId": TAB_ID}, "text": want}})
        reqs.append(
            {
                "updateTableCellStyle": {
                    "tableCellStyle": {"backgroundColor": rgb(STATE_BG[want])},
                    "fields": "backgroundColor",
                    **table_range(table_el, 0, 0),
                }
            }
        )
        batch_update(token, reqs)

    doc = api_get(token, f"documents/{DOC_ID}?includeTabsContent=true")
    body = tab_body(doc)
    _, table = find_main_matrix(body)
    print(f"OK final: {table['rows']}x{table['columns']}")

    # Revisiones Drive
    try:
        req = urllib.request.Request(
            f"https://www.googleapis.com/drive/v3/files/{DOC_ID}/revisions?fields=revisions(id,modifiedTime,size)",
            headers={"Authorization": f"Bearer {token}"},
        )
        with urllib.request.urlopen(req) as resp:
            revs = json.loads(resp.read().decode())
        print("Revisiones:", json.dumps(revs.get("revisions", [])[-5:], indent=2))
    except urllib.error.HTTPError as e:
        print("Revisiones no disponibles:", e.code)


if __name__ == "__main__":
    main()