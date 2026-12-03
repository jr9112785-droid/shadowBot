let texto = `✦ ──── SHADOWBOT ──── ✦
     ♡ *Oops...* ♡
  Ese comando no existe
  ˚₊· ͟͟͞͞➳❥ Probá con *.menu*`

export default {
command: ['noexiste'],
handler: async (m) => { await m.reply(texto) }
}
