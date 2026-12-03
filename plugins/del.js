export default {
  command: 'del',
  category: 'ADMIN',
  desc: 'Borra un mensaje sin avisar',
  run: async (sock, m, { jid }) => {
    try {
      // El mensaje que queres borrar es al que le respondiste
      let quoted = m.quoted
      let ctx = m.message?.extendedTextMessage?.contextInfo || m.message?.imageMessage?.contextInfo || m.message?.videoMessage?.contextInfo || {}

      let targetId = quoted?.key?.id || quoted?.id || ctx.stanzaId || null
      let targetJid = jid
      let targetFromMe = quoted?.key?.fromMe ?? ctx.participant ? false : false
      let targetParticipant = quoted?.key?.participant || quoted?.participant || ctx.participant || undefined

      // Si no respondiste a nada, borra tu propio comando .del
      if (!targetId) {
        await sock.sendMessage(jid, { delete: m.key })
        return
      }

      let keyToDelete = {
        remoteJid: targetJid,
        fromMe: targetFromMe,
        id: targetId,
        participant: targetParticipant
      }

      // Borra el mensaje citado
      await sock.sendMessage(jid, { delete: keyToDelete })

      // Borra tu comando .del tambien para que no quede rastro
      try { await sock.sendMessage(jid, { delete: m.key }) } catch {}
    } catch (e) {
      console.log('DEL ERROR:', e)
      // No manda cartel a proposito
    }
  }
}
