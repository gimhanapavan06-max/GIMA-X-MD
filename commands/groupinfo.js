module.exports = {
  name: 'groupinfo', emoji: '👥', alias: ['ginfo'], desc: 'Show group details', category: 'group', group: true,
  async run({ sock, from, reply }) {
    const g = await sock.groupMetadata(from);
    const admins = g.participants.filter(p => p.admin).length;
    await reply(`*👥 ${g.subject}*\n\nMembers: ${g.participants.length}\nAdmins: ${admins}\nCreated: ${new Date(g.creation * 1000).toDateString()}\n\n${g.desc || ''}`);
  }
};
