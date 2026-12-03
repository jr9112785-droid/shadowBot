export default {
  command: ['setdesc', 'cambiardesc', 'descripcion'],
  desc: 'Cambia la descripcion del grupo',
  category: 'ADMIN',
  run: async (sock, m, { jid, args }) => {
    const meta = await sock.groupMetadata(jid)
    const sender = m.key.participant || m.participant
    if (!meta.participants.find(p => p.id === sender)?.admin) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *sᴏʟᴏ ᴀᴅᴍɪɴs* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    if (!args.length) return sock.sendMessage(jid, { text: `╭─「 👑 *sᴇᴛᴅᴇsᴄ* 」─╮\n│\n│ ◦ *ᴜsᴏ:* \`.sᴇᴛᴅᴇsᴄ ɴᴜᴇᴠᴀ ᴅᴇsᴄ\`\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    await sock.groupUpdateDescription(jid, args.join(' '))
    await sock.sendMessage(jid, { text: `╭─「 ✅ *sᴇᴛᴅᴇsᴄ* 」─╮\n│\n│ ◦ *ᴅᴇsᴄʀɪᴘᴄɪᴏɴ ᴄᴀᴍʙɪᴀᴅᴀ*\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
  }
}
