# -*- coding: utf-8 -*-
from _fix_gdoc_rows_canon_23_11 import main as _all
from _fix_gdoc_rows_canon_23_11 import parse_canon_md, refresh_token, write_cell

if __name__ == "__main__":
    rows = parse_canon_md()
    token = refresh_token()
    for r in rows:
        if r["n"] < 21:
            continue
        ri = r["n"]
        write_cell(token, ri, 1, r["dia"])
        write_cell(token, ri, 2, r["acuerdo"])
        write_cell(token, ri, 3, r["sol"])
        write_cell(token, ri, 4, r["modulo"])
        write_cell(token, ri, 5, r["estado"])
    print("rows 21-24 patched")