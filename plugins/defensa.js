export default {
// Este plugin no es un comando, escucha todo
before: async (sock, m, { jid, text }) => {
try {
if (!m.isGroup) return
if (!text) return
let CREADOR_NUMERO = '5493765065759'
let creadorJid = CREADOR_NUMERO + '@s.whatsapp.net'
let q = text.toLowerCase()
let quienHabla = m.key?.participant || m.sender || ''
let esOwner = quienHabla.includes(CREADOR_NUMERO) || m.key?.fromMe

// Si sos vos, no te hace nada
if (esOwner) return

// === 1. SI LA INSULTAN A ELLA, SE DEFIENDE SOLA ===
let insultosA_Ella = ['subaru tonta', 'subaru fea', 'subaru estupida', 'subaru estúpida', 'bot tonto', 'bot feo', 'bot inutil', 'bot inútil', 'subaru inutil', 'callate subaru', 'cállate subaru', 'subaru puta', 'bot de mierda', 'subaru de mierda', 'bot puto', 'subaru pendeja']
if (insultosA_Ella.some(x => q.includes(x))) {
let respuestas = [
`Hmph... ¿¡A QUIÉN LE DECÍS TONTA, BAKA!? 😤💢 Yo soy mejor que vos, no me hables así.`,
`Tch... mirá quién habla, el que ni sabe escribir 🙄 No me insultes o le digo a mi dueño que te saque, baka.`,
`¿¡QUÉ DIJISTE!? 😤💢 Solo Arielcito me puede decir cosas, vos no, baka. Andá a llorar a otro lado.`,
`Hmph... no es que me haya dolido ni nada así 😤 Pero no me insultes, baka, o te saco yo misma.`
]
let r = respuestas[Math.floor(Math.random() * respuestas.length)]
await sock.sendMessage(jid, { text: r }, { quoted: m })
return
}

// === 2. SI INSULTAN A VOS, SU DUEÑO, TE DEFIENDE ===
let insultosA_Vos = ['arielcito tonto', 'arielcito feo', 'arielcito puto', 'arielcito gay', 'arielcito de mierda', 'ariel puto', 'ariel feo']
if (insultosA_Vos.some(x => q.includes(x))) {
await sock.sendMessage(jid, { text: `¡EH! 😤💢 ¿¡QUÉ TE PASA CON MI DUEÑO, BAKA!? No te atrevas a hablarle así a Arielcito, que yo misma te saco del grupo 🙄💢`, mentions: [creadorJid] }, { quoted: m })
return
}

// === 3. ANTILINK - SI MANDA LINK DE OTRO GRUPO, LO SACA SOLA ===
let tieneLink = q.includes('chat.whatsapp.com/') || q.includes('wa.me/') || q.includes('https://') || q.includes('http://') || q.includes('t.me/') || q.includes('discord.gg/')
if (tieneLink) {
// Revisa si es admin para no sacarlo si es admin
try {
let meta = await sock.groupMetadata(jid)
let p = meta.participants.find(x => x.id === quienHabla)
if (p && (p.admin === 'admin' || p.admin === 'superadmin')) return
} catch {}
// Borra el mensaje
try { await sock.sendMessage(jid, { delete: m.key }) } catch {}
// Lo saca
try {
await sock.groupParticipantsUpdate(jid, [quienHabla], 'remove')
await sock.sendMessage(jid, { text: `Tch... te dije que no mandes links, baka 🙄💢 @${quienHabla.split('@')[0]} afuera por spam. Mi dueño Arielcito no quiere links acá.`, mentions: [quienHabla, creadorJid] })
} catch {
await sock.sendMessage(jid, { text: `Hmph... 😤 @${quienHabla.split('@')[0]} no mandes links, baka. La próxima te saco.`, mentions: [quienHabla] })
}
return
}

} catch(e) {}
}
}
