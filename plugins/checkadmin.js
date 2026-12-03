export default {
  command: ['checkadmin', 'soyadmin', 'soadmin'],
  desc: 'Verifica si el bot es admin',
  category: 'ADMIN',
  run: async (sock, m, { jid }) => {
    const meta = await sock.groupMetadata(jid)
    const botNum = sock.user.id.split(':')[0].split('@')[0]
    const bot = meta.participants.find(p => p.id.includes(botNum) || p.id === sock.user.id)
    const txt = `╭─「 👑 *ᴄʜᴇᴄᴋ ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *ʙᴏᴛ ɪᴅ:* ${sock.user.id}\n│ ◦ *ᴇɴ ᴇʟ ɢʀᴜᴘᴏ:* ${bot ? 'sɪ' : 'ɴᴏ ᴀᴘᴀʀᴇᴄᴇ ᴄᴏɴ ᴇsᴇ ɪᴅ'}\n│ ◦ *ᴇs ᴀᴅᴍɪɴ:* ${bot?.admin ? 'sɪ ✅' : 'ɴᴏ ❌'}\n│ ◦ *ᴛᴏᴛᴀʟ ᴍɪᴇᴍʙʀᴏs:* ${meta.participants.length}\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯`
    console.log('[CHECKADMIN]', meta.participants)
    await sock.sendMessage(jid, { text: txt }, { quoted: m })
  }
}
