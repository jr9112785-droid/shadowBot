export default {
command: ['canal', 'linkcanal', 'link', 'channel'],
category: 'OWNER',
desc: 'Link del canal solo owner.',
run: async (sock, m, { jid }) => {
try {
let CREADOR_NUMERO = '5493765065759'
let creadorJid = CREADOR_NUMERO + '@s.whatsapp.net'

// Juntamos TODOS los posibles IDs que manda WhatsApp
let ids = [
m.sender,
m.key?.participant,
m.key?.participantPn,
m.key?.senderPn,
m.key?.remoteJid,
m.author,
m.participant,
m.key?.participantAlt
].filter(Boolean)

console.log('DEBUG CANAL - quien pide:', ids, 'pushName:', m.pushName)

let esOwner = false
// 1. Si alguno tiene tu número
if (ids.some(id => String(id).includes(CREADOR_NUMERO))) esOwner = true
// 2. Si el mensaje es del mismo celu del bot
if (m.key?.fromMe) esOwner = true
// 3. Fallback por nombre, porque vos sos Arielcito
if (m.pushName && m.pushName.toLowerCase().includes('ariel')) esOwner = true

if (!esOwner) {
await sock.sendMessage(jid, { text: `Hmph... 😤 Solo mi dueño @${CREADOR_NUMERO} puede pedir el canal, baka. Vos no.`, mentions: [creadorJid] }, { quoted: m })
return
}

let link = 'https://whatsapp.com/channel/0029Vb9SFvsCxoAqxg2i6H0l'
await sock.sendMessage(jid, { text: `Hmph... acá tenés el canal, mi dueño 🙄👇\n\n✨ *CANAL DE ARIELCITO* ✨\n${link}\n\nSeguilo o te saco 😤💢` }, { quoted: m })
} catch(e) {
await sock.sendMessage(jid, { text: 'Error: ' + e.message }, { quoted: m })
}
}
}
