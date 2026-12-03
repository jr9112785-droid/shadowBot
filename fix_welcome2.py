import pathlib, re
p = pathlib.Path('index.js')
t = p.read_text()

# 1. Borrar el welcome malo que esta afuera (lineas 136-162)
t = re.sub(r'// ===== WELCOME CON IMAGEN.*?// ===== FIN WELCOME =====', '', t, flags=re.S)
t = t.replace("import _fsWelcome from 'fs'\n", "")
print('Borrado el welcome malo')

# 2. Buscar donde se crea sock
lines = t.splitlines()
for i,l in enumerate(lines):
    if 'const sock' in l or 'let sock' in l or 'sock =' in l:
        print(f'sock esta en linea {i+1}: {l.strip()}')

# 3. Insertar el welcome JUSTO DESPUES de la linea donde se crea sock
# Asi queda DENTRO de la misma funcion
codigo = '''
  // ===== WELCOME ADENTRO - NO MOVER =====
  sock.ev.on('group-participants.update', async (update) => {
    try{
      console.log('>>> WELCOME EVENTO:', update.action, update.participants)
      if(update.action !== 'add') return
      const jid = update.id
      for(const user of update.participants){
        const nombre = user.split('@')[0]
        let pp = 'https://i.ibb.co/3y0X7Qp/avatar.png'
        try{ pp = await sock.profilePictureUrl(user, 'image') }catch{}
        let grupo = 'Grupo', total = 0
        try{ const meta = await sock.groupMetadata(jid); grupo = meta.subject; total = meta.participants.length }catch{}
        const fecha = new Date().toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'})
        const texto = `╭━━━━━━━━━━━━━━╮\\n┃ 🎄 *BIENVENIDO* 🎄 ┃\\n╰━━━━━━━━━━━━━━╯\\n\\n⚔️ *UN NUEVO CONTRATISTA DESPIERTA*\\n\\n👤 Recluta: @${nombre}\\n🏰 Sector: ${grupo}\\n👥 Fuerza total: ${total} unidades reunidas\\n📜 Mensaje: ¡Bienvenido/a a las sombras! Que tu estancia sea legendaria.\\n⏳ Registro: ${fecha}\\n\\n🎄 « I am atomic... Feliz Navidad »`
        console.log('>>> MANDANDO WELCOME A', nombre)
        await sock.sendMessage(jid, { image: { url: pp }, caption: texto, mentions: [user] })
        await new Promise(r=>setTimeout(r,1000))
        try{
          const _fs = await import('fs')
          if(_fs.default.existsSync('./assets/welcome.mp3')){
            await sock.sendMessage(jid, { audio: _fs.default.readFileSync('./assets/welcome.mp3'), mimetype: 'audio/mp4', ptt: true })
          }
        }catch(e){ console.log('Sin audio:', e.message) }
      }
    }catch(e){ console.log('Error welcome:', e.message) }
  })
  // ===== FIN WELCOME =====
'''

# Buscar la primera linea con "const sock"
idx = None
for i,l in enumerate(lines):
    if 'const sock' in l or 'let sock' in l:
        idx = i
        break

if idx is not None:
    lines.insert(idx+1, codigo)
    t = '\n'.join(lines)
    p.write_text(t)
    print(f'WELCOME PUESTO ADENTRO despues de linea {idx+1}')
else:
    print('NO ENCONTRE const sock, mandame captura de las primeras 40 lineas')

