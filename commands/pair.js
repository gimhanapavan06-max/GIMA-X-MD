module.exports = {
  name: 'pair', emoji: '🔑', desc: 'Link another number', category: 'session',
  async run({ text, reply, isOwner, config, manager }) {
    if (config.pairAccess === 'owner' && !isOwner) return reply('❌ Only the owner can link numbers.');
    if (!text) return reply(`Usage: ${config.prefix}pair 94771234567`);
    await reply('⏳ Generating pairing code...');
    try {
      const code = await manager.pair(text);
      await reply(`🔑 *Pairing code:* ${code}\n\nOn that phone: WhatsApp > Linked devices > Link with phone number > enter the code (within 1 minute).\nIt connects automatically and reconnects after restarts.`);
    } catch (e) { await reply('❌ ' + e.message); }
  }
};
