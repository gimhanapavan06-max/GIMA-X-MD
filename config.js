const path = require('path');
const env = process.env;
// Everything can be set with environment variables (Railway) or edited here (Termux).
module.exports = {
  botName: 'GIMA X MD',
  prefix: env.PREFIX || '.',
  // Your number, country code, no + (e.g. 94771234567)
  ownerNumber: (env.OWNER_NUMBER || '94XXXXXXXXX').replace(/\D/g, ''),
  ownerName: env.OWNER_NAME || 'GIMA',
  // Main (owner) session: 'public' = everyone can use commands, 'private' = owner only
  mode: env.MODE || 'public',
  // Sessions of other linked numbers: 'self' = only that number itself, 'public' = everyone
  linkedMode: env.LINKED_MODE || 'self',
  // Who may run .pair in chat: 'owner' or 'public'
  pairAccess: env.PAIR_ACCESS || 'owner',
  // Password for the web pairing page. Empty = web page works only on localhost (Termux).
  pairPassword: env.PAIR_PASSWORD || '',
  maxSessions: parseInt(env.MAX_SESSIONS) || 5,
  // Railway: mount a volume at /data and set SESSIONS_DIR=/data/sessions
  sessionsDir: env.SESSIONS_DIR || path.join(__dirname, 'sessions'),
  port: parseInt(env.PORT) || 3000,

  stickerPack: 'GIMA X MD',
  stickerAuthor: 'GIMA',
  footer: '> ⚡ Powered by GIMA X MD',

  // main session only
  autoStatusSeen: true,
  autoStatusReact: true,
  statusEmojis: ['💚', '🔥', '😍', '👌', '💯', '😎', '❤️', '🥰'],

  maxFileMB: 60,          // max download size sent to WhatsApp
  maxSongMinutes: 15
};
