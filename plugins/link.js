export default {
  command: ['link', 'enlace', 'invitar'],
  desc: 'Muestra el link del grupo',
  category: 'ADMIN',
  run: async (sock, m, { jid }) => {
    const code = await sock.groupInviteCode(jid)
    await sock.sendMessage(jid, { text: `╭─「 🔗 *ʟɪɴᴋ ᴅᴇʟ ɢʀᴜᴘᴏ* 」─╮\n│\n│ ◦ *https://chat.whatsapp.com/${code}*\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
  }
}
