const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const config = require('../config');

const BIN = process.env.YTDLP_PATH || 'yt-dlp';
const COOKIES = path.join(__dirname, '..', 'cookies.txt');
let busy = 0;

// run yt-dlp, return path of the downloaded file (caller must call cleanup())
async function download(url, extra = []) {
  if (busy >= 2) throw new Error('Busy, try again in a moment.');
  busy++;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gima_'));
  const cleanup = () => fs.rmSync(dir, { recursive: true, force: true });
  try {
    const args = [
      '--no-playlist', '--no-warnings', '-q', '--restrict-filenames',
      '--socket-timeout', '20', '--max-filesize', config.maxFileMB + 'M',
      '-o', path.join(dir, 'file.%(ext)s'),
      ...(fs.existsSync(COOKIES) ? ['--cookies', COOKIES] : []),
      ...extra, '--', url
    ];
    await new Promise((resolve, reject) => {
      const p = spawn(BIN, args, { stdio: ['ignore', 'ignore', 'pipe'] });
      let err = '';
      p.stderr.on('data', d => (err += d));
      const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('timeout')); }, 5 * 60 * 1000);
      p.on('error', e => { clearTimeout(t); reject(new Error(e.code === 'ENOENT' ? 'yt-dlp is not installed' : e.message)); });
      p.on('close', code => { clearTimeout(t); code === 0 ? resolve() : reject(new Error(err.split('\n').filter(Boolean).pop() || 'download failed')); });
    });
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
