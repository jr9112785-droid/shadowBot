import fs from 'fs';
import path from 'path';

const OWNER = '5493765065759';

export default {
  command: 'getcode',
  category: 'Owner',
  desc: 'Ver el codigo de un plugin',
  run: async (sock, m, extra = {}) => {
    let jid = extra.jid || m.key?.remoteJid;
    let candidatos = [extra.sender, extra.participant, m.sender, m.author, m.participant, m.key?.participant, m.key?.participantAlt, m.key?.remoteJid].filter(Boolean);
    let esOwner = candidatos.some(c => {
      let n = String(c).split('@')[0].replace(/[^0-9]/g, '');
      return n === OWNER || n.endsWith(OWNER) || OWNER.endsWith(n);
    });
    if (!esOwner) {
      return sock.sendMessage(jid, { text: '❌ *ACCESO DENEGADO*\nSolo el owner puede usar este comando.' }, { quoted: m });
    }

    let nombre = '';
    if (extra.args && extra.args.length) {
      nombre = String(extra.args[0]).toLowerCase();
    } else {
      let raw = (extra.text || '').trim().replace(/^\.?getcode\s*/i, '').trim();
      nombre = raw.split(/\s+/)[0]?.toLowerCase() || '';
    }
    nombre = nombre.replace(/\.js$/i, '');
    if (!nombre) {
      return sock.sendMessage(jid, { text: '🌑 *GETCODE*\n\nUso: `.getcode nombre`\nEjemplo: `.getcode 8ball`\n\nUsa `.listcode` para ver todos.' }, { quoted: m });
    }

    let filePath = path.join(process.cwd(), 'plugins', nombre + '.js');
    if (!fs.existsSync(filePath)) {
      return sock.sendMessage(jid, { text: `❌ No existe el plugin *${nombre}*\n\nUsa \`.listcode\` para ver todos.` }, { quoted: m });
    }

    let code = fs.readFileSync(filePath, 'utf8');
    let size = (fs.statSync(filePath).size / 1024).toFixed(1);

    // Si es muy largo, lo manda como archivo para que no se corte
    if (code.length > 3000) {
      await sock.sendMessage(jid, { document: Buffer.from(code), mimetype: 'text/javascript', fileName: nombre + '.js', caption: `🌑 *GETCODE - ${nombre}*\n› Tamaño: ${size} KB\n› Líneas: ${code.split('\n').length}` }, { quoted: m });
    } else {
      await sock.sendMessage(jid, { text: `🌑 *GETCODE - ${nombre}* - ${size} KB\n\n\`\`\`js\n${code}\n\`\`\`` }, { quoted: m });
    }
  }
};
