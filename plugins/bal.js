function formatYenes(n){ return Number(n||0).toLocaleString('de-DE') }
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
function getRango(total){
  if(total>=50000) return '🎅 Santa Millonario'
  if(total>=20000) return '🤴 Rey Mago'
  if(total>=10000) return '🧝 Elfo Rico'
  if(total>=5000) return '🦌 Reno Dorado'
  if(total>=1000) return '⛄ Muñeco de Nieve'
  return '🎁 Bebé Grinch'
}

export default {
  command: 'bal',
  category: 'Economia',
  desc: 'Ver tu balance en yenes',
  run: async (sock, m, { jid }) => {
    const who = m.key?.participant || m.key?.remoteJid || jid || ''
    const numero = String(who).split('@')[0] || 'usuario'
    const db = loadDB()
    if(!db[who]){ db[who]={money:1000,bank:0,lastDaily:'',streak:0}; saveDB(db) }
    const u = db[who]
    const total = u.money + u.bank
    const r = getRango(total)

    const texto = `╭━━━━━━━━━━━━━━╮
┃ 🎄 *NAVIDAD* 🎄 ┃
╰━━━━━━━━━━━━━━╯
👤 @${numero}

┏━💰━┓
┃ Mano: ${formatYenes(u.money)} yenes
┃ Banco: ${formatYenes(u.bank)} yenes
┃ Total: ${formatYenes(total)} yenes
┗━━━━━┛
⭐ Rango: ${r}
🎅 Santa te vigila...`

    await sock.sendMessage(jid, { text: texto, mentions: [who] }, { quoted: m })
  }
}
