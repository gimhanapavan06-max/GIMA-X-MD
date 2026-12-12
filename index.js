const fs = require('fs');
const path = require('path');
const readline = require('readline');
const config = require('./config');
const { createManager } = require('./lib/sessions');
const { startWeb } = require('./lib/web');

const startTime = Date.now();

// ---- load commands ----
const commands = new Map();
for (const f of fs.readdirSync(path.join(__dirname, 'commands'))) {
  if (!f.endsWith('.js')) continue;
  try {
    const c = require(path.join(__dirname, 'commands', f));
    commands.set(c.name, c);
    (c.alias || []).forEach(a => commands.set(a, c));
  } catch (e) { console.log(`⚠️  skipped ${f}: ${e.message}`); }
}

const ask = q => new Promise(res => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question(q, a => { rl.close(); res(a.trim()); });
});

(async () => {
  const manager = createManager(commands, startTime);
  startWeb(manager);

  // auto-connect every saved session
  const saved = manager.savedNumbers();
  for (const n of saved) {
    console.log(`♻️  Loading session ${n}`);
    await manager.start(n).catch(e => console.log(`[${n}]`, e.message));
    await new Promise(r => setTimeout(r, 1000));
  }

  if (!saved.length) {
    if (config.ownerNumber === '94XXXXXXXXX') console.log('⚠️  Set ownerNumber in config.js (or OWNER_NUMBER variable).');
    if (process.stdin.isTTY) {
      const n = (await ask('Enter YOUR WhatsApp number with country code (e.g. 94771234567), or press Enter to use the web page: ')).replace(/\D/g, '');
      if (n) {
        try {
          const code = await manager.pair(n);
          console.log('\nYour pairing code: ' + code);
          console.log('WhatsApp > Linked devices > Link with phone number > enter this code\n');
        } catch (e) { console.log('❌', e.message); }
      }
    }
    console.log(`No session yet. Open the pair page (http://localhost:${config.port}) to link your number.`);
  }
})();

process.on('uncaughtException', e => console.log('uncaught:', e.message));
process.on('unhandledRejection', e => console.log('unhandled:', e?.message || e));
