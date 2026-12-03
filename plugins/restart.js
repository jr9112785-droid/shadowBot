export default {
  command: 'restart',
  category: 'OWNER',
  desc: 'Reinicia el bot',
  run: async (sock, m, { jid, args }) => {
    let OWNER = '5493765065759'
    let todo = JSON.stringify(m) || ''
    let esOwner = todo.includes(OWNER) || String(m.sender || '').includes(OWNER)
    if (!esOwner) {
      return sock.sendMessage(jid, {
        text: `┌───⭓ *ACCESO DENEGADO* ───⭓\n\n✦ Solo el dueño puede usar esto\n✦ Owner: ${OWNER}\n✦ Comando exclusivo de Shadow 2.0\n\n└───⭓ *SHADOW 2.0* ───⭓`
      }, { quoted: m })
    }

    await sock.sendMessage(jid, {
      text: `┌───⭓ *REINICIANDO* ───⭓\n\n✦ Reiniciando el bot...\n✦ Vuelvo en 3 segundos.\n\n└───⭓ *SHADOW 2.0 BOT* ───⭓`
    }, { quoted: m })

    setTimeout(() => {
      process.exit(0)
    }, 1000)
  },
}
