import pathlib
p = pathlib.Path('index.js')
t = p.read_text()
inicio = t.find("let encontrado")
fin = t.find("start(sock))")
if inicio == -1 or fin == -1:
    print("NO ENCONTRE BLOQUE")
else:
    nuevo = """let encontrado = false
for (const f of fs.readdirSync('./plugins').filter(f => f.endsWith('.js'))) {
let p; try { p = (await import(`./plugins/${f}`)).default } catch(e) { console.log('X PLUGIN ROTO:', f, e.message); continue }
if (p.command === cmd) { encontrado = true; try { await p.run(sock, m, { args, jid, text }) } catch(e) { console.log('X ERROR EN', f, e); } }
}
if (!encontrado) { await sock.sendMessage(jid, { text: '-------------------\\nLo siento, ese comando *.' + cmd + '* no existe.\\nQuizas lo escribiste mal, proba con *.menu*\\n-------------------' }, { quoted: m }) }
"""
    t = t[:inicio] + nuevo + t[fin:]
    p.write_text(t)
    print("REPARADO")
