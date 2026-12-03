import fs from 'fs'
function formatYenes(n){ return Number(n||0).toLocaleString('de-DE') }
function getEcoPath(){ try{ if(fs.existsSync('./plugins/bal.js')){ const t=fs.readFileSync('./plugins/bal.js','utf-8'); const m=t.match(/database\/[^'"`]+\\.json/); if(m) return './'+m[0] } }catch{} return './database/economia.json' }
function getMano(u){ return u.mano ?? u.yenes ?? u.coins ?? u.money ?? u.dinero ?? u.cash ?? 0 }
function setMano(u,v){ if(u.mano!==undefined) u.mano=v; else if(u.yenes!==undefined) u.yenes=v; else if(u.coins!==undefined) u.coins=v; else if(u.money!==undefined) u.money=v; else if(u.dinero!==undefined) u.dinero=v; else if(u.cash!==undefined) u.cash=v; else u.mano=v }
export default {
  command: 'transfer', category: 'Economia', desc: 'Pagar yenes a otro usuario',
  run: async (sock,m,{jid,args})=>{
    const who=m.key?.participant||m.key?.remoteJid||jid||''
    const nombre=m.pushName||'usuario'
    const mencionados=m.message?.extendedTextMessage?.contextInfo?.mentionedJid||[]
    const path=getEcoPath()
    let data={}
    try{ if(fs.existsSync(path)) data=JSON.parse(fs.readFileSync(path,'utf-8')) }catch{}
    if(!data[who]) data[who]={mano:0,banco:0,nombre}
    data[who].nombre=nombre
    const cantTxt=(args?.join(' ')||'').replace(/@/g,'').trim().split(/\s+/).pop()||''
    const cant=parseInt(cantTxt.replace(/\./g,'').replace(/,/g,'').replace(/k$/i,'000'),10)
    const target=mencionados[0]
    if(!target||!target.includes('@')||isNaN(cant)||cant<=0){ await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *PAGO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 Tenés que ETIQUETAR de verdad, no escribir @nombre.\n> Ejemplo » *#pay @usuario 5000*\nMantené apretado el @ y elegilo de la lista.`},{quoted:m}); return }
    if(target===who){ await sock.sendMessage(jid,{text:`《✧》 No te podés pagar a vos mismo 😂`},{quoted:m}); return }
    let mano=Number(getMano(data[who]))||0
    if(cant>mano){ await sock.sendMessage(jid,{text:`《✧》 No tenés tantos yenes.\n💰 Mano: ${formatYenes(mano)} yenes`},{quoted:m}); return }
    if(!data[target]) data[target]={mano:0,banco:0}
    setMano(data[who], mano-cant)
    setMano(data[target], (Number(getMano(data[target]))||0)+cant)
    fs.writeFileSync(path,JSON.stringify(data,null,2))
    await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *PAGO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n👤 ${nombre} → @${target.split('@')[0]}\n\n✅ Le pagaste ${formatYenes(cant)} yenes\n💰 Tu mano: ${formatYenes(Number(getMano(data[who])))} yenes\n🎁 ¡Regalo navideño enviado!`,mentions:[who,target]},{quoted:m})
  }
}
