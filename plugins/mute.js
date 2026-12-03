import fs from 'fs'
export default {
  command: ['mute', 'mutear'],
  category: 'ADMIN',
  desc: 'Mutea a un usuario (le borra los mensajes)',
  run: async (sock, m, { jid, args }) => {
    const ctx = m.message?.extendedTextMessage?.contextInfo
    const target = ctx?.mentionedJid?.[0] || ctx?.participant
    const user = target || (args?.[0] ? args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null)
    if (!user) return sock.sendMessage(jid, { text: `╭─「 ⚠️  NO EXISTE 」─\n\n✦ Tenés que mencionar a alguien\n\n➤ Ejemplo:\n➤ .mute @usuario\n\n╰─「 SHADOW 2.0 BOT 」─` }, { quoted: m })
    let muted = {}
    try { muted = JSON.parse(fs.readFileSync('./muted.json', 'utf-8')) } catch {}
    if (!muted[jid]) muted[jid] = []
    if (!muted[jid].includes(user)) muted[jid].push(user)
    fs.writeFileSync('./muted.json', JSON.stringify(muted))
    await sock.sendMessage(jid, { text: `╭─「 🔇 USUARIO MUTEADO 」─\n\n✦ Usuario: @${user.split('@')[0]}\n✦ Estado: 🔇 Muteado\n\n➤ Cada mensaje que mande se va a borrar\n➤ Para quitarlo usá:\n➤ .unmute @${user.split('@')[0]}\n\n╰─「 SHADOW 2.0 BOT 」─`, mentions: [user] }, { quoted: m })
  }
}
