const yts = require('yt-search');
module.exports = {
  name: 'ytsearch', emoji: '🔎', alias: ['yts'], desc: 'Search YouTube videos', category: 'search',
  async run({ reply, text, config }) {
    if (!text) return reply(`Usage: ${config.prefix}ytsearch <words>`);
    const list = (await yts(text)).videos.slice(0, 5);
    if (!list.length) return reply('No results found.');
    await reply('*🔎 YouTube results*\n\n' + list.map((v, i) =>
      `${i + 1}. *${v.title}*\n   ⏱ ${v.timestamp} | 👁 ${v.views.toLocaleString()}\n   ${v.url}`).join('\n\n'));
  }
};
