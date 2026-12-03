import makeWASocket, { Browsers, makeCacheableSignalKeyStore, fetchLatestBaileysVersion, DisconnectReason, jidDecode, useMultiFileAuthState } from '@whiskeysockets/baileys';
import NodeCache from 'node-cache';
import qrcode from "qrcode";
import pino from 'pino';
import fs from 'fs';
import path from 'path';
import chalk from 'chalk';

if (!global.conns) global.conns = [];
const msgRetryCounterCache = new NodeCache({ stdTTL: 0, checkperiod: 0 });
const userDevicesCache = new NodeCache({ stdTTL: 0, checkperiod: 0 });
let reintentos = {};
let commandFlags = {};

const cleanJid = (jid = '') => jid.replace(/:\d+/, '').split('@')[0];

export async function startSubBot(msg, client, caption = '', isCode = false, phone = '', chatId = '', isCommand = false) {
  const id = phone || (msg?.sender || '').split('@')[0];
  const sessionFolder = `./Sessions/Subs/${id}`;
  const senderId = msg?.sender;

  const { state, saveCreds } = await useMultiFileAuthState(sessionFolder);
  const { version } = await fetchLatestBaileysVersion();

  const clientes = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: Browsers.windows('Chrome'),
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' })) },
    shouldIgnoreJid: (jid) => jid.endsWith('@broadcast'),
    markOnlineOnConnect: true,
    generateHighQualityLinkPreview: true,
    syncFullHistory: false,
    keepAliveIntervalMs: 30_000,
    msgRetryCounterCache,
    userDevicesCache,
    getMessage: async (key) => undefined,
  });

  clientes.isInit = false;
  clientes.commandTriggered = isCommand;
  clientes.triggerSender = senderId;
  clientes.triggerChatId = chatId;
  clientes.triggerClient = client;
  clientes.triggerIsCode = isCode;
  clientes.sessionFolder = sessionFolder;
  
  clientes.ev.on('creds.update', saveCreds);

  clientes.decodeJid = (jid) => {
    if (!jid) return jid;
    if (/:\d+@/gi.test(jid)) {
      const decode = jidDecode(jid) || {};
      return (decode.user && decode.server && decode.user + '@' + decode.server) || jid;
    }
    return jid;
  };

  clientes.ev.on('connection.update', async ({ connection, lastDisconnect, isNewLogin, qr }) => {
    if (isNewLogin) clientes.isInit = false;

    if (connection === 'open') {
      clientes.uptime = Date.now();
      clientes.isInit = true;
      clientes.userId = cleanJid(clientes.user?.id?.split('@')[0]);
      
      if (!global.conns.find((c) => c.userId === clientes.userId)) {
        global.conns.push(clientes);
      }
      delete reintentos[clientes.userId || id];
      console.log(chalk.green(`[ ✿ ] SUB-BOT conectado: ${clientes.userId}`));

      if (clientes.commandTriggered && clientes.triggerClient && clientes.triggerChatId) {
        await client.sendMessage(msg.chat, { text: `✎ Has conectado un nuevo Sub-Bot de *ShadowBot*.` }, { quoted: msg })
        clientes.commandTriggered = false;
        if (commandFlags[clientes.triggerSender]) delete commandFlags[clientes.triggerSender];
      }
    }

    if (connection === 'close') {
      const botId = clientes.userId || id;
      const reason = lastDisconnect?.error?.output?.statusCode || lastDisconnect?.reason || 0;
      const intentos = reintentos[botId] || 0;
      reintentos[botId] = intentos + 1;

      if ([401, 403].includes(reason)) {
        if (intentos < 3) {
          setTimeout(() => startSubBot(msg, client, caption, isCode, phone, chatId, isCommand), 3000);
        } else {
          try { fs.rmSync(sessionFolder, { recursive: true, force: true }); } catch {}
          delete reintentos[botId];
        }
        return;
      }
      setTimeout(() => startSubBot(msg, client, caption, isCode, phone, chatId, isCommand), 3000);
    }

    if (qr && isCode && phone && client && chatId && commandFlags[senderId]) {
      try {
        let codeGen = await clientes.requestPairingCode(phone);
        codeGen = codeGen.match(/.{1,4}/g)?.join("-") || codeGen;
        const msg2 = await msg.reply(caption);
        const msgCode = await msg.reply(codeGen);
        delete commandFlags[senderId];
        setTimeout(async () => {
          try {
            await client.sendMessage(chatId, { delete: msg2.key });
            await client.sendMessage(chatId, { delete: msgCode.key });
          } catch {}
        }, 60000);
      } catch (err) { console.error("[Código Error]", err); }
    }
    
    if (qr && !isCode && client && chatId && commandFlags[senderId]) {
      try {
        const msgQR = await client.sendMessage(msg.chat, { image: await qrcode.toBuffer(qr, { scale: 8 }), caption }, { quoted: msg });
        delete commandFlags[senderId];
        setTimeout(async () => {
          try { await client.sendMessage(chatId, { delete: msgQR.key }); } catch {}
        }, 60000);
      } catch (err) { console.error("[QR Error]", err); }
    }
  });
  return clientes;
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  commandFlags[m.sender] = true;
  const rtx = '`✤` Vincula tu *cuenta* usando el *codigo.*\n\n> ✥ Sigue las *instrucciones*\n\n*›* Click en los *3 puntos*\n*›* Toque *dispositivos vinculados*\n*›* Vincular *nuevo dispositivo*\n*›* Selecciona *Vincular con el número de teléfono*\n\nꕤ *`Importante`*\n> Este *Código* solo funciona en el *número que lo solicito*';
  const rtx2 = "`✤` Vincula tu *cuenta* usando *codigo qr.*\n\n> ✥ Sigue las *instrucciones*\n\n*›* Click en los *3 puntos*\n*›* Toque *dispositivos vinculados*\n*›* Vincular *nuevo dispositivo*\n*›* Escanea el código *QR.*";

  const isCode = /^(code)$/.test(command);
  const caption = isCode ? rtx : rtx2;
  const phone = args[0] ? args[0].replace(/\D/g, '') : m.sender.split('@')[0];

  await startSubBot(m, conn, caption, isCode, phone, m.chat, true);
};

handler.help = ['code', 'qr'];
handler.tags = ['socket'];
handler.command = ['code', 'qr'];
export default handler;
