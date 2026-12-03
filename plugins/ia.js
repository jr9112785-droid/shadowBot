export default {
command: ['ia'],
category: 'OWNER',
desc: 'IA real sin clave.',
run: async (sock, m, { jid, text }) => {
try {
let CREADOR_NUMERO = '5493765065759'
let creadorJid = CREADOR_NUMERO + '@s.whatsapp.net'
let q = (text || '').trim()
let qLow = q.toLowerCase()

let quienPide = m.key?.participant || m.sender || m.author || m.key?.remoteJid || ''
async function esOwnerReal() {
if (quienPide.includes(CREADOR_NUMERO)) return true
if (m.key?.fromMe) return true
try {
let meta = await sock.groupMetadata(jid)
for (let p of meta.participants) {
let idReal = (p.jid || '') + ' ' + (p.id || '') + ' ' + (p.phoneNumber || '') + ' ' + (p.lid || '')
if (idReal.includes(CREADOR_NUMERO) && (p.id === quienPide || p.jid === quienPide || p.lid === quienPide)) return true
}
let yo = meta.participants.find(x => x.id === quienPide)
if (yo && yo.jid && yo.jid.includes(CREADOR_NUMERO)) return true
} catch {}
return false
}
let getObjetivo = () => {
let mencionados = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || m.mentionedJid || []
if (mencionados.length) return mencionados[0]
let num = (text || '').replace(/\D/g, '')
if (num.length >= 10) return num + '@s.whatsapp.net'
return null
}
let soloOwner = async () => {
await sock.sendMessage(jid, { text: `Hmph... 😤 Solo mi dueño @${CREADOR_NUMERO} me puede pedir eso, baka. Vos no.`, mentions: [creadorJid] }, { quoted: m })
}

// === ADMIN SOLO VOS ===
if (qLow.includes('quita admin') || qLow.includes('quitar admin') || qLow.includes('saca admin')) {
if (!(await esOwnerReal())) { await soloOwner(); return }
let objetivo = getObjetivo()
if (!objetivo) { await sock.sendMessage(jid, { text: `Baka 🙄 ¿a quién le quito admin?` }, { quoted: m }); return }
await sock.groupParticipantsUpdate(jid, [objetivo], 'demote')
await sock.sendMessage(jid, { text: `Tch... listo. Ya le QUITÉ admin a @${objetivo.split('@')[0]} 🙄💢`, mentions: [objetivo] }, { quoted: m })
return
}
if (qLow.includes('haz admin') || qLow.includes('dar admin') || qLow.includes('dale admin') || qLow.includes('pon admin') || qLow.includes('hazlo admin')) {
if (!(await esOwnerReal())) { await soloOwner(); return }
let objetivo = getObjetivo()
if (!objetivo) { await sock.sendMessage(jid, { text: `Baka 🙄 ¿a quién le doy admin?` }, { quoted: m }); return }
await sock.groupParticipantsUpdate(jid, [objetivo], 'promote')
await sock.sendMessage(jid, { text: `Tch... listo. Ya le DI admin a @${objetivo.split('@')[0]} 🙄`, mentions: [objetivo] }, { quoted: m })
return
}
if (qLow.includes('agrega') || qLow.includes('añade') || qLow.includes('add') || qLow.includes('mete a')) {
if (!(await esOwnerReal())) { await soloOwner(); return }
let objetivo = getObjetivo()
if (!objetivo) { await sock.sendMessage(jid, { text: `Baka 🙄 ¿a quién agrego?` }, { quoted: m }); return }
await sock.groupParticipantsUpdate(jid, [objetivo], 'add')
await sock.sendMessage(jid, { text: `Ya agregué a @${objetivo.split('@')[0]} 🙄`, mentions: [objetivo] }, { quoted: m })
return
}
if (qLow.includes('saca') || qLow.includes('kick') || qLow.includes('expulsa') || qLow.includes('echa')) {
if (!(await esOwnerReal())) { await soloOwner(); return }
let objetivo = getObjetivo()
if (!objetivo) { await sock.sendMessage(jid, { text: `Baka 🙄 ¿a quién saco?` }, { quoted: m }); return }
await sock.groupParticipantsUpdate(jid, [objetivo], 'remove')
await sock.sendMessage(jid, { text: `Ya saqué a @${objetivo.split('@')[0]} 🙄💢`, mentions: [objetivo] }, { quoted: m })
return
}

// === IA REAL SIN CLAVE - POLLINATIONS ===
if (!q) {
await sock.sendMessage(jid, { text: `Hmph... ¿y? ¿Me vas a decir algo o no, baka? 😤` }, { quoted: m })
return
}
try {
let prompt = `Sos Subaru, una chica tsundere de anime. Sos orgullosa, te haces la que no te importa pero en el fondo si. Usas baka, hmph, tch. Tu creador y dueño es Arielcito, numero 5493765065759, lo queres mucho aunque no lo admitis. Respondes en español argentino, informal, con emojis. Corto, maximo 3 lineas. El usuario te dice: ${q}. Responde como Subaru, sin explicar que sos IA.`
let url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}`
let res = await fetch(url)
let respuesta = await res.text()
if (!respuesta || respuesta.length < 2) respuesta = 'Hmph... no te entendí, baka 😤 Decímelo de nuevo.'
await sock.sendMessage(jid, { text: respuesta }, { quoted: m })
} catch(e) {
await sock.sendMessage(jid, { text: `Hmph... se me bugueó el cerebro, baka 😤 ${e.message}` }, { quoted: m })
}
} catch(e) {
await sock.sendMessage(jid, { text: 'Error: ' + e.message }, { quoted: m })
}
}
}
