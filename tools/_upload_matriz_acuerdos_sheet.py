# -*- coding: utf-8 -*-
"""Crea una Google Sheet con totalizado COUNTIF a partir del CSV de acuerdos."""
from __future__ import annotations

import json
import uuid
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

TOKEN_PATH = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")
CSV_PATH = Path(r"E:\source\repos\Almahue\docs\requerimientos\matriz-acuerdos-estados.csv")
PARENT = "1M0I_jKSt4SC3MUx8qRd1uv1okjUvECin"
TITLE = "matriz-acuerdos-erp-almahue-totalizado"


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
    tdata["token"]["access_token"] = tok["access_token"]
    if "refresh_token" in tok:
        tdata["token"]["refresh_token"] = tok["refresh_token"]
    TOKEN_PATH.write_text(json.dumps(tdata, indent=2), encoding="utf-8")
    return tok["access_token"]


def api(method: str, url: str, token: str, data: bytes | None = None, content_type: str | None = None):
    headers = {"Authorization": "Bearer " + token}
    if content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            raw = resp.read().decode()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        err = e.read().decode()[:1200]
        raise SystemExit(f"HTTP {e.code} {url}\n{err}") from e


def create_sheet(token: str) -> dict:
    csv_bytes = CSV_PATH.read_bytes()
    boundary = "-------" + str(uuid.uuid4())
    metadata = json.dumps(
        {
            "name": TITLE,
            "mimeType": "application/vnd.google-apps.spreadsheet",
            "parents": [PARENT],
        }
    )
    payload = (
        f"--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"
        f"{metadata}\r\n--{boundary}\r\n"
        "Content-Type: text/csv\r\n\r\n"
    ).encode() + csv_bytes + f"\r\n--{boundary}--\r\n".encode()
    url = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,parents"
    return api(
        "POST",
        url,
        token,
        data=payload,
        content_type=f"multipart/related; boundary={boundary}",
    )


def format_sheet(token: str, sheet_id: str) -> None:
    # sheetId of first tab is usually 0; fetch to be sure
    meta = api(
        "GET",
        f"https://sheets.googleapis.com/v4/spreadsheets/{sheet_id}?fields=sheets.properties",
        token,
    )
    tab_id = meta["sheets"][0]["properties"]["sheetId"]
    tab_name = meta["sheets"][0]["properties"]["title"]
    requests = [
        {
            "updateSheetProperties": {
                "properties": {
                    "sheetId": tab_id,
                    "title": "Matriz",
                    "gridProperties": {"frozenRowCount": 12, "frozenColumnCount": 1},
                },
                "fields": "title,gridProperties.frozenRowCount,gridProperties.frozenColumnCount",
            }
        },
        {
            "repeatCell": {
                "range": {"sheetId": tab_id, "startRowIndex": 3, "endRowIndex": 5, "startColumnIndex": 0, "endColumnIndex": 3},
                "cell": {
                    "userEnteredFormat": {
                        "backgroundColor": {"red": 0.12, "green": 0.46, "blue": 0.11},
                        "textFormat": {
                            "foregroundColor": {"red": 1, "green": 1, "blue": 1},
                            "bold": True,
                            "fontSize": 10,
                        },
                    }
                },
                "fields": "userEnteredFormat(backgroundColor,textFormat)",
            }
        },
        {
            "repeatCell": {
                "range": {"sheetId": tab_id, "startRowIndex": 11, "endRowIndex": 12, "startColumnIndex": 0, "endColumnIndex": 6},
                "cell": {
                    "userEnteredFormat": {
                        "backgroundColor": {"red": 0.12, "green": 0.46, "blue": 0.11},
                        "textFormat": {
                            "foregroundColor": {"red": 1, "green": 1, "blue": 1},
                            "bold": True,
                            "fontSize": 10,
                        },
                    }
                },
                "fields": "userEnteredFormat(backgroundColor,textFormat)",
            }
        },
        {
            "repeatCell": {
                "range": {"sheetId": tab_id, "startRowIndex": 4, "endRowIndex": 10, "startColumnIndex": 1, "endColumnIndex": 2},
                "cell": {"userEnteredFormat": {"horizontalAlignment": "CENTER"}},
                "fields": "userEnteredFormat.horizontalAlignment",
            }
        },
        {
            "setDataValidation": {
                "range": {
                    "sheetId": tab_id,
                    "startRowIndex": 12,
                    "endRowIndex": 200,
                    "startColumnIndex": 5,
                    "endColumnIndex": 6,
                },
                "rule": {
                    "condition": {
                        "type": "ONE_OF_LIST",
                        "values": [
                            {"userEnteredValue": "En QA"},
                            {"userEnteredValue": "testeado y listo"},
                            {"userEnteredValue": "Codeado sin revision"},
                            {"userEnteredValue": "Pendiente de codigo"},
                        ],
                    },
                    "showCustomUi": True,
                    "strict": True,
                },
            }
        },
        {
            "addConditionalFormatRule": {
                "rule": {
                    "ranges": [{"sheetId": tab_id, "startRowIndex": 5, "endRowIndex": 200, "startColumnIndex": 0, "endColumnIndex": 6}],
                    "booleanRule": {
                        "condition": {
                            "type": "TEXT_EQ",
                            "values": [{"userEnteredValue": "testeado y listo"}],
                        },
                        "format": {
                            "backgroundColor": {"red": 0.85, "green": 0.96, "blue": 0.85},
                            "textFormat": {"foregroundColor": {"red": 0.22, "green": 0.46, "blue": 0.11}},
                        },
                    },
                },
                "index": 0,
            }
        },
        {
            "addConditionalFormatRule": {
                "rule": {
                    "ranges": [{"sheetId": tab_id, "startRowIndex": 5, "endRowIndex": 200, "startColumnIndex": 0, "endColumnIndex": 6}],
                    "booleanRule": {
                        "condition": {
                            "type": "TEXT_EQ",
                            "values": [{"userEnteredValue": "Codeado sin revision"}],
                        },
                        "format": {
                            "backgroundColor": {"red": 0.88, "green": 0.95, "blue": 0.996},
                            "textFormat": {"foregroundColor": {"red": 0.16, "green": 0.50, "blue": 0.73}},
                        },
                    },
                },
                "index": 1,
            }
        },
        {
            "addConditionalFormatRule": {
                "rule": {
                    "ranges": [{"sheetId": tab_id, "startRowIndex": 5, "endRowIndex": 200, "startColumnIndex": 0, "endColumnIndex": 6}],
                    "booleanRule": {
                        "condition": {
                            "type": "TEXT_EQ",
                            "values": [{"userEnteredValue": "Pendiente de codigo"}],
                        },
                        "format": {
                            "backgroundColor": {"red": 1, "green": 0.94, "blue": 0.91},
                            "textFormat": {"foregroundColor": {"red": 0.71, "green": 0.33, "blue": 0.04}},
                        },
                    },
                },
                "index": 2,
            }
        },
        {
            "addConditionalFormatRule": {
                "rule": {
                    "ranges": [{"sheetId": tab_id, "startRowIndex": 5, "endRowIndex": 200, "startColumnIndex": 0, "endColumnIndex": 6}],
                    "booleanRule": {
                        "condition": {
                            "type": "TEXT_EQ",
                            "values": [{"userEnteredValue": "En QA"}],
                        },
                        "format": {
                            "backgroundColor": {"red": 1, "green": 0.95, "blue": 0.80},
                            "textFormat": {"foregroundColor": {"red": 0.71, "green": 0.33, "blue": 0.04}},
                        },
                    },
                },
                "index": 3,
            }
        },
        {
            "updateDimensionProperties": {
                "range": {"sheetId": tab_id, "dimension": "COLUMNS", "startIndex": 2, "endIndex": 3},
                "properties": {"pixelSize": 520},
                "fields": "pixelSize",
            }
        },
        {
            "updateDimensionProperties": {
                "range": {"sheetId": tab_id, "dimension": "COLUMNS", "startIndex": 5, "endIndex": 6},
                "properties": {"pixelSize": 180},
                "fields": "pixelSize",
            }
        },
        {
            "updateCells": {
                "range": {"sheetId": tab_id, "startRowIndex": 0, "endRowIndex": 2, "startColumnIndex": 0, "endColumnIndex": 1},
                "rows": [
                    {
                        "values": [
                            {
                                "userEnteredFormat": {
                                    "textFormat": {"bold": True, "fontSize": 14},
                                }
                            }
                        ]
                    }
                ],
                "fields": "userEnteredFormat.textFormat",
            }
        },
    ]
    api(
        "POST",
        f"https://sheets.googleapis.com/v4/spreadsheets/{sheet_id}:batchUpdate",
        token,
        data=json.dumps({"requests": requests}).encode(),
        content_type="application/json",
    )
    # verify formulas
    vals = api(
        "GET",
        f"https://sheets.googleapis.com/v4/spreadsheets/{sheet_id}/values/A5:C10?valueRenderOption=FORMATTED_VALUE",
        token,
    )
    print("tab_was", tab_name)
    print("resumen", vals.get("values"))


def main() -> None:
    token = refresh_token()
    created = create_sheet(token)
    print("created", created.get("id"), created.get("webViewLink"), created.get("parents"))
    try:
        format_sheet(token, created["id"])
        print("format_ok")
    except SystemExit as e:
        print("format_skip", str(e)[:400])


if __name__ == "__main__":
    main()
