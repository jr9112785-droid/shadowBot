export default {
command: 'autoadmin',
category: 'OWNER',
description: 'Te da admin solo si sos el owner',
owner: true,
run: async (sock, m, { jid }) => {
try {
let sender = m.sender || m.key?.participant || m.key?.remoteJid || ''
let numero = sender.split('@')[0].split(':')[0]
let OWNER = '5493765065759'

if (!jid.endsWith('@g.us')) return sock.sendMessage(jid, { text: '❌ Este comando solo funciona en grupos.' }, { quoted: m })

if (numero !== OWNER) {
await sock.sendMessage(jid, { text: '╭─「 👑 AUTOADMIN 」\n│\n│ ❌ Este comando solo lo puede usar mi creador.\n│ Vos no sos Arielcito.\n│\n╰─「 🌑 Shadow 」' }, { quoted: m })
return
}

let meta = await sock.groupMetadata(jid)
let yo = meta.participants.find(p => p.id === sender)

if (yo && (yo.admin === 'admin' || yo.admin === 'superadmin')) {
await sock.sendMessage(jid, { text: '╭─「 👑 AUTOADMIN 」\n│\n│ 👑 Ya sos admin, ' + '@' + numero + '.\n│\n╰─「 🌑 Shadow 」', mentions: [sender] }, { quoted: m })
return
}

try {
await sock.groupParticipantsUpdate(jid, [sender], 'promote')
await sock.sendMessage(jid, { text: '╭─「 👑 AUTOADMIN 」\n│\n│ 👑 Listo, ' + '@' + numero + '.\n│ Ahora sos admin de Shadow Garden, mi creador.\n│\n╰─「 🌑 Yo soy Shadow 」', mentions: [sender] }, { quoted: m })
} catch (e) {
console.log('Error autoadmin:', e.message)
await sock.sendMessage(jid, { text: '╭─「 👑 AUTOADMIN 」\n│\n│ ❌ No pude darte admin.\n│ Asegurate que yo sea admin del grupo y volvé a intentar.\n│\n╰─「 🌑 Shadow 」' }, { quoted: m })
}

} catch (e) {
console.log(e)
await sock.sendMessage(jid, { text: '❌ Error, intentá de nuevo.' }, { quoted: m })
}
}
}
