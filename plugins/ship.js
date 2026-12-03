export default {
  command: 'ship', category: 'Diversion', desc: 'Ship entre dos personas',
  run: async (sock,m,{jid})=>{
    const men=m.message?.extendedTextMessage?.contextInfo?.mentionedJid||[]
    if(men.length<2){ await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *SHIP* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n《✧》 Etiquetá a 2 personas.\n> Ejemplo » *#ship @uno @dos*`},{quoted:m}); return }
    const pct=Math.floor(Math.random()*101)
    let msg=pct>90?'💖 ¡ALMAS GEMELAS! ¡Boda en Navidad!':pct>70?'❤️ ¡Re compatibles!':pct>40?'💛 Puede andar...':pct>20?'💔 Mmm medio flojo':'💀 No hay chance 😂'
    const barra='█'.repeat(Math.floor(pct/10))+'░'.repeat(10-Math.floor(pct/10))
    await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *SHIP* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n💘 @${men[0].split('@')[0]} + @${men[1].split('@')[0]}\n\n${barra} ${pct}%\n${msg}`,mentions:men},{quoted:m})
  }
}
