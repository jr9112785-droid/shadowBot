import fs from 'fs'
const DB_PATH = './database/economia.json'
function loadDB() {
  try {
    if (!fs.existsSync('./database')) fs.mkdirSync('./database', { recursive: true })
    if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify({}))
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
  } catch { return {} }
}
function saveDB(d){ fs.writeFileSync(DB_PATH, JSON.stringify(d, null, 2)) }

export default {
  command: 'daily',
  category: 'Economia',
  desc: 'Reclama tus yenes diarios',
  run: async (sock, m, { jid }) => {
    const who = m.key?.participant || m.key?.remoteJid || jid || ''
    const numero = String(who).split('@')[0] || 'usuario'
    const db = loadDB()
    if(!db[who]){ db[who]={money:1000,bank:0,lastDaily:'',streak:0}; saveDB(db) }
    const u = db[who]

    const hoy = new Date()
    const hoyStr = hoy.toISOString().slice(0,10)

    if(u.lastDaily === hoyStr){
      const textoYa = `╭━━━━━━━━━━━━━━╮
┃ 🎄 *DAILY* 🎄 ┃
╰━━━━━━━━━━━━━━╯
👤 @${numero}

❌ Ya reclamaste tu daily de hoy!
⏰ Vuelve mañana para seguir tu racha.

🔥 Racha actual: ${u.streak} día(s)
💴 Yen en mano: ${u.money} yenes
🏦 Banco: ${u.bank} yenes`

      return await sock.sendMessage(jid, { text: textoYa, mentions: [who] }, { quoted: m })
    }

    const ayer = new Date(hoy)
    ayer.setDate(hoy.getDate() - 1)
    const ayerStr = ayer.toISOString().slice(0,10)

    if(u.lastDaily === ayerStr){
      u.streak = (u.streak || 0) + 1
    } else {
      u.streak = 1
    }

    const premio = u.streak * 10000
    u.money += premio
    u.lastDaily = hoyStr
    saveDB(db)

    const texto = `╭━━━━━━━━━━━━━━╮
┃ 🎄 *DAILY* 🎄 ┃
╰━━━━━━━━━━━━━━╯
👤 @${numero}

✅ ¡Reclamaste tu daily!

📅 Día: ${u.streak}
🎁 Premio: ${premio} yenes
🔥 Racha: ${u.streak} día(s)

┏━💰━┓
┃ Mano: ${u.money} yenes
┃ Banco: ${u.bank} yenes
┃ Total: ${u.money + u.bank} yenes
┗━━━━━┛

🎅 Mañana te toca: ${(u.streak + 1) * 10000} yenes
¡No rompas la racha!`

    await sock.sendMessage(jid, { text: texto, mentions: [who] }, { quoted: m })
  }
}
