const ORDER = ['group', 'main', 'download', 'sticker', 'search', 'session'];
const ICON = { group: '👥', main: '🏠', download: '📥', sticker: '🖼️', search: '🔍', session: '🔐' };

module.exports = {
  name: 'menu', emoji: '📜', alias: ['help', 'list'], desc: 'Show all commands', category: 'main',
  async run({ sendLogo, commands, config, startTime }) {
    const uniq = [...new Set(commands.values())];
    const groups = {};
    for (const c of uniq) (groups[c.category || 'main'] ||= []).push(c);
    const s = Math.floor((Date.now() - startTime) / 1000);
    const up = `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m`;

    let out = `╭━━━〔 *${config.botName}* 〕━━━╮\n` +
      `┃ 👤 Owner : ${config.ownerName}\n┃ 🔣 Prefix : ${config.prefix}\n┃ 🌐 Mode : ${config.mode}\n` +
      `┃ 📜 Commands : ${uniq.length}\n┃ ⏱️ Uptime : ${up}\n╰━━━━━━━━━━━━━━━━╯\n`;
    const cats = [...ORDER.filter(k => groups[k]), ...Object.keys(groups).filter(k => !ORDER.includes(k))];
    for (const cat of cats) {
      out += `\n╭─〔 ${ICON[cat] || '📦'} *${cat.toUpperCase()}* 〕\n`;
      for (const c of groups[cat].sort((a, b) => a.name.localeCompare(b.name))) out += `│ ➤ ${config.prefix}${c.name}\n`;
      out += `╰──────────\n`;
    }
    out += `\n${config.footer}`;
    await sendLogo(out);
  }
};
