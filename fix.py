import pathlib
p = pathlib.Path('index.js')
t = p.read_text()
if "Lo siento, ese comando" not in t:
    t = t.replace("if (!plugin) return", "if (!plugin) { await sock.sendMessage(jid, {text: `-------------------\\nLo siento, ese comando *.${cmd}* no existe.\\nQuizas lo escribiste mal, proba con *.menu*\\n-------------------`}, { quoted: m }); return }")
    p.write_text(t)
    print("PARCHADO OK")
else:
    print("YA ESTABA PUESTO")
