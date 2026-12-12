const fs = require('fs');
const yts = require('yt-search');
const { download, AUDIO, isUrl } = require('../lib/ytdlp');

module.exports = {
  name: 'song', emoji: '🎵', alias: ['play', 'mp3'], desc: 'Download a song (name or link)', category: 'download',
  async run({ sock, m, from, text, reply, config }) {
    if (!text) return reply(`🎵 Usage: ${config.prefix}song <song name or YouTube link>`);
    let v;
    if (isUrl(text)) { const id = (text.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || [])[1]; v = id && await yts({ videoId: id }); }
    else v = (await yts(text)).videos[0];
    if (!v) return reply('❌ Song not found.');
    if (v.seconds > config.maxSongMinutes * 60) return reply(`❌ Too long (max ${config.maxSongMinutes} min).`);
    await sock.sendMessage(from, {
      image: { url: v.thumbnail },
      caption: `🎶 *${v.title}*\n\n⏱ ${v.timestamp}\n👤 ${v.author.name}\n\n⏳ Downloading...\n\n${config.footer}`
    }, { quoted: m });
    let r;
    try {
      r = await download(v.url, [...AUDIO]);
      await sock.sendMessage(from, { audio: fs.readFileSync(r.file), mimetype: 'audio/mpeg', fileName: `${v.title}.mp3` }, { quoted: m });
    } catch (e) { await reply('⚠️ ' + e.message); }
    finally { r?.cleanup(); }
  }
};
