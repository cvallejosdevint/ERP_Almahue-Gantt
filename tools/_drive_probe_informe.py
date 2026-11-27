# -*- coding: utf-8 -*-
from __future__ import annotations

import json
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

TOKEN_PATH = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")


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


def get(url: str, token: str):
    r = urllib.request.Request(url, headers={"Authorization": "Bearer " + token})
    try:
        with urllib.request.urlopen(r) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        return {"error": e.code, "body": e.read().decode()[:800]}


def main() -> None:
    token = refresh_token()
    print("ABOUT", json.dumps(get("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress,displayName)", token), ensure_ascii=False))
    for fid in [
        "1JbpWupBx8qroWgWg12PbBmO0yXKH_7m9xedSwwV6Mwg",
        "14guwdS-lEtpr9ttd4Mmyh4wVF-AaNklY",
        "1M0I_jKSt4SC3MUx8qRd1uv1okjUvECin",
    ]:
        print(
            "FILE",
            fid,
            json.dumps(
                get(
                    f"https://www.googleapis.com/drive/v3/files/{fid}?fields=id,name,mimeType,parents,owners,capabilities,webViewLink,shared,driveId",
                    token,
                ),
                ensure_ascii=False,
            )[:2500],
        )
    q = urllib.parse.quote("name contains 'informe' and trashed=false")
    print(
        "Q",
        json.dumps(
            get(
                "https://www.googleapis.com/drive/v3/files?pageSize=15&q="
                + q
                + "&fields=files(id,name,mimeType,parents,webViewLink)",
                token,
            ),
            ensure_ascii=False,
        )[:4000],
    )


if __name__ == "__main__":
    main()
