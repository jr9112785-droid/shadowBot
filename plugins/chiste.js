const chistes=[
"¿Qué hace una abeja en el gimnasio? ¡Zum-ba! 🐝🎄",
"¿Por qué Papá Noel es tan bueno en el karaoke? Porque tiene muchos renos-cores 🎅",
"¿Qué le dice un pino a otro? ¡Qué pin-oso! 🌲",
"¿Cómo se llama el pez que hace magia? ¡Pez-taculo! 🐟",
"¿Qué hace un muñeco de nieve con una computadora? ¡Se congela! ⛄",
"¿Por qué los renos no usan celular? Porque tienen mala señal en el Polo Norte 🦌",
"¿Qué le dice la luna al sol en Navidad? ¡Nos vemos en el solsticio! 🌙",
"¿Cuál es el animal más navideño? ¡El reno-ceronte! 🦏🎄"
]
export default {
  command: 'chiste', category: 'Diversion', desc: 'Chiste navideño',
  run: async (sock,m,{jid})=>{
    const c=chistes[Math.floor(Math.random()*chistes.length)]
    await sock.sendMessage(jid,{text:`╭━━━━━━━━━━━━━━╮\n┃ 🎄 *CHISTE* 🎄 ┃\n╰━━━━━━━━━━━━━━╯\n\n😂 ${c}`},{quoted:m})
  }
}
