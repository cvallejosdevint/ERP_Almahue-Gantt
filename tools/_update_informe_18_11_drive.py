# -*- coding: utf-8 -*-
"""Reemplaza el Google Doc 18/11 con el HTML (tablas + detalle), sin perder el ID."""
from __future__ import annotations

import json
import uuid
import urllib.parse
import urllib.request
from pathlib import Path

TOKEN_PATH = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")
HTML = Path(r"E:\source\repos\Almahue\docs\requerimientos\_informe_18_11.html")
DOC_ID = Path(r"E:\source\repos\Almahue\docs\requerimientos\informe-acuerdos-2026-11-18-drive-id.txt").read_text(encoding="utf-8").strip()
TITLE = "informe-acuerdos-sala-2026-11-18"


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
    TOKEN_PATH.write_text(json.dumps(tdata, indent=2), encoding="utf-8")
    return tok["access_token"]


def main() -> None:
    token = refresh_token()
    html_bytes = HTML.read_bytes()
    boundary = "-------" + str(uuid.uuid4())
    metadata = json.dumps(
        {
            "name": TITLE,
            "mimeType": "application/vnd.google-apps.document",
        }
    )
    payload = (
        f"--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"
        f"{metadata}\r\n--{boundary}\r\n"
        "Content-Type: text/html; charset=UTF-8\r\n\r\n"
    ).encode() + html_bytes + f"\r\n--{boundary}--\r\n".encode()
    url = (
        f"https://www.googleapis.com/upload/drive/v3/files/{DOC_ID}"
        "?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink,capabilities"
    )
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Authorization": "Bearer " + token,
            "Content-Type": f"multipart/related; boundary={boundary}",
        },
        method="PATCH",
    )
    with urllib.request.urlopen(req) as resp:
        out = json.loads(resp.read().decode())
    print(
        json.dumps(
            {
                "id": out.get("id"),
                "name": out.get("name"),
                "mimeType": out.get("mimeType"),
                "modifiedTime": out.get("modifiedTime"),
                "webViewLink": out.get("webViewLink"),
                "canEdit": (out.get("capabilities") or {}).get("canEdit"),
                "canModifyContent": (out.get("capabilities") or {}).get("canModifyContent"),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
