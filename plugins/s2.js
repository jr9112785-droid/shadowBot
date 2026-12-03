import { randomBytes } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
const ffmpegInstaller = null
import { prepareWAMessageMedia, proto } from '@whiskeysockets/baileys'
import * as configModule from '../config.js'; const config = configModule.default || configModule.config || configModule;
const execFileAsync = promisify(execFile)
const FFMPEG = ffmpegInstaller?.path || 'ffmpeg'
const DURACION_MAXIMA = 25
const SEGUNDOS_SESION = 60
const LIMITE_WEBP = 880 * 1024
const pluginConfig = {
    name: 's2',
    alias: ['audiosticker', 'stikeraudio', 'stickeraudio', 'saudio'],
    category: 'sticker',
    description: 'Crea stickers con sonido (hasta 25 segundos)',
    usage: '.s2',
    example: '.s2 Pack|Autor',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}
const g = globalThis
if (!g.__audioStickerSessions) g.__audioStickerSessions = new Map()
const sesiones = g.__audioStickerSessions
function modificarProto(p) {
    const M = p?.Message
    if (!M || M.__audioStickerPatchedV3) return
    if (M.StickerMessage) {
        const encodeAnterior = M.StickerMessage.encode
        M.StickerMessage.encode = function (mensaje, writer) {
            const audio = mensaje?.audioMessage
            if (audio && Object.prototype.hasOwnProperty.call(mensaje, 'audioMessage')) delete mensaje.audioMessage
            const w = encodeAnterior.call(this, mensaje, writer)
            if (audio && M.AudioMessage) {
                mensaje.audioMessage = audio
                M.AudioMessage.encode(audio, w.uint32(210).fork()).ldelim()
            }
            return w
        }
        if (typeof M.StickerMessage.fromObject === 'function') {
            const fromObjectAnterior = M.StickerMessage.fromObject
            M.StickerMessage.fromObject = function (objeto) {
                const mensaje = fromObjectAnterior.call(this, objeto)
                if (objeto?.audioMessage) mensaje.audioMessage = M.AudioMessage?.fromObject ? M.AudioMessage.fromObject(objeto.audioMessage) : objeto.audioMessage
                return mensaje
            }
        }
    }
    const encodeMensajeAnterior = M.encode
    M.encode = function (mensaje, writer) {
        const audioSticker = mensaje?.audioStickerMessage
        if (audioSticker) {
            if (Object.prototype.hasOwnProperty.call(mensaje, 'stickerMessage')) delete mensaje.stickerMessage
            if (Object.prototype.hasOwnProperty.call(mensaje, 'audioStickerMessage')) delete mensaje.audioStickerMessage
        }
        const w = encodeMensajeAnterior.call(this, mensaje, writer)
        if (audioSticker && M.FutureProofMessage) {
            mensaje.audioStickerMessage = audioSticker
            M.FutureProofMessage.encode(audioSticker, w.uint32(1074).fork()).ldelim()
        }
        return w
    }
    if (typeof M.fromObject === 'function') {
        const fromObjectMensajeAnterior = M.fromObject
        M.fromObject = function (objeto) {
            const mensaje = fromObjectMensajeAnterior.call(this, objeto)
            if (objeto?.audioStickerMessage) {
                const interno = objeto.audioStickerMessage.message || objeto.audioStickerMessage
                if (interno?.stickerMessage && objeto.audioStickerMessage.message?.stickerMessage?.audioMessage) interno.stickerMessage.audioMessage = objeto.audioStickerMessage.message.stickerMessage.audioMessage
                mensaje.audioStickerMessage = { message: interno }
                delete mensaje.stickerMessage
                if (interno) Object.setPrototypeOf(mensaje, interno)
            }
            return mensaje
        }
    }
    M.__audioStickerPatchedV3 = true
}
const claveSesion = (m) => `${m.chat}:${m.sender}`
function eliminarSesion(clave) {
    const s = sesiones.get(clave)
    if (s?.timer) clearTimeout(s.timer)
    sesiones.delete(clave)
}
function infoMedia(nodo) {
    if (!nodo) return { kind: null }
    const tipo = nodo.type
    const contenido = nodo.message?.[tipo] || {}
    const mime = String(contenido.mimetype || '').toLowerCase()
    const seconds = Number(contenido.seconds || 0)
    if (tipo === 'videoMessage') return { kind: 'video', mime: mime || 'video/mp4', seconds }
    if (tipo === 'stickerMessage') return { kind: 'webp', mime: 'image/webp', seconds: 0 }
    if (tipo === 'imageMessage') return { kind: 'image', mime: mime || 'image/jpeg', seconds: 0 }
    if (tipo === 'audioMessage') return { kind: 'audio', mime: mime || 'audio/mpeg', seconds }
    return { kind: null }
}
const esVisual = (k) => k === 'video' || k === 'image' || k === 'webp'
async function descargar(nodo) {
    if (!nodo || typeof nodo.download !== 'function') return null
    try {
        const buffer = await nodo.download()
        return buffer?.length ? buffer : null
    } catch { return null }
}
function extensionAudio(info) {
    if (info.kind === 'video') return 'mp4'
    if (/ogg|opus/i.test(info.mime)) return 'ogg'
    if (/mp4|m4a|aac/i.test(info.mime)) return 'm4a'
    return 'mp3'
}
function crearExif(packname, author) {
    const json = { 'sticker-pack-id': 'com.miku.nakano.audiosticker', 'sticker-pack-name': String(packname ?? ''), 'sticker-pack-publisher': String(author ?? ''), emojis: ['🔊'] }
    const cabecera = Buffer.from([0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00])
    const bufferJson = Buffer.from(JSON.stringify(json), 'utf-8')
    const exif = Buffer.concat([cabecera, bufferJson])
    exif.writeUIntLE(bufferJson.length, 14, 4)
    return exif
}
function insertarExifWebp(webp, datosExif) {
    if (!Buffer.isBuffer(webp) || webp.length < 16 || webp.toString('ascii', 0, 4) !== 'RIFF' || webp.toString('ascii', 8, 12) !== 'WEBP') return webp
    const trozos = []
    let offset = 12
    let tieneVp8x = false
    let animado = false
    while (offset + 8 <= webp.length) {
        const id = webp.toString('ascii', offset, offset + 4)
        const size = webp.readUInt32LE(offset + 4)
        const final = Math.min(webp.length, offset + 8 + size + (size % 2))
        const trozo = Buffer.from(webp.subarray(offset, final))
        if (id === 'VP8X') tieneVp8x = true
        if (id === 'ANIM' || id === 'ANMF') animado = true
        if (id !== 'EXIF') trozos.push({ id, trozo })
        offset = final
    }
    if (!tieneVp8x) {
        const vp8x = Buffer.alloc(18)
        vp8x.write('VP8X', 0, 4, 'ascii')
        vp8x.writeUInt32LE(10, 4)
        vp8x[8] = 0x18
        vp8x.writeUIntLE(511, 12, 3)
        vp8x.writeUIntLE(511, 15, 3)
        trozos.unshift({ id: 'VP8X', trozo: vp8x })
    } else {
        const e = trozos.find(t => t.id === 'VP8X')
        if (e && e.trozo.length >= 18) { e.trozo[8] |= 0x08; if (animado) e.trozo[8] |= 0x02 }
    }
    const relleno = datosExif.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0)
    const cab = Buffer.alloc(8)
    cab.write('EXIF', 0, 4, 'ascii')
    cab.writeUInt32LE(datosExif.length, 4)
    trozos.push({ id: 'EXIF', trozo: Buffer.concat([cab, datosExif, relleno]) })
    const cuerpo = Buffer.concat(trozos.map(t => t.trozo))
    const riff = Buffer.alloc(12)
    riff.write('RIFF', 0, 4, 'ascii')
    riff.writeUInt32LE(cuerpo.length + 4, 4)
    riff.write('WEBP', 8, 4, 'ascii')
    return Buffer.concat([riff, cuerpo])
}
async function agregarExif(webp, packname, author) {
    const datosExif = crearExif(packname, author)
    try {
        const mod = await import('node-webpmux')
        const WebpImage = mod.default?.Image || mod.Image || mod.default
        if (WebpImage) {
            const img = new WebpImage()
            await img.load(webp)
            img.exif = datosExif
            return await img.save(null)
        }
    } catch { }
    return insertarExifWebp(webp, datosExif)
}
function esWebpAnimado(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 22) return false
    if (buffer.toString('ascii', 12, 16) === 'VP8X' && (buffer[20] & 0x02) !== 0) return true
    return buffer.includes(Buffer.from('ANIM'))
}
const FILTRO_512 = 'scale=512:512:force_original_aspect_ratio=increase,crop=512:512,setsar=1'
async function convertirVideoWebp(buffer) {
    const id = randomBytes(6).toString('hex')
    const entrada = path.join(os.tmpdir(), `as_vid_${id}.mp4`)
    const salida = path.join(os.tmpdir(), `as_out_${id}.webp`)
    const codificar = async (fps, calidad) => {
        await execFileAsync(FFMPEG, ['-y', '-i', entrada, '-t', String(DURACION_MAXIMA), '-vf', `fps=${fps},${FILTRO_512}`, '-c:v', 'libwebp', '-lossless', '0', '-compression_level', '6', '-q:v', String(calidad), '-loop', '0', '-preset', 'picture', '-an', salida], { maxBuffer: 50 * 1024 * 1024 })
        return await fs.readFile(salida)
    }
    try {
        await fs.writeFile(entrada, buffer)
        let webp = Buffer.alloc(0)
        for (const [fps, calidad] of [[10, 50], [8, 36], [6, 24], [5, 16]]) {
            webp = await codificar(fps, calidad)
            if (webp.length <= LIMITE_WEBP) break
        }
        return webp
    } finally {
        await fs.unlink(entrada).catch(() => { })
        await fs.unlink(salida).catch(() => { })
    }
}
async function convertirImagenWebp(buffer) {
    try {
        const sharp = (await import('sharp')).default
        return await sharp(buffer, { animated: true }).rotate().resize(512, 512, { fit: 'cover', position: 'centre' }).webp({ quality: 82 }).toBuffer()
    } catch {
        const id = randomBytes(6).toString('hex')
        const entrada = path.join(os.tmpdir(), `as_img_${id}.jpg`)
        const salida = path.join(os.tmpdir(), `as_img_out_${id}.webp`)
        try {
            await fs.writeFile(entrada, buffer)
            await execFileAsync(FFMPEG, ['-y', '-i', entrada, '-vf', FILTRO_512, '-c:v', 'libwebp', '-lossless', '0', '-q:v', '80', '-an', salida])
            return await fs.readFile(salida)
        } finally {
            await fs.unlink(entrada).catch(() => { })
            await fs.unlink(salida).catch(() => { })
        }
    }
}
async function crearStickerConExif(buffer, tipo, packname, author) {
    let webp = buffer
    if (tipo === 'video') webp = await convertirVideoWebp(buffer)
    else if (tipo === 'image') webp = await convertirImagenWebp(buffer)
    return await agregarExif(webp, packname, author)
}
function duracionFfmpeg(textoError) {
    const coincidencias = [...String(textoError || '').matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)]
    if (!coincidencias.length) return 0
    const u = coincidencias[coincidencias.length - 1]
    const s = Number(u[1]) * 3600 + Number(u[2]) * 60 + Number(u[3])
    return Number.isFinite(s) ? s : 0
}
function generarOnda(base, longitud = 64) {
    const onda = Buffer.alloc(longitud)
    for (let i = 0; i < longitud; i++) {
        const byte = base && base.length ? base[(i * 19 + 7) % base.length] : i * 11
        onda[i] = 18 + (byte % 76)
    }
    return onda
}
async function convertirAOggOpus(buffer, extension = 'mp3') {
    const id = randomBytes(6).toString('hex')
    const entrada = path.join(os.tmpdir(), `ptt_in_${id}.${extension}`)
    const salida = path.join(os.tmpdir(), `ptt_out_${id}.ogg`)
    try {
        await fs.writeFile(entrada, buffer)
        const { stderr } = await execFileAsync(FFMPEG, ['-y', '-i', entrada, '-vn', '-map', '0:a:0', '-t', String(DURACION_MAXIMA), '-af', 'aresample=48000:async=1:first_pts=0', '-c:a', 'libopus', '-b:a', '48k', '-vbr', 'on', '-compression_level', '10', '-ac', '1', '-ar', '48000', '-application', 'audio', '-avoid_negative_ts', 'make_zero', '-f', 'ogg', salida], { maxBuffer: 50 * 1024 * 1024 })
        const ogg = await fs.readFile(salida)
        if (!ogg || ogg.length < 200) throw new Error('El audio está vacío o es demasiado corto.')
        return { ogg, segundosReales: duracionFfmpeg(stderr) }
    } finally {
        await fs.unlink(entrada).catch(() => { })
        await fs.unlink(salida).catch(() => { })
    }
}
async function crearMensajeAudio(sock, buffer, extension, segundosAlternativos = 0) {
    const { ogg, segundosReales } = await convertirAOggOpus(buffer, extension)
    const { audioMessage } = await prepareWAMessageMedia({ audio: ogg, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { upload: sock.waUploadToServer })
    const elegidos = segundosReales > 0 ? segundosReales : segundosAlternativos > 0 ? segundosAlternativos : 5
    audioMessage.seconds = Math.max(1, Math.min(DURACION_MAXIMA, Math.round(elegidos)))
    audioMessage.ptt = true
    audioMessage.mimetype = 'audio/ogg; codecs=opus'
    if (!audioMessage.waveform || !audioMessage.waveform.length) audioMessage.waveform = generarOnda(ogg)
    return audioMessage
}
async function enviarStickerConAudio(sock, chat, bufferSticker, animado, mensajeAudio) {
    modificarProto(proto)
    const preparado = await prepareWAMessageMedia({ sticker: bufferSticker, isAnimated: animado }, { upload: sock.waUploadToServer })
    preparado.stickerMessage.isAnimated = Boolean(animado)
    preparado.stickerMessage.audioMessage = mensajeAudio
    const carga = { __proto__: preparado, audioStickerMessage: { message: preparado }, messageContextInfo: { messageSecret: randomBytes(32) } }
    await sock.relayMessage(chat, carga, {})
}
function iniciarSesion({ m, sock, stickerBuffer, isAnimated, packname, author }) {
    const clave = claveSesion(m)
    eliminarSesion(clave)
    const timer = setTimeout(() => {
        if (sesiones.has(clave)) {
            sesiones.delete(clave)
            sock.sendMessage(m.chat, { text: `⏰ *sᴇsɪᴏ́ɴ ғɪɴᴀʟɪᴢᴀᴅᴀ*\n\n> Pasaron ${SEGUNDOS_SESION} segundos. Vuelve a usar el comando con tu imagen para crear otro Audio Sticker.` }, { quoted: m }).catch(() => { })
        }
    }, SEGUNDOS_SESION * 1000)
    sesiones.set(clave, { stickerBuffer, isAnimated, packname, author, expiresAt: Date.now() + SEGUNDOS_SESION * 1000, processing: false, timer })
    return m.reply(`🔊 *ᴀᴜᴅɪᴏ sᴛɪᴄᴋᴇʀ ʟɪsᴛᴏ ᴘᴀʀᴀ ᴇʟ sᴏɴɪᴅᴏ*\n\n> Guardé tu sticker durante *${SEGUNDOS_SESION} segundos*.\n\n╭─「 *sɪɢᴜɪᴇɴᴛᴇ ᴘᴀsᴏ* 」\n│ ◦ *Responde a un audio o nota de voz* con \`${m.prefix}${m.command}\`\n│ ◦ Duración máxima: \`${DURACION_MAXIMA} segundos\`\n│ ◦ Tipo: \`${isAnimated ? 'GIF animado' : 'Imagen estática'}\`\n│ ◦ Cancelar: \`${m.prefix}${m.command} cancelar\`\n╰───────────────`)
}
async function combinarConAudio(m, sock, sesion, nodoAudio, infoAudio) {
    const clave = claveSesion(m)
    sesion.processing = true
    await m.react('🕕')
    try {
        const audioBuffer = await descargar(nodoAudio)
        if (!audioBuffer) throw new Error('No se pudo descargar el audio.')
        const mensajeAudio = await crearMensajeAudio(sock, audioBuffer, extensionAudio(infoAudio), infoAudio.seconds)
        await enviarStickerConAudio(sock, m.chat, sesion.stickerBuffer, sesion.isAnimated, mensajeAudio)
        eliminarSesion(clave)
        await m.react('✅')
    } catch (error) {
        sesion.processing = false
        console.error('[AUDIO STICKER]', error)
        await m.react('☢')
        await m.reply(`❌ No se pudo combinar el audio con el sticker: ${error?.message || error}`)
    }
}
async function handler(m, { sock, prefix, command, args }) {
  // FIX v3 - prefix y command
  if (prefix) m.prefix = prefix
  if (command) m.command = command
  if (args) m.args = args
  if (!m.prefix) m.prefix = '.'
  if (!m.command) m.command = 's2'
  // FIX v2 - usa remoteJid si m.chat viene vacio
  if (!m.chat) m.chat = m.key?.remoteJid || m.from
  if (!m.reply) m.reply = (texto) => sock.sendMessage(m.chat, { text: texto }, { quoted: m })
  if (!m.react) m.react = (emoji) => sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } })

    const clave = claveSesion(m)
    const sesionActiva = sesiones.get(clave)
    const texto = (m.args || []).join(' ').trim()
    if (/^(cancelar|cancel|stop)$/i.test(texto)) {
        if (!sesionActiva) return m.reply('⚠️ No tienes ninguna sesión de Audio Sticker activa.')
        eliminarSesion(clave)
        await m.react('✅')
        return m.reply('✅ Sesión de Audio Sticker cancelada.')
    }
    if (sesionActiva && Date.now() > sesionActiva.expiresAt) eliminarSesion(clave)
    const sesion = sesiones.get(clave)
    const citado = m.quoted
    const infoPropia = infoMedia(m)
    const infoCitada = infoMedia(citado)
    const visualPropio = esVisual(infoPropia.kind)
    const visualCitado = esVisual(infoCitada.kind)
    const audioCitado = infoCitada.kind === 'audio'
    if (sesion && !sesion.processing && audioCitado && !visualPropio) return combinarConAudio(m, sock, sesion, citado, infoCitada)
    if (!visualPropio && !visualCitado) {
        if (audioCitado) return m.reply(`⚠️ *ғᴀʟᴛᴀ ʟᴀ ɪᴍᴀɢᴇɴ*\n\n> Primero responde a una *foto, sticker o video* con \`${m.prefix}${m.command}\`.\n> Luego tendrás *${SEGUNDOS_SESION} segundos* para responder a un audio con el mismo comando.`)
        if (sesion) {
            const restantes = Math.max(1, Math.ceil((sesion.expiresAt - Date.now()) / 1000))
            return m.reply(`⏳ *sᴇsɪᴏ́ɴ ᴀᴄᴛɪᴠᴀ (${restantes}s)*\n\n> Responde a un *audio o nota de voz* con \`${m.prefix}${m.command}\`.\n> Cancelar: \`${m.prefix}${m.command} cancelar\``)
        }
        return m.reply(`🔊 *ᴀᴜᴅɪᴏ sᴛɪᴄᴋᴇʀ*\n\n> Crea stickers que suenan al tocarlos.\n\n╭─「 *ғᴏᴛᴏ / sᴛɪᴄᴋᴇʀ* 」\n│ 1. Responde a la foto con \`${m.prefix}${m.command}\`\n│ 2. Responde a un audio con \`${m.prefix}${m.command}\`\n│    (tienes ${SEGUNDOS_SESION}s, máx. ${DURACION_MAXIMA}s de audio)\n╰───────────────\n\n╭─「 *ᴠɪᴅᴇᴏ* 」\n│ ◦ Responde a un video (máx. ${DURACION_MAXIMA}s) con \`${m.prefix}${m.command}\`\n│ ◦ Usará el sonido del propio video\n│ ◦ Pack personalizado: \`${m.prefix}${m.command} Pack|Autor\`\n╰───────────────`)
    }
    await m.react('🕕')
    try {
        modificarProto(proto)
        const [packPersonal, autorPersonal] = texto.includes('|') ? texto.split('|').map(s => s.trim()) : [texto, '']
        const packname = packPersonal || config.sticker?.packname || 'Miku Nakano'
        const author = autorPersonal || config.sticker?.author || m.pushName || 'Sticker'
        const nodoVisual = visualPropio ? m : citado
        const infoVisual = visualPropio ? infoPropia : infoCitada
        const esVideo = infoVisual.kind === 'video'
        if (esVideo && infoVisual.seconds > DURACION_MAXIMA) {
            await m.react('☢')
            return m.reply(`⚠️ El video no puede durar más de ${DURACION_MAXIMA} segundos.`)
        }
        const visualBuffer = await descargar(nodoVisual)
        if (!visualBuffer) throw new Error('No se pudo descargar la imagen/video.')
        let stickerBuffer
        let isAnimated = false
        if (infoVisual.kind === 'webp') {
            stickerBuffer = await agregarExif(visualBuffer, packname, author)
            isAnimated = esWebpAnimado(visualBuffer)
        } else {
            stickerBuffer = await crearStickerConExif(visualBuffer, infoVisual.kind, packname, author)
            isAnimated = esVideo || esWebpAnimado(stickerBuffer)
        }
        if (esVideo) {
            const mensajeAudio = await crearMensajeAudio(sock, visualBuffer, 'mp4', infoVisual.seconds)
            await enviarStickerConAudio(sock, m.chat, stickerBuffer, isAnimated, mensajeAudio)
            await m.react('✅')
            return
        }
        return iniciarSesion({ m, sock, stickerBuffer, isAnimated, packname, author })
    } catch (error) {
        console.error('[AUDIO STICKER]', error)
        await m.react('☢')
        await m.reply(`❌ Error: ${error?.message || error}`)
    }
}
export default { command: 's2', category: 'Sticker', desc: 'Audio Sticker', run: async (sock, m, ctx) => await handler(m, { sock, ...ctx }) }
export { handler }
