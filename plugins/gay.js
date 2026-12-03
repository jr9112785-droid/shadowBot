export default {
  command: 'gay', category: 'Diversion', desc: 'Medidor gay',
  run: async (sock,m,{jid})=>{
    const men=m.message?.extendedTextMessage?.contextInfo?.mentionedJid||[]
    const target=men[0]||m.key?.participant||m.key?.remoteJid
    const pct=Math.floor(Math.random()*101)
    const barra='🏳️‍🌈'.repeat(Math.floor(pct/20))||'😇'
    await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *GAYMETRO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n🌈 @${target.split('@')[0]} es ${pct}% gay\n${barra}\n${pct>80?'🏳️‍🌈 ¡Re gay!':pct>50?'🌈 Medio gay':'😇 Tranqui'}`,mentions:[target]},{quoted:m})
  }
}
