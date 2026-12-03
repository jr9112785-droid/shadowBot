import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default {
  command: 'addcode',
  category: 'OWNER',
  desc: 'Agrega un plugin nuevo al bot',
  run: async (sock, m, { jid, args }) => {
    let OWNER = '5493765065759'
    let sender = String(m.sender || '') + JSON.stringify(m.key || '')
    let esOwner = sender.includes(OWNER)
    if (!esOwner) {
      return sock.sendMessage(jid, {
        text: `╭─「 ⛔ 𝗔𝗖𝗖𝗘𝗦𝗢 𝗗𝗘𝗡𝗘𝗚𝗔𝗗𝗢 」─╮\n│\n│  ✦ Solo el dueño puede usar esto\n│  ✦ Owner: ${OWNER}\n│  ✦ Comando exclusivo de Shadow 2.0\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }

    let nombre = args[0]?.toLowerCase().replace(/[^a-z0-9_-]/g, '')
    let codigo = m.quoted?.text || m.quoted?.caption || args.slice(1).join(' ') || ''

    if (!nombre) {
      return sock.sendMessage(jid, {
        text: `╭─「 💻 𝗔𝗗𝗗𝗖𝗢𝗗𝗘 」─╮\n│\n│  ✦ Uso correcto:\n│  ➤ Respondé a un código con:\n│  \`.addcode nombre\`\n│\n│  ✦ Ejemplo:\n│  \`.addcode saludo\`\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }

    if (!codigo || codigo.length < 10) {
      return sock.sendMessage(jid, {
        text: `╭─「 ⚠️ 𝗙𝗔𝗟𝗧𝗔 𝗘𝗟 𝗖𝗢́𝗗𝗜𝗚𝗢 」─╮\n│\n│  ✦ Respondé a un mensaje que\n│    tenga el código\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }

    try {
      let ruta = path.join(__dirname, `${nombre}.js`)
      let existe = fs.existsSync(ruta)
      fs.writeFileSync(ruta, codigo)
      await sock.sendMessage(jid, {
        text: `╭─「 ✅ 𝗖𝗢́𝗗𝗜𝗚𝗢 𝗚𝗨𝗔𝗥𝗗𝗔𝗗𝗢 」─╮\n│\n│  ✦ Plugin: \`${nombre}.js\`\n│  ✦ Estado: ${existe ? '♻️ Actualizado' : '✨ Nuevo'}\n│  ✦ Tamaño: ${codigo.length} caracteres\n│  ✦ Líneas: ${codigo.split('\n').length}\n│\n│  ➤ Reiniciá el bot para activarlo\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 𝗕𝗢𝗧 」─╯`
      }, { quoted: m })
    } catch (e) {
      console.log('ADDCODE ERROR:', e)
      await sock.sendMessage(jid, {
        text: `╭─「 ❌ 𝗘𝗥𝗥𝗢𝗥 」─╮\n│\n│  ✦ No pude guardar el código\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }
  }
}
