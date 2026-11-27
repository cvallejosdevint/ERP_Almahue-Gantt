# -*- coding: utf-8 -*-
"""Crea Google Doc nativo del informe desde markdown (Drive API)."""
from __future__ import annotations

import json
import uuid
import urllib.request
from pathlib import Path

TOKEN_FILE = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")
MD = Path(r"E:\source\repos\Almahue\docs\requerimientos\_informe_drive_md.md")
PARENT = "1M0I_jKSt4SC3MUx8qRd1uv1okjUvECin"
OUT = Path(r"E:\source\repos\Almahue\docs\requerimientos\_informe_gdoc_id.txt")


def refresh(tdata: dict) -> str:
    body = (
        f"client_id={urllib.parse.quote(tdata['client_id'])}"
        f"&client_secret={urllib.parse.quote(tdata['client_secret'])}"
        f"&refresh_token={urllib.parse.quote(tdata['token']['refresh_token'])}"
        f"&grant_type=refresh_token"
    ).encode()
    req = urllib.request.Request("https://oauth2.googleapis.com/token", data=body, method="POST")
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode())
    tdata["token"]["access_token"] = data["access_token"]
    TOKEN_FILE.write_text(json.dumps(tdata, indent=2), encoding="utf-8")
    return data["access_token"]


import urllib.parse  # noqa: E402


def main() -> None:
    tdata = json.loads(TOKEN_FILE.read_text(encoding="utf-8"))
    token = refresh(tdata)
    md = MD.read_text(encoding="utf-8")
    boundary = "-------" + str(uuid.uuid4())
    metadata = json.dumps(
        {
            "name": "informe-unificado-acuerdos-por-semana-erp-almahue",
            "mimeType": "application/vnd.google-apps.document",
            "parents": [PARENT],
        }
    )
    body = (
        f"--{boundary}\r\n"
        f"Content-Type: application/json; charset=UTF-8\r\n\r\n"
        f"{metadata}\r\n"
        f"--{boundary}\r\n"
        f"Content-Type: text/markdown; charset=UTF-8\r\n\r\n"
        f"{md}\r\n"
        f"--{boundary}--\r\n"
    ).encode("utf-8")
    url = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart"
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": f"multipart/related; boundary={boundary}",
        },
        method="POST",
    )
    with urllib.request.urlopen(req) as resp:
        out = json.loads(resp.read().decode())
    OUT.write_text(out["id"], encoding="utf-8")
    print(json.dumps({k: out.get(k) for k in ("id", "name", "mimeType", "webViewLink")}, indent=2))


if __name__ == "__main__":
    main()
