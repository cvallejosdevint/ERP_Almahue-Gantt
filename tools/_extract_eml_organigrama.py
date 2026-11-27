# -*- coding: utf-8 -*-
"""Extrae adjuntos del correo MJ organigrama (solo local, Fase 0)."""
from __future__ import annotations

import email
import email.policy
from pathlib import Path

EML = Path(r"C:\Users\c\Downloads\ORGANIGRAMA EMPRESA ALM Y ALMAHUE.eml")
OUT = Path(r"E:\source\repos\Almahue\docs\requerimientos\organigrama-mj-2026-11-18")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    msg = email.message_from_bytes(EML.read_bytes(), policy=email.policy.default)
    n = 0
    for part in msg.walk():
        name = part.get_filename()
        if not name:
            continue
        payload = part.get_payload(decode=True)
        if not payload:
            continue
        safe = "".join(c if c.isalnum() or c in " .-_()" else "_" for c in name)
        dest = OUT / safe
        dest.write_bytes(payload)
        print(f"{dest.name} {len(payload)}")
        n += 1
    print("files", n)


if __name__ == "__main__":
    main()
