import fs from 'fs'
function formatYenes(n){ return Number(n||0).toLocaleString('de-DE') }
function getEcoPath(){ try{ if(fs.existsSync('./plugins/bal.js')){ const t=fs.readFileSync('./plugins/bal.js','utf-8'); const m=t.match(/database\/[^'"`]+\\.json/); if(m) return './'+m[0] } }catch{} return './database/economia.json' }
function getMano(u){ return u.mano ?? u.yenes ?? u.coins ?? u.money ?? u.dinero ?? u.cash ?? 0 }
function getBanco(u){ return u.banco ?? u.bank ?? 0 }
export default {
  command: 'baltop', category: 'Economia', desc: 'Top de los mas ricos',
  run: async (sock,m,{jid})=>{
    const path=getEcoPath()
    let data={}
    try{ if(fs.existsSync(path)) data=JSON.parse(fs.readFileSync(path,'utf-8')) }catch{}
    // Filtrar fantasmas
    const lista=Object.entries(data)
      .filter(([id])=> id && id!=='undefined' && id.includes('@') && id.split('@')[0].length>5)
      .map(([id,u])=>({id, nombre: u.nombre || u.name || u.pushName || '', total:(Number(getMano(u))||0)+(Number(getBanco(u))||0), mano:Number(getMano(u))||0, banco:Number(getBanco(u))||0}))
      .sort((a,b)=>b.total-a.total).slice(0,10)
    if(!lista.length){ await sock.sendMessage(jid,{text:`《✧》 Nadie tiene yenes todavía 🎄`},{quoted:m}); return }
    // Intentar sacar nombres reales del grupo
    let nombres={}
    try{
      const meta = await sock.groupMetadata(jid).catch(()=>null)
      if(meta?.participants) for(const p of meta.participants) nombres[p.id]=p.notify || p.name || ''
    }catch{}
    let txt=`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *TOP RICOS* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n`
    const medallas=['🥇','🥈','🥉','🎄','🎄','🎄','🎄','🎄','🎄','🎄']
    lista.forEach((u,i)=>{
      const nom = u.nombre || nombres[u.id] || u.id.split('@')[0]
      txt+=`${medallas[i]} @${u.id.split('@')[0]} - ${nom}\n  💴 Total: ${formatYenes(u.total)} yenes\n  💰 Mano: ${formatYenes(u.mano)} | 🏦 Banco: ${formatYenes(u.banco)}\n\n`
    })
    await sock.sendMessage(jid,{text:txt, mentions:lista.map(x=>x.id)},{quoted:m})
  }
}
