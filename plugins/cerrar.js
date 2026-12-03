export default {
  command: ['cerrar', 'close'],
  category: 'ADMIN',
  desc: 'Cierra el grupo (solo admins)',
  run: async (sock, m, { jid }) => {
    try {
      await sock.groupSettingUpdate(jid, 'announcement')
      await sock.sendMessage(jid, { text: `╭─「 🔒 GRUPO CERRADO 」─\n\n✦ Estado: 🔒 Cerrado\n✦ Modo: Solo admins pueden hablar\n\n➤ Para abrir usá:\n➤ .abrir\n\n╰─「 SHADOW 2.0 BOT 」─` }, { quoted: m })
    } catch (e) {
      await sock.sendMessage(jid, { text: `╭─「 ❌ ERROR 」─\n\n✦ No pude cerrar el grupo\n\n╰─「 SHADOW 2.0 BOT 」─` }, { quoted: m })
    }
  }
}
