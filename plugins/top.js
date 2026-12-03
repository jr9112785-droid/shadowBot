import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dbPath = path.join(__dirname, 'top.json')

function getDB() { try { return JSON.parse(fs.readFileSync(dbPath)) } catch { return {} } }
function saveDB(db) { try { fs.writeFileSync(dbPath, JSON.stringify(db)) } catch {} }
function barra(num, max) {
  let total = 8
  let lleno = Math.round((num / max) * total) || 1
  return '█'.repeat(lleno) + '░'.repeat(total - lleno)
}
function mostrar(titulo, emojiTop, datos, sock, m) {
  let ordenados = Object.entries(datos).sort((a,b) => b[1] - a[1]).slice(0, 10)
  if (!ordenados.length) return sock.sendMessage(m.chat, { text: '╭─「 ✦ SIN DATOS ✦ 」\n│ Todavía nadie usó comandos...\n╰──────────────' }, { quoted: m })
  let max = ordenados[0][1]
  let texto = `╭─「 ${emojiTop} *${titulo}* ${emojiTop} 」\n│\n`
  let medallas = ['👑','🥈','🥉','✦','✦','✦','✦','✦','✦','✦']
  ordenados.forEach(([jid, num], i) => {
    texto += `│ ${medallas[i]} *#${i+1}* @${jid.split('@')[0]}\n│    ┣ ${barra(num, max)} ${num}\n│    ┗ 💬 ${num}\n│\n`
  })
  texto += `╰──────────────`
  return sock.sendMessage(m.chat, { text: texto, mentions: ordenados.map(([jid]) => jid) }, { quoted: m })
}

async function handler(m, { sock, command }) {
  if (!m.chat) m.chat = m.key?.remoteJid || m.from
  if (!m.reply) m.reply = (t) => sock.sendMessage(m.chat, { text: t }, { quoted: m })
  let db = getDB()
  if (!db[m.chat]) db[m.chat] = { mensajes:{}, stickers:{}, audios:{}, fotos:{} }
  let c = db[m.chat]
  c.mensajes[m.sender] = (c.mensajes[m.sender]||0) + 1
  saveDB(db)
  if (command === 'top' || command === 'topchat') return mostrar('TOP ACTIVOS', '👑', c.mensajes, sock, m)
  if (command === 'topstickers' || command === 'topsticker') return mostrar('TOP STICKERS', '🎭', c.stickers, sock, m)
  if (command === 'topaudios' || command === 'topaudio') return mostrar('TOP AUDIOS', '🎤', c.audios, sock, m)
  if (command === 'topfotos' || command === 'topfoto') return mostrar('TOP FOTOS', '📸', c.fotos, sock, m)
  if (command === 'mytop' || command === 'mitop') {
    let ordenados = Object.entries(c.mensajes).sort((a,b) => b[1] - a[1])
    let puesto = ordenados.findIndex(([jid]) => jid === m.sender) + 1
    return m.reply(`╭─「 👑 *TU PUESTO* 👑 」\n│  🏅 Puesto: *#${puesto}*\n│  💬 Comandos usados: *${c.mensajes[m.sender]||0}*\n╰──────────────`)
  }
}
handler.command = ['top','topchat','topstickers','topsticker','topaudios','topaudio','topfotos','topfoto','mytop','mitop']
handler.help = ['top']
export default handler
