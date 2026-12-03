import { downloadMediaMessage } from '@whiskeysockets/baileys'

function getQuoted(m) {
    const ctx = m.message?.extendedTextMessage?.contextInfo || m.message?.imageMessage?.contextInfo || m.message?.videoMessage?.contextInfo || m.message?.stickerMessage?.contextInfo
    if (!ctx?.quotedMessage) return null
    return { key: { remoteJid: m.key.remoteJid, id: ctx.stanzaId, participant: ctx.participant }, message: ctx.quotedMessage }
}

export default {
  command: ['ptv', 'videonota', 'notavideo'],
  desc: 'Convierte un video en PTV',
  category: 'Media',
  run: async (sock, m, { jid }) => {
    const citado = getQuoted(m)
    const q = citado || m
    const tipo = Object.keys(q.message || {})[0]
    const mime = q.message?.[tipo]?.mimetype || ''
    console.log('[PTV] tipo:', tipo, 'mime:', mime, 'tiene citado:', !!citado)
    if (!/video/.test(mime)) {
      return sock.sendMessage(jid, { text: `╭─「 📹 *ᴘᴛᴠ* 」─╮\n│\n│ ◦ *ʀᴇsᴘᴏɴᴅᴇ ᴀ ᴜɴ ᴠɪᴅᴇᴏ ᴄᴏɴ* \`.ᴘᴛᴠ\`\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    }
    try {
      await sock.sendMessage(jid, { text: `╭─「 📹 *ᴘᴛᴠ* 」─╮\n│\n│ ◦ *ᴄʀᴇᴀɴᴅᴏ ᴛᴜ ᴠɪᴅᴇᴏ ɴᴏᴛᴀ...* ⏳\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
      console.log('[PTV] descargando...')
      let media = await downloadMediaMessage(q, 'buffer', {}, { logger: console })
      console.log('[PTV] descargado:', media?.length)
      if (!media) throw new Error('descarga vacia')
      console.log('[PTV] enviando como ptv...')
      await sock.sendMessage(jid, { video: media, ptv: true, mimetype: 'video/mp4' }, { quoted: m })
      console.log('[PTV] enviado OK')
    } catch (e) {
      console.log('[PTV ERROR]', e)
      await sock.sendMessage(jid, { text: `╭─「 📹 *ᴘᴛᴠ* 」─╮\n│\n│ ◦ *ᴇʀʀᴏʀ:* ${e?.message || e}\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    }
  }
}
