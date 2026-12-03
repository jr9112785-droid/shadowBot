import pathlib, re
p = pathlib.Path('index.js')
t = p.read_text()

# 1. Cambiar el filtro: antes solo dejaba 'add', ahora deja 'add' y 'remove'
t = t.replace(
  "if(update.action !== 'add') return",
  "if(update.action !== 'add' && update.action !== 'remove' && update.action !== 'leave') return\n      const esBienvenida = update.action === 'add'"
)

# 2. Cambiar el texto para que sea distinto segun entre o salga
viejo = "const texto = '╭━━━━━━━━━━━━━━╮"
# Buscamos la linea del texto y la reemplazamos por version dinamica
t = re.sub(
  r"const texto = .*?\n",
  """const texto = esBienvenida
        ? '╭━━━━━━━━━━━━━━╮\\n┃ 🎄 *BIENVENIDO* 🎄 ┃\\n╰━━━━━━━━━━━━━━╯\\n\\n⚔️ *UN NUEVO CONTRATISTA DESPIERTA*\\n\\n👤 Recluta: @' + nombre + '\\n🏰 Sector: ' + grupo + '\\n👥 Fuerza total: ' + total + ' unidades\\n📜 Mensaje: Bienvenido/a a las sombras! Que tu estancia sea legendaria.\\n⏳ Registro: ' + fecha + '\\n\\n🎄 I am atomic... Feliz Navidad'
        : '╭━━━━━━━━━━━━━━╮\\n┃ 👋 *HASTA LUEGO* 👋 ┃\\n╰━━━━━━━━━━━━━━╯\\n\\n💀 *UN CONTRATISTA SE HA RETIRADO*\\n\\n👤 Caido: @' + nombre + '\\n🏰 Sector: ' + grupo + '\\n👥 Fuerza total: ' + total + ' unidades quedan en pie\\n📜 Mensaje: Gracias por haber estado en las sombras. Las puertas siempre quedan abiertas.\\n⏳ Registro: ' + fecha + '\\n\\n🎄 I am atomic... Feliz Navidad';
""",
  t, count=1, flags=re.S
)

# 3. Cambiar el audio segun entre o salga
t = t.replace(
  "assets/welcome.opus",
  "' + (esBienvenida ? 'assets/welcome.opus' : 'assets/bye.opus') + '"
)
# El reemplazo de arriba rompe las comillas, lo arreglamos:
t = t.replace(
  "if(_fs.default.existsSync('./' + (esBienvenida ? 'assets/welcome.opus' : 'assets/bye.opus') + ''))",
  "const audioFile = esBienvenida ? './assets/welcome.opus' : './assets/bye.opus';\n            if(_fs.default.existsSync(audioFile))"
)
t = t.replace(
  "audio: _fs.default.readFileSync('./' + (esBienvenida ? 'assets/welcome.opus' : 'assets/bye.opus') + '')",
  "audio: _fs.default.readFileSync(audioFile)"
)
# Log distinto
t = t.replace(">>> MANDANDO WELCOME A", ">>> MANDANDO ' + (esBienvenida ? 'WELCOME' : 'BYE') + ' A")

p.write_text(t)
print('BYE AGREGADO')
