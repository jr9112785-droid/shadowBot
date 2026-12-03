export default {
command: 'ping',
category: 'General',
desc: 'Ping Shadow',
run: async (sock, m, { jid }) => {
try {
let sender = m.key?.participantPn || m.key?.participant || m.participant || jid
if (!String(sender).includes('@')) sender = String(sender) + '@s.whatsapp.net'
let tag = String(sender).split('@')[0]
let up = process.uptime()
let h = Math.floor(up / 3600)
let mi = Math.floor((up % 3600) / 60)
let s = Math.floor(up % 60)
let ping = Math.abs(Date.now() - m.messageTimestamp * 1000)
let txt = `🌑 *s ʜ ᴀ ᴅ ᴏ ᴡ  ʙ ᴏ ᴛ* 🌑
──────────────────

🎄 *ᴘ ᴏ ɴ ɢ* 🎄
👤 *ᴜsᴜᴀʀɪᴏ:* @${tag}
⚡ *ʟᴀᴛᴇɴᴄɪᴀ:* ${ping}ᴍs
⏳ *ᴜᴘᴛɪᴍᴇ:* ${h}ʜ : ${mi}ᴍ : ${s}s
❄️ *ᴇsᴛᴀᴅᴏ:* ᴇɴ ʟíɴᴇᴀ

──────────────────
> *sʜᴀᴅᴏᴡ • ɴᴀᴠɪᴅᴀᴅ 2026*`
await sock.sendMessage(jid, { text: txt, mentions: [sender] }, { quoted: m })
} catch(e) { console.log('❌ ERROR:', e.message) }
}
}
