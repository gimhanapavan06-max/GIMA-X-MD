const { guardAdmin, getTarget } = require('../lib/group');
module.exports = {
  name: 'add', emoji: '➕', desc: 'Add a number (.add 9477...)', category: 'group', group: true,
  async run(ctx) {
    const g = await guardAdmin(ctx); if (!g) return;
    const t = getTarget(ctx.m, ctx.args);
    if (!t) return ctx.reply('Usage: .add 94771234567');
    try {
      await ctx.sock.groupParticipantsUpdate(ctx.from, [t], 'add');
      await ctx.reply('✅ Added (or invite sent).');
    } catch (e) { await ctx.reply('❌ Failed: ' + (e.message || 'error')); }
  }
};
