import { downloadMediaMessage } from '@whiskeysockets/baileys'

function getQuoted(m) {
    const ctx = m.message?.extendedTextMessage?.contextInfo || m.message?.imageMessage?.contextInfo || m.message?.videoMessage?.contextInfo || m.message?.stickerMessage?.contextInfo
    if (!ctx?.quotedMessage) return null
    return { key: { remoteJid: m.key.remoteJid, id: ctx.stanzaId, participant: ctx.participant }, message: ctx.quotedMessage }
}

export default {
  command: ['tema', 'theme'],
  desc: 'Cambia el tema del grupo para todos',
  category: 'Grupos',
  run: async (sock, m, { jid, args, text }) => {
    if (!jid.endsWith('@g.us')) {
      return sock.sendMessage(jid, { text: `╭─「 🎨 *ᴛᴇᴍᴀ* 」─╮\n│\n│ ◦ *ᴇsᴛᴇ ᴄᴏᴍᴀɴᴅᴏ sᴏʟᴏ ғᴜɴᴄɪᴏɴᴀ ᴇɴ ɢʀᴜᴘᴏs* ❌\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    }

    let raw = (args && args.length ? args.join(' ') : '').trim()
    if (!raw && text) raw = text.replace(/^\.?tema\s*/i, '').trim()
    const bajo = raw.toLowerCase()

    const MENU = `╭─「 🎨 *ᴛᴇᴍᴀ ᴅᴇʟ ɢʀᴜᴘᴏ* 」─╮\n│\n│ ◦ *ᴄᴀᴍʙɪᴀ ᴇʟ ғᴏɴᴅᴏ ʏ ʟᴀ ʙᴜʀʙᴜᴊᴀ*\n│ ◦ *ᴅᴇʟ ᴄʜᴀᴛ ᴅᴇʟ ɢʀᴜᴘᴏ.*\n│\n│ ┌─「 *ᴇᴊᴇᴍᴘʟᴏs* 」─┐\n│ ◦ \`.ᴛᴇᴍᴀ ʀᴏsᴀ\` → ᴄᴏʟᴏʀ sᴏʟɪᴅᴏ\n│ ◦ \`.ᴛᴇᴍᴀ #ff69b4\` → ᴄᴏʟᴏʀ ʜᴇx\n│ ◦ \`.ᴛᴇᴍᴀ ᴛᴇᴍᴀ ᴘɪɴᴋ\` → ᴛᴇᴍᴀ ᴅᴇ ᴡʜᴀᴛsᴀᴘᴘ\n│ ◦ \`.ᴛᴇᴍᴀ ʙᴜʀʙᴜᴊᴀ ʀᴏʏᴀʟ-ʙʟᴜᴇ\` → sᴏʟᴏ ʙᴜʀʙᴜᴊᴀ\n│ ◦ \`.ᴛᴇᴍᴀ ʀᴏsᴀ ʙᴜʀʙᴜᴊᴀ ʀᴏʏᴀʟ-ʙʟᴜᴇ\` → ᴄᴏʟᴏʀ + ʙᴜʀʙᴜᴊᴀ\n│ ◦ \`.ᴛᴇᴍᴀ ʀᴇsᴇᴛ\` → ᴠᴏʟᴠᴇʀ ᴀʟ ᴏʀɪɢɪɴᴀʟ\n│ ◦ *ʀᴇsᴘᴏɴᴅᴇ ᴀ ᴜɴᴀ ғᴏᴛᴏ ᴄᴏɴ* \`.ᴛᴇᴍᴀ\` → ғᴏɴᴅᴏ ᴘᴇʀsᴏɴᴀʟɪᴢᴀᴅᴏ\n│ └──────────────┘\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯`

    const citado = getQuoted(m)
    const tipoCitado = citado ? Object.keys(citado.message || {})[0] : null
    const esFoto = tipoCitado === 'imageMessage'

    // FOTO RESPONDIDA = fondo personalizado - tiene prioridad sobre el menu
    if (esFoto && !bajo) {
      try {
        const buffer = await downloadMediaMessage(citado, 'buffer', {}, { logger: console })
        // El fondo personalizado tambien es una modificacion del chat, no un mensaje
        if (typeof sock.chatModify === 'function') {
          await sock.chatModify({ theme: { wallpaper: buffer } }, jid)
        } else {
          await sock.query({ tag: 'iq', attrs: { to: jid, type: 'set', xmlns: 'w:chat', id: sock.generateMessageTag() }, content: [{ tag: 'theme', attrs: { wallpaper: 'custom' } }] })
        }
        return sock.sendMessage(jid, { text: `╭─「 ✅ *ᴛᴇᴍᴀ ᴀᴄᴛᴜᴀʟɪᴢᴀᴅᴏ* 」─╮\n│\n│ ◦ *ғᴏɴᴅᴏ ᴘᴇʀsᴏɴᴀʟɪᴢᴀᴅᴏ*\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
      } catch(e) { console.log('[TEMA FOTO]', e); return sock.sendMessage(jid, { text: `❌ No pude poner esa foto: ${e.message}` }, { quoted: m }) }
    }

    if (!bajo) return sock.sendMessage(jid, { text: MENU }, { quoted: m })

    const COLORES = { rosa: 'ff69b4', pink: 'ff69b4', rojo: 'ff0000', red: 'ff0000', azul: '0000ff', blue: '0000ff', verde: '00ff00', green: '00ff00', morado: '800080', purple: '800080', negro: '000000', black: '000000', blanco: 'ffffff', white: 'ffffff', amarillo: 'ffff00', yellow: 'ffff00', naranja: 'ffa500', orange: 'ffa500', celeste: '87ceeb', cyan: '00ffff' }
    const TEMAS = { pink: '1', rosa: '1', blue: '2', azul: '2', purple: '3', morado: '3', green: '4', verde: '4', red: '5', rojo: '5', orange: '6', naranja: '6', yellow: '7', amarillo: '7', black: '8', negro: '8', white: '9', blanco: '9' }
    const BURBUJAS = { 'royal-blue': '1', blue: '1', azul: '1', pink: '2', rosa: '2', purple: '3', morado: '3', green: '4', verde: '4', red: '5', rojo: '5', orange: '6', naranja: '6', yellow: '7', amarillo: '7', black: '8', negro: '8' }

    if (bajo === 'reset' || bajo === 'original' || bajo === 'default') {
      try {
        await sock.chatModify({ theme: { id: '0' } }, jid)
        return sock.sendMessage(jid, { text: `╭─「 ✅ *ᴛᴇᴍᴀ ᴀᴄᴛᴜᴀʟɪᴢᴀᴅᴏ* 」─╮\n│\n│ ◦ *ʀᴇsᴛᴀʙʟᴇᴄᴇʀ ᴀʟ ᴛᴇᴍᴀ ᴏʀɪɢɪɴᴀʟ*\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
      } catch(e) { console.log('[TEMA RESET]', e); return sock.sendMessage(jid, { text: `❌ ${e.message}` }, { quoted: m }) }
    }

    let color = null, tema = null, burbuja = null
    const partes = bajo.split(/\s+/)
    for (let i = 0; i < partes.length; i++) {
      if (partes[i] === 'tema' && partes[i+1]) { tema = TEMAS[partes[i+1]] || partes[i+1]; i++; continue }
      if (partes[i] === 'burbuja' && partes[i+1]) { burbuja = BURBUJAS[partes[i+1]] || partes[i+1]; i++; continue }
      if (partes[i].startsWith('#')) { color = partes[i].replace('#',''); continue }
      if (COLORES[partes[i]]) { color = COLORES[partes[i]]; continue }
      if (TEMAS[partes[i]] && !tema && !color) { tema = TEMAS[partes[i]]; continue }
    }
    if (!color && !tema && !burbuja) return sock.sendMessage(jid, { text: MENU }, { quoted: m })

    try {
      console.log('[TEMA] chatModify', { color, tema, burbuja })
      // METODO CORRECTO: chatModify, no sendMessage. Asi no da Invalid media type
      await sock.chatModify({ theme: { id: tema || '1', color: color || undefined, bubbleId: burbuja || undefined } }, jid)
      let desc = tema ? 'ᴛᴇᴍᴀ ᴅᴇ ᴡʜᴀᴛsᴀᴘᴘ' : burbuja && !color ? 'sᴏʟᴏ ʙᴜʀʙᴜᴊᴀ' : color && burbuja ? 'ᴄᴏʟᴏʀ + ʙᴜʀʙᴜᴊᴀ' : 'ᴄᴏʟᴏʀ sᴏʟɪᴅᴏ'
      return sock.sendMessage(jid, { text: `╭─「 ✅ *ᴛᴇᴍᴀ ᴀᴄᴛᴜᴀʟɪᴢᴀᴅᴏ* 」─╮\n│\n│ ◦ *${desc}*\n│ ◦ *sɪ ᴛᴇɴᴇs ʙᴇᴛᴀ, ғɪᴊᴀᴛᴇ sɪ sᴀʟɪᴏ*\n│ ◦ *"ᴄᴀᴍʙɪᴏ ᴇʟ ᴇsᴛɪʟᴏ ᴅᴇʟ ᴄʜᴀᴛ"*\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    } catch(e) {
      console.log('[TEMA ERROR]', e)
      return sock.sendMessage(jid, { text: `╭─「 🎨 *ᴛᴇᴍᴀ* 」─╮\n│\n│ ◦ *ɴᴏ ᴘᴜᴅᴇ ᴄᴀᴍʙɪᴀʀ ᴇʟ ᴛᴇᴍᴀ* ❌\n│ ◦ *ᴇʀʀᴏʀ:* ${e.message}\n│\n╰─「 *sʜᴀᴅᴏᴡ 2.0 ʙᴏᴛ* 」─╯` }, { quoted: m })
    }
  }
}
