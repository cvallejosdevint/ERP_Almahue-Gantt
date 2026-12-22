# -*- coding: utf-8 -*-
"""
Sube el archivo Word (.docx) generado directamente a Google Drive en el ID especificado,
preservando el mimeType 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
para que Google Docs lo abra en modo Office Editing con el 100% de su diseño visual institucional
(tablas con cabecera verde #15803D, zebra striping, badges coloreados de estado, fuentes Segoe UI y márgenes).
"""

import json
import urllib.request
import urllib.parse
import os
import uuid

token_file = r"C:\Users\c\.gemini\antigravity\plugin_data\gdocs\token.json"
with open(token_file, "r", encoding="utf-8") as f:
    tdata = json.load(f)

access_token = tdata["token"]["access_token"]
doc_id = "14guwdS-lEtpr9ttd4Mmyh4wVF-AaNklY"
docx_path = r"docs\requerimientos\informe-unificado-acuerdos-por-semana-erp-almahue.docx"

if not os.path.exists(docx_path):
    raise FileNotFoundError(f"No existe {docx_path}")

with open(docx_path, "rb") as f:
    docx_bytes = f.read()

print(f"Subiendo {len(docx_bytes)} bytes de {docx_path} a Drive ID {doc_id}...")
print(f"Subiendo {len(docx_bytes)} bytes de {docx_path} a Google Drive (ID: {doc_id})...")

url = f"https://www.googleapis.com/upload/drive/v3/files/{doc_id}?uploadType=media"
boundary = "-------" + str(uuid.uuid4())
metadata = json.dumps({
    "name": "informe-unificado-acuerdos-por-semana-erp-almahue.docx",
    "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
})

body = (
    f"--{boundary}\r\n"
    f"Content-Type: application/json; charset=UTF-8\r\n\r\n"
    f"{metadata}\r\n"
    f"--{boundary}\r\n"
    f"Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document\r\n\r\n"
).encode("utf-8") + docx_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

url = f"https://www.googleapis.com/upload/drive/v3/files/{doc_id}?uploadType=multipart"
headers = {
    "Authorization": f"Bearer {access_token}",
    "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "Content-Type": f"multipart/related; boundary={boundary}"
}

req = urllib.request.Request(url, data=docx_bytes, headers=headers, method="PATCH")
req = urllib.request.Request(url, data=body, headers=headers, method="PATCH")
try:
    with urllib.request.urlopen(req) as resp:
        res_data = resp.read()
        print("Respuesta exitosa de Drive API:")
        print("✅ Documento subido exitosamente a Drive con estilo visual Word nativo:")
        print(res_data.decode("utf-8"))
except urllib.error.HTTPError as e:
    err_body = e.read().decode("utf-8")
    print(f"HTTPError {e.code}: {e.reason}")
    print(f"❌ HTTPError {e.code}: {e.reason}")
    print(err_body)

