const num = j => (j || '').split('@')[0].split(':')[0];

// admin info for a group (works with both phone and LID ids)
async function groupInfo(sock, from, senderJid) {
  const meta = await sock.groupMetadata(from);
  const idsOf = p => [num(p.id), num(p.phoneNumber), num(p.lid)].filter(Boolean);
  const adminSet = new Set(meta.participants.filter(p => p.admin).flatMap(idsOf));
  const me = [num(sock.user.id), num(sock.user.lid)].filter(Boolean);
  return {
    meta,
    isAdmin: adminSet.has(num(senderJid)),
    isBotAdmin: me.some(n => adminSet.has(n))
  };
}

// who is the command about? mention > replied message > number in text
function getTarget(m, args) {
  const c = m.message?.extendedTextMessage?.contextInfo;
  if (c?.mentionedJid?.length) return c.mentionedJid[0];
  if (c?.participant) return c.participant;
  const n = (args.join(' ').match(/\d{7,15}/) || [])[0];
  return n ? n + '@s.whatsapp.net' : null;
}

// common guard for admin commands. returns true if allowed.
async function guardAdmin(ctx) {
  const { sock, from, sender, isOwner, isSelf, reply } = ctx;
  const g = await groupInfo(sock, from, sender);
  if (!(isOwner || isSelf || g.isAdmin)) { await reply('❌ Admins only.'); return null; }
  if (!g.isBotAdmin) { await reply('❌ Make me an admin first.'); return null; }
  return g;
}

module.exports = { num, groupInfo, getTarget, guardAdmin };
