import fs from 'fs'
const DB_PATH = './database/afk.json'
function loadDB() {
  try {
    if (!fs.existsSync('./database')) fs.mkdirSync('./database', { recursive: true })
    if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify({}))
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
  } catch { return {} }
}
function saveDB(d){ fs.writeFileSync(DB_PATH, JSON.stringify(d, null, 2)) }
export default {
  command: 'afk',
  category: 'Economia',
  desc: 'Ponerte en modo AFK',
  run: async (sock, m, { jid, args, text }) => {
    const who = m.key?.participant || m.key?.remoteJid || jid || ''
    const nombre = m.pushName || 'usuario'
    const db = loadDB()
    let motivo = (text || '').replace(/^[.!/#]afk\s*/i, '').trim()
    if (!motivo && args && args.length) motivo = args.join(' ').replace(/^[.!/#]afk\s*/i, '').trim()
    if(!motivo) motivo = 'Sin motivo, ando ausente'
    db[who] = { motivo, time: Date.now(), nombre, lastNotify: 0 }
    saveDB(db)
    const texto = `╭━━━━━━━━━━━━━━╮\n┃ 🎄 *AFK* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n👤 ${nombre}\n\n😴 Te fuiste a AFK\n\n📝 Motivo: ${motivo}\n⏰ Desde: ahora\n\n💤 Cuando hables de nuevo, se quita solo.`
    await sock.sendMessage(jid, { text: texto, mentions: [who] }, { quoted: m })
  }
}
