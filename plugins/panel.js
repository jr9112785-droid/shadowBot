import os from 'os'
import fs from 'fs'

export default {
  command: 'panel',
  category: 'General',
  desc: 'Panel sistema Shadow',
  run: async (sock, m, { jid }) => {
    try {
      let sender = m.key?.participantPn || m.key?.participant || m.participant || jid
      if (!String(sender).includes('@')) sender = String(sender) + '@s.whatsapp.net'
      let tag = String(sender).split('@')[0]

      let up = process.uptime()
      let h = Math.floor(up / 3600)
      let mi = Math.floor((up % 3600) / 60)
      let s = Math.floor(up % 60)
      let ping = Math.abs(Date.now() - m.messageTimestamp * 1000)

      let sysUp = os.uptime()
      let sysH = Math.floor(sysUp / 3600)
      let sysM = Math.floor((sysUp % 3600) / 60)
      let totalMem = (os.totalmem() / 1024 / 1024).toFixed(0)
      let freeMem = (os.freemem() / 1024 / 1024).toFixed(0)
      let usedMem = (totalMem - freeMem).toFixed(0)
      let porcMem = ((usedMem / totalMem) * 100).toFixed(0)
      let rss = (process.memoryUsage().rss / 1024 / 1024).toFixed(0)
      let heapUsed = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(0)
      let heapTotal = (process.memoryUsage().heapTotal / 1024 / 1024).toFixed(0)

      // ARREGLO PARA TERMUX - ACA ESTABA EL ERROR
      let cpus = os.cpus() || []
      let cpuModelo = cpus.length > 0 ? cpus[0].model.slice(0, 35) : 'ARM / Termux'
      let cpuSpeed = cpus.length > 0 ? cpus[0].speed : 'N/A'
      let cores = cpus.length > 0 ? cpus.length : 'N/A'
      let load = os.loadavg().map(v => v.toFixed(2)).join(' / ')
      let plugins = fs.readdirSync('./plugins').filter(f => f.endsWith('.js')).length
      let fecha = new Date().toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })

      let txt = `╭━━━ *🔥 SHADOWBOT - PANEL SISTEMA 🔥* ━━━╮
│
│ 👤 *USUARIO:* @${tag}
│ 🤖 *BOT:* SHADOWBOT
│ 👑 *CREADOR:* SHADOW
│ 💎 *VERSIÓN:* NAVIDAD 2026 v5.0
│
│ ━━━ *🤖 BOT* ━━━
│ ⚡ *PING:* ${ping}ms
│ ⏳ *UPTIME BOT:* ${h}H : ${mi}M : ${s}S
│ 📦 *PLUGINS:* ${plugins} Cargados
│ 📌 *PID:* ${process.pid}
│ 🟢 *NODE:* ${process.version}
│ 🌐 *MODO:* PÚBLICO
│ 🔋 *ESTADO:* EN LÍNEA
│
│ ━━━ *🖥️ SISTEMA* ━━━
│ 🖥️ *SISTEMA:* ${os.type()} ${os.release()}
│ 📱 *PLATAFORMA:* ${os.platform()}
│ ⚙️ *ARQUITECTURA:* ${os.arch()}
│ 💻 *HOST:* ${os.hostname()}
│ ⏳ *UPTIME SISTEMA:* ${sysH}H : ${sysM}M
│ 📅 *FECHA:* ${fecha}
│
│ ━━━ *🧠 MEMORIA RAM* ━━━
│ 🧠 *RAM TOTAL:* ${totalMem} MB
│ 🔴 *RAM USADA:* ${usedMem} MB (${porcMem}%)
│ 🟢 *RAM LIBRE:* ${freeMem} MB
│ 🤖 *RAM BOT:* ${rss} MB
│ 📊 *HEAP:* ${heapUsed} MB / ${heapTotal} MB
│
│ ━━━ *🔧 PROCESADOR* ━━━
│ 🔧 *CPU:* ${cpuModelo}
│ ⚡ *VELOCIDAD:* ${cpuSpeed} MHz
│ 🧩 *NÚCLEOS:* ${cores}
│ 📈 *CARGA:* ${load}
│
│ ━━━ *🛡️ PROTECCIÓN* ━━━
│ 🛡️ *ANTI-SPAM:* ACTIVADO
│ 🛡️ *ANTI-LINK:* ACTIVADO
│ 🤖 *IA:* ACTIVADA
│
│ ━━━ *🎄 NAVIDAD* ━━━
│ 🎅 *MODO:* NAVIDAD ACTIVADO
│ ❄️ *NIEVE:* Activada
│ 🎁 *REGALOS:* Disponibles
│
│ 📌 .menu - Menú
│ 📌 .ping - Velocidad
│ 📌 .panel - Sistema
│
╰━━━━━━━━━━━━━━╯
*SHADOWBOT © 2026 - By SHADOW*`

      await sock.sendMessage(jid, { text: txt, mentions: [sender] }, { quoted: m })
    } catch (e) {
      console.log('❌ ERROR PANEL:', e.message)
    }
  }
}
