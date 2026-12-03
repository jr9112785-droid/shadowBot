import fs from 'fs'
import pkg from '@whiskeysockets/baileys'
const makeWASocket = (typeof pkg === 'function' ? pkg : (pkg.makeWASocket || pkg.default || pkg.default?.makeWASocket))
const { Browsers } = pkg
import pino from 'pino'
import { useMultiFileAuthState } from '@whiskeysockets/baileys/lib/Utils/use-multi-file-auth-state.js'

export default {
  command: 'code',
  category: 'SUBBOT',
  desc: 'Genera codigo para ser subbot',
  run: async (sock, m, { jid }) => {
    let text = m.message?.conversation || m.message?.extendedTextMessage?.text || ''
    let args = text.trim().split(/\s+/)
    let number = (args[1] || '').replace(/[^0-9]/g, '')
    if (!number) return sock.sendMessage(jid, { text: 'Usalo asi: .code 5493765065759' }, { quoted: m })

    let dir = './Sessions/Subs/' + number
    fs.mkdirSync(dir, { recursive: true })
        let { state, saveCreds } = await useMultiFileAuthState(dir)
    let s = makeWASocket({
      
      auth: state,
      printQRInTerminal: false,
      logger: pino({ level: 'silent' }),
      browser: (Browsers?.ubuntu ? Browsers.macOS('Chrome') : ['Chrome', 'Chrome', '121.0.0']),
      syncFullHistory: false,
      markOnlineOnConnect: false
    })
    s.ev.on('creds.update', saveCreds)
    s.ev.on('connection.update', async (u) => {
      console.log('SUBBOT UPDATE', u.connection, u.lastDisconnect?.error?.output?.statusCode, number)
      if (u.connection === 'open') {
        await sock.sendMessage(jid, { text: `Ya estas conectado como subbot\nNumero: ${number}` }, { quoted: m })
        return
      }
      if (u.connection === 'close') {
        console.log('SUBBOT CLOSED', u.lastDisconnect?.error)
      }
    })

    // Pedimos el codigo enseguida, sin esperar 8 seg
    try {
      await new Promise(r => setTimeout(r, 3000))
      if (s.authState.creds.registered) {
        return sock.sendMessage(jid, { text: 'Ese numero ya esta vinculado, borra la sesion y proba de nuevo' }, { quoted: m })
      }
      let code = await s.requestPairingCode(number)
      let separado = code.slice(0,4) + '-' + code.slice(4)
      await sock.sendMessage(jid, { text: `Tu codigo para ser subbot\nNumero: ${number}\nPonelo YA, tenes 15 seg` }, { quoted: m })
      await sock.sendMessage(jid, { text: `${separado}` })
    } catch (e) {
      console.log('PAIR ERR', e)
      await sock.sendMessage(jid, { text: 'Error al generar codigo, proba de nuevo en 1 min' }, { quoted: m })
    }
  }
}
