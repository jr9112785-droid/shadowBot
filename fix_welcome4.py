import pathlib, re
p = pathlib.Path('index.js')
t = p.read_text()

# Reemplazar la parte que falla
viejo = """      for(const user of update.participants){
        const nombre = user.split('@')[0]"""

nuevo = """      for(const _u of update.participants){
        const user = typeof _u === 'string' ? _u : (_u.phoneNumber || _u.id || _u.jid)
        const nombre = String(user).split('@')[0]"""

if viejo in t:
    t = t.replace(viejo, nuevo)
    print('ARREGLADO user.split')
else:
    # buscar variante
    print('Buscando variante...')
    t = re.sub(r"for\(const user of update\.participants\)\{\s*const nombre = user\.split", "for(const _u of update.participants){\n        const user = typeof _u === 'string' ? _u : (_u.phoneNumber || _u.id || _u.jid)\n        const nombre = String(user).split", t)
    print('ARREGLADO con regex')

p.write_text(t)
