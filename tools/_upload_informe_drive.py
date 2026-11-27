# -*- coding: utf-8 -*-
import json
import uuid
import urllib.parse
import urllib.request
from pathlib import Path

token_path = Path(r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json")
tdata = json.loads(token_path.read_text(encoding="utf-8"))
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
token_path.write_text(json.dumps(tdata, indent=2), encoding="utf-8")
print("token_ok")

doc_id = "14guwdS-lEtpr9ttd4Mmyh4wVF-AaNklY"
docx_path = Path(
    r"E:\source\repos\Almahue\docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx"
)
docx_bytes = docx_path.read_bytes()
boundary = "-------" + str(uuid.uuid4())
metadata = json.dumps(
    {
        "name": "informe-unificado-acuerdos-por-semana-erp-almahue.docx",
        "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
)
payload = (
    f"--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"
    f"{metadata}\r\n--{boundary}\r\n"
    "Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document\r\n\r\n"
).encode() + docx_bytes + f"\r\n--{boundary}--\r\n".encode()
url = f"https://www.googleapis.com/upload/drive/v3/files/{doc_id}?uploadType=multipart&fields=id,name,mimeType,modifiedTime"
headers = {
    "Authorization": "Bearer " + tok["access_token"],
    "Content-Type": f"multipart/related; boundary={boundary}",
}
req2 = urllib.request.Request(url, data=payload, headers=headers, method="PATCH")
try:
    with urllib.request.urlopen(req2) as resp:
        out = json.loads(resp.read().decode())
    print("uploaded", out.get("id"), out.get("name"), out.get("modifiedTime"))
except urllib.error.HTTPError as e:
    print("HTTPError", e.code, e.read().decode()[:800])
    raise
