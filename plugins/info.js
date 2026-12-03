import fs from 'fs'
import os from 'os'

const OWNERS = ['5493765065759', '5493764847048', '127900586106939']

export default {
  command: 'info',
  category: 'OWNER',
  desc: 'Info completa de Shadow Bot - Solo Owner',
  run: async (sock, m, { jid }) => {
    try {
      let candidatos = [
        m.key?.participantPn,
        m.key?.participantAlt,
        m.key?.participant,
        m.participantPn,
        m.participantAlt,
        m.participant,
        m.sender,
        m.key?.remoteJid
      ].filter(Boolean).map(x => String(x))

      let numerosLimpios = candidatos
        .filter(x => !x.includes('@g.us'))
        .map(x => String(x).split('@')[0].replace(/[^0-9]/g, ''))

      let esOwner = numerosLimpios.some(n => OWNERS.some(o => n === o || n.includes(o) || o.includes(n)))

      if (!esOwner) {
        return await sock.sendMessage(jid, { text: `❌ *ACCESO DENEGADO*\n\nEste comando es solo para el OWNER.\n\n👑 Owner: ⃟×͜×𝙚𝙧𝙧𝙤𝙧404☙` }, { quoted: m })
      }

      // === LEER GRUPO REAL ===
      let esGrupo = jid.endsWith('@g.us')
      let nombreGrupo = 'Chat Privado'
      let totalMiembros = 0
      let totalAdmins = 0
      let totalSuperAdmin = 0
      let totalNormales = 0
      let listaAdmins = []
      let creadorGrupo = 'Desconocido'

      if (esGrupo) {
        try {
          let meta = await sock.groupMetadata(jid)
          nombreGrupo = meta.subject || 'Sin nombre'
          let parts = meta.participants || []
          totalMiembros = parts.length
          // admin = 'admin' , superadmin = creador
          let admins = parts.filter(p => p.admin === 'admin' || p.admin === 'superadmin')
          let supers = parts.filter(p => p.admin === 'superadmin')
          totalAdmins = admins.length
          totalSuperAdmin = supers.length
          totalNormales = totalMiembros - totalAdmins
          listaAdmins = admins.map(p => {
            let id = p.id || ''
            let num = id.split('@')[0]
            // Si es LID, lo dejamos así, si es número lo acortamos
            return num
          })
          if (supers[0]) creadorGrupo = supers[0].id.split('@')[0]
          if (meta.owner) creadorGrupo = String(meta.owner).split('@')[0]
        } catch (e) {
          nombreGrupo = 'No se pudo leer el grupo'
        }
      }

      const uptime = process.uptime()
      const dias = Math.floor(uptime / 86400)
      const horas = Math.floor((uptime % 86400) / 3600)
      const minutos = Math.floor((uptime % 3600) / 60)
      const segundos = Math.floor(uptime % 60)
      const ramUsada = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)
      const ramTotal = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2)
      const ramLibre = (os.freemem() / 1024 / 1024 / 1024).toFixed(2)
      const cpuInfo = os.cpus?.() || []
      const cpu = cpuInfo[0]?.model || 'Android / Termux'
      const cores = cpuInfo.length || 8
      const fecha = new Date().toLocaleDateString('es-AR')
      const hora = new Date().toLocaleTimeString('es-AR')
      const diaSemana = new Date().toLocaleDateString('es-AR', { weekday: 'long' })
      const mes = new Date().toLocaleDateString('es-AR', { month: 'long' })
      let sender = candidatos[0] || jid
      let tag = String(sender).split('@')[0]
      let totalPlugins = 0
      try { totalPlugins = fs.readdirSync('./plugins').length } catch { totalPlugins = 100 }

      let txt = `╭━━━━━━━━「 *🤖 SHADOW BOT* 」━━━━━━━━╮
┃
┃ *✨ INFORMACIÓN COMPLETA ✨*
┃ *🔥 VERSIÓN ULTRA CARGADA - OWNER 🔥*
┃ *🔒 SOLO OWNER - PRIVADO*
┃
┃ 🤖 *— BOT —*
┃ ├ Nombre: Shadow Bot
┃ ├ Versión: v6.0.0 REDES EDITION
┃ ├ Prefijo: . / ! / # / /
┃ ├ Estado: 🟢 Online 24/7
┃ ├ Modo: Público + Owner
┃ ├ Anti-Ban: ✅ Activado
┃ ├ Anti-Spam: ✅ Activado
┃ ├ Anti-Link: ✅ Activado
┃ ├ Librería: Baileys v6.7.0
┃ ├ Idioma: Español 🇦🇷
┃ ├ Creado: 01/12/2026
┃ └ Creador: ⃟×͜×𝙚𝙧𝙧𝙤𝙧404☙
┃
┃ 👑 *— DUEÑO / OWNER —*
┃ ├ Nombre: ⃟×͜×𝙚𝙧𝙧𝙤𝙧404☙
┃ ├ Alias: Error404 / Shadow
┃ ├ País: 🇦🇷 Argentina
┃ ├ Provincia: Misiones
┃ ├ Ciudad: Santa Ana
┃ ├ Usuario: @${tag}
┃ └ Estado: 🟢 Disponible
┃
┃ 📱 *— MIS REDES OFICIALES —*
┃ ├ 🎵 TikTok: @arielcito51
┃ ├ 📸 Instagram: @shad_owbot1
┃ ├ 🔗 TikTok: tiktok.com/@arielcito51
┃ ├ 🔗 IG: instagram.com/shad_owbot1
┃ └ 📣 Seguime en todas!
┃
┃ 🎵 *— TIKTOK: @arielcito51 —*
┃ ├ Usuario: @arielcito51
┃ ├ Nombre: ⃟×͜×𝙚𝙧𝙧𝙤𝙧404☙
┃ ├ Contenido: Bot / Humor / Juegos
┃ ├ Videos: Bot, memes, Shadow Bot
┃ ├ En Vivo: A veces 🎥
┃ ├ Link: tiktok.com/@arielcito51
┃ └ Seguime: ¡Dale follow!
┃
┃ 📸 *— INSTAGRAM: @shad_owbot1 —*
┃ ├ Usuario: @shad_owbot1
┃ ├ Nombre: Shadow Bot Oficial
┃ ├ Bio: 🤖 Shadow Bot | 🇦🇷 Argentina
┃ ├ Contenido: Bot / Updates / Memes
┃ ├ Posts: Fotos del bot
┃ ├ Reels: Videos del bot
┃ ├ Historias: 24/7 Activas
┃ ├ Link: instagram.com/shad_owbot1
┃ └ DM Abierto: Para dudas
┃
┃ 🔥 *— ¿POR QUÉ SEGUIRME? —*
┃ ├ 🎵 TikTok: Videos del bot en acción
┃ ├ 📸 IG: Novedades antes que nadie
┃ ├ 🚀 Spoilers de actualizaciones
┃ ├ 😂 Memes y humor
┃ ├ 🎮 Gameplays y juegos
┃ └ ❤️ Apoyas al proyecto
┃
┃ 👥 *— STAFF REAL DE ESTE GRUPO —*
┃ ├ Grupo: ${nombreGrupo}
┃ ├ Miembros Totales: ${esGrupo ? totalMiembros : 'Privado - Sin grupo'}
┃ ├ Admins Reales: ${esGrupo ? totalAdmins : 'N/A'}
┃ ├ Creador del Grupo: ${esGrupo ? totalSuperAdmin : 'N/A'}
┃ ├ Miembros Normales: ${esGrupo ? totalNormales : 'N/A'}
┃ ├ Owner Bot: ⃟×͜×𝙚𝙧𝙧𝙤𝙧404☙
┃ └ Estado: Leído en vivo ✅
┃
┃ 👑 *— ADMINS DE ESTE GRUPO —*
┃ ${esGrupo ? (listaAdmins.length ? listaAdmins.map((a,i) => `┃ ${i+1}. @${a}`).join('\n') : '┃ Sin admins') : '┃ Usá este comando en un grupo para ver los admins'}
┃
┃ ⚡ *— RENDIMIENTO —*
┃ ├ Velocidad: ⚡ Ultra Rápida
┃ ├ Uptime: ${dias}d ${horas}h ${minutos}m ${segundos}s
┃ ├ RAM Usada: ${ramUsada} MB
┃ ├ RAM Libre: ${ramLibre} GB
┃ ├ RAM Total: ${ramTotal} GB
┃ ├ CPU: ${cpu}
┃ ├ Núcleos: ${cores}
┃ ├ Plataforma: ${os.platform()}
┃ └ Node.js: ${process.version}
┃
┃ 🔐 *— SEGURIDAD OWNER —*
┃ ├ Acceso: Solo Owner + LID
┃ ├ Categoría: OWNER
┃ └ Protección: Anti-Robo ✅
┃
┃ 📊 *— ESTADÍSTICAS —*
┃ ├ Comandos: ${totalPlugins}+
┃ ├ Plugins: ${totalPlugins}
┃ ├ Categorías: 14
┃ ├ Miembros en este grupo: ${esGrupo ? totalMiembros : 'Privado'}
┃ ├ Admins en este grupo: ${esGrupo ? totalAdmins : 'N/A'}
┃ └ Base de Datos: Activa ✅
┃
┃ 🆓 *— TODO GRATIS —*
┃ ├ Premium: ❌ No hay Premium
┃ ├ Todo el bot: 100% Gratis
┃ ├ Sin pagos: No se cobra nada
┃ ├ Sin VIP: Todos iguales
┃ ├ Comandos: Todos libres
┃ └ Disfrutalo: Es gratis para todos
┃
┃ 📂 *— CATEGORÍAS —*
┃ ├ 🎮 Juegos | 🎵 Música
┃ ├ 🖼️ Stickers | 📥 Descargas
┃ ├ 👥 Grupos | 🛠️ Herramientas
┃ ├ 😂 Diversión | 💰 Economía
┃ ├ 🤖 IA | 📸 Imágenes
┃ └ ⚙️ Owner
┃
┃ 🔥 *— TOP COMANDOS —*
┃ ├ 1. .sticker | 2. .play
┃ ├ 3. .menu | 4. .info
┃ └ 5. .p - Ping
┃
┃ 📅 *— FECHA Y HORA —*
┃ ├ Día: ${diaSemana}
┃ ├ Fecha: ${fecha}
┃ ├ Mes: ${mes}
┃ ├ Hora: ${hora}
┃ └ Zona: GMT-3 Argentina
┃
┃ 📣 *— SOPORTE —*
┃ ├ TikTok: @arielcito51
┃ ├ Instagram: @shad_owbot1
┃ ├ Reportar Bug: .report
┃ └ Contacto: .owner
┃
┃ 🚀 *— PRÓXIMAS ACTUALIZACIONES —*
┃ ├ ✅ Más juegos
┃ ├ ✅ IA mejorada
┃ ├ ✅ Sistema de niveles
┃ ├ ✅ Economía v2
┃ └ ✅ Anuncios en TikTok / IG
┃
┃ 📜 *— REGLAS —*
┃ ├ 1. No spam
┃ ├ 2. No llamar al bot
┃ ├ 3. No insultar al bot / owner
┃ ├ 4. Respetar a todos
┃ └ 5. Si rompes reglas = BAN
┃
┃ 💬 *— AYUDA —*
┃ ├ .menu → Comandos
┃ ├ .p → Velocidad
┃ ├ .owner → Dueño
┃ └ Seguime: @arielcito51 / @shad_owbot1
┃
╰━━━━━━━━━━━━━━━━━━━━╯
*© 2026 Shadow Bot - Solo Owner*
*Hecho por ⃟×͜×𝙚𝙧𝙧𝙤𝙧404☙ 🇦🇷*
*Santa Ana, Misiones*
*🎵 TikTok: @arielcito51*
*📸 Instagram: @shad_owbot1*
*¡TODO GRATIS! ¡SEGUIME! 🔥*`

      let mentions = []
      if (esGrupo) {
        try {
          let meta2 = await sock.groupMetadata(jid)
          mentions = (meta2.participants || []).filter(p => p.admin).map(p => p.id)
        } catch {}
      }
      mentions.push(sender)

      try {
        await sock.sendMessage(jid, { image: fs.readFileSync('./shadow.jpg'), caption: txt, mentions }, { quoted: m })
      } catch (e) {
        await sock.sendMessage(jid, { text: txt, mentions }, { quoted: m })
      }
    } catch(e) { console.log('❌ ERROR:', e.message) }
  }
}
