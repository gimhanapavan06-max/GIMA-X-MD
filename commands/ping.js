module.exports = {
  name: 'ping', emoji: '🏓', desc: 'Check response speed', category: 'main',
  async run({ sock, from, m, config, startTime, manager }) {
    const t = Date.now();
    const sent = await sock.sendMessage(from, { text: '🏓 *Pinging...*' }, { quoted: m });
    const ms = Date.now() - t;
    const s = Math.floor((Date.now() - startTime) / 1000);
    const bar = ms < 400 ? '🟢 Fast' : ms < 1200 ? '🟡 Normal' : '🔴 Slow';
    const mem = (process.memoryUsage().rss / 1048576).toFixed(0);
    await sock.sendMessage(from, {
      text:
`╭━━━〔 ⚡ *PING* 〕━━━╮
┃ 🏓 Speed : *${ms} ms*
┃ 📶 Status : ${bar}
┃ ⏱️ Uptime : ${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m ${s % 60}s
┃ 💾 RAM : ${mem} MB
┃ 📱 Sessions : ${manager.count()}
╰━━━━━━━━━━━━━━━━╯

${config.footer}`,
      edit: sent.key
    });
  }
};
