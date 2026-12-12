module.exports = {
  name: 'alive', emoji: '💚', desc: 'Check if bot is online', category: 'main',
  async run({ sendLogo, config, startTime }) {
    const s = Math.floor((Date.now() - startTime) / 1000);
    await sendLogo(`👋 *${config.botName}* is alive!\n⏱ Uptime: ${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s\n\n${config.footer}`);
  }
};
