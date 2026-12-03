import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default {
  command: 'delcode',
  category: 'OWNER',
  desc: 'Borra un plugin del bot',
  run: async (sock, m, { jid, args }) => {
    let OWNER = '5493765065759'
    let todo = JSON.stringify(m) || ''
    let esOwner = todo.includes(OWNER) || String(m.sender || '').includes(OWNER)
    if (!esOwner) {
      return sock.sendMessage(jid, {
        text: `╭─「 ⛔ 𝗔𝗖𝗖𝗘𝗦𝗢 𝗗𝗘𝗡𝗘𝗚𝗔𝗗𝗢 」─╮\n│\n│  ✦ Solo el dueño puede usar esto\n│  ✦ Owner: ${OWNER}\n│  ✦ Comando exclusivo de Shadow 2.0\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }

    let nombre = args[0]?.toLowerCase().replace(/[^a-z0-9_-]/g, '')

    if (!nombre) {
      return sock.sendMessage(jid, {
        text: `╭─「 🗑️ 𝗗𝗘𝗟𝗖𝗢𝗗𝗘 」─╮\n│\n│  ✦ Uso correcto:\n│  ➤ \`.delcode nombre\`\n│\n│  ✦ Ejemplo:\n│  ➤ \`.delcode saludo\`\n│\n│  ✦ Esto borra el archivo:\n│  ➤ \`plugins/saludo.js\`\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }

    // Protección para no quedarte sin comandos importantes
    let protegidos = ['addcode', 'delcode', 'setbanner', 'menu']
    if (protegidos.includes(nombre)) {
      return sock.sendMessage(jid, {
        text: `╭─「 🛡️ 𝗣𝗥𝗢𝗧𝗘𝗚𝗜𝗗𝗢 」─╮\n│\n│  ✦ No podés borrar \`${nombre}.js\`\n│  ✦ Es un comando importante\n│    de Shadow 2.0\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }

    try {
      let ruta = path.join(__dirname, `${nombre}.js`)
      if (!fs.existsSync(ruta)) {
        return sock.sendMessage(jid, {
          text: `╭─「 ⚠️ 𝗡𝗢 𝗘𝗫𝗜𝗦𝗧𝗘 」─╮\n│\n│  ✦ No existe \`${nombre}.js\`\n│  ✦ Revisá el nombre\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
        }, { quoted: m })
      }

      fs.unlinkSync(ruta)
      await sock.sendMessage(jid, {
        text: `╭─「 ✅ 𝗖𝗢́𝗗𝗜𝗚𝗢 𝗕𝗢𝗥𝗥𝗔𝗗𝗢 」─╮\n│\n│  ✦ Plugin: \`${nombre}.js\`\n│  ✦ Estado: 🗑️ Eliminado\n│\n│  ➤ Reiniciá el bot para aplicar\n│  ➤ \`.restart\`\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 𝗕𝗢𝗧 」─╯`
      }, { quoted: m })
    } catch (e) {
      console.log('DELCODE ERROR:', e)
      await sock.sendMessage(jid, {
        text: `╭─「 ❌ 𝗘𝗥𝗥𝗢𝗥 」─╮\n│\n│  ✦ No pude borrar el código\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }
  }
}
