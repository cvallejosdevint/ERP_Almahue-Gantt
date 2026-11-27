# -*- coding: utf-8 -*-
"""Contrasta acuerdos informe 18/11 vs 23/11 (sin duplicar reunion a reunion)."""
from __future__ import annotations

import re
from pathlib import Path

P23 = Path(r"E:\source\repos\Almahue\tools\generate_informe_minuta_23_11_html.py")
P18 = Path(r"E:\source\repos\Almahue\tools\generate_informe_18_11.py")
P18_MD = Path(r"E:\source\repos\Almahue\docs\requerimientos\informe-acuerdos-2026-11-18.md")

STOP = {
    "de",
    "la",
    "el",
    "en",
    "y",
    "a",
    "o",
    "no",
    "con",
    "por",
    "que",
    "los",
    "las",
    "un",
    "una",
    "al",
    "del",
    "se",
    "es",
    "si",
    "solo",
    "mas",
    "para",
    "como",
    "tras",
    "sin",
    "debe",
    "haber",
}


def extract_23() -> list[str]:
    text = P23.read_text(encoding="utf-8")
    return re.findall(r'\(\d+, "23/11", "([^"]+)"', text)


def extract_18_py() -> list[str]:
    text = P18.read_text(encoding="utf-8")
    return re.findall(r'"acuerdo": "([^"]+)"', text)


def extract_18_md() -> list[tuple[int, str]]:
    lines = P18_MD.read_text(encoding="utf-8").splitlines()
    out: list[tuple[int, str]] = []
    for line in lines:
        m = re.match(r"\|\s*(\d+)\s*\|\s*18/11\s*\|\s*(.+?)\s*\|", line)
        if m:
            out.append((int(m.group(1)), m.group(2).strip()))
    return out


def tokens(s: str) -> set[str]:
    s = re.sub(r"[^a-z0-9\s]", " ", s.lower())
    words = {w for w in s.split() if w and w not in STOP}
    return words


def jaccard(a: str, b: str) -> float:
    ta, tb = tokens(a), tokens(b)
    if not ta or not tb:
        return 0.0
    return len(ta & tb) / len(ta | tb)


def keyword_hits(a: str, b: str) -> list[str]:
    keys = (
        "periodo",
        "nota",
        "cobro",
        "aprobacion",
        "contabiliz",
        "comex",
        "exportacion",
        "organigrama",
        "reapertur",
        "guia",
        "factur",
        "gosocket",
        "sincroniz",
    )
    na, nb = norm_tokens(a), norm_tokens(b)
    return [k for k in keys if k in na and k in nb]


def norm_tokens(s: str) -> str:
    return re.sub(r"\s+", " ", s.lower())


def main() -> None:
    r23 = extract_23()
    r18_full = extract_18_md()
    print(f"23/11: {len(r23)} filas. 18/11 (Drive MD #1-#44): {len(r18_full)} filas.\n")

    print("=== Cruce 18/11 vs 23/11 (sim >= 0.28 o keywords) ===")
    cross: list[tuple[float, int, int, str, str, str]] = []
    for i, a in enumerate(r23, 1):
        for num, b in r18_full:
            sim = jaccard(a, b)
            kw = keyword_hits(a, b)
            if sim >= 0.28 or (len(kw) >= 2 and sim >= 0.15):
                cross.append((sim, i, num, a, b, ",".join(kw)))
    cross.sort(reverse=True)
    seen: set[tuple[int, int]] = set()
    for sim, i, j, a, b, kw in cross:
        key = (i, j)
        if key in seen:
            continue
        seen.add(key)
        print(f"{sim:.2f} | 23/#{i} vs 18/#{j} | kw={kw or '-'}")
        print(f"    23: {a}")
        print(f"    18: {b}\n")

    print("=== Duplicados internos 23/11 (sim >= 0.40) ===")
    intra: list[tuple[float, int, int, str, str]] = []
    for i, a in enumerate(r23):
        for j, b in enumerate(r23):
            if j <= i:
                continue
            sim = jaccard(a, b)
            if sim >= 0.40:
                intra.append((sim, i + 1, j + 1, a, b))
    intra.sort(reverse=True)
    for sim, i, j, a, b in intra:
        print(f"{sim:.2f} | #{i} vs #{j}")
        print(f"    {a[:100]}")
        print(f"    {b[:100]}\n")

    # Manual conocidos
    manual = [
        (6, 40, "Sincronizar libros al mes vs bandeja periodo (relacionado)"),
        (7, 1, "Mismo acuerdo periodo login + fechas emision (amplia 18/11 #1/#11)"),
        (12, 14, "Mismo gate notas de cobro (23/11 agrega PIN/UX en vivo)"),
        (14, 21, "OV export COMEX/bultos (23/11 extiende pantalla 18/11 #21)"),
        (16, 28, "Carga usuarios organigrama continua 18/11 #28-#38"),
        (24, 34, "Grupo emision / modulo compras vs ramas por modulo"),
    ]
    print("=== Pares semanticos conocidos (revision humana) ===")
    for i23, i18, label in manual:
        line = f"23/#{i23}"
        if i18:
            line += f" <-> 18/#{i18}"
        print(f"  {line}: {label}")


if __name__ == "__main__":
    main()