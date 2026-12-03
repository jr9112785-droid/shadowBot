import pathlib, re
# 1. AFK en index.js -> premio con punto
p = pathlib.Path('index.js')
t = p.read_text()
t = t.replace('+${premio} yenes', '+${premio.toLocaleString("de-DE")} yenes')
p.write_text(t)

# 2. BAL -> todos los yenes con punto
b = pathlib.Path('plugins/bal.js')
bt = b.read_text()
if 'formatYenes' not in bt:
    # agregar funcion al principio
    bt = bt.replace("import", "function formatYenes(n){ return Number(n||0).toLocaleString('de-DE') }\nimport", 1) if bt.startswith('import') else "function formatYenes(n){ return Number(n||0).toLocaleString('de-DE') }\n" + bt
    # reemplazar ${variable} yenes -> ${formatYenes(variable)} yenes
    # evita doble formato
    def repl(m):
        var = m.group(1)
        if 'formatYenes' in var: return m.group(0)
        return '${formatYenes(' + var + ')} yenes'
    bt = re.sub(r'\$\{([^}]+)\}\s*yenes', repl, bt)
    b.write_text(bt)
    print('BAL CON PUNTO OK')
else:
    print('BAL YA TENIA PUNTO')
print('TODO OK')
