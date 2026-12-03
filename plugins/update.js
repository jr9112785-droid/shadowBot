import { exec } from 'child_process'
import util from 'util'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
const execAsync = util.promisify(exec)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const pluginsDir = path.join(__dirname, '..', 'plugins')

function listar() {
  try {
    return fs.readdirSync(pluginsDir).filter(f => f.endsWith('.js')).sort()
  } catch { return [] }
}

export default {
  command: 'update',
  category: 'OWNER',
  desc: 'Actualiza el bot y muestra que cambio',
  run: async (sock, m, { jid }) => {
    let OWNER = '5493765065759'
    let todo = JSON.stringify(m) || ''
    let esOwner = todo.includes(OWNER) || String(m.sender || '').includes(OWNER)
    if (!esOwner) {
      return sock.sendMessage(jid, {
        text: `╭─「 ⛔ 𝗔𝗖𝗖𝗘𝗦𝗢 𝗗𝗘𝗡𝗘𝗚𝗔𝗗𝗢 」─╮\n│\n│  ✦ Solo el dueño puede actualizar\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }

    let antes = listar()

    await sock.sendMessage(jid, {
      text: `╭─「 🔄 𝗨𝗣𝗗𝗔𝗧𝗘 」─╮\n│\n│  ✦ Buscando actualizaciones...\n│  ✦ Comparando comandos...\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
    }, { quoted: m })

    try {
      let pull = await execAsync('git pull', { cwd: process.cwd(), timeout: 60000 }).catch(e => ({ stdout: '', stderr: e.message }))
      let pullOut = (pull.stdout || '') + (pull.stderr || '')

      if (pullOut.includes('not a git repository')) {
        return sock.sendMessage(jid, {
          text: `╭─「 ❌ 𝗦𝗜𝗡 𝗚𝗜𝗧 」─╮\n│\n│  ✦ Esta carpeta no es un repo git\n│  ✦ No puedo comparar comandos\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
        }, { quoted: m })
      }

      await execAsync('npm install --omit=dev', { cwd: process.cwd(), timeout: 120000 }).catch(() => {})

      let despues = listar()
      let agregados = despues.filter(f => !antes.includes(f)).map(f => f.replace('.js',''))
      let borrados = antes.filter(f => !despues.includes(f)).map(f => f.replace('.js',''))

      // Modificados = archivos que git dice que cambiaron en este pull
      let diff = await execAsync('git diff --name-only HEAD@{1} HEAD', { cwd: process.cwd() }).catch(() => ({ stdout: '' }))
      let modificados = (diff.stdout || '').split('\n')
        .filter(f => f.includes('plugins/') && f.endsWith('.js') && !agregados.includes(f.replace('plugins/','').replace('.js','')) && !borrados.includes(f.replace('plugins/','').replace('.js','')))
        .map(f => f.replace('plugins/','').replace('.js',''))

      let yaActualizado = pullOut.includes('Already up to date')

      let textoAgg = agregados.length ? agregados.map(n => `│  ➕ \`.${n}\``).join('\n') : '│  ➕ Ninguno'
      let textoDel = borrados.length ? borrados.map(n => `│  🗑️ \`.${n}\``).join('\n') : '│  🗑️ Ninguno'
      let textoMod = modificados.length ? modificados.map(n => `│  ♻️ \`.${n}\``).join('\n') : '│  ♻️ Ninguno'

      await sock.sendMessage(jid, {
        text: `╭─「 ${yaActualizado ? '✅ 𝗦𝗜𝗡 𝗖𝗔𝗠𝗕𝗜𝗢𝗦' : '✅ 𝗔𝗖𝗧𝗨𝗔𝗟𝗜𝗭𝗔𝗗𝗢'} 」─╮\n│\n│  ✦ 𝗖𝗢𝗠𝗔𝗡𝗗𝗢𝗦 𝗔𝗚𝗥𝗘𝗚𝗔𝗗𝗢𝗦:\n${textoAgg}\n│\n│  ✦ 𝗖𝗢𝗠𝗔𝗡𝗗𝗢𝗦 𝗕𝗢𝗥𝗥𝗔𝗗𝗢𝗦:\n${textoDel}\n│\n│  ✦ 𝗖𝗢𝗠𝗔𝗡𝗗𝗢𝗦 𝗠𝗢𝗗𝗜𝗙𝗜𝗖𝗔𝗗𝗢𝗦:\n${textoMod}\n│\n│  ✦ Total ahora: ${despues.length} plugins\n│  ➤ Reiniciando en 2 seg...\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 𝗕𝗢𝗧 」─╯`
      }, { quoted: m })

      setTimeout(() => process.exit(0), 2000)
    } catch (e) {
      console.log('UPDATE ERROR:', e)
      await sock.sendMessage(jid, {
        text: `╭─「 ❌ 𝗘𝗥𝗥𝗢𝗥 𝗨𝗣𝗗𝗔𝗧𝗘 」─╮\n│\n│  ✦ ${String(e.message || e).slice(0, 120)}\n│\n╰─「 𝗦𝗛𝗔𝗗𝗢𝗪 𝟮.𝟬 」─╯`
      }, { quoted: m })
    }
  }
}
