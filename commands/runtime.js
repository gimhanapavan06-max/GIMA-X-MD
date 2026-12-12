module.exports = {
  name: 'runtime', emoji: '⏱️', alias: ['uptime'], desc: 'Bot uptime and memory', category: 'main',
  async run({ reply, startTime }) {
    const s = Math.floor((Date.now() - startTime) / 1000);
    const mem = (process.memoryUsage().rss / 1048576).toFixed(0);
    await reply(`⏱ Uptime: ${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s\n💾 Memory: ${mem} MB`);
  }
};
