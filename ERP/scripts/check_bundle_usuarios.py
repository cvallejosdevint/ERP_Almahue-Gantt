import glob
import re

files = glob.glob('/usr/share/nginx/html/assets/index-*.js')
text = open(files[0], encoding='utf-8', errors='ignore').read()
print('file', files[0])
print('updateCargoJerarquico', text.count('updateCargoJerarquico'))
print('cargos-jerarquicos', text.count('cargos-jerarquicos'))
print('Falta ramaId', text.count('Falta ramaId'))
print('usuarios/', text.count('usuarios/'))
for m in re.finditer(r'cargos-jerarquicos/', text):
    i = m.start()
    chunk = text[max(0, i - 160): i + 100].replace('\n', ' ')
    print('HIT', chunk[:260])
