export default {
  command: ['add', 'agregar', 'meter'],
  desc: 'Agrega un numero al grupo',
  category: 'ADMIN',
  run: async (sock, m, { jid, args }) => {
    const meta = await sock.groupMetadata(jid)
    const sender = m.key.participant || m.participant
    if (!meta.participants.find(p => p.id === sender)?.admin) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *sᴏʟᴏ ᴀᴅᴍɪɴs* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    if (!args[0]) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴅ* 」─╮\n│\n│ ◦ *ᴜsᴏ:* \`.ᴀᴅᴅ 5493764xxxx\`\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    const num = args[0].replace(/[^0-9]/g,'') + '@s.whatsapp.net'
    try { await sock.groupParticipantsUpdate(jid, [num], 'add'); await sock.sendMessage(jid, { text: `╭─「 ✅ *ᴀᴅᴅ* 」─╮\n│\n│ ◦ *ᴀɢʀᴇɢᴀᴅᴏ ᴄᴏɴ ᴇxɪᴛᴏ*\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m }) } catch(e) { await sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴅ* 」─╮\n│\n│ ◦ *ɴᴏ ᴘᴜᴅᴇ ᴀɢʀᴇɢᴀʀʟᴏ, ᴘᴀsᴀʟᴇ ᴇʟ ʟɪɴᴋ*\n│ ◦ \`.ʟɪɴᴋ\`\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m }) }
  }
}
