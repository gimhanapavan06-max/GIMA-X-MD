const { guardAdmin } = require('../lib/group');
module.exports = {
  name: 'hidetag', emoji: '🫥', alias: ['ht'], desc: 'Silent mention everyone', category: 'group', group: true,
  async run(ctx) {
    const g = await guardAdmin(ctx); if (!g) return;
    await ctx.sock.sendMessage(ctx.from, { text: ctx.text || '📢', mentions: g.meta.participants.map(p => p.id) });
  }
};
