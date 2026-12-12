const { guardAdmin, getTarget } = require('../lib/group');
module.exports = {
  name: 'kick', emoji: '🚪', desc: 'Remove a member (mention/reply)', category: 'group', group: true,
  async run(ctx) {
    const g = await guardAdmin(ctx); if (!g) return;
    const t = getTarget(ctx.m, ctx.args);
    if (!t) return ctx.reply('Usage: .kick @mention (or reply to their message)');
    try {
      await ctx.sock.groupParticipantsUpdate(ctx.from, [t], 'remove');
      await ctx.reply('🚪 Removed.');
    } catch (e) { await ctx.reply('❌ Failed: ' + (e.message || 'error')); }
  }
};
