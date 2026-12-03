export default {
  command: ['tagall', 'todos', 'llamar'],
  desc: 'Menciona a todos',
  category: 'ADMIN',
  run: async (sock, m, { jid, args, text }) => {
    const meta = await sock.groupMetadata(jid)
    const sender = m.key.participant || m.participant
    if (!meta.participants.find(p => p.id === sender)?.admin) return sock.sendMessage(jid, { text: `╭─「 👑 *ᴀᴅᴍɪɴ* 」─╮\n│\n│ ◦ *sᴏʟᴏ ᴀᴅᴍɪɴs* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    const mensaje = (args?.join(' ') || '¡ʟʟᴀᴍᴀᴅᴏ ɢᴇɴᴇʀᴀʟ!')
    let txt = `╭─「 📢 *ᴛᴀɢᴀʟʟ* 」─╮\n│\n│ ◦ *${mensaje}*\n│\n`
    const mentions = []
    for (const p of meta.participants) { txt += `│ ◦ @${p.id.split('@')[0]}\n`; mentions.push(p.id) }
    txt += `│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯`
    await sock.sendMessage(jid, { text: txt, mentions }, { quoted: m })
  }
}
