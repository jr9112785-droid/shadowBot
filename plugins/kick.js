export default {
  command: ['kick', 'expulsar', 'sacar'],
  desc: 'Expulsa a un miembro',
  category: 'ADMIN',
  run: async (sock, m, { jid, args }) => {
    const meta = await sock.groupMetadata(jid)
    const botPhone = sock.user.id.split(':')[0].split('@')[0] + '@s.whatsapp.net'
    // ARREGLO FINAL: buscar por phoneNumber, no por id (id es LID)
    const bot = meta.participants.find(p => p.phoneNumber === botPhone || p.id === sock.user.id)
    const sender = m.key.participant || m.participant
    const senderPart = meta.participants.find(p => p.id === sender || p.phoneNumber === sender)
    console.log('[KICK] bot:', bot)
    if (!senderPart?.admin) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *sᴏʟᴏ ᴀᴅᴍɪɴs* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    if (bot?.admin !== 'admin' && bot?.admin !== 'superadmin') return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *ɴᴏ sᴏʏ ᴀᴅᴍɪɴ* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    const ctx = m.message?.extendedTextMessage?.contextInfo
    let target = ctx?.participant || ctx?.mentionedJid?.[0] || null
    if (!target && args[0]) {
      const num = args[0].replace(/[^0-9]/g,'')
      if (num.length >= 7) {
        // buscar por phoneNumber tambien para el target
        const found = meta.participants.find(p => p.phoneNumber === num + '@s.whatsapp.net')
        target = found ? found.id : num + '@s.whatsapp.net'
      }
    }
    if (!target) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴋɪᴄᴋ* 」─╮\n│\n│ ◦ *ʀᴇsᴘᴏɴᴅᴇ ᴀʟ ᴍᴇɴsᴀᴊᴇ ᴅᴇʟ ᴜsᴜᴀʀɪᴏ*\n│ ◦ *ᴄᴏɴ* \`.ᴋɪᴄᴋ\`\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    try {
      await sock.groupParticipantsUpdate(jid, [target], 'remove')
      await sock.sendMessage(jid, { text: `╭─「 ✅ *ᴋɪᴄᴋ* 」─╮\n│\n│ ◦ *ᴇxᴘᴜʟsᴀᴅᴏ ᴄᴏɴ ᴇxɪᴛᴏ*\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    } catch(e) { await sock.sendMessage(jid, { text: `╭─「 👑 *ᴋɪᴄᴋ* 」─╮\n│\n│ ◦ *ᴇʀʀᴏʀ:* ${e.message}\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m }) }
  }
}
