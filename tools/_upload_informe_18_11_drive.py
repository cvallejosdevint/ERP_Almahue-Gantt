# -*- coding: utf-8 -*-
"""Crea el Google Doc nativo del informe 18/11 (Drive API) y deja writer al dueño del token."""
from __future__ import annotations

import json
import uuid
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

TOKEN_PATH = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")
DOCX = Path(r"E:\source\repos\Almahue\docs\requerimientos\informe-acuerdos-2026-11-18.docx")
# Sin carpeta heredada: el token es vallejos.leon.carlos@gmail.com (dueño).
# El unificado 69 vive en Drive de cvallejos@devint.cl; este archivo nace
# en Mi unidad del token para poder PATCH/Docs API despues.
TITLE = "informe-acuerdos-sala-2026-11-18"
OUT_ID = Path(r"E:\source\repos\Almahue\docs\requerimientos\informe-acuerdos-2026-11-18-drive-id.txt")
WRITERS = [
    "cvallejos@devint.cl",
]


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
        err = e.read().decode()[:1500]
        raise SystemExit(f"HTTP {e.code} {url}\n{err}") from e


def create_gdoc(token: str) -> dict:
    docx_bytes = DOCX.read_bytes()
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
        "Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document\r\n\r\n"
    ).encode() + docx_bytes + f"\r\n--{boundary}--\r\n".encode()
    url = (
        "https://www.googleapis.com/upload/drive/v3/files"
        "?uploadType=multipart&fields=id,name,mimeType,webViewLink,parents,owners,capabilities"
    )
    return api(
        "POST",
        url,
        token,
        data=payload,
        content_type=f"multipart/related; boundary={boundary}",
    )


def share_writers(token: str, file_id: str) -> list[dict]:
    about = api(
        "GET",
        "https://www.googleapis.com/drive/v3/about?fields=user(emailAddress,displayName)",
        token,
    )
    owner_email = (about.get("user") or {}).get("emailAddress") or ""
    results = [{"about": about.get("user")}]
    for email in WRITERS:
        if email.lower() == owner_email.lower():
            results.append({"email": email, "status": "already_owner"})
            continue
        body = json.dumps(
            {"type": "user", "role": "writer", "emailAddress": email}
        ).encode()
        try:
            perm = api(
                "POST",
                f"https://www.googleapis.com/drive/v3/files/{file_id}/permissions"
                "?sendNotificationEmail=false&fields=id,role,emailAddress",
                token,
                data=body,
                content_type="application/json",
            )
            results.append({"email": email, "status": "writer", "perm": perm})
        except SystemExit as exc:
            results.append({"email": email, "status": "error", "detail": str(exc)[:400]})
    perms = api(
        "GET",
        f"https://www.googleapis.com/drive/v3/files/{file_id}/permissions"
        "?fields=permissions(id,role,type,emailAddress,displayName)",
        token,
    )
    results.append({"permissions": perms.get("permissions")})
    return results


def main() -> None:
    token = refresh_token()
    created = create_gdoc(token)
    file_id = created["id"]
    OUT_ID.write_text(file_id + "\n", encoding="utf-8")
    shares = share_writers(token, file_id)
    print(
        json.dumps(
            {
                "id": file_id,
                "name": created.get("name"),
                "mimeType": created.get("mimeType"),
                "webViewLink": created.get("webViewLink"),
                "capabilities": created.get("capabilities"),
                "shares": shares,
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
