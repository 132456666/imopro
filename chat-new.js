// IMO Pro - chat server (v2: नया डिज़ाइन)
// चलाने का तरीका: node chat.js
const http = require('http');
const { WebSocketServer } = require('ws');

const PAGE = `<!doctype html>
<html lang="hi"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#075e54">
<title>IMO Pro</title>
<style>
:root{
  --green:#075e54; --green2:#128c7e; --accent:#25d366;
  --bg:#e9e4dc; --card:#ffffff; --text:#111b21; --sub:#667781;
  --mine:#d9fdd3; --theirs:#ffffff; --bar:#f0f2f5; --shadow:0 1px 2px rgba(0,0,0,.15);
}
@media (prefers-color-scheme: dark){
  :root{
    --bg:#0b141a; --card:#1f2c34; --text:#e9edef; --sub:#8696a0;
    --mine:#005c4b; --theirs:#1f2c34; --bar:#111b21; --shadow:0 1px 2px rgba(0,0,0,.4);
  }
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%}
body{
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  background:var(--bg);color:var(--text);
  height:100vh;height:100dvh;display:flex;flex-direction:column;
}

/* ---------- लॉगिन ---------- */
#login{
  margin:auto;width:100%;max-width:380px;padding:24px;text-align:center;
}
.logo{
  width:96px;height:96px;margin:0 auto 18px;border-radius:28px;
  background:linear-gradient(135deg,var(--green),var(--accent));
  display:flex;align-items:center;justify-content:center;
  font-size:48px;box-shadow:0 8px 24px rgba(7,94,84,.35);
}
#login h1{margin:0 0 6px;font-size:30px;letter-spacing:.5px}
#login p{margin:0 0 26px;color:var(--sub);font-size:15px}
#login input{
  width:100%;font-size:18px;padding:15px 18px;border-radius:16px;
  border:2px solid transparent;background:var(--card);color:var(--text);
  box-shadow:var(--shadow);outline:none;text-align:center;
}
#login input:focus{border-color:var(--green2)}
#login button{
  width:100%;margin-top:14px;font-size:18px;font-weight:600;padding:15px;
  border:0;border-radius:16px;color:#fff;
  background:linear-gradient(135deg,var(--green),var(--green2));
  box-shadow:0 6px 16px rgba(7,94,84,.35);
}
#login button:active{transform:scale(.98)}

/* ---------- चैट ---------- */
#app{display:none;flex-direction:column;height:100%}
#top{
  display:flex;align-items:center;gap:12px;
  padding:12px 16px;padding-top:max(12px,env(safe-area-inset-top));
  background:linear-gradient(135deg,var(--green),var(--green2));color:#fff;
  box-shadow:0 2px 8px rgba(0,0,0,.25);z-index:2;
}
#top .ic{
  width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.2);
  display:flex;align-items:center;justify-content:center;font-size:22px;
}
#top .t1{font-size:19px;font-weight:700;line-height:1.2}
#top .t2{font-size:13px;opacity:.9;display:flex;align-items:center;gap:6px}
#top .dot{width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px rgba(37,211,102,.3)}

#msgs{
  flex:1;overflow-y:auto;padding:10px 10px 6px;
  display:flex;flex-direction:column;
  -webkit-overflow-scrolling:touch;
}
#empty{margin:auto;text-align:center;color:var(--sub);font-size:15px;padding:20px}
#empty .big{font-size:44px;margin-bottom:8px}

.row{display:flex;align-items:flex-end;gap:8px;margin-top:2px;animation:pop .18s ease-out}
.row.first{margin-top:10px}
.row.me{flex-direction:row-reverse}
@keyframes pop{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}

.av{
  width:32px;height:32px;flex:none;border-radius:50%;color:#fff;
  font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;
}
.av.hide{visibility:hidden}
.bubble{
  max-width:78%;padding:7px 11px 6px;border-radius:6px 16px 16px 16px;
  background:var(--theirs);box-shadow:var(--shadow);word-wrap:break-word;overflow-wrap:anywhere;
}
.row.me .bubble{background:var(--mine);border-radius:16px 6px 16px 16px}
.row:not(.first) .bubble{border-radius:16px}
.nm{font-size:13px;font-weight:700;margin-bottom:2px}
.tx{font-size:16.5px;line-height:1.35;white-space:pre-wrap}
.tm{font-size:11px;color:var(--sub);text-align:right;margin-top:2px;margin-left:14px}

#bar{
  display:flex;align-items:flex-end;gap:8px;
  padding:8px 10px;padding-bottom:max(8px,env(safe-area-inset-bottom));
  background:var(--bar);
}
#bar input{
  flex:1;font-size:17px;padding:12px 18px;border-radius:24px;border:0;outline:none;
  background:var(--card);color:var(--text);box-shadow:var(--shadow);
}
#bar button{
  width:48px;height:48px;border:0;border-radius:50%;flex:none;
  background:linear-gradient(135deg,var(--green2),var(--accent));color:#fff;
  display:flex;align-items:center;justify-content:center;
  box-shadow:0 3px 8px rgba(18,140,126,.4);
}
#bar button:active{transform:scale(.92)}
#bar svg{width:22px;height:22px;fill:#fff;margin-left:2px}
</style></head><body>

<div id="login">
  <div class="logo">💬</div>
  <h1>IMO Pro</h1>
  <p>अपना नाम लिखकर चैट शुरू करें</p>
  <input id="name" placeholder="आपका नाम" maxlength="20" autocomplete="off" onkeydown="if(event.key=='Enter')join()">
  <button onclick="join()">चैट शुरू करें</button>
</div>

<div id="app">
  <div id="top">
    <div class="ic">💬</div>
    <div>
      <div class="t1">IMO Pro</div>
      <div class="t2"><span class="dot"></span><span><span id="count">0</span> ऑनलाइन</span></div>
    </div>
  </div>
  <div id="msgs">
    <div id="empty"><div class="big">👋</div>अभी कोई मैसेज नहीं है।<br>पहला मैसेज आप भेजिए!</div>
  </div>
  <div id="bar">
    <input id="text" placeholder="मैसेज लिखें" autocomplete="off" onkeydown="if(event.key=='Enter')send()">
    <button onclick="send()" aria-label="भेजें">
      <svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>
    </button>
  </div>
</div>

<script>
var ws, me, cid, lastCid = null, tries = 0;

try { cid = localStorage.getItem('cid'); } catch (e) {}
if (!cid) {
  cid = 'c' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  try { localStorage.setItem('cid', cid); } catch (e) {}
}

function hue(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}

function join() {
  me = document.getElementById('name').value.trim();
  if (!me) return;
  try { localStorage.setItem('name', me); } catch (e) {}
  document.getElementById('login').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  connect();
}

function connect() {
  ws = new WebSocket((location.protocol == 'https:' ? 'wss://' : 'ws://') + location.host);
  ws.onopen = function () {
    tries = 0;
    ws.send(JSON.stringify({ type: 'join', name: me, cid: cid }));
  };
  ws.onmessage = function (e) {
    var d = JSON.parse(e.data);
    if (d.type == 'count') document.getElementById('count').textContent = d.n;
    if (d.type == 'msg') add(d);
    if (d.type == 'history') {
      clearMsgs();
      d.list.forEach(add);
    }
  };
  ws.onclose = function () {
    tries++;
    setTimeout(connect, Math.min(1000 * tries, 5000));
  };
}

function clearMsgs() {
  var box = document.getElementById('msgs');
  box.innerHTML = '';
  var em = document.createElement('div');
  em.id = 'empty';
  em.innerHTML = '<div class="big">👋</div>अभी कोई मैसेज नहीं है।<br>पहला मैसेज आप भेजिए!';
  box.appendChild(em);
  lastCid = null;
}

function add(d) {
  var box = document.getElementById('msgs');
  var em = document.getElementById('empty');
  if (em) em.remove();

  var mine = d.cid == cid;
  var first = d.cid != lastCid;
  lastCid = d.cid;
  var color = 'hsl(' + hue(d.name) + ',55%,42%)';

  var row = document.createElement('div');
  row.className = 'row' + (mine ? ' me' : '') + (first ? ' first' : '');

  if (!mine) {
    var av = document.createElement('div');
    av.className = 'av' + (first ? '' : ' hide');
    av.style.background = color;
    av.textContent = (d.name || '?').charAt(0).toUpperCase();
    row.appendChild(av);
  }

  var b = document.createElement('div');
  b.className = 'bubble';
  if (!mine && first) {
    var n = document.createElement('div');
    n.className = 'nm';
    n.style.color = color;
    n.textContent = d.name;
    b.appendChild(n);
  }
  var t = document.createElement('div');
  t.className = 'tx';
  t.textContent = d.text;
  var m = document.createElement('div');
  m.className = 'tm';
  m.textContent = new Date(d.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  b.appendChild(t);
  b.appendChild(m);
  row.appendChild(b);

  var atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  box.appendChild(row);
  if (atBottom || mine) box.scrollTop = box.scrollHeight;
}

function send() {
  var el = document.getElementById('text');
  var text = el.value.trim();
  if (!text || !ws || ws.readyState != 1) return;
  ws.send(JSON.stringify({ type: 'msg', text: text }));
  el.value = '';
  el.focus();
}

try {
  var saved = localStorage.getItem('name');
  if (saved) document.getElementById('name').value = saved;
} catch (e) {}
</script></body></html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(PAGE);
});

const wss = new WebSocketServer({ server });
const history = [];

function broadcastCount() {
  const n = [...wss.clients].filter(c => c.readyState === 1 && c.userName).length;
  const data = JSON.stringify({ type: 'count', n });
  wss.clients.forEach(c => c.readyState === 1 && c.send(data));
}

wss.on('connection', ws => {
  ws.on('message', raw => {
    let d;
    try { d = JSON.parse(raw); } catch { return; }
    if (d.type === 'join') {
      ws.userName = String(d.name || 'Guest').slice(0, 20);
      ws.cid = String(d.cid || '').slice(0, 60);
      ws.send(JSON.stringify({ type: 'history', list: history }));
      broadcastCount();
    }
    if (d.type === 'msg' && ws.userName) {
      const m = {
        type: 'msg',
        name: ws.userName,
        cid: ws.cid,
        text: String(d.text).slice(0, 1000),
        time: Date.now()
      };
      history.push(m);
      if (history.length > 100) history.shift();
      const out = JSON.stringify(m);
      wss.clients.forEach(c => c.readyState === 1 && c.send(out));
    }
  });
  ws.on('close', broadcastCount);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('IMO Pro चालू है! पोर्ट: ' + PORT);
});
