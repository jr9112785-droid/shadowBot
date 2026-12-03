const resp=[
"✅ Sí, seguro que sí 🎄","❌ No, ni en Navidad","🤔 Puede ser...","🎅 Papá Noel dice que sí","😂 Jajaja no","💯 100% que sí","😴 Mejor preguntá mañana","✨ Los astros dicen que sí","🙄 Obvio que no","🎁 Sí, te espera un regalo"
]
export default {
  command: 'pregunta', category: 'Diversion', desc: 'Preguntale a la bola magica',
  run: async (sock,m,{jid,text,args})=>{
    const q=(text||args?.join(' ')||'').replace(/^[.!/#]8ball\s*/i,'').trim()
    if(!q){ await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *8BALL* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 Haceme una pregunta.\n> Ejemplo » *#8ball me voy a hacer rico?*`},{quoted:m}); return }
    const r=resp[Math.floor(Math.random()*resp.length)]
    await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *8BALL* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n❓ Pregunta: ${q}\n\n🎱 Respuesta: ${r}`},{quoted:m})
  }
}
