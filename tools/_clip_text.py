# -*- coding: utf-8 -*-
import ctypes
from pathlib import Path

src = Path(r"E:\source\repos\Almahue\tools\_apps_script_diseno_matriz.js")
text = src.read_text(encoding="utf-8") + "\0"
data = text.encode("utf-16le")

user32 = ctypes.windll.user32
kernel32 = ctypes.windll.kernel32
GMEM_MOVEABLE = 0x0002
CF_UNICODETEXT = 13
user32.OpenClipboard(None)
try:
    user32.EmptyClipboard()
    handle = kernel32.GlobalAlloc(GMEM_MOVEABLE, len(data))
    ptr = kernel32.GlobalLock(handle)
    ctypes.memmove(ptr, data, len(data))
    kernel32.GlobalUnlock(handle)
    user32.SetClipboardData(CF_UNICODETEXT, handle)
finally:
    user32.CloseClipboard()
print("clipboard_ok", len(text))
