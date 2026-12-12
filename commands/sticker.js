const { downloadMediaMessage, normalizeMessageContent } = require('@whiskeysockets/baileys');

module.exports = {
  name: 'sticker', emoji: '🖼️', alias: ['s'], desc: 'Image/video to sticker', category: 'sticker',
  async run({ sock, m, from, reply, config, logger }) {
    let Sticker;
    try { ({ Sticker } = require('wa-sticker-formatter')); }
    catch { return reply('❌ Sticker module is not installed on this server.'); }
    const ctx = normalizeMessageContent(m.message)?.extendedTextMessage?.contextInfo;
    let target = m;
    if (ctx?.quotedMessage) target = { key: { remoteJid: from, id: ctx.stanzaId, participant: ctx.participant }, message: ctx.quotedMessage };
    const c = normalizeMessageContent(target.message) || {};
    if (!c.imageMessage && !c.videoMessage) return reply(`📌 Send or reply to an image/short video with *${config.prefix}sticker*`);
    const buffer = await downloadMediaMessage(target, 'buffer', {}, { logger, reuploadRequest: sock.updateMediaMessage });
    const sticker = new Sticker(buffer, { pack: config.stickerPack, author: config.stickerAuthor, type: 'full', quality: 60 });
    await sock.sendMessage(from, await sticker.toMessage(), { quoted: m });
  }
};
