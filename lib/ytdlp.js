const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const config = require('../config');

const BIN = process.env.YTDLP_PATH || 'yt-dlp';
let COOKIES = path.join(__dirname, '..', 'cookies.txt');
if (process.env.YT_COOKIES_B64) {
  try {
    COOKIES = path.join(os.tmpdir(), 'yt_cookies.txt');
    fs.writeFileSync(COOKIES, Buffer.from(process.env.YT_COOKIES_B64, 'base64'));
  } catch (e) { console.log('cookies error:', e.message); }
}
const PROXY = process.env.YTDLP_PROXY;
let busy = 0;

function run(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(BIN, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', d => (err += d));
    const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('timeout')); }, 4 * 60 * 1000);
    p.on('error', e => { clearTimeout(t); reject(new Error(e.code === 'ENOENT' ? 'yt-dlp is not installed' : e.message)); });
    p.on('close', code => { clearTimeout(t); code === 0 ? resolve() : reject(new Error(err.split('\n').filter(Boolean).pop() || 'download failed')); });
  });
}

async function download(url, extra = []) {
  if (busy >= 2) throw new Error('Busy, try again in a moment.');
  busy++;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gima_'));
  const cleanup = () => fs.rmSync(dir, { recursive: true, force: true });
  try {
    const base = [
      '--no-playlist', '--no-warnings', '-q', '--restrict-filenames',
      '--socket-timeout', '20', '--max-filesize', config.maxFileMB + 'M',
      '-o', path.join(dir, 'file.%(ext)s'),
      ...(fs.existsSync(COOKIES) ? ['--cookies', COOKIES] : []),
      ...(PROXY ? ['--proxy', PROXY] : [])
    ];
    const yt = /(youtube\.com|youtu\.be)/i.test(url);
    const attempts = yt ? [
      ['--js-runtimes', 'node'],
      ['--js-runtimes', 'node', '--extractor-args', 'youtube:player_client=android_vr,tv'],
      ['--extractor-args', 'youtube:player_client=ios,mweb'],
      []
    ] : [[]];
    let lastErr;
    for (const a of attempts) {
      try {
        for (const f of fs.readdirSync(dir)) fs.rmSync(path.join(dir, f), { force: true });
        await run([...base, ...a, ...extra, '--', url]);
        lastErr = null; break;
      } catch (e) { lastErr = e; if (/not installed|timeout/.test(e.message)) break; }
    }
    if (lastErr) {
      if (/not a bot|Sign in to confirm/i.test(lastErr.message))
        throw new Error('YouTube blocked this server (bot check). The owner must add YouTube cookies, or run the bot on Termux.');
      if (/403/.test(lastErr.message)) throw new Error('YouTube refused the download (403). Try again later.');
      throw lastErr;
    }
    const f = fs.readdirSync(dir)[0];
    if (!f) throw new Error('No file produced (maybe too large)');
    const file = path.join(dir, f);
    if (fs.statSync(file).size > config.maxFileMB * 1048576) throw new Error('File too large');
    return { file, cleanup };
  } catch (e) { cleanup(); throw e; }
  finally { busy--; }
}

const AUDIO = ['-x', '--audio-format', 'mp3', '--audio-quality', '5'];
const VIDEO = ['-f', 'bv*[height<=720]+ba/b[height<=720]/b', '--merge-output-format', 'mp4'];
const isUrl = s => /^https?:\/\/\S+$/i.test(s);

module.exports = { download, AUDIO, VIDEO, isUrl };
