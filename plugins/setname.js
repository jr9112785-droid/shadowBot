export default {
  command: ['setname', 'cambiarnombre', 'nombre'],
  desc: 'Cambia el nombre del grupo',
  category: 'ADMIN',
  run: async (sock, m, { jid, args }) => {
    const meta = await sock.groupMetadata(jid)
    const sender = m.key.participant || m.participant
    if (!meta.participants.find(p => p.id === sender)?.admin) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *sᴏʟᴏ ᴀᴅᴍɪɴs* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    if (!args.length) return sock.sendMessage(jid, { text: `╭─「 👑 *sᴇᴛɴᴀᴍᴇ* 」─╮\n│\n│ ◦ *ᴜsᴏ:* \`.sᴇᴛɴᴀᴍᴇ ɴᴜᴇᴠᴏ ɴᴏᴍʙʀᴇ\`\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    await sock.groupUpdateSubject(jid, args.join(' '))
    await sock.sendMessage(jid, { text: `╭─「 ✅ *sᴇᴛɴᴀᴍᴇ* 」─╮\n│\n│ ◦ *ɴᴏᴍʙʀᴇ ᴄᴀᴍʙɪᴀᴅᴏ*\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
  }
}
