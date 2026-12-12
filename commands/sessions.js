module.exports = {
  name: 'sessions', emoji: '📱', alias: ['linked'], desc: 'List linked numbers', category: 'session', owner: true,
  async run({ reply, manager, config }) {
    const l = manager.list();
    if (!l.length) return reply('No sessions.');
    await reply(`*Linked (${l.length}/${config.maxSessions})*\n` + l.map(s => `${s.online ? '🟢' : '🔴'} ${s.number}`).join('\n'));
  }
};
