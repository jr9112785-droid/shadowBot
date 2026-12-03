import { exec } from 'child_process'
import fs from 'fs'
export default {
  command: 'tiktok',
  category: 'Descargas',
  desc: 'TikTok Gratis / Premium',
  run: async (sock, m, ctx = {}) => {
    try {
      let { jid, args = [] } = ctx
      // SENDER A PRUEBA DE TODO
      let sender = ctx.sender || ctx.from || m?.sender || m?.key?.participant || m?.key?.remoteJid || jid || ''
      sender = String(sender)

      let url = args[0] || ''
      if (!url.includes('tiktok.com')) return await sock.sendMessage(jid, { text: '📌 .tiktok <link>' }, { quoted: m })

      let owners = ['5493764847048', '5493765065759']
      let premiumList = []
      if (fs.existsSync('./premium.json')) premiumList = JSON.parse(fs.readFileSync('./premium.json'))
      let isPremium = owners.some(n => sender.includes(n)) || premiumList.some(n => sender.includes(n))
      console.log('>>> Sender:', sender, 'Premium?', isPremium)

      await sock.sendMessage(jid, { text: isPremium
        ? `╭━━━ *🎵 TIKTOK 👑* ━━━╮\n│ ⏳ *Descargando Premium...*\n│ 🎬 Video + 🎶 Audio\n╰━━━━━━━━━━━━━━━━╯`
        : `╭━━━ *🎵 TIKTOK* ━━━╮\n│ ⏳ *Descargando...*\n│ 🎬 *Solo video - Plan Gratis*\n╰━━━━━━━━━━━━━━╯` }, { quoted: m })

      let info = {}
      try {
        let json = await new Promise((res, rej) => {
          exec(`yt-dlp -j --no-playlist "${url}"`, { timeout: 30000 }, (err, stdout) => err ? rej(err) : res(stdout))
        })
        info = JSON.parse(json)
      } catch { info = {} }

      let base = `/data/data/com.termux/files/home/shadowBot/tmp_tiktok`
      let vfile = base + `.mp4`
      let afile = base + `.mp3`
      if (fs.existsSync(vfile)) fs.unlinkSync(vfile)
      if (fs.existsSync(afile)) fs.unlinkSync(afile)

      await new Promise((res, rej) => {
        exec(`yt-dlp -o "${vfile}" -f "best[ext=mp4]/best" --no-playlist "${url}"`, { timeout: 60000 }, (err, stdout, stderr) => err ? rej(new Error(stderr?.slice(-200))) : res())
      })
      if (!fs.existsSync(vfile)) return await sock.sendMessage(jid, { text: '❌ Video privado' }, { quoted: m })

      let author = info.uploader || 'Desconocido'
      let user = info.uploader_id || ''
      let title = (info.title || info.description || 'Sin título').replace(/\n/g, ' ').slice(0, 120)

      if (!isPremium) {
        let capGratis = `╭───────────────╮\n│  🎵 *TIKTOK* 🎵  │\n╰───────────────╯\n\n` +
        `╭── *📝 DESCRIPCIÓN* ──╮\n│\n│  “ ${title} ”\n│\n╰───────────────────╯\n\n` +
        `┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n` +
        `🎬 *Plan Gratis*\n` +
        `👑 *Querés Audio + Stats?*\n` +
        `📩 *Escribí .premium*\n` +
        `> *SHADOWBOT - By Error404*`
        await sock.sendMessage(jid, { video: fs.readFileSync(vfile), caption: capGratis }, { quoted: m })
        fs.unlinkSync(vfile)
        return
      }

      let likes = info.like_count || 0
      let comments = info.comment_count || 0
      let views = info.view_count || 0
      let reposts = info.repost_count || 0
      let dur = Math.floor(info.duration || 0)

      let capPrem = `╭───────────────╮\n│  🎵 *TIKTOK* 🎵  │\n│ *👑 PREMIUM* │\n╰───────────────╯\n\n` +
      `┌─ *👤 AUTOR* ─┐\n│ 🫧 ${author}\n│ 👾 @${user}\n└─────────────┘\n\n` +
      `┌─ *📊 ESTADÍSTICAS* ─┐\n│ ❤️  Likes: *${likes}*\n│ 💬  Comentarios: *${comments}*\n│ 🔁  Compartidos: *${reposts}*\n│ 👁️  Vistas: *${views}*\n│ ⏱️  Duración: *${dur}s*\n└──────────────────┘\n\n` +
      `╭── *📝 DESCRIPCIÓN* ──╮\n│\n│  “ ${title} ”\n│\n╰───────────────────╯\n\n` +
      `┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n` +
      `✨ *Sin marca de agua*\n` +
      `👑 *PREMIUM ACTIVO*\n` +
      `> *SHADOWBOT - By Error404*`

      await sock.sendMessage(jid, { video: fs.readFileSync(vfile), caption: capPrem }, { quoted: m })

      try {
        await sock.sendMessage(jid, { text: `🎶 *Extrayendo tu audio Premium...*` }, { quoted: m })
        await new Promise((res, rej) => {
          exec(`yt-dlp -o "${afile}" -x --audio-format mp3 --no-playlist "${url}"`, { timeout: 60000 }, (err) => err ? rej(err) : res())
        })
        if (fs.existsSync(afile)) {
          await sock.sendMessage(jid, { audio: fs.readFileSync(afile), mimetype: 'audio/mpeg', fileName: `${user} - ${author}.mp3` }, { quoted: m })
          fs.unlinkSync(afile)
        }
      } catch (e) { console.log('Audio fallo:', e.message) }
      fs.unlinkSync(vfile)
    } catch (e) {
      console.log('❌ ERROR TIKTOK:', e.message)
      await sock.sendMessage(ctx.jid || m?.key?.remoteJid, { text: `❌ Error: ${e.message.slice(0, 200)}` }, { quoted: m })
    }
  }
}
