export default {
  command: ['owner', 'dueño', 'creador'],
  category: 'OWNER',
  desc: 'Muestra el contacto del owner y del bot',
  run: async (sock, m, { jid }) => {
    const vcardOwner = `BEGIN:VCARD\nVERSION:3.0\nFN:ꨄ︎ 𝓐𝓻𝓲𝓮𝓵𝓬𝓲𝓽𝓸 ꨄ︎ - Owner\nTEL;type=CELL;type=VOICE;waid=5493765065759:+54 9 376 484-7048\nEND:VCARD`
    const vcardBot = `BEGIN:VCARD\nVERSION:3.0\nFN:shadow2.0 - Bot\nTEL;type=CELL;type=VOICE;waid=5493765065759:+54 9 376 506-5759\nEND:VCARD`

    await sock.sendMessage(jid, {
      contacts: {
        displayName: 'shadow2.0',
        contacts: [
          { displayName: 'ꨄ︎ 𝓐𝓻𝓲𝓮𝓵𝓬𝓲𝓽𝓸 ꨄ︎ - Owner', vcard: vcardOwner },
          { displayName: 'shadow2.0 - Bot', vcard: vcardBot }
        ]
      }
    }, { quoted: m })
  }
}
