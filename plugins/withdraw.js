import fs from 'fs'
function formatYenes(n){ return Number(n||0).toLocaleString('de-DE') }
function getEcoPath(){ try{ if(fs.existsSync('./plugins/bal.js')){ const t=fs.readFileSync('./plugins/bal.js','utf-8'); const m=t.match(/database\/[^'"`]+\\.json/); if(m) return './'+m[0] } }catch{} return './database/economia.json' }
function loadEco(){ const p=getEcoPath(); try{ if(fs.existsSync(p)) return {path:p, data:JSON.parse(fs.readFileSync(p,'utf-8'))} }catch{} return {path:p, data:{}} }
function getMano(u){ return u.mano ?? u.yenes ?? u.coins ?? u.money ?? u.dinero ?? u.cash ?? 0 }
function getBanco(u){ return u.banco ?? u.bank ?? 0 }
function setMano(u,v){ if(u.mano!==undefined) u.mano=v; else if(u.yenes!==undefined) u.yenes=v; else if(u.coins!==undefined) u.coins=v; else if(u.money!==undefined) u.money=v; else if(u.dinero!==undefined) u.dinero=v; else if(u.cash!==undefined) u.cash=v; else u.mano=v }
function setBanco(u,v){ if(u.banco!==undefined) u.banco=v; else if(u.bank!==undefined) u.bank=v; else u.banco=v }
export default {
  command: 'withdraw', category: 'Economia', desc: 'Retirar yenes del banco',
  run: async (sock,m,{jid,args,text})=>{
    const who=m.key?.participant||m.key?.remoteJid||jid||''
    const nombre=m.pushName||'usuario'
    const {path,data}=loadEco()
    if(!data[who]) data[who]={mano:0,banco:0}
    const u=data[who]
    let mano=Number(getMano(u))||0, banco=Number(getBanco(u))||0
    let input=(text||args?.join(' ')||'').trim().toLowerCase().replace(/^[.!/#]w(ithdraw|ith)?\s*/i,'').trim()
    if(!input){ await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 Debes retirar una cantidad válida.\n> Ejemplo 1 » *#w 25000*\n> Ejemplo 2 » *#w all*`},{quoted:m}); return }
    if(input==='all'||input==='todo'){
      if(banco<=0){ await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 No tenés nada en el banco, ${nombre}.\n🏦 Banco: 0 yenes`},{quoted:m}); return }
      const cant=banco; setMano(u,mano+cant); setBanco(u,0); fs.writeFileSync(path,JSON.stringify(data,null,2))
      await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n👤 ${nombre}\n\n✅ Retiraste todo!\n💰 +${formatYenes(cant)} yenes a la mano\n\n💰 Mano: ${formatYenes(Number(getMano(u)))} yenes\n🏦 Banco: 0 yenes\n🎅 ¡Feliz Navidad!`},{quoted:m}); return
    }
    const cant=parseInt(input.replace(/\./g,'').replace(/,/g,'').replace(/k$/i,'000'),10)
    if(isNaN(cant)||cant<=0){ await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 Debes retirar una cantidad válida.\n> Ejemplo 1 » *#w 25000*\n> Ejemplo 2 » *#w all*`},{quoted:m}); return }
    if(cant>banco){ await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 No tenés tanto en el banco.\n🏦 Banco: ${formatYenes(banco)} yenes`},{quoted:m}); return }
    setBanco(u,banco-cant); setMano(u,mano+cant); fs.writeFileSync(path,JSON.stringify(data,null,2))
    await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *BANCO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n👤 ${nombre}\n\n✅ Retiraste ${formatYenes(cant)} yenes\n\n💰 Mano: ${formatYenes(Number(getMano(u)))} yenes\n🏦 Banco: ${formatYenes(Number(getBanco(u)))} yenes\n🎅 ¡Feliz Navidad!`},{quoted:m})
  }
}
