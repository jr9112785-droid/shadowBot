import fs from 'fs'
import os from 'os'
export default {
command: 'menu',
category: 'General',
desc: 'Menu Shadow Neko Club 1 foto',
run: async (sock, m, { jid }) => {
try {
let sender = m.key?.participantPn || m.key?.participant || m.participant || jid
if (!String(sender).includes('@')) sender = String(sender) + '@s.whatsapp.net'
let tag = String(sender).split('@')[0]
let files = fs.readdirSync('./plugins').filter(f => f.endsWith('.js'))
let cats = {}
let totalCmd = 0
for (let f of files) {
try {
let mod = await import('../plugins/' + f + '?t=' + Date.now())
let p = mod.default || mod
if (!p || !p.command) continue
let cmd = Array.isArray(p.command) ? p.command[0] : p.command
if (cmd === 'menu') continue
totalCmd++
let cat = (p.category || 'General').toUpperCase()
if (!cats[cat]) cats[cat] = []
cats[cat].push('.' + cmd)
} catch {}
}
let small = (t) => t.toLowerCase().replace(/[a-z]/g, c => ({a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ғ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'s',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ'}[c] || c))
let up = process.uptime()
let h = Math.floor(up / 3600)
let mi = Math.floor((up % 3600) / 60)
let s = Math.floor(up % 60)
let ping = Math.abs(Date.now() - m.messageTimestamp * 1000)
let now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }))
let fecha = now.toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })
let hora = now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
let ram = (os.totalmem() / 1024 / 1024).toFixed(0)
let free = (os.freemem() / 1024 / 1024).toFixed(0)
let list = ''
for (let cat in cats) {
list += `\n✦ *${small(cat)}* ✦\n`
for (let c of cats[cat]) list += `│ ◦ ${small(c.replace('.',''))}\n`
list += `│\n`
}
let txt = `🌑 _ʜᴏʟᴀ @${tag} ᴍɪ ɴᴏᴍʙʀᴇ ᴇs sʜᴀᴅᴏᴡʙᴏᴛ ᴀᴄá ᴛᴇ ᴅᴇᴊᴏ ʟᴏs ᴄᴏᴍᴀɴᴅᴏs_ 🌑
╭──────────────────╮
│ 🎄 *s ʜ ᴀ ᴅ ᴏ ᴡ  ʙ ᴏ ᴛ* 🎄 │
│ ❄️ *ᴍ ᴇ ɴ ú  ɴ ᴀ ᴠ ɪ ᴅ ᴀ ᴅ* ❄️ │
╰──────────────────╯
╭─ *ɪ ɴ ғ ᴏ  ᴅ ᴇ ʟ  ʙ ᴏ ᴛ* ─╮
│ 👤 *ᴜsᴜᴀʀɪᴏ:* @${tag}
│ 🤖 *ʙᴏᴛ:* sʜᴀᴅᴏᴡʙᴏᴛ
│ 👑 *ᴄʀᴇᴀᴅᴏʀ:* sʜᴀᴅᴏᴡ
│ 💎 *ᴠᴇʀsɪóɴ:* ɴᴀᴠɪᴅᴀᴅ 2026
│ 📦 *ᴛᴏᴛᴀʟ:* ${totalCmd} ᴄᴏᴍᴀɴᴅᴏs
│ 📂 *ᴘʟᴜɢɪɴs:* ${files.length} ᴀʀᴄʜɪᴠᴏs
│ ⚡ *ᴘɪɴɢ:* ${ping}ᴍs
│ ⏳ *ᴜᴘᴛɪᴍᴇ:* ${h}ʜ : ${mi}ᴍ : ${s}s
│ 📅 *ғᴇᴄʜᴀ:* ${fecha}
│ 🕒 *ʜᴏʀᴀ:* ${hora}
│ 🧠 *ʀᴀᴍ:* ${free}ᴍʙ / ${ram}ᴍʙ
│ 🖥️ *ᴘʟᴀᴛᴀғᴏʀᴍᴀ:* ${os.platform()}
│ 🌐 *ᴍᴏᴅᴏ:* ᴘúʙʟɪᴄᴏ
│ 🔋 *ᴇsᴛᴀᴅᴏ:* ᴇɴ ʟíɴᴇᴀ
│ 🎄 *ᴛᴇᴍᴀ:* ɴᴀᴠɪᴅᴀᴅ
│ ⚡ *ᴘʀᴇғɪᴊᴏ:* .
╰──────────────────╯
──────────────────${list}──────────────────
> *sʜᴀᴅᴏᴡ • ɴᴀᴠɪᴅᴀᴅ 2026* 🎅`
await sock.sendMessage(jid, { image: fs.readFileSync('./shadow.jpg'), caption: txt, mentions: [sender] })
console.log('MENU 1 FOTO OK')
} catch(e) { console.log('❌ ERROR MENU:', e.message) }
}
}
