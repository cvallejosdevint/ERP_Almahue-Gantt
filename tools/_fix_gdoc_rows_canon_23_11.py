# -*- coding: utf-8 -*-
"""Rellena celdas de matriz 25x6 desde canon local (sin reordenar columnas)."""
from __future__ import annotations

import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

DOC_ID = "1sxuFUMKhksyvdE6wHgWlbWOI6_wRAs6IFbzBEcbV7ic"
TAB_ID = "t.0"
TOKEN_PATH = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")
MD = Path(r"E:\source\repos\Almahue\docs\requerimientos\informe-acuerdos-2026-11-23\matriz-cumplimiento-local.md")

SOLICITANTE = {
    1: "MJ / Fran",
    2: "Fran",
    3: "Fran / MJ",
    4: "MJ",
    5: "Fran",
    6: "Fran",
    7: "Fran",
    8: "Fran",
    9: "Fran",
    10: "MJ",
    11: "Mario",
    12: "Fran",
    13: "Fran",
    14: "Fran",
    15: "Fran",
    16: "MJ / Fran",
    17: "Fran",
    18: "Fran",
    19: "Fran",
    20: "MJ",
    21: "Fran",
    22: "MJ / Fran",
    23: "MJ",
    24: "Fran",
}

STATE_BG = {
    "En QA": {"red": 0.831, "green": 0.902, "blue": 0.945},
    "testeado y listo": {"red": 0.835, "green": 0.961, "blue": 0.890},
    "Codeado sin revision": {"red": 0.988, "green": 0.953, "blue": 0.812},
    "Pendiente de codigo": {"red": 0.980, "green": 0.855, "blue": 0.847},
    "Pendiente de dato": {"red": 0.910, "green": 0.855, "blue": 0.941},
}
CANON_ESTADO = {}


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
        return json.loads(resp.read().decode())["access_token"]


def api_get(token: str) -> dict:
    req = urllib.request.Request(
        f"https://docs.googleapis.com/v1/documents/{DOC_ID}?includeTabsContent=true",
        headers={"Authorization": f"Bearer {token}"},
    )
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())


def batch_update(token: str, requests: list) -> None:
    if not requests:
        return
    body = json.dumps({"requests": requests}).encode()
    req = urllib.request.Request(
        f"https://docs.googleapis.com/v1/documents/{DOC_ID}:batchUpdate",
        data=body,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        urllib.request.urlopen(req)
    except urllib.error.HTTPError as e:
        raise RuntimeError(e.read().decode()) from e


def tab_body(doc: dict) -> dict:
    return doc["tabs"][0]["documentTab"]["body"]


def cell_text(cell: dict) -> str:
    out = []
    for blk in cell.get("content", []):
        if "paragraph" in blk:
            for e in blk["paragraph"].get("elements", []):
                if "textRun" in e:
                    t = e["textRun"]["content"]
                    if t != "\n":
                        out.append(t)
    return "".join(out).strip()


def find_matrix(body: dict):
    for el in body.get("content", []):
        if "table" in el and el["table"].get("rows") == 25:
            return el, el["table"]
    raise SystemExit("sin matriz 25 filas")


def cell_text_range(cell: dict) -> tuple[int, int] | None:
    start = end = None
    for blk in cell.get("content", []):
        if "paragraph" not in blk:
            continue
        for e in blk["paragraph"].get("elements", []):
            if "textRun" not in e:
                continue
            t = e["textRun"].get("content", "")
            if t in ("\n", ""):
                continue
            start = e["startIndex"] if start is None else start
            end = e["endIndex"]
    if start is None:
        return None
    return start, end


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


def write_cell(token: str, ri: int, ci: int, text: str) -> None:
    doc = api_get(token)
    _, table = find_matrix(tab_body(doc))
    cell = table["tableRows"][ri]["tableCells"][ci]
    if cell_text(cell) == text:
        return
    cur = cell_text(cell)
    if cur and cur != text:
        rng = cell_text_range(cell)
        if rng:
            try:
                batch_update(
                    token,
                    [
                        {
                            "deleteContentRange": {
                                "range": {"startIndex": rng[0], "endIndex": rng[1], "tabId": TAB_ID}
                            }
                        }
                    ],
                )
            except RuntimeError:
                return
            doc = api_get(token)
            _, table = find_matrix(tab_body(doc))
            cell = table["tableRows"][ri]["tableCells"][ci]
    if text and cell_text(cell) != text:
        idx = cell_insert_index(cell)
        try:
            batch_update(token, [{"insertText": {"location": {"index": idx, "tabId": TAB_ID}, "text": text}}])
        except RuntimeError:
            return


def parse_canon_md() -> list[dict]:
    html = MD.read_text(encoding="utf-8")
    rows = []
    for m in re.finditer(
        r'<td align="center" bgcolor="#F4F6F7">(\d+)</td>\s*'
        r"<td[^>]*>(.*?)</td>\s*"
        r"<td>(.*?)</td>\s*"
        r"<td>(.*?)</td>\s*"
        r"<td>(.*?)</td>\s*"
        r'<td bgcolor="#[0-9A-Fa-f]+" align="center">(?:<b>)?(.*?)(?:</b>)?</td>',
        html,
        re.S,
    ):
        n = int(m.group(1))
        dia = re.sub(r"<[^>]+>", "", m.group(2)).strip()
        acuerdo = re.sub(r"<[^>]+>", "", m.group(3)).strip()
        sol = re.sub(r"<[^>]+>", "", m.group(4)).strip()
        modulo = re.sub(r"<[^>]+>", "", m.group(5)).strip()
        estado = re.sub(r"<[^>]+>", "", m.group(6)).strip()
        CANON_ESTADO[n] = estado
        rows.append(
            {"n": n, "dia": dia or "23/11", "acuerdo": acuerdo, "sol": sol, "modulo": modulo, "estado": estado}
        )
    if len(rows) != 24:
        raise SystemExit(f"parse md: {len(rows)} filas")
    return rows


def table_range(table_el: dict, row: int, col: int) -> dict:
    return {
        "tableRange": {
            "tableCellLocation": {
                "tableStartLocation": {"index": table_el["startIndex"], "tabId": TAB_ID},
                "rowIndex": row,
                "columnIndex": col,
            },
            "rowSpan": 1,
            "columnSpan": 1,
        }
    }


def fix_bad_heading(token: str) -> None:
    doc = api_get(token)
    bad = "SEMANA 23 DE Emin bandeja"
    good = "SEMANA 23 DE NOVIEMBRE 2026 (Reunion sala cliente - insumos, guias, activos fijos)"
    for el in tab_body(doc).get("content", []):
        if "paragraph" not in el:
            continue
        txt = ""
        for e in el["paragraph"].get("elements", []):
            if "textRun" in e:
                txt += e["textRun"]["content"]
        if bad not in txt:
            continue
        start = el["startIndex"]
        end = el["endIndex"] - 1
        batch_update(
            token,
            [
                {"deleteContentRange": {"range": {"startIndex": start, "endIndex": end, "tabId": TAB_ID}}},
            ],
        )
        batch_update(token, [{"insertText": {"location": {"index": start, "tabId": TAB_ID}, "text": good}}])
        return


def fix_badges(token: str) -> None:
    import re as re2

    doc = api_get(token)
    content = tab_body(doc).get("content", [])
    for i, el in enumerate(content):
        if "table" not in el:
            continue
        t = el["table"]
        if t.get("rows") != 1:
            continue
        txt = cell_text(t["tableRows"][0]["tableCells"][0])
        if txt not in STATE_BG:
            continue
        prev = ""
        for j in range(i - 1, -1, -1):
            if "paragraph" in content[j]:
                for e in content[j]["paragraph"].get("elements", []):
                    if "textRun" in e:
                        prev += e["textRun"]["content"]
                break
        m = re2.search(r"\[#(\d+)\s*-\s*$", prev.strip())
        if not m:
            continue
        n = int(m.group(1))
        want = CANON_ESTADO.get(n)
        if not want:
            continue
        cell = t["tableRows"][0]["tableCells"][0]
        if txt == want:
            batch_update(
                token,
                [
                    {
                        "updateTableCellStyle": {
                            "tableCellStyle": {"backgroundColor": {"color": {"rgbColor": STATE_BG[want]}}},
                            "fields": "backgroundColor",
                            **table_range(el, 0, 0),
                        }
                    }
                ],
            )
            continue
        rng = cell_text_range(cell)
        if rng:
            batch_update(
                token,
                [{"deleteContentRange": {"range": {"startIndex": rng[0], "endIndex": rng[1], "tabId": TAB_ID}}}],
            )
            doc = api_get(token)
            content = tab_body(doc).get("content", [])
            el = content[i]
            t = el["table"]
            cell = t["tableRows"][0]["tableCells"][0]
        idx = cell_insert_index(cell)
        batch_update(token, [{"insertText": {"location": {"index": idx, "tabId": TAB_ID}, "text": want}}])
        batch_update(
            token,
            [
                {
                    "updateTableCellStyle": {
                        "tableCellStyle": {"backgroundColor": {"color": {"rgbColor": STATE_BG[want]}}},
                        "fields": "backgroundColor",
                        **table_range(el, 0, 0),
                    }
                }
            ],
        )


def main() -> None:
    rows = parse_canon_md()
    token = refresh_token()
    fix_bad_heading(token)
    write_cell(token, 0, 2, "Acuerdo / Requerimiento Auditado")
    for r in rows:
        n = r["n"]
        ri = n
        write_cell(token, ri, 1, r["dia"])
        write_cell(token, ri, 2, r["acuerdo"])
        write_cell(token, ri, 3, r["sol"] or SOLICITANTE[n])
        write_cell(token, ri, 4, r["modulo"])
        write_cell(token, ri, 5, r["estado"])
    fix_badges(token)
    doc = api_get(token)
    el, t = find_matrix(tab_body(doc))
    print(f"OK {t['rows']}x{t['columns']} tableStart={el['startIndex']}")


if __name__ == "__main__":
    main()