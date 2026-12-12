const http = require('http');
const fs = require('fs');
const path = require('path');
const config = require('../config');

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GIMA X MD - Pair</title><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07041a;color:#e8e4ff;font-family:system-ui,sans-serif}
.c{width:min(92vw,380px);text-align:center;padding:24px}
img{width:140px;border-radius:24px}
h1{font-size:20px;margin:12px 0 4px}p{color:#a99fe0;font-size:14px}
input,button{width:100%;box-sizing:border-box;padding:14px;margin-top:10px;border-radius:12px;border:1px solid #4b3a9c;background:#150e3a;color:#fff;font-size:16px}
button{background:#7c4dff;border:0;font-weight:600}
#out{margin-top:18px;font-size:30px;letter-spacing:3px;font-weight:700;color:#c9b8ff;word-break:break-all}
small{display:block;margin-top:10px;color:#a99fe0}
</style></head><body><div class="c"><img src="/logo.jpg"><h1>GIMA X MD</h1>
<p>Enter your WhatsApp number with country code to get a pairing code.</p>
<input id="n" inputmode="numeric" placeholder="94771234567">
<input id="k" type="password" placeholder="Password (if set)" style="display:none">
<button onclick="go()">Get pairing code</button><div id="out"></div><small id="s"></small></div>
<script>
const k=document.getElementById('k');
fetch('/api/info').then(r=>r.json()).then(i=>{if(i.needsKey)k.style.display='block'});
async function go(){
 const o=document.getElementById('out'),s=document.getElementById('s');o.textContent='...';s.textContent='';
 try{const r=await fetch('/api/pair?number='+encodeURIComponent(document.getElementById('n').value)+'&key='+encodeURIComponent(k.value));
 const j=await r.json();if(j.code){o.textContent=j.code;s.textContent='WhatsApp > Linked devices > Link with phone number > enter this code. It connects automatically.'}
 else{o.textContent='';s.textContent='❌ '+(j.error||'failed')}}catch(e){o.textContent='';s.textContent='❌ '+e.message}
}</script></body></html>`;

function isLocal(req) {
  if (req.headers['x-forwarded-for']) return false;
  const a = req.socket.remoteAddress || '';
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1';
}

function startWeb(manager) {
  const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/') return send(res, 200, PAGE, 'text/html; charset=utf-8');
    if (u.pathname === '/logo.jpg') return send(res, 200, fs.readFileSync(path.join(__dirname, '..', 'assets', 'logo.jpg')), 'image/jpeg');
    if (u.pathname === '/api/info') return send(res, 200, { needsKey: !!config.pairPassword, sessions: manager.count() });
    if (u.pathname === '/api/pair') {
      if (config.pairPassword ? u.searchParams.get('key') !== config.pairPassword : !isLocal(req))
        return send(res, 403, { error: config.pairPassword ? 'Wrong password.' : 'Set PAIR_PASSWORD to use this page remotely.' });
      try { return send(res, 200, { code: await manager.pair(u.searchParams.get('number') || '') }); }
      catch (e) { return send(res, 400, { error: e.message }); }
    }
    send(res, 404, { error: 'not found' });
  });
  server.listen(config.port, () => console.log(`🌐 Pair page: http://localhost:${config.port}`));
}

module.exports = { startWeb };
