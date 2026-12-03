import pathlib
p = pathlib.Path('index.js')
t = p.read_text()

if 'WELCOME CON IMAGEN' in t:
    print('YA ESTABA, LO BORRO Y LO PONGO BIEN')
    # borrar el viejo que estaba mal
    import re
    t = re.sub(r'// ===== WELCOME.*?// ===== FIN WELCOME =====', '', t, flags=re.S)

# 1. Asegurar que fs esta importado arriba (si no esta, lo agrego)
if "from 'fs'" not in t and 'from "fs"' not in t:
    t = "import _fsWelcome from 'fs'\n" + t
else:
    # uso el fs que ya tiene, lo renombro
    pass

codigo = '''
// ===== WELCOME CON IMAGEN + AUDIO =====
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
        const _fs = (typeof _fsWelcome !== 'undefined' ? _fsWelcome : (await import('fs')).default)
        if(_fs.existsSync('./assets/welcome.mp3')){
          await sock.sendMessage(jid, { audio: _fs.readFileSync('./assets/welcome.mp3'), mimetype: 'audio/mp4', ptt: true })
        }
      }catch(e){ console.log('Sin audio:', e.message) }
    }
  }catch(e){ console.log('Error welcome:', e.message) }
})
// ===== FIN WELCOME =====
'''

# Insertarlo DESPUES del messages.upsert, no al final del archivo
# Tu index.js tiene el sock.ev.on('messages.upsert' en la linea 56
lines = t.splitlines()
nuevo = []
puesto = False
for i, line in enumerate(lines):
    nuevo.append(line)
    # lo ponemos despues de que cierra el messages.upsert, buscamos la linea 56 aprox
    # truco simple: despues de la linea que tiene "messages.upsert" y 3 lineas despues lo metemos al final del bloque
    # Para no complicar, lo metemos justo ANTES del ultimo } del archivo si no lo pusimos
    pass

# Mas facil y seguro: agregarlo al final PERO dentro del mismo scope no funciona si sock esta en una funcion
# Por eso lo agregamos justo despues de la linea de messages.upsert
t2 = t
if 'sock.ev.on' in t2 and 'messages.upsert' in t2:
    # insertar despues de la primera aparicion de messages.upsert
    idx = t2.find("sock.ev.on('messages.upsert'")
    # buscar el cierre de esa funcion: el siguiente "\n})\n" o "\n})"
    # lo ponemos justo despues del bloque, buscamos el primer "\n})\n" despues de idx
    cierre = t2.find("\n})\n", idx)
    if cierre != -1:
        t2 = t2[:cierre+4] + "\n" + codigo + t2[cierre+4:]
        puesto = True

if not puesto:
    t2 = t + "\n" + codigo

p.write_text(t2)
print('WELCOME AGREGADO BIEN')
