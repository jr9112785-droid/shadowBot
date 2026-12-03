export default {
  command: ['hidetag', 'notificar', 'aviso'],
  desc: 'Menciona a todos sin mostrar',
  category: 'ADMIN',
  run: async (sock, m, { jid, args }) => {
    const meta = await sock.groupMetadata(jid)
    const sender = m.key.participant || m.participant
    if (!meta.participants.find(p => p.id === sender)?.admin) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *sᴏʟᴏ ᴀᴅᴍɪɴs* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    const mensaje = args?.join(' ') || '📢 *ᴀᴠɪsᴏ ɪᴍᴘᴏʀᴛᴀɴᴛᴇ*'
    await sock.sendMessage(jid, { text: mensaje, mentions: meta.participants.map(p => p.id) }, { quoted: m })
  }
}
