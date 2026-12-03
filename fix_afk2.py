import pathlib, re
p = pathlib.Path('index.js')
t = p.read_text()
# Borrar parche viejo
t = re.sub(r'\s*// ===== AUTO AFK =====.*?// ===== FIN AUTO AFK =====', '', t, flags=re.S)
codigo = """
    // ===== AUTO AFK =====
    try {
      if (!m.key?.fromMe) {
        const fsAfk = await import('fs')
        const afkPath = './database/afk.json'
        if (fsAfk.existsSync(afkPath)) {
          const afkDB = JSON.parse(fsAfk.readFileSync(afkPath, 'utf-8'))
          const sender = m.key?.participant || m.key?.remoteJid
          const bodyAfk = m.message?.conversation || m.message?.extendedTextMessage?.text || ''
          const isAfkCmd = bodyAfk.trim().toLowerCase().startsWith('.afk')
          const jidAfk = m.key?.remoteJid
          let changed = false
          if (sender && afkDB[sender] && !isAfkCmd) {
            const mins = Math.floor((Date.now() - afkDB[sender].time) / 60000)
            const tiempoTxt = mins < 1 ? 'unos segundos' : mins < 60 ? `${mins} min` : `${Math.floor(mins/60)} h ${mins%60} min`
            const nombreVuelta = m.pushName || afkDB[sender].nombre || 'usuario'
            delete afkDB[sender]
            changed = true
            fsAfk.writeFileSync(afkPath, JSON.stringify(afkDB, null, 2))
            await sock.sendMessage(jidAfk, { text: `╭━━━━━━━━━━━━━━╮\\n┃ 🎄 *AFK* 🎄 ┃\\n╰━━━━━━━━━━━━━━╯\\n👤 ${nombreVuelta}\\n\\n✅ ¡Volviste!\\n⏰ Estuviste AFK: ${tiempoTxt}\\n🎅 ¡Bienvenido de vuelta!`, mentions: [sender] }, { quoted: m })
          }
          if (!changed) {
            const mencionados = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
            for (const men of mencionados) {
              if (men === sender) continue
              if (afkDB[men]) {
                const ahora = Date.now()
                if (ahora - (afkDB[men].lastNotify || 0) < 30000) break
                afkDB[men].lastNotify = ahora
                fsAfk.writeFileSync(afkPath, JSON.stringify(afkDB, null, 2))
                await sock.sendMessage(jidAfk, { text: `😴 ${afkDB[men].nombre || 'Esa persona'} está AFK\\n📝 Motivo: ${afkDB[men].motivo}`, mentions: [men] }, { quoted: m })
                break
              }
            }
          }
        }
      }
    } catch {}
    // ===== FIN AUTO AFK =====
"""
    t = t.replace('const m = messages[0]', 'const m = messages[0]' + codigo, 1)
    p.write_text(t)
    print('PARCHADO V2 OK')
