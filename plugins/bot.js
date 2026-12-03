import fs from 'fs'
const FILE = './bot-off.json'
function leer() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')) } catch { return [] }
}
function guardar(l) { fs.writeFileSync(FILE, JSON.stringify(l)) }
export default {
  command: ['bot', 'boton', 'botoff'],
  run: async (sock, m, { args, jid, text }) => {
    const cmd = text.slice(1).split(' ')[0].toLowerCase()
    let accion = ''
    if (cmd === 'boton') accion = 'on'
    if (cmd === 'botoff') accion = 'off'
    if (cmd === 'bot') accion = (args[0] || '').toLowerCase()
    let apagados = leer()
    if (accion === 'off') {
      if (!apagados.includes(jid)) { apagados.push(jid); guardar(apagados) }
      await sock.sendMessage(jid, { text: `╭─「 🤖 BOT 」─╮\n│\n│ ✦ Estado: Apagado\n│ ✦ Alcance: Solo en este grupo\n│ ✦ En los otros sigo prendido\n│\n│ ✦ Para prender: *.bot on*\n│\n╰─────────────────╯` })
      return
    }
    if (accion === 'on') {
      apagados = apagados.filter(x => x !== jid); guardar(apagados)
      await sock.sendMessage(jid, { text: `╭─「 🤖 BOT 」─╮\n│\n│ ✦ Estado: Prendido\n│ ✦ Alcance: Solo en este grupo\n│ ✦ Ya estoy de vuelta bro\n│\n│ ✦ Probá con *.menu*\n│\n╰─────────────────╯` })
      return
    }
    await sock.sendMessage(jid, { text: `╭─「 🤖 BOT 」─╮\n│\n│ ✦ Usá así:\n│\n│ ✦ *.bot on* = prender acá\n│ ✦ *.bot off* = apagar solo acá\n│\n╰─────────────────╯` })
  }
}
