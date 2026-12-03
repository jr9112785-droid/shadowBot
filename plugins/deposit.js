import fs from 'fs'
function formatYenes(n){ return Number(n||0).toLocaleString('de-DE') }
function getEcoPath(){
  try{
    if(fs.existsSync('./plugins/bal.js')){
      const txt = fs.readFileSync('./plugins/bal.js','utf-8')
      const m = txt.match(/database\/[^'"`]+\\.json/)
      if(m) return './'+m[0]
    }
  }catch{}
  return './database/economia.json'
}
function loadEco(){
  const p = getEcoPath()
  try{ if(fs.existsSync(p)) return { path:p, data: JSON.parse(fs.readFileSync(p,'utf-8')) } }catch{}
  return { path:p, data:{} }
}
function saveEco(path,data){ fs.writeFileSync(path, JSON.stringify(data,null,2)) }
function getMano(u){ return u.mano ?? u.yenes ?? u.coins ?? u.money ?? u.dinero ?? u.cash ?? 0 }
function getBanco(u){ return u.banco ?? u.bank ?? u.billetera_banco ?? 0 }
function setMano(u,v){ if(u.mano!==undefined) u.mano=v; else if(u.yenes!==undefined) u.yenes=v; else if(u.coins!==undefined) u.coins=v; else if(u.money!==undefined) u.money=v; else if(u.dinero!==undefined) u.dinero=v; else if(u.cash!==undefined) u.cash=v; else u.mano=v }
function setBanco(u,v){ if(u.banco!==undefined) u.banco=v; else if(u.bank!==undefined) u.bank=v; else u.banco=v }

export default {
  command: 'deposit',
  category: 'Economia',
  desc: 'Depositar yenes en el banco',
  run: async (sock, m, { jid, args, text }) => {
    const who = m.key?.participant || m.key?.remoteJid || jid || ''
    const nombre = m.pushName || 'usuario'
    const { path, data } = loadEco()
    if(!data[who]) data[who] = { mano: 0, banco: 0 }
    const u = data[who]
    let mano = Number(getMano(u)) || 0
    let banco = Number(getBanco(u)) || 0

    let input = (text || args?.join(' ') || '').trim().toLowerCase()
    // si text viene con el comando, limpiarlo
    input = input.replace(/^[.!/#]d(ef|eposit|ep)?\s*/i,'').trim()
    // tambien sacar el primer arg si es el comando
    if(!input && args?.length) input = args.join(' ').trim().toLowerCase()

    if(!input || input === 'all' || input === 'todo'){
      if(input === 'all' || input === 'todo'){
        if(mano <= 0){
          await sock.sendMessage(jid, { text: `╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 No tenés nada para depositar, ${nombre}.\n💴 Mano: ${formatYenes(mano)} yenes` }, { quoted: m })
          return
        }
        const cant = mano
        setBanco(u, banco + cant)
        setMano(u, 0)
        saveEco(path, data)
        await sock.sendMessage(jid, { text: `╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n👤 ${nombre}\n\n✅ Depositaste todo!\n💴 +${formatYenes(cant)} yenes al banco\n\n🏦 Banco: ${formatYenes(Number(getBanco(u)))} yenes\n💰 Mano: 0 yenes\n🎅 ¡Feliz Navidad!` }, { quoted: m })
        return
      }
      await sock.sendMessage(jid, { text: `╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 Debes depositar una cantidad válida.\n> Ejemplo 1 » *#d 25000*\n> Ejemplo 2 » *#d all*` }, { quoted: m })
      return
    }

    const limpio = input.replace(/\./g,'').replace(/,/g,'').replace(/k$/i,'000')
    const cant = parseInt(limpio, 10)
    if(isNaN(cant) || cant <= 0){
      await sock.sendMessage(jid, { text: `╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 Debes depositar una cantidad válida.\n> Ejemplo 1 » *#d 25000*\n> Ejemplo 2 » *#d all*` }, { quoted: m })
      return
    }
    if(cant > mano){
      await sock.sendMessage(jid, { text: `╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 No tenés tantos yenes, ${nombre}.\n💴 Mano: ${formatYenes(mano)} yenes\n🏦 Querías depositar: ${formatYenes(cant)} yenes` }, { quoted: m })
      return
    }
    setBanco(u, banco + cant)
    setMano(u, mano - cant)
    saveEco(path, data)
    await sock.sendMessage(jid, { text: `╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n👤 ${nombre}\n\n✅ Depositaste ${formatYenes(cant)} yenes\n\n🏦 Banco: ${formatYenes(Number(getBanco(u)))} yenes\n💰 Mano: ${formatYenes(Number(getMano(u)))} yenes\n🎅 ¡Feliz Navidad!` }, { quoted: m })
  }
}
