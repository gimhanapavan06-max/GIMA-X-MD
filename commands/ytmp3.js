const fs = require('fs');
const { download, AUDIO, isUrl } = require('../lib/ytdlp');
module.exports = {
  name: 'ytmp3', emoji: '🎧', desc: 'YouTube link to mp3 file', category: 'download',
  async run({ sock, m, from, text, reply, config }) {
    if (!isUrl(text)) return reply(`Usage: ${config.prefix}ytmp3 <YouTube link>`);
    await reply('⏳ Downloading...');
    let r;
    try {
      r = await download(text, [...AUDIO]);
      await sock.sendMessage(from, { document: fs.readFileSync(r.file), mimetype: 'audio/mpeg', fileName: 'audio.mp3' }, { quoted: m });
    } catch (e) { await reply('⚠️ ' + e.message); }
    finally { r?.cleanup(); }
  }
};
