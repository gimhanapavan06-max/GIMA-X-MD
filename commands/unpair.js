module.exports = {
  name: 'unpair', emoji: '🗑️', desc: 'Remove a linked number', category: 'session', owner: true,
  async run({ text, reply, manager, config }) {
    if (!text) return reply(`Usage: ${config.prefix}unpair 94771234567`);
    try { await manager.remove(text); await reply('✅ Removed.'); } catch (e) { await reply('❌ ' + e.message); }
  }
};
