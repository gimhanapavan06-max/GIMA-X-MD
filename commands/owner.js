module.exports = {
  name: 'owner', emoji: '👑', desc: 'Show owner contact', category: 'main',
  async run({ sock, from, m, config }) {
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${config.ownerName}\nTEL;type=CELL;waid=${config.ownerNumber}:+${config.ownerNumber}\nEND:VCARD`;
    await sock.sendMessage(from, { contacts: { displayName: config.ownerName, contacts: [{ vcard }] } }, { quoted: m });
  }
};
