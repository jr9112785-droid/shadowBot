import fs from 'fs'
export default {
  command: ['welcome'],
  category: 'ADMIN',
  desc: 'Prende o apaga el welcome',
  run: async (sock, m, { jid }) => {
    try {
      const textoMsg = m.message?.conversation || m.message?.extendedTextMessage?.text || ''
      const arg = textoMsg.trim().split(/\s+/)[1]?.toLowerCase() || ''
      const cfgPath = './welcome.json'
      let cfg = {}
      try { cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) } catch {}
      const guardar = () => fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2))
      if (arg === 'on') {
        cfg[jid] = true; guardar()
        await sock.sendMessage(jid, { text: '✅ *WELCOME PRENDIDO*\nAhora voy a saludar y despedir en este grupo.' }, { quoted: m })
        return
      }
      if (arg === 'off') {
        cfg[jid] = false; guardar()
        await sock.sendMessage(jid, { text: '❌ *WELCOME APAGADO*\nYa no voy a saludar ni despedir en este grupo.' }, { quoted: m })
        return
      }
      const estado = cfg[jid] === false ? 'APAGADO ❌' : 'PRENDIDO ✅'
      await sock.sendMessage(jid, { text: `⚙️ *WELCOME:* ${estado}\n\nUsa:\n.welcome on - prender\n.welcome off - apagar` }, { quoted: m })
    } catch (e) {
      await sock.sendMessage(jid, { text: '❌ Error: ' + e.message }, { quoted: m })
    }
  }
}
