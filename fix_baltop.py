import json, pathlib, re
# Limpiar fantasmas de la economia
for f in pathlib.Path('database').glob('*.json'):
    try:
        d=json.loads(f.read_text())
        if isinstance(d, dict):
            keys=list(d.keys())
            for k in keys:
                if k in ['undefined','null','', 'NaN'] or '@' not in k or len(k)<8:
                    print('Borrando fantasma:', k, 'de', f.name)
                    del d[k]
            f.write_text(json.dumps(d, indent=2))
    except: pass
print('LIMPIO')
