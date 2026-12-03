export default {
  command: 'ppt', category: 'Diversion', desc: 'Piedra papel o tijera',
  run: async (sock,m,{jid,text,args})=>{
    const eleccion=(text||args?.join(' ')||'').toLowerCase().replace(/^[.!/#]ppt\s*/i,'').trim()
    const ops=['piedra','papel','tijera']
    if(!ops.includes(eleccion)){ await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *PPT* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 Elegí una.\n> Ejemplo » *#ppt piedra*`},{quoted:m}); return }
    const bot=ops[Math.floor(Math.random()*3)]
    const emoji={piedra:'🪨',papel:'📄',tijera:'✂️'}
    let res='🤝 Empate!'
    if((eleccion==='piedra'&&bot==='tijera')||(eleccion==='papel'&&bot==='piedra')||(eleccion==='tijera'&&bot==='papel')) res='✅ ¡Ganaste! 🎅'
    else if(eleccion!==bot) res='❌ ¡Perdiste! 😂'
    await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *PPT* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\nVos: ${emoji[eleccion]} ${eleccion}\nBot: ${emoji[bot]} ${bot}\n\n${res}`},{quoted:m})
  }
}
