const fs = require('fs');
const path = require('path');
const pino = require('pino');
const {
  default: makeWASocket, useMultiFileAuthState, DisconnectReason,
  fetchLatestBaileysVersion, Browsers, normalizeMessageContent, jidNormalizedUser
} = require('@whiskeysockets/baileys');
const config = require('../config');
const { num } = require('./group');

const logger = pino({ level: 'silent' });
const LOGO = path.join(__dirname, '..', 'assets', 'logo.jpg');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const getText = m => {
  const c = normalizeMessageContent(m.message) || {};
  return c.conversation || c.extendedTextMessage?.text || c.imageMessage?.caption || c.videoMessage?.caption || '';
};

let cachedVersion;
async function getVersion() {
  if (cachedVersion) return cachedVersion;
  try { cachedVersion = (await fetchLatestBaileysVersion()).version; } catch {}
  return cachedVersion; // undefined => baileys default
}

function createManager(commands, startTime) {
  fs.mkdirSync(config.sessionsDir, { recursive: true });
  const sessions = new Map(); // number -> { sock, retries, stopped }

  const manager = {
    list: () => [...sessions.entries()].map(([n, s]) => ({ number: n, online: !!s.sock?.user })),
    count: () => sessions.size,
    savedNumbers: () => fs.readdirSync(config.sessionsDir)
      .filter(d => fs.existsSync(path.join(config.sessionsDir, d, 'creds.json'))),
    async pair(number) {
      number = String(number).replace(/\D/g, '');
      if (number.length < 8 || number.length > 15) throw new Error('Invalid number (use country code, e.g. 94771234567).');
      if (sessions.has(number)) throw new Error('This number is already linked.');
      if (sessions.size >= config.maxSessions) throw new Error(`Max ${config.maxSessions} sessions reached.`);
      return start(number);
    },
    async remove(number) {
      number = String(number).replace(/\D/g, '');
      const s = sessions.get(number);
      if (!s) throw new Error('No such session.');
      s.stopped = true;
      try { await s.sock.logout(); } catch {}
      sessions.delete(number);
      fs.rmSync(path.join(config.sessionsDir, number), { recursive: true, force: true });
    },
    start: n => start(n)
  };

  // starts a session; returns pairing code if the number is not linked yet
  async function start(number) {
    const dir = path.join(config.sessionsDir, number);
    const { state, saveCreds } = await useMultiFileAuthState(dir);
    const entry = sessions.get(number) || { retries: 0 };
    sessions.set(number, entry);

    const sock = makeWASocket({
      version: await getVersion(), logger, auth: state, printQRInTerminal: false,
      browser: Browsers.ubuntu('Chrome'), markOnlineOnConnect: false, syncFullHistory: false
    });
    entry.sock = sock;
    const isMain = number === config.ownerNumber;

    let code = null;
    if (!state.creds.registered) {
      await sleep(2000);
      try {
        const raw = await sock.requestPairingCode(number);
        code = (raw.match(/.{1,4}/g) || [raw]).join('-');
      } catch (e) {
        entry.stopped = true;
        try { sock.end(); } catch {}
        sessions.delete(number);
        fs.rmSync(dir, { recursive: true, force: true });
        throw new Error('Could not get pairing code: ' + e.message);
      }
    }

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
      if (connection === 'open') {
        entry.retries = 0;
        console.log(`✅ [${number}] connected`);
        sock.sendMessage(jidNormalizedUser(sock.user.id),
          { text: `✅ *${config.botName}* connected!\nType ${config.prefix}menu` }).catch(() => {});
      }
      if (connection === 'close') {
        if (entry.stopped) return;
        const status = lastDisconnect?.error?.output?.statusCode;
        const drop = why => { console.log(`🚪 [${number}] ${why}`); sessions.delete(number); fs.rmSync(dir, { recursive: true, force: true }); };
        if (status === DisconnectReason.loggedOut) return drop('logged out, session removed');
        if (!state.creds.registered) return drop('pairing code expired / not used');
        if (status === DisconnectReason.connectionReplaced) {
          console.log(`⚠️  [${number}] session opened somewhere else (Termux AND Railway with the same session?). Stopped.`);
          sessions.delete(number); return;
        }
        entry.retries++;
        const wait = Math.min(2000 * entry.retries, 30000);
        console.log(`🔄 [${number}] reconnecting in ${wait / 1000}s...`);
        setTimeout(() => start(number).catch(e => console.log(`[${number}]`, e.message)), wait);
      }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      const m = messages[0];
      if (!m?.message) return;

      // ---- auto status (main session only) ----
      if (m.key.remoteJid === 'status@broadcast') {
        if (!isMain || m.key.fromMe) return;
        try {
          if (config.autoStatusSeen) await sock.readMessages([m.key]);
          if (config.autoStatusReact && m.key.participant) {
            const emoji = config.statusEmojis[Math.floor(Math.random() * config.statusEmojis.length)];
            await sock.sendMessage('status@broadcast', { react: { text: emoji, key: m.key } },
              { statusJidList: [jidNormalizedUser(m.key.participant), jidNormalizedUser(sock.user.id)] });
          }
        } catch (e) { console.log('status error:', e.message); }
        return;
      }

      const text = getText(m).trim();
      if (!text.startsWith(config.prefix)) return;

      const from = m.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      const isSelf = !!m.key.fromMe;
      const sender = jidNormalizedUser(isSelf ? sock.user.id : (m.key.participant || from));
      const senderNums = [num(sender), num(m.key.participantAlt), num(m.key.remoteJidAlt)];
      const isOwner = senderNums.includes(config.ownerNumber) || (isSelf && isMain);

      const mode = isMain ? config.mode : config.linkedMode;
      if (!isSelf && !isOwner && mode !== 'public') return;

      const [name, ...args] = text.slice(config.prefix.length).split(/\s+/);
      const cmd = commands.get(name.toLowerCase());
      if (!cmd) return;
      const reply = t => sock.sendMessage(from, { text: t }, { quoted: m });
      if (cmd.owner && !isOwner) return reply('❌ Owner only command.');
      if (cmd.group && !isGroup) return reply('❌ This command is for groups only.');

      const react = e => sock.sendMessage(from, { react: { text: e, key: m.key } }).catch(() => {});
      react(cmd.emoji || '⚡');
      try {
        await cmd.run({
          sock, m, from, args, text: args.join(' '), isGroup, sender, isOwner, isSelf,
          config, commands, startTime, manager, sessionNumber: number, logger, reply,
          sendLogo: caption => sock.sendMessage(from, { image: fs.readFileSync(LOGO), caption }, { quoted: m })
        });
      } catch (e) {
        console.error(`[${number}] error in ${name}:`, e.message);
        react('❌');
        reply('⚠️ Something went wrong with that command.').catch(() => {});
      }
    });

    return code;
  }

  return manager;
}

module.exports = { createManager };
