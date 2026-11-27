# -*- coding: utf-8 -*-
"""Publica minuta 23/11 en Google Doc (reemplaza contenido, conserva id si existe)."""
from __future__ import annotations

import json
import uuid
import urllib.parse
import urllib.request
from pathlib import Path

TOKEN_PATH = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")
HTML = Path(r"E:\source\repos\Almahue\docs\reuniones\minutas\_informe_23_11.html")
MD = Path(r"E:\source\repos\Almahue\docs\reuniones\minutas\reunion-2026-11-23-cliente.md")
ID_FILE = Path(r"E:\source\repos\Almahue\docs\reuniones\minutas\reunion-2026-11-23-cliente-drive-id.txt")
DEFAULT_DOC_ID = "1Xle5WWPK5U0xB3l6psHGZ7AI_fqPsjyRue8_6DniqhQ"
TITLE = "Reunion Almahue 2026-11-23 - Minuta cliente (insumos y activos fijos)"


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


def upload(token: str, doc_id: str | None) -> dict:
    src = HTML if HTML.is_file() else MD
    content_bytes = src.read_bytes()
    mime_part = "text/html" if src.suffix.lower() == ".html" else "text/markdown"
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
        f"Content-Type: {mime_part}; charset=UTF-8\r\n\r\n"
    ).encode() + content_bytes + f"\r\n--{boundary}--\r\n".encode()
    if doc_id:
        url = (
            f"https://www.googleapis.com/upload/drive/v3/files/{doc_id}"
            "?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink"
        )
        method = "PATCH"
    else:
        url = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink"
        method = "POST"
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Authorization": "Bearer " + token,
            "Content-Type": f"multipart/related; boundary={boundary}",
        },
        method=method,
    )
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())


def main() -> None:
    doc_id = ID_FILE.read_text(encoding="utf-8").strip() if ID_FILE.is_file() else DEFAULT_DOC_ID
    token = refresh_token()
    try:
        out = upload(token, doc_id)
    except urllib.error.HTTPError as e:
        if e.code == 404 and doc_id:
            out = upload(token, None)
        else:
            raise
    ID_FILE.write_text(out["id"], encoding="utf-8")
    link = out.get("webViewLink") or f"https://docs.google.com/document/d/{out['id']}/edit"
    print(json.dumps({"id": out["id"], "webViewLink": link}, indent=2))


if __name__ == "__main__":
    main()