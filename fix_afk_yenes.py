import pathlib, re
p = pathlib.Path('index.js')
t = p.read_text()
t = re.sub(r'\s*// ===== AUTO AFK =====.*?// ===== FIN AUTO AFK =====', '', t, flags=re.S)
codigo = """
    // ===== AUTO AFK =====
    try {
      const bodyAfk = m.message?.conversation || m.message?.extendedTextMessage?.text || ''
      if (!bodyAfk.includes('está AFK') && !bodyAfk.includes('¡Volviste!') && !bodyAfk.includes('Te fuiste a AFK') && !bodyAfk.includes('yenes')) {
        const fsAfk = await import('fs')
        const afkPath = './database/afk.json'
        if (fsAfk.existsSync(afkPath)) {
          const afkDB = JSON.parse(fsAfk.readFileSync(afkPath, 'utf-8'))
          const sender = m.key?.participant || m.key?.remoteJid
          const isAfkCmd = bodyAfk.trim().toLowerCase().startsWith('.afk')
          if (sender && afkDB[sender] && !isAfkCmd) {
            const tiempoMs = Date.now() - afkDB[sender].time
            const mins = Math.floor(tiempoMs / 60000)
            const tiempoTxt = mins < 1 ? 'unos segundos' : mins < 60 ? `${mins} min` : `${Math.floor(mins/60)} h ${mins%60} min`
            const nombreVuelta = m.pushName || afkDB[sender].nombre || 'usuario'
            // Recompensa estilo Yuki/Alya: 100 base + 10 por min, max 1000
            const premio = Math.min(1000, 100 + mins * 10)
            delete afkDB[sender]
            fsAfk.writeFileSync(afkPath, JSON.stringify(afkDB, null, 2))
            // Sumar yenes a la misma base que usa .bal / .daily
            try {
              let ecoPath = './database/economia.json'
              let eco = {}
              // Detectar que archivo usa tu bal.js
              if (fsAfk.existsSync('./plugins/bal.js')) {
                const balTxt = fsAfk.readFileSync('./plugins/bal.js', 'utf-8')
                const mm = balTxt.match(/database\\/[^'"`]+\\.json/)
                if (mm) ecoPath = './' + mm[0]
              }
              if (fsAfk.existsSync(ecoPath)) eco = JSON.parse(fsAfk.readFileSync(ecoPath, 'utf-8'))
              const key = sender
              if (!eco[key]) eco[key] = {}
              const userEco = eco[key]
              // Buscar el campo que usa tu economia: yenes, coins, money, etc
              if (userEco.yenes !== undefined) userEco.yenes += premio
              else if (userEco.coins !== undefined) userEco.coins += premio
              else if (userEco.money !== undefined) userEco.money += premio
              else if (userEco.dinero !== undefined) userEco.dinero += premio
              else userEco.yenes = (userEco.yenes || 0) + premio
              if (!fsAfk.existsSync('./database')) fsAfk.mkdirSync('./database', { recursive: true })
              fsAfk.writeFileSync(ecoPath, JSON.stringify(eco, null, 2))
            } catch {}
            await sock.sendMessage(m.key?.remoteJid, { text: `╭━━━━━━━━━━━━━━╮\\n┃ 🎄 *AFK* 🎄 ┃\\n╰━━━━━━━━━━━━━━╯\\n👤 ${nombreVuelta}\\n\\n✅ ¡Volviste!\\n⏰ Estuviste AFK: ${tiempoTxt}\\n\\n💴 +${premio} yenes por estar AFK\\n🎅 ¡Bienvenido de vuelta!`, mentions: [sender] }, { quoted: m })
          }
        }
      }
    } catch {}
    // ===== FIN AUTO AFK =====
"""
t = t.replace('const m = messages[0]', 'const m = messages[0]' + codigo, 1)
p.write_text(t)
print('AFK CON YENES OK')
