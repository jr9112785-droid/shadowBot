import pathlib, re, json
p = pathlib.Path('index.js')
t = p.read_text()

# 1. Borrar TODO el welcome roto (del BIEN PUESTO al FIN WELCOME)
t = re.sub(r"// ===== WELCOME BIEN PUESTO.*?// ===== FIN WELCOME =====", "", t, flags=re.S)
t = re.sub(r"// ===== WELCOME ADENTRO.*?// ===== FIN WELCOME =====", "", t, flags=re.S)
print('Borrado welcome roto')

codigo = """  // ===== WELCOME + BYE + ON/OFF =====
  const fsWelcome = await import('fs')
  const getWelcomeConfig = () => {
    try { return JSON.parse(fsWelcome.default.readFileSync('./welcome.json','utf8')) } catch { return {} }
  }
  const saveWelcomeConfig = (c) => { fsWelcome.default.writeFileSync('./welcome.json', JSON.stringify(c, null, 2)) }

  // Comando .welcome on / off / estado - solo admins
  sock.ev.on('messages.upsert', async ({messages}) => {
    try{
      const m = messages[0]
      if(!m.message || !m.key.remoteJid?.endsWith('@g.us')) return
      const textoMsg = m.message.conversation || m.message.extendedTextMessage?.text || ''
      if(!textoMsg.toLowerCase().startsWith('.welcome')) return
      const jid = m.key.remoteJid
      const arg = textoMsg.trim().split(/\\s+/)[1]?.toLowerCase() || ''
      // Ver si es admin
      let esAdmin = false
      try{
        const meta = await sock.groupMetadata(jid)
        const yo = meta.participants.find(x => (x.phoneNumber || x.id) === m.key.participant || (x.phoneNumber || x.id) === m.key.participantAlt)
        esAdmin = yo?.admin === 'admin' || yo?.admin === 'superadmin'
        if(m.key.fromMe) esAdmin = true
      }catch{}
      if(!esAdmin){ await sock.sendMessage(jid, {text: '❌ Solo admins pueden usar .welcome'}, {quoted: m}); return }
      const cfg = getWelcomeConfig()
      if(arg === 'on'){ cfg[jid] = true; saveWelcomeConfig(cfg); await sock.sendMessage(jid, {text: '✅ *WELCOME PRENDIDO*\\nAhora voy a saludar y despedir en este grupo.'}, {quoted: m}) }
      else if(arg === 'off'){ cfg[jid] = false; saveWelcomeConfig(cfg); await sock.sendMessage(jid, {text: '❌ *WELCOME APAGADO*\\nYa no voy a saludar ni despedir en este grupo.'}, {quoted: m}) }
      else { const estado = cfg[jid] === false ? 'APAGADO ❌' : 'PRENDIDO ✅'; await sock.sendMessage(jid, {text: `⚙️ *WELCOME:* ${estado}\\n\\nUsa:\\n.welcome on - prender\\n.welcome off - apagar`}, {quoted: m}) }
    }catch(e){ console.log('Error welcome cmd:', e.message) }
  })

  sock.ev.on('group-participants.update', async (update) => {
    try{
      if(update.action !== 'add' && update.action !== 'remove' && update.action !== 'leave') return
      const cfg = getWelcomeConfig()
      if(cfg[update.id] === false){ console.log('WELCOME APAGADO en', update.id); return }
      const esBienvenida = update.action === 'add'
      console.log('>>> WELCOME EVENTO:', update.action, update.participants)
      const jid = update.id
      for(const _u of update.participants){
        const user = typeof _u === 'string' ? _u : (_u.phoneNumber || _u.id || _u.jid)
        const nombre = String(user).split('@')[0]
        let pp = 'https://i.ibb.co/3y0X7Qp/avatar.png'
        try{ pp = await sock.profilePictureUrl(user, 'image') }catch{}
        let grupo = 'Grupo', total = 0
        try{ const meta = await sock.groupMetadata(jid); grupo = meta.subject; total = meta.participants.length }catch{}
        const fecha = new Date().toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'})
        const texto = esBienvenida
          ? 'BIENVENIDO ' + nombre + ' a ' + grupo + ' - Fuerza total: ' + total + ' - Registro: ' + fecha
          : 'HASTA LUEGO ' + nombre + ' - Gracias por estar en ' + grupo + ' - Quedan: ' + total
        const caption = esBienvenida
          ? '🎄 *BIENVENIDO* 🎄\\n\\n⚔️ UN NUEVO CONTRATISTA DESPIERTA\\n\\n👤 Recluta: @' + nombre + '\\n🏰 Sector: ' + grupo + '\\n👥 Fuerza total: ' + total + ' unidades\\n⏳ Registro: ' + fecha + '\\n\\n🎄 I am atomic... Feliz Navidad'
          : '👋 *HASTA LUEGO* 👋\\n\\n💀 UN CONTRATISTA SE HA RETIRADO\\n\\n👤 Caido: @' + nombre + '\\n🏰 Sector: ' + grupo + '\\n👥 Quedan: ' + total + ' unidades\\n⏳ Registro: ' + fecha + '\\n\\n🎄 I am atomic... Feliz Navidad'
        await sock.sendMessage(jid, { image: { url: pp }, caption: caption, mentions: [user] })
        await new Promise(r=>setTimeout(r,1000))
        try{
          const audioFile = esBienvenida ? './assets/welcome.opus' : './assets/bye.opus'
          if(fsWelcome.default.existsSync(audioFile)){
            await sock.sendMessage(jid, { audio: fsWelcome.default.readFileSync(audioFile), mimetype: 'audio/ogg; codecs=opus', ptt: true })
          }
        }catch(e){ console.log('Sin audio:', e.message) }
      }
    }catch(e){ console.log('Error welcome:', e.message) }
  })
  // ===== FIN WELCOME + BYE + ON/OFF =====
"""

lines = t.splitlines()
idx = None
for i,l in enumerate(lines):
    if "sock.ev.on" in l:
        idx = i
        break
if idx is not None:
    lines.insert(idx, codigo)
    t = '\n'.join(lines)
    p.write_text(t)
    print('WELCOME ON/OFF PUESTO')
else:
    print('NO ENCONTRE sock.ev.on')

# Crear welcome.json por defecto (todo prendido)
if not pathlib.Path('welcome.json').exists():
    pathlib.Path('welcome.json').write_text('{}')
    print('welcome.json creado')
