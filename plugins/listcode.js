import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default {
  command: 'listcode',
  category: 'OWNER',
  desc: 'Lista todos los plugins del bot',
  run: async (sock, m, { jid }) => {
    let OWNER = '5493765065759'
    let todo = JSON.stringify(m) || ''
    let esOwner = todo.includes(OWNER) || String(m.sender || '').includes(OWNER)
    if (!esOwner) {
      return sock.sendMessage(jid, {
        text: `╭─「 ⛔ 𝗔𝗖𝗖𝗘𝗦𝗢 𝗗𝗘𝗡𝗘𝗚𝗔𝗗𝗢 」─╮\n│\n│  ✦ Solo el dueño puede usar esto\n│  ✦ Owner: ${OWNER}\n│  ✦ Comando exclusivo de Shadow 2.0\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }

    try {
      let archivos = fs.readdirSync(__dirname).filter(f => f.endsWith('.js')).sort()
      if (!archivos.length) {
        return sock.sendMessage(jid, {
          text: `╭─「 📂 𝗟𝗜𝗦𝗧𝗖𝗢𝗗𝗘 」─╮\n│\n│  ✦ No hay plugins todavía\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
        }, { quoted: m })
      }

      let lista = archivos.map((f, i) => {
        let stats = fs.statSync(path.join(__dirname, f))
        let kb = (stats.size / 1024).toFixed(1)
        let nombre = f.replace('.js', '')
        let icono = ['addcode','delcode','listcode','setbanner','menu'].includes(nombre) ? '🛡️' : '📄'
        return `│  ${String(i + 1).padStart(2, '0')}. ${icono} \`${nombre}\` - ${kb} KB`
      }).join('\n')

      await sock.sendMessage(jid, {
        text: `╭─「 📂 𝗟𝗜𝗦𝗧𝗖𝗢𝗗𝗘 」─╮\n│\n│  ✦ Total: ${archivos.length} plugins\n│\n${lista}\n│\n│  ➤ Para ver un código: revisá en la carpeta\n│  ➤ Para borrar: \`.delcode nombre\`\n│  ➤ Para agregar: \`.addcode nombre\`\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 𝗕𝗢𝗧 」─╯`
      }, { quoted: m })
    } catch (e) {
      console.log('LISTCODE ERROR:', e)
      await sock.sendMessage(jid, {
        text: `╭─「 ❌ 𝗘𝗥𝗥𝗢𝗥 」─╮\n│\n│  ✦ No pude listar los códigos\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }
  }
}
