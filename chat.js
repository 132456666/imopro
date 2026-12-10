// Simple chat app - run with: node chat.js
const http = require('http');
const { WebSocketServer } = require('ws');

const PAGE = `<!doctype html>
<html lang="hi"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>IMO Pro</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:sans-serif;background:#ece5dd;height:100vh;height:100dvh;display:flex;flex-direction:column}
#login{margin:auto;text-align:center;padding:20px}
#login input,#login button{font-size:18px;padding:12px;margin:6px;border-radius:8px;border:1px solid #ccc}
#login button{background:#075e54;color:#fff;border:0}
#app{display:none;flex-direction:column;height:100%}
#top{background:#075e54;color:#fff;padding:12px;font-size:18px}
#msgs{flex:1;overflow-y:auto;padding:10px}
.m{max-width:80%;margin:6px 0;padding:8px 10px;border-radius:10px;background:#fff;word-wrap:break-word}
.m.me{background:#dcf8c6;margin-left:auto}
.m b{display:block;font-size:12px;color:#075e54}
.m i{display:block;font-size:10px;color:#888;text-align:right}
#bar{display:flex;padding:8px;background:#f0f0f0}
#bar input{flex:1;font-size:18px;padding:10px;border-radius:20px;border:1px solid #ccc}
#bar button{font-size:18px;margin-left:6px;padding:10px 16px;border:0;border-radius:20px;background:#075e54;color:#fff}
</style></head><body>
<div id="login">
  <h2>IMO Pro</h2>
  <input id="name" placeholder="अपना नाम लिखें"><br>
  <button onclick="join()">Chat शुरू करें</button>
</div>
<div id="app">
  <div id="top">IMO Pro — <span id="count">0</span> online</div>
  <div id="msgs"></div>
  <div id="bar">
    <input id="text" placeholder="मैसेज लिखें" onkeydown="if(event.key=='Enter')send()">
    <button onclick="send()">➤</button>
  </div>
</div>
<script>
let ws, me;
function join(){
  me = document.getElementById('name').value.trim();
  if(!me) return;
  localStorage.setItem('name', me);
  document.getElementById('login').style.display='none';
  document.getElementById('app').style.display='flex';
  connect();
}
function connect(){
  ws = new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host);
  ws.onopen = ()=> ws.send(JSON.stringify({type:'join',name:me}));
  ws.onmessage = e=>{
    const d = JSON.parse(e.data);
    if(d.type=='count') document.getElementById('count').textContent = d.n;
    if(d.type=='msg') add(d);
    if(d.type=='history') d.list.forEach(add);
  };
  ws.onclose = ()=> setTimeout(connect, 2000);
}
function add(d){
  const box = document.getElementById('msgs');
  const div = document.createElement('div');
  div.className = 'm' + (d.name==me?' me':'');
  const b = document.createElement('b'); b.textContent = d.name;
  const t = document.createElement('span'); t.textContent = d.text;
  const i = document.createElement('i'); i.textContent = new Date(d.time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  div.append(b,t,i);
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}
function send(){
  const el = document.getElementById('text');
  const text = el.value.trim();
  if(!text || ws.readyState!=1) return;
  ws.send(JSON.stringify({type:'msg',text}));
  el.value='';
}
const saved = localStorage.getItem('name');
if(saved) document.getElementById('name').value = saved;
</script></body></html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(PAGE);
});

const wss = new WebSocketServer({ server });
const history = [];

function broadcastCount() {
  const n = [...wss.clients].filter(c => c.readyState === 1).length;
  const data = JSON.stringify({ type: 'count', n });
  wss.clients.forEach(c => c.readyState === 1 && c.send(data));
}

wss.on('connection', ws => {
  ws.on('message', raw => {
    let d;
    try { d = JSON.parse(raw); } catch { return; }
    if (d.type === 'join') {
      ws.userName = String(d.name).slice(0, 30);
      ws.send(JSON.stringify({ type: 'history', list: history }));
      broadcastCount();
    }
    if (d.type === 'msg' && ws.userName) {
      const m = { type: 'msg', name: ws.userName, text: String(d.text).slice(0, 1000), time: Date.now() };
      history.push(m);
      if (history.length > 100) history.shift();
      const out = JSON.stringify(m);
      wss.clients.forEach(c => c.readyState === 1 && c.send(out));
    }
  });
  ws.on('close', broadcastCount);
});

server.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log('Chat चालू है! फोन के browser में खोलें: http://localhost:3000');
});
