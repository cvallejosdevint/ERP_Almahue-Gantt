#!/bin/bash
set -e
JS=$(ls -1 /usr/share/nginx/html/assets/index-*.js | head -1)
echo "bundle=$JS"
echo "--- updateCargo count ---"
grep -o updateCargoJerarquico "$JS" | wc -l
echo "--- has No llamar comment? ---"
grep -c "No llamar updateCargo" "$JS" || true
echo "--- has cargos-jerarquicos put near usuarios? ---"
# Extract a chunk around 'usuarios/' put to see if cargo put follows
python3 - <<'PY'
import re, pathlib, sys
p=pathlib.Path("$JS")
# fix path
import glob
files=glob.glob('/usr/share/nginx/html/assets/index-*.js')
text=open(files[0],'r',encoding='utf-8',errors='ignore').read()
print('len', len(text))
print('No llamar', 'No llamar updateCargo' in text)
# find updateUsuario payload construction markers
for needle in ['cargoJerarquicoId', 'updateCargoJerarquico', 'cargos-jerarquicos/', 'Falta ramaId']:
    print(needle, text.count(needle))
# find function that contains both put usuarios and updateCargo
idx=0
hits=0
while True:
    i=text.find('updateCargoJerarquico', idx)
    if i<0: break
    chunk=text[max(0,i-200):i+200]
    if 'usuarios' in chunk or 'password' in chunk:
        print('NEAR', chunk.replace('\n',' ')[:300])
        hits+=1
        if hits>=5: break
    idx=i+1
print('near_hits', hits)
PY
