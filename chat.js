// IMO Pro - chat server (v3: ✓✓ निशान, टाइपिंग, फोटो, ऑनलाइन लिस्ट)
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
  --green:#075e54; --green2:#128c7e; --accent:#25d366; --blue:#53bdeb;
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
#login{margin:auto;width:100%;max-width:380px;padding:24px;text-align:center}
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
#app{display:none;flex-direction:column;height:100%;position:relative}
#top{
  display:flex;align-items:center;gap:12px;
  padding:12px 16px;padding-top:max(12px,env(safe-area-inset-top));
  background:linear-gradient(135deg,var(--green),var(--green2));color:#fff;
  box-shadow:0 2px 8px rgba(0,0,0,.25);z-index:3;
}
#top .ic{
  width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.2);
  display:flex;align-items:center;justify-content:center;font-size:22px;flex:none;
}
#top .who{flex:1;min-width:0}
#top .t1{font-size:19px;font-weight:700;line-height:1.2}
#top .t2{font-size:13px;opacity:.92;display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#top .dot{width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px rgba(37,211,102,.3);flex:none}
#conn{font-size:12px;opacity:.9;display:none}

#panel{
  display:none;position:absolute;top:68px;left:10px;right:10px;z-index:5;
  background:var(--card);border-radius:16px;box-shadow:0 8px 28px rgba(0,0,0,.35);
  max-height:55%;overflow-y:auto;padding:8px;
}
#panel .h{font-size:13px;color:var(--sub);padding:6px 10px}
.u{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:10px}
.u .nmx{font-size:16px;flex:1}
.u .you{font-size:12px;color:var(--sub)}
.u .on{width:9px;height:9px;border-radius:50%;background:var(--accent)}

#msgs{
  flex:1;overflow-y:auto;padding:10px 10px 6px;
  display:flex;flex-direction:column;-webkit-overflow-scrolling:touch;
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
.bubble.pic{padding:4px 4px 5px}
.bubble.pic .nm{padding:3px 7px 0}
.bubble.pic .tm{padding-right:7px}
.nm{font-size:13px;font-weight:700;margin-bottom:2px}
.tx{font-size:16.5px;line-height:1.35;white-space:pre-wrap}
.pic img{display:block;max-width:100%;max-height:300px;border-radius:12px;background:#0002}
.tm{font-size:11px;color:var(--sub);text-align:right;margin-top:2px;margin-left:14px;display:flex;justify-content:flex-end;align-items:center;gap:3px}
.tick{font-size:13px;letter-spacing:-5px;margin-right:5px;color:var(--sub);font-weight:700}
.tick.d{color:var(--sub)}
.tick.r{color:var(--blue)}

#typing{height:22px;padding:0 16px;font-size:13px;color:var(--green2);font-style:italic}

#bar{
  display:flex;align-items:flex-end;gap:8px;
  padding:8px 10px;padding-bottom:max(8px,env(safe-area-inset-bottom));
  background:var(--bar);
}
#bar input[type=text]{
  flex:1;min-width:0;font-size:17px;padding:12px 18px;border-radius:24px;border:0;outline:none;
  background:var(--card);color:var(--text);box-shadow:var(--shadow);
}
#bar button{
  width:48px;height:48px;border:0;border-radius:50%;flex:none;
  display:flex;align-items:center;justify-content:center;
}
#bar button:active{transform:scale(.92)}
#send{background:linear-gradient(135deg,var(--green2),var(--accent));box-shadow:0 3px 8px rgba(18,140,126,.4)}
#send svg{width:22px;height:22px;fill:#fff;margin-left:2px}
#attach{background:var(--card);box-shadow:var(--shadow)}
#attach svg{width:24px;height:24px;fill:var(--sub)}

#viewer{
  display:none;position:fixed;inset:0;z-index:20;background:rgba(0,0,0,.93);
  align-items:center;justify-content:center;
}
#viewer img{max-width:100%;max-height:100%}
</style></head><body>

<div id="login">
  <div class="logo">💬</div>
  <h1>IMO Pro</h1>
  <p>अपना नाम लिखकर चैट शुरू करें</p>
  <input id="name" placeholder="आपका नाम" maxlength="20" autocomplete="off" onkeydown="if(event.key=='Enter')join()">
  <button onclick="join()">चैट शुरू करें</button>
</div>

<div id="app">
  <div id="top" onclick="togglePanel()">
    <div class="ic">💬</div>
    <div class="who">
      <div class="t1">IMO Pro</div>
      <div class="t2"><span class="dot"></span><span id="sub"><span id="count">0</span> ऑनलाइन</span></div>
    </div>
    <div id="conn">जुड़ रहा है…</div>
  </div>
  <div id="panel"></div>
  <div id="msgs">
    <div id="empty"><div class="big">👋</div>अभी कोई मैसेज नहीं है।<br>पहला मैसेज आप भेजिए!</div>
  </div>
  <div id="typing"></div>
  <div id="bar">
    <button id="attach" onclick="document.getElementById('file').click()" aria-label="फोटो">
      <svg viewBox="0 0 24 24"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>
    </button>
    <input type="file" id="file" accept="image/*" style="display:none" onchange="pickPhoto(this)">
    <input type="text" id="text" placeholder="मैसेज लिखें" autocomplete="off" oninput="typingPing()" onkeydown="if(event.key=='Enter')send()">
    <button id="send" onclick="send()" aria-label="भेजें">
      <svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>
    </button>
  </div>
  <div id="viewer" onclick="this.style.display='none'"><img id="vimg" alt=""></div>
</div>

<script>
var ws, me, cid, lastCid = null, tries = 0;
var ticks = {};        // मैसेज id -> टिक वाला element
var unread = [];       // दूसरों के मैसेज जिन पर "read" भेजना बाकी है
var typers = {};       // कौन टाइप कर रहा है
var lastPing = 0, actx = null, users = [];

try { cid = localStorage.getItem('cid'); } catch (e) {}
if (!cid) {
  cid = 'c' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  try { localStorage.setItem('cid', cid); } catch (e) {}
}

function $(id) { return document.getElementById(id); }

function hue(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}

function beep() {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    var o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = 880; g.gain.value = 0.05;
    o.connect(g); g.connect(actx.destination);
    o.start(); o.stop(actx.currentTime + 0.12);
  } catch (e) {}
}

function join() {
  me = $('name').value.trim();
  if (!me) return;
  try { localStorage.setItem('name', me); } catch (e) {}
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  $('login').style.display = 'none';
  $('app').style.display = 'flex';
  connect();
}

function sendJSON(o) {
  if (ws && ws.readyState == 1) ws.send(JSON.stringify(o));
}

function connect() {
  $('conn').style.display = 'block';
  ws = new WebSocket((location.protocol == 'https:' ? 'wss://' : 'ws://') + location.host);
  ws.onopen = function () {
    tries = 0;
    $('conn').style.display = 'none';
    sendJSON({ type: 'join', name: me, cid: cid });
  };
  ws.onmessage = function (e) {
    var d = JSON.parse(e.data);
    if (d.type == 'users') setUsers(d.list);
    else if (d.type == 'msg') add(d, true);
    else if (d.type == 'history') {
      clearMsgs();
      d.list.forEach(function (m) { add(m, false); });
      markRead();
    }
    else if (d.type == 'status') setTick(d.id, d.status);
    else if (d.type == 'typing') showTyping(d);
  };
  ws.onclose = function () {
    $('conn').style.display = 'block';
    tries++;
    setTimeout(connect, Math.min(1000 * tries, 5000));
  };
}

function setUsers(list) {
  users = list;
  $('count').textContent = list.length;
  var p = $('panel');
  p.innerHTML = '';
  var h = document.createElement('div');
  h.className = 'h';
  h.textContent = 'ऑनलाइन (' + list.length + ')';
  p.appendChild(h);
  list.forEach(function (u) {
    var r = document.createElement('div');
    r.className = 'u';
    var av = document.createElement('div');
    av.className = 'av';
    av.style.background = 'hsl(' + hue(u.name) + ',55%,42%)';
    av.textContent = (u.name || '?').charAt(0).toUpperCase();
    var n = document.createElement('div');
    n.className = 'nmx';
    n.textContent = u.name;
    r.appendChild(av);
    r.appendChild(n);
    if (u.cid == cid) {
      var y = document.createElement('div');
      y.className = 'you';
      y.textContent = 'आप';
      r.appendChild(y);
    }
    var o = document.createElement('div');
    o.className = 'on';
    r.appendChild(o);
    p.appendChild(r);
  });
}

function togglePanel() {
  var p = $('panel');
  p.style.display = p.style.display == 'block' ? 'none' : 'block';
}

function clearMsgs() {
  var box = $('msgs');
  box.innerHTML = '';
  var em = document.createElement('div');
  em.id = 'empty';
  em.innerHTML = '<div class="big">👋</div>अभी कोई मैसेज नहीं है।<br>पहला मैसेज आप भेजिए!';
  box.appendChild(em);
  lastCid = null;
  ticks = {};
}

function tickText(st) { return st == 'sent' ? '✓' : '✓✓'; }

function setTick(id, st) {
  var t = ticks[id];
  if (!t) return;
  t.textContent = tickText(st);
  t.className = 'tick' + (st == 'read' ? ' r' : st == 'delivered' ? ' d' : '');
}

function add(d, live) {
  var box = $('msgs');
  var em = $('empty');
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
  b.className = 'bubble' + (d.img ? ' pic' : '');
  if (!mine && first) {
    var n = document.createElement('div');
    n.className = 'nm';
    n.style.color = color;
    n.textContent = d.name;
    b.appendChild(n);
  }
  if (d.img) {
    var im = document.createElement('img');
    im.src = d.img;
    im.onclick = function () { $('vimg').src = d.img; $('viewer').style.display = 'flex'; };
    b.appendChild(im);
  }
  if (d.text) {
    var t = document.createElement('div');
    t.className = 'tx';
    t.textContent = d.text;
    b.appendChild(t);
  }
  var m = document.createElement('div');
  m.className = 'tm';
  var tmv = document.createElement('span');
  tmv.textContent = new Date(d.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  m.appendChild(tmv);
  if (mine) {
    var tk = document.createElement('span');
    m.appendChild(tk);
    ticks[d.id] = tk;
    setTick(d.id, d.status || 'sent');
  }
  b.appendChild(m);
  row.appendChild(b);

  var atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  box.appendChild(row);
  if (atBottom || mine || !live) box.scrollTop = box.scrollHeight;

  if (!mine) {
    if (d.status != 'read') unread.push(d.id);
    if (live) {
      sendJSON({ type: 'ack', id: d.id });
      beep();
      markRead();
    }
  }
}

function markRead() {
  if (document.visibilityState != 'visible' || !unread.length) return;
  sendJSON({ type: 'read', ids: unread });
  unread = [];
}
document.addEventListener('visibilitychange', markRead);
window.addEventListener('focus', markRead);

function send() {
  var el = $('text');
  var text = el.value.trim();
  if (!text || !ws || ws.readyState != 1) return;
  sendJSON({ type: 'msg', text: text });
  el.value = '';
  el.focus();
}

function typingPing() {
  var now = Date.now();
  if (now - lastPing > 2000) {
    lastPing = now;
    sendJSON({ type: 'typing' });
  }
}

function showTyping(d) {
  if (d.cid == cid) return;
  typers[d.cid] = { name: d.name, until: Date.now() + 3000 };
  renderTyping();
  setTimeout(renderTyping, 3100);
}

function renderTyping() {
  var names = [], now = Date.now();
  for (var k in typers) {
    if (typers[k].until > now) names.push(typers[k].name);
    else delete typers[k];
  }
  var el = $('typing');
  if (!names.length) { el.textContent = ''; return; }
  el.textContent = (names.length > 2 ? 'कई लोग' : names.join(', ')) + ' टाइप कर रहे हैं…';
}

// ---------- फोटो ----------
function pickPhoto(inp) {
  var f = inp.files && inp.files[0];
  inp.value = '';
  if (!f) return;
  var rd = new FileReader();
  rd.onload = function () {
    var img = new Image();
    img.onload = function () {
      var max = 900, q = 0.72, out = '';
      for (var i = 0; i < 4; i++) {
        var w = img.width, h = img.height, s = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.round(w * s); c.height = Math.round(h * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/jpeg', q);
        if (out.length < 1100000) break;
        max = max * 0.75; q = q - 0.1;
      }
      if (out.length >= 1400000) { alert('फोटो बहुत बड़ी है।'); return; }
      sendJSON({ type: 'msg', img: out });
    };
    img.onerror = function () { alert('यह फोटो खुल नहीं सकी।'); };
    img.src = rd.result;
  };
  rd.readAsDataURL(f);
}

try {
  var saved = localStorage.getItem('name');
  if (saved) $('name').value = saved;
} catch (e) {}
</script></body></html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(PAGE);
});

const wss = new WebSocketServer({ server, maxPayload: 2 * 1024 * 1024 });
const history = [];
let nextId = 1;

function sendAll(obj) {
  const out = JSON.stringify(obj);
  wss.clients.forEach(c => c.readyState === 1 && c.send(out));
}

function broadcastUsers() {
  const seen = new Map();
  wss.clients.forEach(c => {
    if (c.readyState === 1 && c.userName && !seen.has(c.cid)) {
      seen.set(c.cid, { name: c.userName, cid: c.cid });
    }
  });
  sendAll({ type: 'users', list: [...seen.values()] });
}

function upgrade(m, status) {
  const rank = { sent: 0, delivered: 1, read: 2 };
  if (rank[status] > rank[m.status]) {
    m.status = status;
    sendAll({ type: 'status', id: m.id, status });
  }
}

wss.on('connection', ws => {
  ws.on('message', raw => {
    let d;
    try { d = JSON.parse(raw); } catch { return; }
    if (!d || typeof d !== 'object') return;

    if (d.type === 'join') {
      ws.userName = String(d.name || 'Guest').slice(0, 20);
      ws.cid = String(d.cid || ('x' + Math.random())).slice(0, 60);
      ws.send(JSON.stringify({ type: 'history', list: history }));
      broadcastUsers();
      return;
    }
    if (!ws.userName) return;

    if (d.type === 'msg') {
      const text = typeof d.text === 'string' ? d.text.slice(0, 1000) : '';
      let img = null;
      if (typeof d.img === 'string' && d.img.startsWith('data:image/jpeg;base64,') && d.img.length < 1500000) {
        img = d.img;
      }
      if (!text && !img) return;
      const m = {
        type: 'msg', id: nextId++, name: ws.userName, cid: ws.cid,
        text, img, time: Date.now(), status: 'sent'
      };
      history.push(m);
      if (history.length > 100) history.shift();
      // मेमोरी बचाने के लिए सिर्फ आखिरी 8 फोटो रखते हैं
      const pics = history.filter(x => x.img);
      pics.slice(0, Math.max(0, pics.length - 8)).forEach(x => {
        x.img = null;
        x.text = x.text || '📷 (पुरानी फोटो हटा दी गई)';
      });
      sendAll(m);
      return;
    }

    if (d.type === 'ack') {
      const m = history.find(x => x.id === d.id);
      if (m && m.cid !== ws.cid) upgrade(m, 'delivered');
      return;
    }

    if (d.type === 'read' && Array.isArray(d.ids)) {
      d.ids.slice(0, 200).forEach(id => {
        const m = history.find(x => x.id === id);
        if (m && m.cid !== ws.cid) upgrade(m, 'read');
      });
      return;
    }

    if (d.type === 'typing') {
      const out = JSON.stringify({ type: 'typing', cid: ws.cid, name: ws.userName });
      wss.clients.forEach(c => c !== ws && c.readyState === 1 && c.send(out));
    }
  });
  ws.on('close', broadcastUsers);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('IMO Pro चालू है! पोर्ट: ' + PORT);
});
