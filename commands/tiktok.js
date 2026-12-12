const fs = require('fs');
const { download, VIDEO, isUrl } = require('../lib/ytdlp');
const HOST = /^https?:\/\/([\w-]+\.)?(tiktok\.com)\//i;
module.exports = {
  name: 'tiktok', emoji: '🎶', alias: ['tt'], desc: 'TikTok video downloader', category: 'download',
  async run({ sock, m, from, text, reply, config }) {
    const url = text.split(/\s+/)[0];
    if (!isUrl(url) || !HOST.test(url)) return reply('Usage: ' + config.prefix + 'tiktok <TikTok link>');
    await reply('⏳ Downloading...');
    let r;
    try {
      r = await download(url, [...VIDEO]);
      await sock.sendMessage(from, { video: fs.readFileSync(r.file), mimetype: 'video/mp4', caption: config.footer }, { quoted: m });
    } catch (e) { await reply('⚠️ ' + e.message); }
    finally { r?.cleanup(); }
  }
};
