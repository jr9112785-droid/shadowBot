export default {
  command: ['promover', 'promote', 'daradmin', 'admin'],
  desc: 'Da admin a un miembro',
  category: 'ADMIN',
  run: async (sock, m, { jid, args }) => {
    const meta = await sock.groupMetadata(jid)
    const botPhone = sock.user.id.split(':')[0].split('@')[0] + '@s.whatsapp.net'
    const bot = meta.participants.find(p => p.phoneNumber === botPhone || p.id === sock.user.id)
    const sender = m.key.participant || m.participant
    const senderPart = meta.participants.find(p => p.id === sender || p.phoneNumber === sender)
    if (!senderPart?.admin) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *sᴏʟᴏ ᴀᴅᴍɪɴs* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    if (bot?.admin !== 'admin' && bot?.admin !== 'superadmin') return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *ɴᴏ sᴏʏ ᴀᴅᴍɪɴ* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    const ctx = m.message?.extendedTextMessage?.contextInfo
    let target = ctx?.participant || ctx?.mentionedJid?.[0] || null
    if (!target && args[0]) {
      const num = args[0].replace(/[^0-9]/g,'')
      if (num.length >= 7) {
        const found = meta.participants.find(p => p.phoneNumber === num + '@s.whatsapp.net')
        target = found ? found.id : num + '@s.whatsapp.net'
      }
    }
    if (!target) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴘʀᴏᴍᴏᴠᴇʀ* 」─╮\n│\n│ ◦ *ᴜsᴏ:* \`.ᴘʀᴏᴍᴏᴠᴇʀ @ᴜsᴜᴀʀɪᴏ\`\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    try {
      await sock.groupParticipantsUpdate(jid, [target], 'promote')
      // CLAVE: usar el LID en el texto, no el numero. Asi WhatsApp muestra el NOMBRE
      const lid = target.split('@')[0]
      await sock.sendMessage(jid, { text: `╭─「 ✅ *ᴘʀᴏᴍᴏᴠᴇʀ* 」─╮\n│\n│ ◦ *@${lid} ᴀʜᴏʀᴀ ᴇs ᴀᴅᴍɪɴ* 👑\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯`, mentions: [target] }, { quoted: m })
    } catch(e) { await sock.sendMessage(jid, { text: `❌ ${e.message}` }, { quoted: m }) }
  }
}
