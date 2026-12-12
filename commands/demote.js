const { guardAdmin, getTarget } = require('../lib/group');
module.exports = {
  name: 'demote', emoji: '⬇️', desc: 'Remove admin rights', category: 'group', group: true,
  async run(ctx) {
    const g = await guardAdmin(ctx); if (!g) return;
    const t = getTarget(ctx.m, ctx.args);
    if (!t) return ctx.reply('Usage: .demote @mention (or reply to their message)');
    try {
      await ctx.sock.groupParticipantsUpdate(ctx.from, [t], 'demote');
      await ctx.reply('⬇️ Admin rights removed.');
    } catch (e) { await ctx.reply('❌ Failed: ' + (e.message || 'error')); }
  }
};
