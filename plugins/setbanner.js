import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { downloadContentFromMessage } from '@whiskeysockets/baileys'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default {
  command: 'setbanner',
  category: 'OWNER',
  desc: 'Cambia el banner del menu',
  run: async (sock, m, { jid }) => {
    let ctx = m.message?.extendedTextMessage?.contextInfo || m.msg?.contextInfo || m.quoted?.contextInfo || null
    let quotedMsg = ctx?.quotedMessage || m.quoted?.message || null

    console.log('DEBUG CTX?', !!ctx, 'QUOTEDMSG KEYS:', quotedMsg ? Object.keys(quotedMsg) : 'no hay')

    let imgMsg = quotedMsg?.imageMessage || quotedMsg?.videoMessage || quotedMsg?.viewOnceMessage?.message?.imageMessage || quotedMsg?.viewOnceMessage?.message?.videoMessage || quotedMsg?.viewOnceMessageV2?.message?.imageMessage || null
    let isVideo = !!(quotedMsg?.videoMessage || quotedMsg?.viewOnceMessage?.message?.videoMessage)

    if (!imgMsg) {
      return sock.sendMessage(jid, { text: '_respondé a una foto, video o PTV con .setbanner_' }, { quoted: m })
    }

    try {
      let stream = await downloadContentFromMessage(imgMsg, isVideo ? 'video' : 'image')
      let chunks = []
      for await (let c of stream) chunks.push(c)
      let media = Buffer.concat(chunks)
      if (!media || !media.length) throw new Error('media vacia')

      let ext = isVideo ? 'mp4' : 'jpg'
      let mediaDir = path.join(__dirname, '..', 'media')
      if (!fs.existsSync(mediaDir)) fs.mkdirSync(mediaDir, { recursive: true })
      let viejos = fs.readdirSync(mediaDir).filter(f => f.startsWith('banner.'))
      for (let f of viejos) fs.unlinkSync(path.join(mediaDir, f))
      let nombre = `banner.${ext}`
      fs.writeFileSync(path.join(mediaDir, nombre), media)
      let config = { file: nombre, type: isVideo ? 'video' : 'image' }
      fs.writeFileSync(path.join(mediaDir, 'banner.json'), JSON.stringify(config, null, 2))
      await sock.sendMessage(jid, { text: '_banner actualizado_' }, { quoted: m })
    } catch (e) {
      console.log('SETBANNER ERROR:', e)
      await sock.sendMessage(jid, { text: '_error al guardar el banner_' }, { quoted: m })
    }
  }
}
