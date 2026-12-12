const { guardAdmin, getTarget } = require('../lib/group');
module.exports = {
  name: 'promote', emoji: '⬆️', desc: 'Make member admin', category: 'group', group: true,
  async run(ctx) {
    const g = await guardAdmin(ctx); if (!g) return;
    const t = getTarget(ctx.m, ctx.args);
    if (!t) return ctx.reply('Usage: .promote @mention (or reply to their message)');
    try {
      await ctx.sock.groupParticipantsUpdate(ctx.from, [t], 'promote');
      await ctx.reply('⬆️ Promoted to admin.');
    } catch (e) { await ctx.reply('❌ Failed: ' + (e.message || 'error')); }
  }
};
