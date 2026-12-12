module.exports = {
  name: 'ping', desc: 'Check response speed', category: 'main',
  async run({ sock, from, m }) {
    const t = Date.now();
    const s = await sock.sendMessage(from, { text: '🏓 Pinging...' }, { quoted: m });
    await sock.sendMessage(from, { text: `🏓 Pong! ${Date.now() - t} ms`, edit: s.key });
  }
};
