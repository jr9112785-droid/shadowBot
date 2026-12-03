import pathlib, re
p = pathlib.Path('index.js')
t = p.read_text()
# 1. Borrar el welcome malo que quedo dentro de makeWASocket
t = re.sub(r"// ===== WELCOME ADENTRO.*?// ===== FIN WELCOME =====", "", t, flags=re.S)
t = re.sub(r"// ===== WELCOME CON IMAGEN.*?// ===== FIN WELCOME =====", "", t, flags=re.S)
print('Borrado welcome roto')

# 2. Nuevo codigo - SIN errores, con fs importado con import dinamico
codigo = """  // ===== WELCOME BIEN PUESTO =====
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
        const texto = '╭━━━━━━━━━━━━━━╮\\n┃ 🎄 *BIENVENIDO* 🎄 ┃\\n╰━━━━━━━━━━━━━━╯\\n\\n⚔️ *UN NUEVO CONTRATISTA DESPIERTA*\\n\\n👤 Recluta: @' + nombre + '\\n🏰 Sector: ' + grupo + '\\n👥 Fuerza total: ' + total + ' unidades\\n📜 Mensaje: Bienvenido/a a las sombras! Que tu estancia sea legendaria.\\n⏳ Registro: ' + fecha + '\\n\\n🎄 I am atomic... Feliz Navidad'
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
"""

# 3. Insertar JUSTO ANTES del primer sock.ev.on (ahi sock ya esta completo)
lines = t.splitlines()
idx = None
for i,l in enumerate(lines):
    if "sock.ev.on" in l:
        idx = i
        print(f'Primer sock.ev.on en linea {i+1}: {l.strip()}')
        break

if idx is not None:
    lines.insert(idx, codigo)
    t = '\n'.join(lines)
    p.write_text(t)
    print('WELCOME PUESTO BIEN antes de linea', idx+1)
else:
    print('NO ENCONTRE sock.ev.on')
