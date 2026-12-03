import pathlib
p = pathlib.Path('index.js')
t = p.read_text()
if "encontrado" in t:
    print("YA ESTABA PUESTO")
else:
    t = t.replace("for (const f of fs.readdirSync('./plugins')", "let encontrado = false\nfor (const f of fs.readdirSync('./plugins')")
    t = t.replace("if (p.command === cmd)", "if (p.command === cmd) { encontrado = true;")
    # Despues del loop, agregamos el mensaje. Buscamos el cierre del for
    # Lo agregamos justo despues de la linea 63, lo hacemos simple:
    t = t.replace("} catch(e) { console.log('❌ ERROR EN', f, e); } }", "} catch(e) { console.log('❌ ERROR EN', f, e); } } }\nif (!encontrado) { await sock.sendMessage(jid, { text: `-------------------\nLo siento, ese comando *.${cmd}* no existe.\nQuizas lo escribiste mal, proba con *.menu*\n-------------------\n\n> ꨄ︎ 𝓐𝓻𝓲𝓮𝓵𝓬𝓲𝓽𝓸 ꨄ︎` }, { quoted: m }) }")
    p.write_text(t)
    print("PARCHADO OK DE VERDAD")
