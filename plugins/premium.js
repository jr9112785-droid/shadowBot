import fs from 'fs'
const file = './premium.json'
function getPremium() {
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify([]))
  return JSON.parse(fs.readFileSync(file))
}
function savePremium(list) { fs.writeFileSync(file, JSON.stringify(list)) }

export default {
  command: ['darpremium', 'quitarpremium', 'premium'],
  category: 'Owner',
  desc: 'Sistema Premium',
  run: async (sock, m, ctx = {}) => {
    try {
      let { jid, args = [], command } = ctx
      // SENDER A PRUEBA DE TODO - agarra de donde venga
      let sender = ctx.sender || ctx.from || m?.sender || m?.key?.participant || m?.key?.remoteJid || jid || ''
      sender = String(sender)

      let owners = ['5493764847048', '5493765065759']
      let isOwner = owners.some(n => sender.includes(n))
      let list = getPremium()

      if (command === 'premium') {
        let isPrem = list.some(n => sender.includes(n)) || isOwner
        return await sock.sendMessage(jid, { text: isPrem
          ? `╭━━━ *👑 PREMIUM ACTIVO* ━━━╮\n│ ✅ *Sos Premium / Owner*\n│ 🎬 Video + 🎶 Audio\n│ 📊 Estadísticas completas\n│ ✨ Sin marca\n╰━━━━━━━━━━━━━━━━╯`
          : `╭━━━ *🎵 PLAN GRATIS* ━━━╮\n│ 🎬 Solo video\n│ 📝 Solo descripción\n│\n│ 👑 *Querés Premium?*\n│ 🎶 Audio + 📊 Stats completas\n╰━━━━━━━━━━━━━━━━╯` }, { quoted: m })
      }

      if (!isOwner) return await sock.sendMessage(jid, { text: '❌ *Solo el owner puede dar premium*' }, { quoted: m })
      let target = args[0]?.replace(/[^0-9]/g, '') || ''
      if (!target) return await sock.sendMessage(jid, { text: '📌 *Uso:* .darpremium 5493764xxxxxxx' }, { quoted: m })

      if (command === 'darpremium') {
        if (!list.includes(target)) { list.push(target); savePremium(list) }
        return await sock.sendMessage(jid, { text: `✅ *Premium dado a @${target}*\n👑 Ahora tiene Video + Audio + Stats` }, { quoted: m })
      }
      if (command === 'quitarpremium') {
        list = list.filter(x => x !== target); savePremium(list)
        return await sock.sendMessage(jid, { text: `❌ *Premium quitado a @${target}*` }, { quoted: m })
      }
    } catch (e) {
      console.log('❌ ERROR PREMIUM:', e.message)
      await sock.sendMessage(ctx.jid || m?.key?.remoteJid, { text: `❌ Error premium: ${e.message}` }, { quoted: m })
    }
  }
}
