const { guardAdmin } = require('../lib/group');
module.exports = {
  name: 'tagall', emoji: '📢', desc: 'Mention all members', category: 'group', group: true,
  async run(ctx) {
    const g = await guardAdmin(ctx); if (!g) return;
    const ids = g.meta.participants.map(p => p.id);
    await ctx.sock.sendMessage(ctx.from, {
      text: `📢 *${ctx.text || 'Attention everyone!'}*\n\n` + ids.map(id => `@${id.split('@')[0]}`).join(' '),
      mentions: ids
    }, { quoted: ctx.m });
  }
};
