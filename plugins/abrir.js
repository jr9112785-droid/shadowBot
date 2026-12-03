export default {
  command: ['abrir', 'open'],
  category: 'ADMIN',
  desc: 'Abre el grupo (todos pueden hablar)',
  run: async (sock, m, { jid }) => {
    try {
      await sock.groupSettingUpdate(jid, 'not_announcement')
      await sock.sendMessage(jid, { text: `╭─「 🔓 GRUPO ABIERTO 」─\n\n✦ Estado: 🔓 Abierto\n✦ Modo: Todos pueden hablar\n\n➤ Para cerrar usá:\n➤ .cerrar\n\n╰─「 SHADOW 2.0 BOT 」─` }, { quoted: m })
    } catch (e) {
      await sock.sendMessage(jid, { text: `╭─「 ❌ ERROR 」─\n\n✦ No pude abrir el grupo\n\n╰─「 SHADOW 2.0 BOT 」─` }, { quoted: m })
    }
  }
}
