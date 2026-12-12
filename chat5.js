// IMO Pro - chat server (v5: फोटो/वीडियो बटन ऐप में ठीक किए)
// चलाने का तरीका: node chat5.js
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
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

/* वीडियो */
.vwrap{position:relative;width:min(66vw,260px);height:180px;border-radius:12px;overflow:hidden;background:#000}
.vwrap video{width:100%;height:100%;object-fit:cover;display:block}
.vwrap .play{
  position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;
  border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:24px;
  display:flex;align-items:center;justify-content:center;padding-left:4px;
}
audio{width:min(66vw,260px);height:40px;display:block}

/* फाइल कार्ड */
a.fcard,.fcard{display:flex;align-items:center;gap:10px;min-width:210px;max-width:100%;color:inherit;text-decoration:none;padding:2px 0}
.fcard .fi{
  width:44px;height:44px;border-radius:10px;flex:none;font-size:24px;
  background:rgba(127,127,127,.18);display:flex;align-items:center;justify-content:center;
}
.fcard .fn{flex:1;min-width:0}
.fcard .fname{font-size:15px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fcard .fsize{font-size:12px;color:var(--sub);margin-top:1px}
.fcard .fd{font-size:20px;color:var(--green2);flex:none}
.gone{font-size:14px;color:var(--sub);padding:6px 4px}

/* अपलोड हो रहा है */
.pend .top{display:flex;align-items:center;gap:8px}
.pend .pn{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pend .pp{font-size:12px;color:var(--sub)}
.pend .x{border:0;background:rgba(127,127,127,.25);color:var(--text);width:26px;height:26px;border-radius:50%;font-size:14px;flex:none}
.pend .barx{height:5px;border-radius:3px;background:rgba(127,127,127,.25);overflow:hidden;margin-top:7px;min-width:190px}
.pend .fill{height:100%;width:0;background:var(--accent);transition:width .2s}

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

/* भेजने का मेनू */
#sheet{display:none;position:fixed;inset:0;z-index:10;background:rgba(0,0,0,.3)}
.sheetbox{
  position:absolute;left:10px;bottom:calc(72px + env(safe-area-inset-bottom));
  background:var(--card);border-radius:20px;padding:16px 18px;display:flex;gap:20px;
  box-shadow:0 8px 28px rgba(0,0,0,.35);
}
.sheetbox button{border:0;background:none;color:var(--text);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0}
.sheetbox .ci{width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;color:#fff}

/* बड़ा देखने वाली स्क्रीन */
#viewer{display:none;position:fixed;inset:0;z-index:30;background:#000;flex-direction:column}
#vtop{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top))}
#vtop button,#vtop a{color:#fff;background:rgba(255,255,255,.18);border:0;border-radius:20px;padding:9px 16px;font-size:16px;text-decoration:none}
#vbody{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
#vbody img,#vbody video{max-width:100%;max-height:100%}

#toast{
  display:none;position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:40;
  background:rgba(17,27,33,.94);color:#fff;padding:10px 18px;border-radius:22px;font-size:14px;
  max-width:88vw;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.4);
}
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
    <button id="attach" onclick="toggleSheet()" aria-label="फाइल भेजें">
      <svg viewBox="0 0 24 24"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>
    </button>
    <input type="file" id="fImg" accept="image/*" multiple style="display:none" onchange="onFile(this)">
    <input type="file" id="fVid" accept="video/*" multiple style="display:none" onchange="onFile(this)">
    <input type="file" id="fAny" multiple style="display:none" onchange="onFile(this)">
    <input type="text" id="text" placeholder="मैसेज लिखें" autocomplete="off" oninput="typingPing()" onkeydown="if(event.key=='Enter')send()">
    <button id="send" onclick="send()" aria-label="भेजें">
      <svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>
    </button>
  </div>
</div>

<div id="sheet" onclick="toggleSheet(false)">
  <div class="sheetbox" onclick="event.stopPropagation()">
    <button onclick="pick('fImg')"><span class="ci" style="background:#7f66ff">🖼️</span>फोटो</button>
    <button onclick="pick('fVid')"><span class="ci" style="background:#e5484d">🎬</span>वीडियो</button>
    <button onclick="pick('fAny')"><span class="ci" style="background:#2f80ed">📄</span>फाइल</button>
  </div>
</div>

<div id="viewer">
  <div id="vtop">
    <button onclick="closeViewer()">✕ बंद करें</button>
    <a id="vdl" href="#">⬇ सेव करें</a>
  </div>
  <div id="vbody"></div>
</div>

<div id="toast"></div>

<script>
var ws, me, cid, lastCid = null, tries = 0;
var ticks = {};        // मैसेज id -> टिक वाला element
var unread = [];       // दूसरों के मैसेज जिन पर "read" भेजना बाकी है
var typers = {};       // कौन टाइप कर रहा है
var lastPing = 0, actx = null, users = [];
var MAXF = 40 * 1024 * 1024;
var viewerOpen = false, toastTimer = null;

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

function toast(msg) {
  var t = $('toast');
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.style.display = 'none'; }, 6000);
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

/* ---------- फाइल के हिस्से ---------- */
function extOf(name) {
  var i = name.lastIndexOf('.');
  return i < 0 ? '' : name.slice(i + 1).toLowerCase();
}
var TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp',
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', '3gp': 'video/3gpp', mkv: 'video/x-matroska',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', pdf: 'application/pdf'
};
var ICONS = {
  pdf: '📕', doc: '📘', docx: '📘', xls: '📗', xlsx: '📗', csv: '📗', ppt: '📙', pptx: '📙',
  zip: '🗜️', rar: '🗜️', '7z': '🗜️', apk: '🤖', txt: '📝', mp3: '🎵', html: '🌐'
};
function guessType(name) { return TYPES[extOf(name)] || 'application/octet-stream'; }

function fmtSize(n) {
  if (n < 1024) return n + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  return (n / 1048576).toFixed(1) + ' MB';
}

function fileCard(f) {
  var a = document.createElement('a');
  a.className = 'fcard';
  a.href = f.url + '?dl=1';
  a.setAttribute('download', f.name);
  var fi = document.createElement('div');
  fi.className = 'fi';
  fi.textContent = ICONS[extOf(f.name)] || '📄';
  var fn = document.createElement('div');
  fn.className = 'fn';
  var n1 = document.createElement('div');
  n1.className = 'fname';
  n1.textContent = f.name;
  var n2 = document.createElement('div');
  n2.className = 'fsize';
  n2.textContent = fmtSize(f.size) + ' · टैप करके सेव करें';
  fn.appendChild(n1);
  fn.appendChild(n2);
  var fd = document.createElement('div');
  fd.className = 'fd';
  fd.textContent = '⬇';
  a.appendChild(fi);
  a.appendChild(fn);
  a.appendChild(fd);
  return a;
}

function gone(el) {
  var d = document.createElement('div');
  d.className = 'gone';
  d.textContent = '🚫 यह फाइल अब उपलब्ध नहीं है (सर्वर से हट गई)';
  if (el.parentNode) el.parentNode.replaceChild(d, el);
}

function mediaNode(f) {
  if (f.kind == 'image') {
    var im = document.createElement('img');
    im.alt = '';
    im.onclick = function () { openViewer(f); };
    im.onerror = function () { gone(im); };
    im.src = f.url;
    return im;
  }
  if (f.kind == 'video') {
    var w = document.createElement('div');
    w.className = 'vwrap';
    var v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    v.setAttribute('playsinline', '');
    v.onerror = function () {
      var c = fileCard(f);
      if (w.parentNode) w.parentNode.replaceChild(c, w);
    };
    v.src = f.url + '#t=0.1';
    var pl = document.createElement('div');
    pl.className = 'play';
    pl.textContent = '▶';
    w.appendChild(v);
    w.appendChild(pl);
    w.onclick = function () { openViewer(f); };
    return w;
  }
  if (f.kind == 'audio') {
    var au = document.createElement('audio');
    au.controls = true;
    au.preload = 'none';
    au.src = f.url;
    return au;
  }
  return fileCard(f);
}

/* ---------- बड़ी स्क्रीन पर देखना ---------- */
function openViewer(f) {
  var body = $('vbody');
  body.innerHTML = '';
  var el;
  if (f.kind == 'image') {
    el = document.createElement('img');
    el.src = f.url;
  } else {
    el = document.createElement('video');
    el.src = f.url;
    el.controls = true;
    el.autoplay = true;
    el.setAttribute('playsinline', '');
  }
  body.appendChild(el);
  $('vdl').href = f.url + '?dl=1';
  $('viewer').style.display = 'flex';
  viewerOpen = true;
  try { history.pushState({ v: 1 }, ''); } catch (e) {}
}
function hideViewer() {
  var v = $('vbody').querySelector('video');
  if (v) { try { v.pause(); } catch (e) {} }
  $('vbody').innerHTML = '';
  $('viewer').style.display = 'none';
  viewerOpen = false;
}
function closeViewer() {
  if (viewerOpen) {
    try { history.back(); } catch (e) { hideViewer(); }
    setTimeout(function () { if (viewerOpen) hideViewer(); }, 400);
  }
}
window.addEventListener('popstate', function () { if (viewerOpen) hideViewer(); });

/* ---------- मैसेज दिखाना ---------- */
function add(d, live) {
  var box = $('msgs');
  var em = $('empty');
  if (em) em.remove();

  var mine = d.cid == cid;
  var first = d.cid != lastCid;
  lastCid = d.cid;
  var color = 'hsl(' + hue(d.name) + ',55%,42%)';
  var f = d.file;
  var big = f && (f.kind == 'image' || f.kind == 'video');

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
  b.className = 'bubble' + (big ? ' pic' : '');
  if (!mine && first) {
    var n = document.createElement('div');
    n.className = 'nm';
    n.style.color = color;
    n.textContent = d.name;
    b.appendChild(n);
  }
  if (f) b.appendChild(mediaNode(f));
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
  if (f && (f.kind == 'image' || f.kind == 'video')) {
    var im = row.querySelector('img');
    if (im) im.addEventListener('load', function () { if (atBottom || mine || !live) box.scrollTop = box.scrollHeight; });
  }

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

/* ---------- फोटो / वीडियो / फाइल भेजना ---------- */
function toggleSheet(on) {
  var s = $('sheet');
  var show = (on === undefined) ? s.style.display != 'block' : on;
  s.style.display = show ? 'block' : 'none';
}
function pick(id) {
  toggleSheet(false);
  $(id).click();
}
function onFile(inp) {
  var list = inp.files ? Array.prototype.slice.call(inp.files) : [];
  inp.value = '';
  if (list.length) toast('फाइल मिली: ' + list[0].name + ' (' + fmtSize(list[0].size) + ')');
  list.forEach(uploadFile);
}

function uploadFile(file) {
  if (!file) return;
  if (file.size === 0) { toast('यह फाइल खाली है'); return; }
  if (file.size > MAXF) { toast('यह फाइल ' + fmtSize(file.size) + ' की है। सीमा 40 MB है, छोटी फाइल भेजें।'); return; }
  var type = file.type || guessType(file.name);
  var shrinkable = type == 'image/jpeg' || type == 'image/png' || type == 'image/webp';
  if (shrinkable && file.size > 1500000) {
    shrink(file, function (blob) {
      if (blob) {
        var base = file.name.lastIndexOf('.') > 0 ? file.name.slice(0, file.name.lastIndexOf('.')) : file.name;
        doUpload(blob, base + '.jpg', 'image/jpeg');
      } else doUpload(file, file.name, type);
    });
  } else {
    doUpload(file, file.name, type);
  }
}

function shrink(file, cb) {
  var url = URL.createObjectURL(file);
  var img = new Image();
  img.onload = function () {
    try {
      var s = Math.min(1, 1600 / Math.max(img.width, img.height));
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * s));
      c.height = Math.max(1, Math.round(img.height * s));
      var g = c.getContext('2d');
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(function (b) { cb(b && b.size < file.size ? b : null); }, 'image/jpeg', 0.82);
    } catch (e) { URL.revokeObjectURL(url); cb(null); }
  };
  img.onerror = function () { URL.revokeObjectURL(url); cb(null); };
  img.src = url;
}

function addPending(name, size) {
  var box = $('msgs');
  var em = $('empty');
  if (em) em.remove();
  var row = document.createElement('div');
  row.className = 'row me first pend';
  var b = document.createElement('div');
  b.className = 'bubble';
  var top = document.createElement('div');
  top.className = 'top';
  var pn = document.createElement('div');
  pn.className = 'pn';
  pn.textContent = '⬆ ' + name;
  var pp = document.createElement('div');
  pp.className = 'pp';
  pp.textContent = '0%';
  var x = document.createElement('button');
  x.className = 'x';
  x.textContent = '✕';
  top.appendChild(pn);
  top.appendChild(pp);
  top.appendChild(x);
  var bx = document.createElement('div');
  bx.className = 'barx';
  var fill = document.createElement('div');
  fill.className = 'fill';
  bx.appendChild(fill);
  b.appendChild(top);
  b.appendChild(bx);
  row.appendChild(b);
  box.appendChild(row);
  box.scrollTop = box.scrollHeight;
  lastCid = null;
  var p = {
    xhr: null,
    set: function (pct) { fill.style.width = pct + '%'; pp.textContent = pct + '%'; },
    remove: function () { if (row.parentNode) row.parentNode.removeChild(row); }
  };
  x.onclick = function () { if (p.xhr) p.xhr.abort(); };
  return p;
}

function doUpload(blob, name, type) {
  var p = addPending(name, blob.size);
  var xhr = new XMLHttpRequest();
  p.xhr = xhr;
  xhr.open('POST', '/upload');
  xhr.setRequestHeader('x-cid', cid);
  xhr.setRequestHeader('x-file-name', encodeURIComponent(name));
  xhr.setRequestHeader('x-file-type', type || 'application/octet-stream');
  xhr.setRequestHeader('Content-Type', 'application/octet-stream');
  xhr.upload.onprogress = function (e) {
    if (e.lengthComputable) p.set(Math.round(e.loaded * 100 / e.total));
  };
  xhr.onload = function () {
    var r = null;
    try { r = JSON.parse(xhr.responseText); } catch (e) {}
    p.remove();
    if (xhr.status == 200 && r && r.id) {
      if (ws && ws.readyState == 1) sendJSON({ type: 'msg', file: { id: r.id } });
      else toast('कनेक्शन टूट गया, दोबारा भेजें');
    } else if (xhr.status == 413) toast('फाइल बहुत बड़ी है');
    else if (xhr.status == 403) toast('पहले चैट से जुड़ें, फिर भेजें');
    else toast('भेजना नहीं हो सका, दोबारा कोशिश करें');
  };
  xhr.onerror = function () { p.remove(); toast('इंटरनेट की दिक्कत, भेजना नहीं हो सका'); };
  xhr.onabort = function () { p.remove(); };
  xhr.send(blob);
}

// ऐप (WebView) में फोन का फोटो-पिकर नतीजा नहीं लौटाता, इसलिए वहाँ फ़िल्टर हटा देते हैं
if (navigator.userAgent.indexOf('; wv)') > -1) {
  $('fImg').removeAttribute('accept');
  $('fVid').removeAttribute('accept');
}

try {
  var saved = localStorage.getItem('name');
  if (saved) $('name').value = saved;
} catch (e) {}
</script></body></html>`;

/* ================= सर्वर वाला हिस्सा ================= */

const MAX_FILE = 40 * 1024 * 1024;   // एक फाइल की सीमा
const MAX_TOTAL = 300 * 1024 * 1024; // कुल जमा फाइलों की सीमा
const UPLOAD_DIR = path.join(os.tmpdir(), 'imopro-uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
try { fs.readdirSync(UPLOAD_DIR).forEach(f => fs.unlinkSync(path.join(UPLOAD_DIR, f))); } catch {}

const files = new Map(); // id -> meta
const history = [];
let nextId = 1;

function kindOf(type) {
  if (/^image\/(jpeg|png|gif|webp)$/.test(type)) return 'image';
  if (/^video\/(mp4|webm|3gpp|quicktime|ogg|x-matroska)$/.test(type)) return 'video';
  if (/^audio\/(mpeg|mp4|aac|ogg|wav|x-wav|webm|3gpp|amr|x-m4a|flac)$/.test(type)) return 'audio';
  return 'file';
}

function cleanName(raw) {
  let n = 'file';
  try { n = decodeURIComponent(String(raw || '')); } catch {}
  n = n.replace(/[\x00-\x1f\x7f\/\\]/g, '_').trim().slice(0, 120);
  return n || 'file';
}

function removeFile(id) {
  files.delete(id);
  fs.unlink(path.join(UPLOAD_DIR, id), () => {});
}

function trimStore() {
  let total = 0;
  files.forEach(f => { total += f.size; });
  for (const [id, f] of files) {
    if (total <= MAX_TOTAL) break;
    total -= f.size;
    removeFile(id);
  }
}

function sendJson(res, code, obj) {
  if (res.headersSent) return;
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

function handleUpload(req, res) {
  const cid = String(req.headers['x-cid'] || '').slice(0, 60);
  let joined = false;
  wss.clients.forEach(c => { if (c.readyState === 1 && c.userName && c.cid === cid) joined = true; });
  if (!cid || !joined) { res.writeHead(403, { Connection: 'close' }); return res.end('{"error":"not-joined"}'); }

  const len = parseInt(req.headers['content-length'] || '0', 10);
  if (!len) { res.writeHead(411, { Connection: 'close' }); return res.end('{"error":"length"}'); }
  if (len > MAX_FILE) { res.writeHead(413, { Connection: 'close' }); return res.end('{"error":"too-big"}'); }

  let type = String(req.headers['x-file-type'] || '').toLowerCase().slice(0, 100);
  if (!/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/.test(type)) type = 'application/octet-stream';
  const name = cleanName(req.headers['x-file-name']);
  const id = crypto.randomBytes(12).toString('hex');
  const fp = path.join(UPLOAD_DIR, id);
  const out = fs.createWriteStream(fp);
  let size = 0, finished = false;

  const fail = (code, msg) => {
    if (finished) return;
    finished = true;
    out.destroy();
    fs.unlink(fp, () => {});
    if (!res.headersSent) {
      res.writeHead(code, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(JSON.stringify({ error: msg }), () => req.destroy());
    } else {
      req.destroy();
    }
  };

  req.on('data', ch => { size += ch.length; if (size > MAX_FILE) fail(413, 'too-big'); });
  req.on('aborted', () => fail(499, 'aborted'));
  req.on('error', () => fail(400, 'error'));
  out.on('error', () => fail(500, 'disk'));
  out.on('finish', () => {
    if (finished) return;
    finished = true;
    if (size === 0) { fs.unlink(fp, () => {}); return sendJson(res, 400, { error: 'empty' }); }
    const meta = { id, name, size, type, kind: kindOf(type), cid, used: false, time: Date.now() };
    files.set(id, meta);
    trimStore();
    sendJson(res, 200, { id, name, size, kind: meta.kind });
  });
  req.pipe(out);
}

function serveFile(req, res, id, forceDl) {
  const m = /^[a-f0-9]{24}$/.test(id) ? files.get(id) : null;
  if (!m) { res.writeHead(404); return res.end('not found'); }
  const fp = path.join(UPLOAD_DIR, id);
  fs.stat(fp, (err, st) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const inline = m.kind !== 'file' && !forceDl;
    const ascii = m.name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
    const headers = {
      'Content-Type': m.kind === 'file' ? 'application/octet-stream' : m.type,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'private, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': (inline ? 'inline' : 'attachment') +
        '; filename="' + ascii + '"; filename*=UTF-8\'\'' + encodeURIComponent(m.name)
    };
    let start = 0, end = st.size - 1, status = 200;
    const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (rg && (rg[1] !== '' || rg[2] !== '')) {
      if (rg[1] === '') {
        start = Math.max(0, st.size - parseInt(rg[2], 10));
      } else {
        start = parseInt(rg[1], 10);
        if (rg[2] !== '') end = Math.min(end, parseInt(rg[2], 10));
      }
      if (start > end || start >= st.size) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + st.size });
        return res.end();
      }
      status = 206;
      headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + st.size;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(fp, { start, end }).on('error', () => res.destroy()).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { res.writeHead(400); return res.end(); }
  if (req.method === 'POST' && url.pathname === '/upload') return handleUpload(req, res);
  if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname.startsWith('/f/')) {
    return serveFile(req, res, url.pathname.slice(3), url.searchParams.get('dl') === '1');
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(PAGE);
});

const wss = new WebSocketServer({ server, maxPayload: 64 * 1024 });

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
      let file = null;
      if (d.file && typeof d.file.id === 'string') {
        const meta = files.get(d.file.id);
        if (meta && meta.cid === ws.cid && !meta.used) {
          meta.used = true;
          file = { id: meta.id, name: meta.name, size: meta.size, kind: meta.kind, url: '/f/' + meta.id };
        }
      }
      if (!text && !file) return;
      const m = {
        type: 'msg', id: nextId++, name: ws.userName, cid: ws.cid,
        text, file, time: Date.now(), status: 'sent'
      };
      history.push(m);
      while (history.length > 100) {
        const old = history.shift();
        if (old.file) removeFile(old.file.id);
      }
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
