const fs = require('fs');
const { download, VIDEO, isUrl } = require('../lib/ytdlp');
const HOST = /^https?:\/\/([\w-]+\.)?instagram\.com\//i;
module.exports = {
  name: 'insta', emoji: '📸', alias: ['ig','instagram'], desc: 'Instagram reel/video downloader', category: 'download',
  async run({ sock, m, from, text, reply, config }) {
    const url = text.split(/\s+/)[0];
    if (!isUrl(url) || !HOST.test(url)) return reply('Usage: ' + config.prefix + 'insta <Instagram link>');
    await reply('⏳ Downloading...');
    let r;
    try {
      r = await download(url, [...VIDEO]);
      await sock.sendMessage(from, { video: fs.readFileSync(r.file), mimetype: 'video/mp4', caption: config.footer }, { quoted: m });
    } catch (e) { await reply('⚠️ ' + e.message); }
    finally { r?.cleanup(); }
  }
};
