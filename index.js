import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestWaWebVersion, Browsers } from '@whiskeysockets/baileys'
import pino from 'pino'
import chalk from 'chalk'
import figlet from 'figlet'
import fs from 'fs'
import readline from 'readline'
import { config } from './config.js'

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const ask = (q) => new Promise(r => rl.question(q, r))

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(config.sessionFolder)
  const { version } = await fetchLatestWaWebVersion()
  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    auth: state,
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Firefox'),
    syncFullHistory: false
  })
  sock.ev.on('creds.update', saveCreds)

  if (!fs.existsSync('./plugins')) fs.mkdirSync('./plugins')
  const files = fs.readdirSync('./plugins').filter(f => f.endsWith('.js'))
  for (const f of files) {
    let p; try { p = (await import(`./plugins/${f}`)).default } catch(e) { console.log('❌ PLUGIN ROTO:', f, e.message); continue }
    console.log(chalk.green(`✅ Plugin cargado: ${p.command} - ${p.desc}`))
  }

  if (!sock.authState.creds.registered) {
    await sock.waitForSocketOpen()
    const num = await ask(chalk.yellow('📱 Poné tu número sin + : '))
    const code = await sock.requestPairingCode(num.trim().replace(/\s/g, ''))
    console.log(chalk.green(`\n🔑 TU CÓDIGO REAL ES: ${code}\n`))
    console.log(chalk.yellow('⚡ PONÉLO YA EN WHATSAPP, TENÉS 20 SEGUNDOS'))
  }

  sock.ev.on('connection.update', async (u) => {
    const { connection, lastDisconnect } = u
    if (connection === 'open') {
      console.clear()
      console.log(chalk.green(figlet.textSync('SHADOW', { font: 'Big' })))
      console.log(chalk.yellow(`✨ BOT CONECTADO • +${sock.user.id.split(':')[0]} ✨`))
    }
    if (connection === 'close') {
      const should = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      if (should) setTimeout(() => start(), 3000)
    }
  })

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0]
    if (!m.message ) return
    const text = m.message.conversation || m.message.extendedTextMessage?.text || ''
    if (!text.startsWith(config.prefix)) return
    const [cmd, ...args] = text.slice(1).split(' ')
    const jid = m.key.remoteJid
    for (const f of fs.readdirSync('./plugins').filter(f => f.endsWith('.js'))) {
      let p; try { p = (await import(`./plugins/${f}`)).default } catch(e) { console.log('❌ PLUGIN ROTO:', f, e.message); continue }
      if (p.command === cmd) { try { await p.run(sock, m, { args, jid, text }) } catch(e) { console.log('❌ ERROR EN', f, e); } }
    }
  })
}
start()
