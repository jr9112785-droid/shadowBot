import pathlib, re
p = pathlib.Path('index.js')
t = p.read_text()
t = re.sub(r'\s*// ===== AUTO AFK =====.*?// ===== FIN AUTO AFK =====', '', t, flags=re.S)
codigo = """
    // ===== AUTO AFK =====
    try {
      const bodyAfk = m.message?.conversation || m.message?.extendedTextMessage?.text || ''
      // Ignorar mensajes del propio sistema AFK para que no haga bucle
      if (!bodyAfk.includes('está AFK') && !bodyAfk.includes('¡Volviste!') && !bodyAfk.includes('Te fuiste a AFK')) {
        const fsAfk = await import('fs')
        const afkPath = './database/afk.json'
        if (fsAfk.existsSync(afkPath)) {
          const afkDB = JSON.parse(fsAfk.readFileSync(afkPath, 'utf-8'))
          const sender = m.key?.participant || m.key?.remoteJid
          const isAfkCmd = bodyAfk.trim().toLowerCase().startsWith('.afk')
          if (sender && afkDB[sender] && !isAfkCmd) {
            const mins = Math.floor((Date.now() - afkDB[sender].time) / 60000)
            const tiempoTxt = mins < 1 ? 'unos segundos' : mins < 60 ? `${mins} min` : `${Math.floor(mins/60)} h ${mins%60} min`
            const nombreVuelta = m.pushName || afkDB[sender].nombre || 'usuario'
            delete afkDB[sender]
            fsAfk.writeFileSync(afkPath, JSON.stringify(afkDB, null, 2))
            await sock.sendMessage(m.key?.remoteJid, { text: `✅ ¡Volviste ${nombreVuelta}! Estuviste AFK: ${tiempoTxt}`, mentions: [sender] }, { quoted: m })
          }
        }
      }
    } catch {}
    // ===== FIN AUTO AFK =====
"""
t = t.replace('const m = messages[0]', 'const m = messages[0]' + codigo, 1)
p.write_text(t)
print('PARCHADO V3 OK - SIN AVISO DE MENCION')
