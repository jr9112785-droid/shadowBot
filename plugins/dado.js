export default {
  command: 'dado', category: 'Diversion', desc: 'Tirar un dado',
  run: async (sock,m,{jid})=>{
    const n=Math.floor(Math.random()*6)+1
    const caras=['','⚀','⚁','⚂','⚃','⚄','⚅']
    await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *DADO* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n🎲 Salió: ${caras[n]} (${n})`},{quoted:m})
  }
}
