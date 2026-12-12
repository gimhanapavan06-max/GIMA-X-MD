const fs = require('fs');
const yts = require('yt-search');
const { download, VIDEO, isUrl } = require('../lib/ytdlp');
module.exports = {
  name: 'video', emoji: '🎬', alias: ['ytmp4'], desc: 'Download a YouTube video', category: 'download',
  async run({ sock, m, from, text, reply, config }) {
    if (!text) return reply(`🎬 Usage: ${config.prefix}video <name or YouTube link>`);
    let url = text, title = 'video';
    if (!isUrl(text)) { const v = (await yts(text)).videos[0]; if (!v) return reply('❌ Not found.'); url = v.url; title = v.title; }
    await reply('⏳ Downloading video...');
    let r;
    try {
      r = await download(url, [...VIDEO]);
      await sock.sendMessage(from, { video: fs.readFileSync(r.file), mimetype: 'video/mp4', caption: `🎬 ${title}\n\n${config.footer}` }, { quoted: m });
    } catch (e) { await reply('⚠️ ' + e.message); }
    finally { r?.cleanup(); }
  }
};
