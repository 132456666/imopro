// IMO Pro - chat server (v14: accounts with passwords, saved chats, private chats, voice/video calls)
// Run: node chat33.js
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const { WebSocketServer } = require('ws');

const PAGE = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#3b1fb8">
<title>IMO Pro</title>
<style>
:root{
  --green:#3b1fb8; --green2:#6d3df2; --accent:#ff5c8a; --blue:#6fd3ff;
  --bg:#f4f1fc; --card:#ffffff; --text:#1a1530; --sub:#6b6488;
  --mine:#e6dcff; --theirs:#ffffff; --bar:#ebe6fa; --shadow:0 1px 3px rgba(59,31,184,.16);
}
@media (prefers-color-scheme: dark){
  :root{
    --bg:#0f0b1f; --card:#1c1733; --text:#efeaff; --sub:#9d95c4;
    --mine:#4a2fc4; --theirs:#231d40; --bar:#151029; --shadow:0 1px 3px rgba(0,0,0,.45);
  }
}
html[data-theme="dark"]{--bg:#0f0b1f;--card:#1c1733;--text:#efeaff;--sub:#9d95c4;--mine:#4a2fc4;--theirs:#231d40;--bar:#151029;--shadow:0 1px 3px rgba(0,0,0,.45)}
html[data-theme="light"]{--bg:#f4f1fc;--card:#ffffff;--text:#1a1530;--sub:#6b6488;--mine:#e6dcff;--theirs:#ffffff;--bar:#ebe6fa;--shadow:0 1px 3px rgba(59,31,184,.16)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%}
body{
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  background:var(--bg);color:var(--text);
  height:100vh;height:100dvh;display:flex;flex-direction:column;
}
button{font-family:inherit}

/* ---------- login ---------- */
#login{margin:auto;width:100%;max-width:380px;padding:24px;text-align:center;display:none}
.logo{
  width:96px;height:96px;margin:0 auto 18px;border-radius:28px;
  background:linear-gradient(135deg,var(--green),var(--accent));
  display:flex;align-items:center;justify-content:center;
  font-size:48px;box-shadow:0 8px 24px rgba(109,61,242,.4);
}
#login h1{margin:0 0 6px;font-size:30px;letter-spacing:.5px}
#login p{margin:0 0 26px;color:var(--sub);font-size:15px}
#login input{
  width:100%;font-size:18px;padding:15px 18px;border-radius:16px;
  border:2px solid transparent;background:var(--card);color:var(--text);
  box-shadow:var(--shadow);outline:none;text-align:center;
}
#login input:focus{border-color:var(--green2)}
#login .lnote{margin-top:12px;font-size:13px;color:var(--sub);line-height:1.4}
#lerr{min-height:22px;margin-top:10px;color:#e5484d;font-size:14px}
#login button{
  width:100%;margin-top:6px;font-size:18px;font-weight:600;padding:15px;
  border:0;border-radius:16px;color:#fff;
  background:linear-gradient(135deg,var(--green),var(--green2));
  box-shadow:0 6px 16px rgba(109,61,242,.4);
}
#login button:active{transform:scale(.98)}
#methods button{margin-top:10px}
#methods button.alt{background:var(--card);color:var(--text);box-shadow:var(--shadow);font-size:16px}
.tgs{margin:10px 0;text-align:left;font-size:15.5px}
.tgs a{color:var(--accent);font-weight:700}

/* ---------- headers ---------- */
.hdr{
  display:flex;align-items:center;gap:12px;
  padding:12px 16px;padding-top:max(12px,env(safe-area-inset-top));
  background:linear-gradient(120deg,#3b1fb8,#7b3ff2 58%,#c64bd8);color:#fff;
  box-shadow:0 4px 14px rgba(59,31,184,.35);z-index:3;border-radius:0 0 26px 26px;
}
.hdr .ic{
  width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.2);
  display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;flex:none;
}
.hdr .who{flex:1;min-width:0}
.hdr .t1{font-size:19px;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hdr .t2{font-size:13px;opacity:.92;display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hdr .dot{width:8px;height:8px;border-radius:50%;background:#3ddc97;box-shadow:0 0 0 3px rgba(61,220,151,.3);flex:none}
.hb{border:0;background:rgba(255,255,255,.18);color:#fff;width:40px;height:40px;border-radius:50%;font-size:22px;flex:none;display:flex;align-items:center;justify-content:center}
.connbar{display:none;background:#b26a00;color:#fff;font-size:13px;text-align:center;padding:5px}
.offline .connbar{display:block}

/* ---------- home ---------- */
#home{display:none;flex-direction:column;height:100%;position:relative}
#menu{
  display:none;position:absolute;right:12px;top:64px;z-index:8;background:var(--card);
  border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.35);overflow:hidden;min-width:170px;
}
#menu button{display:block;width:100%;border:0;background:none;color:var(--text);font-size:16px;padding:14px 20px;text-align:left}
#clist,#callsv,#conv2{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}
#callsv,#conv2{display:none}
#tabs{display:flex;border-bottom:1px solid rgba(127,127,127,.2);background:var(--card)}
.tab{flex:1;text-align:center;padding:13px 4px 11px;font-size:15.5px;font-weight:600;color:var(--sub);border-bottom:3px solid transparent}
.tab.on{color:var(--text);border-bottom-color:var(--accent)}
.tab .tb{display:inline-block;min-width:19px;height:19px;border-radius:10px;background:var(--accent);color:#fff;font-size:11.5px;line-height:19px;margin-left:6px;padding:0 5px}
#csub{display:flex;gap:10px;padding:10px 16px}
#csub span{padding:6px 18px;border-radius:16px;font-size:14.5px;background:rgba(127,127,127,.18);color:var(--sub)}
#csub span.on{background:var(--accent);color:#fff;font-weight:700}
.miss{color:#e5484d}
.crow{display:flex;padding:4px 12px}
.crow.me{justify-content:flex-end}
.ccard{display:flex;align-items:center;gap:13px;padding:12px 14px 10px 12px;border-radius:20px;min-width:275px;max-width:90%;background:var(--theirs);box-shadow:var(--shadow);cursor:pointer;color:var(--text)}
.crow.me .ccard{background:var(--mine)}
.cico{width:50px;height:50px;border-radius:50%;background:rgba(127,127,127,.18);display:flex;align-items:center;justify-content:center;position:relative;flex:none;color:var(--text)}
.cico.miss{background:rgba(229,72,77,.16);color:#e5484d}
.carr{position:absolute;right:-3px;bottom:-3px;font-size:12px;font-weight:700;background:var(--card);color:inherit;border-radius:50%;width:19px;height:19px;line-height:19px;text-align:center}
.cbody{flex:1;min-width:0}
.ctt{font-weight:700;font-size:16.5px;white-space:nowrap}
.ctt.miss{color:#e5484d}
.csb{font-size:14.5px;color:var(--sub);margin-top:2px}
.ctm{font-size:11.5px;color:var(--sub);align-self:flex-end;padding-left:8px;white-space:nowrap}
.cbtn{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;flex:none;background:rgba(127,127,127,.15)}
.ci{display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid rgba(127,127,127,.15)}
.ci:active{background:rgba(127,127,127,.12)}
.avb{
  width:50px;height:50px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;
  color:#fff;font-size:21px;font-weight:700;
}
.avb.grp{background:linear-gradient(135deg,var(--green),var(--accent));font-size:23px}
.cim{flex:1;min-width:0}
.cir{display:flex;justify-content:space-between;align-items:center;gap:8px}
.cit{font-size:17px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cit2{font-size:12px;color:var(--sub);flex:none}
.cip{font-size:14.5px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
.badge{
  min-width:22px;height:22px;border-radius:11px;background:var(--accent);color:#fff;
  font-size:12.5px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 6px;flex:none;margin-top:2px;
}
.hint{padding:28px 24px;text-align:center;color:var(--sub);font-size:15px;line-height:1.5}
#fab{
  position:absolute;right:18px;bottom:calc(20px + env(safe-area-inset-bottom));
  width:58px;height:58px;border-radius:50%;border:0;color:#fff;font-size:32px;line-height:1;
  background:linear-gradient(135deg,#ff5c8a,#ff9a5a);
  box-shadow:0 6px 16px rgba(255,92,138,.5);display:flex;align-items:center;justify-content:center;
}
#fab:active{transform:scale(.94)}

/* ---------- people (new chat) ---------- */
#people{display:none;position:fixed;inset:0;z-index:12;background:var(--bg);flex-direction:column}
#psearch{
  margin:10px 12px;font-size:16px;padding:12px 18px;border-radius:24px;border:0;outline:none;
  background:var(--card);color:var(--text);box-shadow:var(--shadow);
}
#plist{flex:1;overflow-y:auto}
.pstat{font-size:13.5px;color:var(--sub);margin-top:2px}
.pstat.on{color:var(--green2)}

/* ---------- chat ---------- */
#chat{display:none;flex-direction:column;height:100%;position:relative}
#panel{
  display:none;position:absolute;top:68px;left:10px;right:10px;z-index:5;
  background:var(--card);border-radius:16px;box-shadow:0 8px 28px rgba(0,0,0,.35);
  max-height:55%;overflow-y:auto;padding:8px;
}
#panel .h{font-size:13px;color:var(--sub);padding:6px 10px}
.u{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:10px}
.u .nmx{font-size:16px;flex:1}
.u .you{font-size:12px;color:var(--sub)}
.u .on{width:9px;height:9px;border-radius:50%;background:#3ddc97}
.u .av{width:34px;height:34px}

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

.vwrap{position:relative;width:min(66vw,260px);height:180px;border-radius:12px;overflow:hidden;background:#000}
.vwrap video{width:100%;height:100%;object-fit:cover;display:block}
.vwrap .play{
  position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;
  border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:24px;
  display:flex;align-items:center;justify-content:center;padding-left:4px;
}
audio{width:min(66vw,260px);height:40px;display:block}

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

.pend .top{display:flex;align-items:center;gap:8px}
.pend .pn{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pend .pp{font-size:12px;color:var(--sub)}
.pend .x{border:0;background:rgba(127,127,127,.25);color:var(--text);width:26px;height:26px;border-radius:50%;font-size:14px;flex:none}
.pend .barx{height:5px;border-radius:3px;background:rgba(127,127,127,.25);overflow:hidden;margin-top:7px;min-width:190px}
.pend .fill{height:100%;width:0;background:var(--accent);transition:width .2s}

.tm{font-size:11px;color:var(--sub);text-align:right;margin-top:2px;margin-left:14px;display:flex;justify-content:flex-end;align-items:center;gap:3px}
.tick{font-size:13px;letter-spacing:-5px;margin-right:5px;color:var(--sub);font-weight:700}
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
#send{background:linear-gradient(135deg,#ff5c8a,#ff9a5a);box-shadow:0 3px 8px rgba(255,92,138,.45)}
#send svg{width:22px;height:22px;fill:#fff;margin-left:2px}
#attach{background:var(--card);box-shadow:var(--shadow)}
#attach svg{width:24px;height:24px;fill:var(--sub)}

#sheet{display:none;position:fixed;inset:0;z-index:10;background:rgba(0,0,0,.3)}
.sheetbox{
  position:absolute;left:10px;bottom:calc(72px + env(safe-area-inset-bottom));
  background:var(--card);border-radius:20px;padding:16px 18px;display:flex;gap:20px;
  box-shadow:0 8px 28px rgba(0,0,0,.35);
}
.sheetbox button{border:0;background:none;color:var(--text);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0}
.sheetbox .ci2{width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;color:#fff}

#viewer{display:none;position:fixed;inset:0;z-index:30;background:#000;flex-direction:column}
#vtop{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top))}
#vtop button,#vtop a{color:#fff;background:rgba(255,255,255,.18);border:0;border-radius:20px;padding:9px 16px;font-size:16px;text-decoration:none}
#vbody{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
#vbody img,#vbody video{max-width:100%;max-height:100%}

/* ---------- reply / reactions / actions / voice ---------- */
.row{position:relative}
.quote{border-left:4px solid var(--accent);background:rgba(127,127,127,.16);border-radius:8px;padding:5px 9px;margin-bottom:5px;cursor:pointer;max-width:100%}
.quote .qn{font-size:12.5px;font-weight:700}
.quote .qt{font-size:14px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:60vw}
.flash .bubble{animation:flash 1.2s}
@keyframes flash{0%,60%{box-shadow:0 0 0 3px var(--accent)}100%{box-shadow:var(--shadow)}}
.reacts{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.reacts span{background:rgba(127,127,127,.2);border-radius:12px;padding:1px 7px;font-size:14px}
.reacts span.mine{background:rgba(255,92,138,.28)}
.deleted .tx{font-style:italic;color:var(--sub)}
.sysrow{display:flex;justify-content:center;margin:10px 0}
.sysrow span{background:rgba(127,127,127,.22);color:var(--sub);font-size:13.5px;padding:5px 14px;border-radius:14px}
#acts{display:none;position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.4);align-items:flex-end;justify-content:center}
#acts .box{width:100%;max-width:520px;background:var(--card);border-radius:20px 20px 0 0;padding:14px 8px;padding-bottom:max(14px,env(safe-area-inset-bottom))}
#acts .em{display:flex;justify-content:space-around;padding:4px 6px 12px;border-bottom:1px solid rgba(127,127,127,.2)}
#acts .em button{border:0;background:none;font-size:30px;padding:4px 6px}
#acts .ab{display:block;width:100%;border:0;background:none;color:var(--text);font-size:17px;text-align:left;padding:14px 18px}
#acts .ab.red{color:#e5484d}
#rbar{display:none;align-items:center;gap:10px;padding:8px 14px;background:var(--bar);border-top:1px solid rgba(127,127,127,.2)}
#rbar .q{flex:1;min-width:0;border-left:4px solid var(--accent);padding-left:9px}
#rbar .q .qn{font-size:13px;font-weight:700;color:var(--accent)}
#rbar .q .qt{font-size:14px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rbar button{border:0;background:rgba(127,127,127,.25);color:var(--text);width:30px;height:30px;border-radius:50%;font-size:15px}
#mic{background:linear-gradient(135deg,var(--green2),var(--accent));box-shadow:0 3px 8px rgba(255,92,138,.45)}
.vm{display:flex;align-items:center;gap:10px;min-width:210px;padding:4px 2px}
.vp{width:42px;height:42px;border:0;border-radius:50%;background:linear-gradient(135deg,#ff5c8a,#ff9a5a);color:#fff;font-size:15px;flex:none}
.vc{flex:1;min-width:0}
.vt{height:6px;border-radius:3px;background:rgba(127,127,127,.35);overflow:hidden}
.vb{height:100%;width:0;background:var(--accent)}
.vd{display:block;font-size:12px;opacity:.8;margin-top:4px}
#recbar button{flex:none}
#lockh{display:none;position:absolute;right:12px;bottom:84px;width:44px;height:64px;border-radius:22px;background:var(--bar);align-items:flex-start;justify-content:center;padding-top:10px;font-size:20px;box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:4}
#prof,#pfiles{display:none;position:fixed;inset:0;z-index:14;background:var(--bg);flex-direction:column}
#pfiles{z-index:15}
.pbody{flex:1;overflow-y:auto;padding-bottom:30px}
.pbig{width:132px;height:132px;border-radius:50%;margin:26px auto 6px;position:relative;display:flex;align-items:center;justify-content:center;font-size:56px;font-weight:700;color:#fff;background-size:cover;background-position:center;box-shadow:0 4px 16px rgba(0,0,0,.3)}
.pcam{position:absolute;right:-2px;bottom:-2px;width:42px;height:42px;border-radius:50%;border:3px solid var(--bg);background:linear-gradient(135deg,var(--green2),var(--accent));color:#fff;font-size:18px;display:flex;align-items:center;justify-content:center}
.pname{text-align:center;font-size:23px;font-weight:700;margin-top:10px;padding:0 20px}
.pstat2{text-align:center;font-size:14px;color:var(--sub);margin-top:4px}
.pstat2.on{color:var(--green2)}
.pabout{margin:16px 14px 0;background:var(--card);border-radius:14px;padding:12px 16px;box-shadow:var(--shadow)}
.pabout .lb{font-size:12.5px;color:var(--sub);margin-bottom:4px}
.pabout .tx{font-size:16px;word-break:break-word}
.pabout input{width:100%;font-size:16px;border:0;border-bottom:2px solid var(--green2);background:transparent;color:var(--text);padding:6px 2px;outline:none}
.pabout .sv{margin-top:8px;border:0;background:linear-gradient(135deg,var(--green2),var(--accent));color:#fff;border-radius:18px;padding:8px 20px;font-size:14px;font-weight:600}
.prows{margin:14px 14px 0;background:var(--card);border-radius:14px;box-shadow:var(--shadow);overflow:hidden}
.prow{display:flex;align-items:center;gap:14px;width:100%;border:0;background:none;color:var(--text);padding:15px 16px;font-size:16.5px;text-align:left;border-bottom:1px solid rgba(127,127,127,.15)}
.prow:last-child{border-bottom:0}
.prow .pi{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none;color:#fff}
.prow .pt{flex:1}
.prow .pv{font-size:13.5px;color:var(--sub)}
.prow .pa{color:var(--sub);font-size:18px}
.prow.red{color:#e5484d}
.pacts{display:flex;justify-content:center;gap:14px;margin-top:16px}
.pacts button{border:0;background:var(--card);color:var(--text);border-radius:14px;padding:10px 20px;font-size:14px;box-shadow:var(--shadow);display:flex;flex-direction:column;align-items:center;gap:4px}
.pacts button span{font-size:22px}
.ftabs{display:flex;gap:6px;padding:10px 10px 4px;overflow-x:auto}
.ftabs button{border:0;border-radius:18px;padding:8px 16px;font-size:14px;background:var(--card);color:var(--text);box-shadow:var(--shadow);white-space:nowrap}
.ftabs button.on{background:linear-gradient(135deg,var(--green2),var(--accent));color:#fff}
.fchips{display:flex;gap:6px;padding:4px 10px 8px}
.fchips button{border:1px solid rgba(127,127,127,.4);border-radius:14px;padding:4px 12px;font-size:12.5px;background:none;color:var(--sub)}
.fchips button.on{border-color:var(--green2);color:var(--green2);font-weight:700}
.fgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:0 3px}
.fgrid .th{position:relative;aspect-ratio:1;background:#222;overflow:hidden}
.fgrid .th img,.fgrid .th video{width:100%;height:100%;object-fit:cover;display:block}
.fgrid .th b{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:26px;text-shadow:0 1px 6px rgba(0,0,0,.7)}
.fitem{margin:6px 12px;padding:10px 12px;background:var(--card);border-radius:12px;box-shadow:var(--shadow)}
.fitem .fm{font-size:12px;color:var(--sub);margin-top:4px}
.fempty{text-align:center;color:var(--sub);padding:40px 20px;font-size:15px}
.fwd{font-size:12px;opacity:.7;font-style:italic;margin-bottom:3px}
#cmenu{display:none;position:absolute;right:10px;top:62px;z-index:9;background:var(--card);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.35);overflow:hidden;min-width:200px}
#cmenu button{display:block;width:100%;border:0;background:none;color:var(--text);font-size:16px;padding:14px 20px;text-align:left}
#hav{position:relative;overflow:visible}
#hav::after{content:'📷';position:absolute;right:-5px;bottom:-5px;font-size:10px;background:var(--accent);border-radius:50%;width:19px;height:19px;display:flex;align-items:center;justify-content:center;border:2px solid var(--green)}
#sbar{display:none;padding:8px 12px;background:var(--bar)}
#sbar input{width:100%;font-size:16px;padding:10px 16px;border-radius:22px;border:0;outline:none;background:var(--card);color:var(--text);box-shadow:var(--shadow)}
#cpw{display:none;position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);align-items:center;justify-content:center}
#cpw .box{width:86%;max-width:340px;background:var(--card);color:var(--text);border-radius:18px;padding:20px}
#cpw h3{margin:0 0 12px;font-size:18px}
#cpw input{width:100%;font-size:16px;padding:11px 14px;border-radius:12px;border:1px solid rgba(127,127,127,.4);background:var(--bg);color:var(--text);margin-bottom:10px;outline:none}
#cpw .er{color:#e5484d;font-size:13.5px;min-height:18px;margin-bottom:6px}
#cpw .bt{display:flex;gap:10px;justify-content:flex-end}
#cpw .bt button{border:0;border-radius:18px;padding:9px 20px;font-size:15px;background:rgba(127,127,127,.25);color:var(--text)}
#cpw .bt button.go{background:linear-gradient(135deg,var(--green2),var(--accent));color:#fff;font-weight:600}
.phrow{display:flex;gap:8px;width:100%;max-width:340px}
.phrow select{flex:none;width:112px;font-size:14px;padding:0 6px;border-radius:14px;border:0;background:var(--card);color:var(--text);box-shadow:var(--shadow)}
.phrow input{flex:1;min-width:0}
.ccw{position:relative;flex:none;width:104px}
.ccw select{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px}
.ccv{height:100%;min-height:52px;display:flex;align-items:center;justify-content:center;gap:4px;border-radius:14px;background:var(--card);color:var(--text);box-shadow:var(--shadow);font-size:17px;font-weight:600}
#addc .ccv{min-height:46px;box-shadow:none;border:1px solid rgba(127,127,127,.4);background:var(--bg)}
#addc,#ng{display:none;position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);align-items:center;justify-content:center}
#addc .box{width:88%;max-width:350px;background:var(--card);color:var(--text);border-radius:18px;padding:20px}
#addc h3{margin:0 0 12px;font-size:18px}
#addc .phrow{max-width:none;margin-bottom:10px}
#addc input,#ngname{width:100%;font-size:16px;padding:11px 14px;border-radius:12px;border:1px solid rgba(127,127,127,.4);background:var(--bg);color:var(--text);outline:none}
#addc .er{color:#e5484d;font-size:13.5px;min-height:18px;margin:6px 0}
#addc .bt{display:flex;gap:10px;justify-content:flex-end}
#addc .bt button{border:0;border-radius:18px;padding:9px 20px;font-size:15px;background:rgba(127,127,127,.25);color:var(--text)}
#addc .bt button.go{background:linear-gradient(135deg,var(--green2),var(--accent));color:#fff;font-weight:600}
#ng{z-index:16;background:var(--bg);flex-direction:column;align-items:stretch;justify-content:flex-start}
#ngbox{padding:10px 14px}
#nglist{flex:1;overflow-y:auto}
.ngr{display:flex;align-items:center;gap:14px;padding:10px 16px;border-bottom:1px solid rgba(127,127,127,.15)}
.ngr .ck{width:26px;height:26px;border-radius:50%;border:2px solid rgba(127,127,127,.6);flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font-size:15px}
.ngr.on .ck{background:var(--green2);border-color:var(--green2)}
#ngcreate{margin:10px 14px 16px;border:0;border-radius:24px;padding:14px;font-size:17px;font-weight:700;color:#fff;background:linear-gradient(135deg,var(--green2),var(--accent))}
.pactrow{display:flex;align-items:center;gap:14px;padding:13px 16px;border-bottom:1px solid rgba(127,127,127,.15);font-size:16.5px}
.pactrow .chev{margin-left:auto;color:var(--sub);font-size:22px}
.pactrow .pi2.ln{background:rgba(109,61,242,.14);color:#7a4dff}
.pactrow .pi2{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:21px;color:#fff;flex:none}
#top{gap:4px;padding-left:8px;padding-right:6px;padding-bottom:10px;align-items:center}
#top .hb{background:transparent;width:38px;height:40px;border-radius:50%;font-size:24px}
#top .ic{width:40px;height:40px;margin-left:2px;margin-right:6px}
#top .who{padding:2px 0}
#top .t1{font-size:18px;line-height:1.35;padding:1px 0;text-overflow:clip}
#top .t2{line-height:1.3}
#top #cvoice{width:36px}#top #cvideo{width:40px}#top #cdots{width:30px}
#mic,#rsend{background:linear-gradient(135deg,#ff5c8a,#ff9a5a)!important;box-shadow:0 3px 10px rgba(255,92,138,.5)!important}
/* ---- own look: Aurora ---- */
.bubble{border-radius:20px 20px 20px 6px}
.row.me .bubble{border-radius:20px 20px 6px 20px}
.row:not(.first) .bubble{border-radius:20px}
.row.me .bubble .tx,.row.me .bubble .nm{color:var(--text)}
.ccard{border-radius:18px;border-left:5px solid #7a4dff;padding-left:10px;gap:12px}
.crow.me .ccard{border-left-color:#ff5c8a}
.ccard:has(.cico.miss){border-left-color:#e5484d}
.cico{width:48px;height:48px;border-radius:15px;background:linear-gradient(135deg,rgba(122,77,255,.22),rgba(255,92,138,.22));color:#7a4dff}
html[data-theme=dark] .cico{color:#c9b6ff}
@media (prefers-color-scheme: dark){html:not([data-theme=light]) .cico{color:#c9b6ff}html:not([data-theme=light]) .cico.miss{color:#ff6b70}html:not([data-theme=light]) .tab.on{color:#d7c8ff}}
.cico.miss{background:rgba(229,72,77,.16);color:#e5484d}
.carr{border-radius:8px;width:20px;height:20px;line-height:20px;right:-5px;bottom:-5px}
.tab.on{color:var(--green2)}
html[data-theme=dark] .tab.on{color:#d7c8ff}
.tab.on{border-bottom-color:transparent;position:relative}
.tab.on:after{content:"";position:absolute;left:28%;right:28%;bottom:0;height:4px;border-radius:4px 4px 0 0;background:linear-gradient(90deg,#7a4dff,#ff5c8a)}
#csub span.on{background:linear-gradient(135deg,#7a4dff,#ff5c8a)}
#bar input,#text{border-radius:26px}
/* smaller call cards + softer profile icons */
.crow{padding:3px 12px}
.ccard{min-width:228px;padding:7px 12px 6px 9px;gap:10px;border-radius:16px;border-left-width:4px}
.cico{width:38px;height:38px;border-radius:12px}
.cico svg{width:19px;height:19px}
.carr{width:16px;height:16px;line-height:16px;font-size:10px;right:-4px;bottom:-4px;border-radius:6px}
.ctt{font-size:15px}
.csb{font-size:13px;margin-top:1px}
.ctm{font-size:11px;padding-left:6px}
.prow .pi{box-shadow:none}
#mic{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#recbar .rh{font-size:14px;color:var(--sub,#8696a0);white-space:nowrap}
#recbar.cx .rh{color:#e5484d;font-weight:700}
#mic svg{width:24px;height:24px;fill:#fff}
#recbar{display:none;position:absolute;left:0;right:0;top:0;bottom:0;align-items:center;gap:12px;padding:8px 12px;padding-bottom:max(8px,env(safe-area-inset-bottom));background:var(--bar);z-index:3}
#recbar .rd{width:12px;height:12px;border-radius:50%;background:#e5484d;animation:blink 1s infinite}
@keyframes blink{50%{opacity:.25}}
#recbar .rt{flex:1;font-size:18px;color:var(--text)}
#recbar button{width:48px;height:48px;border:0;border-radius:50%;font-size:20px;color:#fff}
#bar{position:relative}

/* ---------- calls ---------- */
#call.swap #rv{inset:auto;top:max(14px,env(safe-area-inset-top));right:14px;left:auto;bottom:auto;width:96px;height:132px;object-fit:cover;border-radius:14px;border:2px solid rgba(255,255,255,.5);z-index:3}
#call.swap #lv{top:0;right:0;left:0;bottom:0;width:100%;height:100%;border:0;border-radius:0;object-fit:contain;background:#000;z-index:1}
#call.selffull #lv{top:0;right:0;left:0;bottom:0;width:100%;height:100%;border:0;border-radius:0}
#call.selffull #cavt{display:none !important}
#call.selffull #cinfo{margin-top:9vh}
#call{display:none;position:fixed;inset:0;z-index:50;background:linear-gradient(160deg,#2a1b7a,#0f0b1f);color:#fff;flex-direction:column;align-items:center;overflow:hidden}
#rv{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;display:none}
#lv{position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;width:96px;height:132px;object-fit:cover;border-radius:14px;background:#222;border:2px solid rgba(255,255,255,.5);transform:scaleX(-1);display:none;z-index:2}
#cinfo{position:relative;z-index:2;margin-top:12vh;text-align:center;padding:0 20px;text-shadow:0 1px 6px rgba(0,0,0,.6)}
#cavt{width:104px;height:104px;border-radius:50%;margin:0 auto 18px;display:flex;align-items:center;justify-content:center;font-size:46px;font-weight:700}
#cname{font-size:26px;font-weight:700}
#cstatus{margin-top:8px;font-size:16px;opacity:.9}
#cbtns{position:absolute;left:0;right:0;bottom:0;padding:18px 12px;padding-bottom:max(34px,env(safe-area-inset-bottom));display:flex;justify-content:center;gap:26px;z-index:2}
.cb{border:0;background:none;color:#fff;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0}
.cb .ci{width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:28px;background:rgba(255,255,255,.2)}
.cb.on .ci{background:#fff;color:#111}
.cb.red .ci{background:#e5484d}
.cb.grn .ci{background:#25d366}

#toast{
  display:none;position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:40;
  background:rgba(17,27,33,.94);color:#fff;padding:10px 18px;border-radius:22px;font-size:14px;
  max-width:88vw;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.4);
}
</style></head><body class="offline">

<div id="login">
  <div class="logo">💬</div>
  <h1>IMO Pro</h1>
  <p>Sign in or create your account</p>
  <div class="phrow"><div class="ccw"><div class="ccv" id="ccv"></div><select id="cc" onchange="ccShow()"><option value="93">Afghanistan +93</option><option value="355">Albania +355</option><option value="213">Algeria +213</option><option value="376">Andorra +376</option><option value="244">Angola +244</option><option value="54">Argentina +54</option><option value="374">Armenia +374</option><option value="297">Aruba +297</option><option value="61">Australia +61</option><option value="43">Austria +43</option><option value="994">Azerbaijan +994</option><option value="1242">Bahamas +1242</option><option value="973">Bahrain +973</option><option value="880">Bangladesh +880</option><option value="1246">Barbados +1246</option><option value="375">Belarus +375</option><option value="32">Belgium +32</option><option value="501">Belize +501</option><option value="229">Benin +229</option><option value="975">Bhutan +975</option><option value="591">Bolivia +591</option><option value="387">Bosnia +387</option><option value="267">Botswana +267</option><option value="55">Brazil +55</option><option value="673">Brunei +673</option><option value="359">Bulgaria +359</option><option value="226">Burkina Faso +226</option><option value="257">Burundi +257</option><option value="855">Cambodia +855</option><option value="237">Cameroon +237</option><option value="1">Canada +1</option><option value="238">Cape Verde +238</option><option value="236">Central African Rep. +236</option><option value="235">Chad +235</option><option value="56">Chile +56</option><option value="86">China +86</option><option value="57">Colombia +57</option><option value="269">Comoros +269</option><option value="242">Congo +242</option><option value="243">Congo (DR) +243</option><option value="506">Costa Rica +506</option><option value="225">Cote d&#39;Ivoire +225</option><option value="385">Croatia +385</option><option value="53">Cuba +53</option><option value="357">Cyprus +357</option><option value="420">Czechia +420</option><option value="45">Denmark +45</option><option value="253">Djibouti +253</option><option value="1809">Dominican Rep. +1809</option><option value="593">Ecuador +593</option><option value="20">Egypt +20</option><option value="503">El Salvador +503</option><option value="240">Equatorial Guinea +240</option><option value="291">Eritrea +291</option><option value="372">Estonia +372</option><option value="268">Eswatini +268</option><option value="251">Ethiopia +251</option><option value="679">Fiji +679</option><option value="358">Finland +358</option><option value="33">France +33</option><option value="241">Gabon +241</option><option value="220">Gambia +220</option><option value="995">Georgia +995</option><option value="49">Germany +49</option><option value="233">Ghana +233</option><option value="30">Greece +30</option><option value="299">Greenland +299</option><option value="502">Guatemala +502</option><option value="224">Guinea +224</option><option value="245">Guinea-Bissau +245</option><option value="592">Guyana +592</option><option value="509">Haiti +509</option><option value="504">Honduras +504</option><option value="852">Hong Kong +852</option><option value="36">Hungary +36</option><option value="354">Iceland +354</option><option value="91">India +91</option><option value="62">Indonesia +62</option><option value="98">Iran +98</option><option value="964">Iraq +964</option><option value="353">Ireland +353</option><option value="972">Israel +972</option><option value="39">Italy +39</option><option value="1876">Jamaica +1876</option><option value="81">Japan +81</option><option value="962">Jordan +962</option><option value="7">Kazakhstan +7</option><option value="254">Kenya +254</option><option value="965">Kuwait +965</option><option value="996">Kyrgyzstan +996</option><option value="856">Laos +856</option><option value="371">Latvia +371</option><option value="961">Lebanon +961</option><option value="266">Lesotho +266</option><option value="231">Liberia +231</option><option value="218">Libya +218</option><option value="423">Liechtenstein +423</option><option value="370">Lithuania +370</option><option value="352">Luxembourg +352</option><option value="853">Macau +853</option><option value="261">Madagascar +261</option><option value="265">Malawi +265</option><option value="60">Malaysia +60</option><option value="960">Maldives +960</option><option value="223">Mali +223</option><option value="356">Malta +356</option><option value="222">Mauritania +222</option><option value="230">Mauritius +230</option><option value="52">Mexico +52</option><option value="373">Moldova +373</option><option value="377">Monaco +377</option><option value="976">Mongolia +976</option><option value="382">Montenegro +382</option><option value="212">Morocco +212</option><option value="258">Mozambique +258</option><option value="95">Myanmar +95</option><option value="264">Namibia +264</option><option value="977">Nepal +977</option><option value="31">Netherlands +31</option><option value="64">New Zealand +64</option><option value="505">Nicaragua +505</option><option value="227">Niger +227</option><option value="234">Nigeria +234</option><option value="389">North Macedonia +389</option><option value="47">Norway +47</option><option value="968">Oman +968</option><option value="92">Pakistan +92</option><option value="970">Palestine +970</option><option value="507">Panama +507</option><option value="675">Papua New Guinea +675</option><option value="595">Paraguay +595</option><option value="51">Peru +51</option><option value="63">Philippines +63</option><option value="48">Poland +48</option><option value="351">Portugal +351</option><option value="1787">Puerto Rico +1787</option><option value="974">Qatar +974</option><option value="40">Romania +40</option><option value="7">Russia +7</option><option value="250">Rwanda +250</option><option value="966" selected>Saudi Arabia +966</option><option value="221">Senegal +221</option><option value="381">Serbia +381</option><option value="248">Seychelles +248</option><option value="232">Sierra Leone +232</option><option value="65">Singapore +65</option><option value="421">Slovakia +421</option><option value="386">Slovenia +386</option><option value="252">Somalia +252</option><option value="27">South Africa +27</option><option value="82">South Korea +82</option><option value="211">South Sudan +211</option><option value="34">Spain +34</option><option value="94">Sri Lanka +94</option><option value="249">Sudan +249</option><option value="597">Suriname +597</option><option value="46">Sweden +46</option><option value="41">Switzerland +41</option><option value="963">Syria +963</option><option value="886">Taiwan +886</option><option value="992">Tajikistan +992</option><option value="255">Tanzania +255</option><option value="66">Thailand +66</option><option value="228">Togo +228</option><option value="1868">Trinidad and Tobago +1868</option><option value="216">Tunisia +216</option><option value="90">Turkey +90</option><option value="993">Turkmenistan +993</option><option value="971">UAE +971</option><option value="256">Uganda +256</option><option value="44">UK +44</option><option value="380">Ukraine +380</option><option value="598">Uruguay +598</option><option value="1">USA +1</option><option value="998">Uzbekistan +998</option><option value="58">Venezuela +58</option><option value="84">Vietnam +84</option><option value="967">Yemen +967</option><option value="260">Zambia +260</option><option value="263">Zimbabwe +263</option></select></div><input id="phone" type="tel" placeholder="Mobile number" maxlength="20" autocomplete="tel" oninput="phoneChanged()"></div>
  <input id="name" placeholder="Your name (for new accounts)" maxlength="20" autocomplete="name" style="display:none" onkeydown="if(event.key=='Enter')loginBtn()">
  <input id="code" type="tel" inputmode="numeric" placeholder="6-digit code" maxlength="8" autocomplete="one-time-code" style="display:none;text-align:center;letter-spacing:6px" onkeydown="if(event.key=='Enter')loginBtn()">
  <div class="lnote" id="lnote">Enter your mobile number, then choose how to verify it.</div>
  <div id="methods"><div class="lnote">Connecting to server...</div></div>
  <div id="tgbox" style="display:none">
    <div class="tgs"><b>1.</b> <a id="tglink" href="#" target="_blank">Open Telegram</a></div>
    <div class="tgs"><b>2.</b> Tap START, then tap "Share my number"</div>
    <div class="tgs"><b>3.</b> Come back here. This page continues by itself.</div>
    <div class="lnote">If Telegram does not open: search <b id="tgbot"></b> in Telegram and send <b id="tgcmd"></b></div>
  </div>
  <div id="lerr"></div>
  <button id="lbtn" style="display:none" onclick="loginBtn()">Continue</button>
  <div id="resend" style="display:none;margin-top:14px;font-size:14.5px;color:var(--accent);text-align:center" onclick="resendCode()">Resend code</div>
  <div id="recaptcha-box"></div>
</div>

<div id="home">
  <div class="hdr">
    <div class="ic" id="hav" onclick="openProfile(cid)" style="cursor:pointer">💬</div>
    <div class="who">
      <div class="t1" id="htitle">IMO Pro</div>
      <div class="t2"><span class="dot"></span><span id="hsub">Connecting…</span></div>
    </div>
    <button class="hb" onclick="toggleMenu(event)" aria-label="Menu">⋮</button>
  </div>
  <div class="connbar">Connecting…</div>
  <div id="menu"><button onclick="menuProfile()">My profile</button><button id="ringbtn" onclick="cycleRing(event)">Ringtone: Chime</button><button onclick="logout()">Log out</button></div>
  <div id="tabs"><div class="tab on" id="tab0" onclick="setTab(0)">Chats<span class="tb" id="tb0" style="display:none"></span></div><div class="tab" id="tab1" onclick="setTab(1)">Calls</div><div class="tab" id="tab2" onclick="setTab(2)">Contacts</div></div>
  <div id="clist"></div>
  <div id="callsv"><div id="csub"><span class="on" id="cs0" onclick="setCsub(0)">All</span><span id="cs1" onclick="setCsub(1)">Missed</span></div><div id="callist"></div></div>
  <div id="conv2"></div>
  <button id="fab" onclick="openPeople()" aria-label="New chat">+</button>
</div>

<div id="chat">
  <div class="hdr" id="top">
    <button class="hb" id="back" onclick="navBack()" aria-label="Back">←</button>
    <div class="ic" id="cav" onclick="cavTap()">💬</div>
    <div class="who" onclick="togglePanel()">
      <div class="t1" id="ctitle"></div>
      <div class="t2"><span class="dot" id="cdot"></span><span id="cstat"></span></div>
    </div>
    <button class="hb" id="cvoice" onclick="startCall(false)" aria-label="Voice call"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6.6 2.8h2.9a1 1 0 0 1 1 .8l.8 3.5a1 1 0 0 1-.3.9L9.2 9.7a12 12 0 0 0 5.1 5.1l1.7-1.8a1 1 0 0 1 .9-.3l3.5.8a1 1 0 0 1 .8 1v2.9a2 2 0 0 1-2.1 2A16.2 16.2 0 0 1 4.6 4.9a2 2 0 0 1 2-2.1z"/></svg></button>
    <button class="hb" id="cvideo" onclick="startCall(true)" aria-label="Video call"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><rect x="2" y="6" width="13.5" height="12" rx="3.2"/><path d="M16.5 10.3l4.9-2.9a.8.8 0 0 1 1.2.7v7.8a.8.8 0 0 1-1.2.7l-4.9-2.9z"/></svg></button>
    <button class="hb" id="cdots" onclick="toggleCmenu(event)" aria-label="More">⋮</button>
  </div>
  <div class="connbar">Connecting…</div>
  <div id="cmenu"><button id="cm1" onclick="cmAct(1)">View profile</button><button onclick="cmAct(2)">Search in chat</button><button id="cm3" onclick="cmAct(3)">Block user</button><button onclick="cmAct(4)">My profile (change photo)</button><button id="cm5" onclick="cmAct(5)">Leave group</button></div>
  <div id="sbar"><input id="sin" placeholder="Search in this chat" oninput="runSearch()" autocomplete="off"></div>
  <div id="panel"></div>
  <div id="msgs"></div>
  <div id="typing"></div>
  <div id="rbar"><div class="q"><div class="qn" id="rqn"></div><div class="qt" id="rqt"></div></div><button onclick="clearReply()" aria-label="Cancel reply">✕</button></div>
  <div id="bar">
    <div id="lockh">&#128274;</div>
    <div id="recbar"><button id="rcan" style="display:none;background:#6b7780" onclick="stopRec(false)" aria-label="Cancel">✕</button><span class="rd"></span><span class="rt" id="rtime">0:00</span><span class="rh" id="rhint">&lt; Slide to cancel</span><button id="rsend" style="display:none;background:linear-gradient(135deg,var(--green2),var(--accent))" onclick="stopRec(true)" aria-label="Send voice message">➤</button></div>
    <button id="attach" onclick="toggleSheet()" aria-label="Attach">
      <svg viewBox="0 0 24 24"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>
    </button>
    <input type="file" id="fImg" accept="image/*" multiple style="display:none" onchange="onFile(this)">
    <input type="file" id="fVid" accept="video/*" multiple style="display:none" onchange="onFile(this)">
    <input type="file" id="fAny" multiple style="display:none" onchange="onFile(this)">
    <input type="text" id="text" placeholder="Type a message" autocomplete="off" oninput="typingPing();syncSend()" onkeydown="if(event.key=='Enter')send()">
    <button id="send" onclick="send()" aria-label="Send" style="display:none">
      <svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>
    </button>
    <button id="mic" aria-label="Hold to record a voice message">
      <svg viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg>
    </button>
  </div>
</div>

<div id="prof">
  <div class="hdr"><button class="hb" onclick="navBack()" aria-label="Back">←</button><div class="who"><div class="t1" id="ptitle">Profile</div></div></div>
  <div class="pbody" id="pbody"></div>
</div>

<div id="pfiles">
  <div class="hdr"><button class="hb" onclick="navBack()" aria-label="Back">←</button><div class="who"><div class="t1" id="ftitle">My Files</div></div></div>
  <div class="ftabs" id="ftabs"></div>
  <div class="fchips" id="fchips"></div>
  <div class="pbody" id="fbody"></div>
</div>

<div id="cpw"><div class="box"><h3>Change password</h3>
  <input id="cpo" type="password" placeholder="Current password" maxlength="64" autocomplete="current-password">
  <input id="cpn" type="password" placeholder="New password (at least 4 characters)" maxlength="64" autocomplete="new-password">
  <div class="er" id="cper"></div>
  <div class="bt"><button onclick="closeCpw()">Cancel</button><button class="go" onclick="doChpass()">Save</button></div></div></div>

<div id="addc"><div class="box"><h3 id="addct">Add contact</h3>
  <input id="anm" placeholder="Your name" maxlength="20" autocomplete="off" style="display:none">
  <div class="phrow"><div class="ccw"><div class="ccv" id="accv"></div><select id="acc" onchange="ccShow()"><option value="93">Afghanistan +93</option><option value="355">Albania +355</option><option value="213">Algeria +213</option><option value="376">Andorra +376</option><option value="244">Angola +244</option><option value="54">Argentina +54</option><option value="374">Armenia +374</option><option value="297">Aruba +297</option><option value="61">Australia +61</option><option value="43">Austria +43</option><option value="994">Azerbaijan +994</option><option value="1242">Bahamas +1242</option><option value="973">Bahrain +973</option><option value="880">Bangladesh +880</option><option value="1246">Barbados +1246</option><option value="375">Belarus +375</option><option value="32">Belgium +32</option><option value="501">Belize +501</option><option value="229">Benin +229</option><option value="975">Bhutan +975</option><option value="591">Bolivia +591</option><option value="387">Bosnia +387</option><option value="267">Botswana +267</option><option value="55">Brazil +55</option><option value="673">Brunei +673</option><option value="359">Bulgaria +359</option><option value="226">Burkina Faso +226</option><option value="257">Burundi +257</option><option value="855">Cambodia +855</option><option value="237">Cameroon +237</option><option value="1">Canada +1</option><option value="238">Cape Verde +238</option><option value="236">Central African Rep. +236</option><option value="235">Chad +235</option><option value="56">Chile +56</option><option value="86">China +86</option><option value="57">Colombia +57</option><option value="269">Comoros +269</option><option value="242">Congo +242</option><option value="243">Congo (DR) +243</option><option value="506">Costa Rica +506</option><option value="225">Cote d&#39;Ivoire +225</option><option value="385">Croatia +385</option><option value="53">Cuba +53</option><option value="357">Cyprus +357</option><option value="420">Czechia +420</option><option value="45">Denmark +45</option><option value="253">Djibouti +253</option><option value="1809">Dominican Rep. +1809</option><option value="593">Ecuador +593</option><option value="20">Egypt +20</option><option value="503">El Salvador +503</option><option value="240">Equatorial Guinea +240</option><option value="291">Eritrea +291</option><option value="372">Estonia +372</option><option value="268">Eswatini +268</option><option value="251">Ethiopia +251</option><option value="679">Fiji +679</option><option value="358">Finland +358</option><option value="33">France +33</option><option value="241">Gabon +241</option><option value="220">Gambia +220</option><option value="995">Georgia +995</option><option value="49">Germany +49</option><option value="233">Ghana +233</option><option value="30">Greece +30</option><option value="299">Greenland +299</option><option value="502">Guatemala +502</option><option value="224">Guinea +224</option><option value="245">Guinea-Bissau +245</option><option value="592">Guyana +592</option><option value="509">Haiti +509</option><option value="504">Honduras +504</option><option value="852">Hong Kong +852</option><option value="36">Hungary +36</option><option value="354">Iceland +354</option><option value="91">India +91</option><option value="62">Indonesia +62</option><option value="98">Iran +98</option><option value="964">Iraq +964</option><option value="353">Ireland +353</option><option value="972">Israel +972</option><option value="39">Italy +39</option><option value="1876">Jamaica +1876</option><option value="81">Japan +81</option><option value="962">Jordan +962</option><option value="7">Kazakhstan +7</option><option value="254">Kenya +254</option><option value="965">Kuwait +965</option><option value="996">Kyrgyzstan +996</option><option value="856">Laos +856</option><option value="371">Latvia +371</option><option value="961">Lebanon +961</option><option value="266">Lesotho +266</option><option value="231">Liberia +231</option><option value="218">Libya +218</option><option value="423">Liechtenstein +423</option><option value="370">Lithuania +370</option><option value="352">Luxembourg +352</option><option value="853">Macau +853</option><option value="261">Madagascar +261</option><option value="265">Malawi +265</option><option value="60">Malaysia +60</option><option value="960">Maldives +960</option><option value="223">Mali +223</option><option value="356">Malta +356</option><option value="222">Mauritania +222</option><option value="230">Mauritius +230</option><option value="52">Mexico +52</option><option value="373">Moldova +373</option><option value="377">Monaco +377</option><option value="976">Mongolia +976</option><option value="382">Montenegro +382</option><option value="212">Morocco +212</option><option value="258">Mozambique +258</option><option value="95">Myanmar +95</option><option value="264">Namibia +264</option><option value="977">Nepal +977</option><option value="31">Netherlands +31</option><option value="64">New Zealand +64</option><option value="505">Nicaragua +505</option><option value="227">Niger +227</option><option value="234">Nigeria +234</option><option value="389">North Macedonia +389</option><option value="47">Norway +47</option><option value="968">Oman +968</option><option value="92">Pakistan +92</option><option value="970">Palestine +970</option><option value="507">Panama +507</option><option value="675">Papua New Guinea +675</option><option value="595">Paraguay +595</option><option value="51">Peru +51</option><option value="63">Philippines +63</option><option value="48">Poland +48</option><option value="351">Portugal +351</option><option value="1787">Puerto Rico +1787</option><option value="974">Qatar +974</option><option value="40">Romania +40</option><option value="7">Russia +7</option><option value="250">Rwanda +250</option><option value="966" selected>Saudi Arabia +966</option><option value="221">Senegal +221</option><option value="381">Serbia +381</option><option value="248">Seychelles +248</option><option value="232">Sierra Leone +232</option><option value="65">Singapore +65</option><option value="421">Slovakia +421</option><option value="386">Slovenia +386</option><option value="252">Somalia +252</option><option value="27">South Africa +27</option><option value="82">South Korea +82</option><option value="211">South Sudan +211</option><option value="34">Spain +34</option><option value="94">Sri Lanka +94</option><option value="249">Sudan +249</option><option value="597">Suriname +597</option><option value="46">Sweden +46</option><option value="41">Switzerland +41</option><option value="963">Syria +963</option><option value="886">Taiwan +886</option><option value="992">Tajikistan +992</option><option value="255">Tanzania +255</option><option value="66">Thailand +66</option><option value="228">Togo +228</option><option value="1868">Trinidad and Tobago +1868</option><option value="216">Tunisia +216</option><option value="90">Turkey +90</option><option value="993">Turkmenistan +993</option><option value="971">UAE +971</option><option value="256">Uganda +256</option><option value="44">UK +44</option><option value="380">Ukraine +380</option><option value="598">Uruguay +598</option><option value="1">USA +1</option><option value="998">Uzbekistan +998</option><option value="58">Venezuela +58</option><option value="84">Vietnam +84</option><option value="967">Yemen +967</option><option value="260">Zambia +260</option><option value="263">Zimbabwe +263</option></select></div><input id="aph" type="tel" placeholder="Mobile number" maxlength="20" autocomplete="off"></div>
  <div class="er" id="aer"></div>
  <div class="bt"><button onclick="closeAddc()">Cancel</button><button class="go" id="adbtn" onclick="doAddc()">Add</button></div></div></div>

<div id="ng">
  <div class="hdr"><button class="hb" onclick="navBack()" aria-label="Back">←</button><div class="who"><div class="t1">New group</div><div class="t2" id="ngsub">Choose members</div></div></div>
  <div id="ngbox"><input id="ngname" placeholder="Group name" maxlength="30" autocomplete="off"></div>
  <div id="nglist"></div>
  <button id="ngcreate" onclick="createGroup()">Create group</button>
</div>

<input type="file" id="fAv" accept="image/*" style="display:none" onchange="onAvatarPick(this)">

<div id="people">
  <div class="hdr">
    <button class="hb" onclick="navBack()" aria-label="Back">←</button>
    <div class="who"><div class="t1">New chat</div><div class="t2">Choose a contact</div></div>
  </div>
  <input id="psearch" type="text" placeholder="Search people" autocomplete="off" oninput="renderPeople()">
  <div id="plist"></div>
</div>

<div id="sheet" onclick="toggleSheet(false)">
  <div class="sheetbox" onclick="event.stopPropagation()">
    <button onclick="pick('fImg')"><span class="ci2" style="background:#7f66ff">🖼️</span>Photo</button>
    <button onclick="pick('fVid')"><span class="ci2" style="background:#e5484d">🎬</span>Video</button>
    <button onclick="pick('fAny')"><span class="ci2" style="background:#2f80ed">📄</span>File</button>
  </div>
</div>

<div id="viewer">
  <div id="vtop">
    <button onclick="navBack()">✕ Close</button>
    <a id="vdl" href="#">⬇ Save</a>
  </div>
  <div id="vbody"></div>
</div>

<div id="call">
  <video id="rv" autoplay playsinline poster="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></video>
  <video id="lv" autoplay playsinline muted></video>
  <div id="cinfo"><div id="cavt"></div><div id="cname"></div><div id="cstatus"></div><div id="cdbg" style="font-size:12px;opacity:.65;margin-top:10px;max-width:320px"></div></div>
  <div id="cbtns"></div>
</div>

<div id="acts" onclick="closeActs()"><div class="box" onclick="event.stopPropagation()"><div class="em" id="actem"></div><div id="actbtns"></div></div></div>

<div id="toast"></div>

<script>
var ws = null, cid, token = null, pendingPass = null, myName = null, pendingName = null, joined = false, noReconnect = false, tries = 0;
var users = {}, convs = [], cur = null, pendingOpen = null, chatOpen = false, peopleOpen = false;
var ticks = {}, lastSender = null, typers = {}, lastPing = 0, actx = null;
var navStack = [], toastTimer = null, MAXF = 40 * 1024 * 1024;

try { cid = localStorage.getItem('cid'); token = localStorage.getItem('token'); } catch (e) {}
if (!cid) {
  cid = 'c' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  try { localStorage.setItem('cid', cid); } catch (e) {}
}

function $(id) { return document.getElementById(id); }
function hue(s) {
  var h = 0;
  s = String(s || '');
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}
function color(s) { return 'hsl(' + hue(s) + ',55%,42%)'; }
function initial(n) { return (n || '?').charAt(0).toUpperCase(); }
function paintAv(el, c, nm) {
  var u = users[c];
  if (u && u.avatar) {
    el.style.background = 'url(/f/' + u.avatar + ') center/cover no-repeat #888';
    el.textContent = '';
  } else {
    el.style.background = color(c);
    el.textContent = initial(nm || (u && u.name));
  }
}
function paintMe() {
  var h = $('hav');
  if (!h) return;
  var u = users[cid];
  if (u && u.avatar) { h.style.background = 'url(/f/' + u.avatar + ') center/cover no-repeat #888'; h.textContent = ''; }
  else { h.style.background = ''; h.textContent = '💬'; }
}
function nameOf(c, fb) { return users[c] ? users[c].name : (fb || 'Unknown'); }
function hhmm(t) { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function fmtTime(t) {
  var d = new Date(t), n = new Date();
  if (d.toDateString() == n.toDateString()) return hhmm(t);
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}
function lastSeen(t) {
  if (!t) return 'offline';
  var d = new Date(t), n = new Date();
  if (d.toDateString() == n.toDateString()) return 'seen ' + hhmm(t);
  return 'seen ' + d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}
function show(id) {
  var m = { login: 'block', home: 'flex', chat: 'flex' };
  for (var k in m) $(k).style.display = (k == id ? m[k] : 'none');
}
function setOnline(b) { document.body.className = b ? '' : 'offline'; }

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
document.addEventListener('touchstart', function () {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state == 'suspended') actx.resume();
  } catch (e) {}
}, { once: true });

/* ---------- navigation (Android back button) ---------- */
function navPush(fn) {
  navStack.push(fn);
  try { history.pushState({ n: navStack.length }, ''); } catch (e) {}
}
function navReplaceTop(fn) {
  if (navStack.length) navStack[navStack.length - 1] = fn;
  else navPush(fn);
}
function popNav() {
  var fn = navStack.pop();
  if (fn) fn();
}
function navBack() {
  if (!navStack.length) return;
  try { history.back(); } catch (e) { popNav(); }
}
var skipPop = 0;
window.addEventListener('popstate', function () {
  if (skipPop > 0) { skipPop--; return; }
  popNav();
});

/* ---------- connection ---------- */
function sendJSON(o) {
  if (ws && ws.readyState == 1) ws.send(JSON.stringify(o));
}

var vstate = null, methods = null, tw = null, tgTimer = null, otpBusy = false, fbConfirm = null, fbVer = null, pendingProof = null;
try { var ccs = localStorage.getItem('cc'); if (ccs) { $('cc').value = ccs; $('acc').value = ccs; } } catch (e) {}
ccShow();
function ccShow() {
  ['cc', 'acc'].forEach(function (id) {
    var el = $(id), v = $(id == 'cc' ? 'ccv' : 'accv');
    if (el && v) v.textContent = '+' + el.value + ' ' + String.fromCharCode(9662);
  });
}
function wsUrl() { return (location.protocol == 'https:' ? 'wss://' : 'ws://') + location.host; }
function fullPhone() {
  var raw = $('phone').value.trim();
  var dg = raw.replace(/[^0-9]/g, '');
  if (raw.charAt(0) != '+') dg = $('cc').value + dg.replace(/^0+/, '');
  if (dg.length < 8 || dg.length > 15) return '';
  return dg;
}
function loadMethods() {
  var w = new WebSocket(wsUrl()), got = false;
  w.onopen = function () { w.send(JSON.stringify({ type: 'methods' })); };
  w.onmessage = function (e) {
    var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (d.type == 'methods') { got = true; methods = d; renderMethods(); try { w.close(); } catch (x) {} }
  };
  w.onclose = function () { if (!got) setTimeout(loadMethods, 3000); };
}
function mkBtn(text, fn, alt) {
  var b = document.createElement('button');
  b.textContent = text;
  if (alt) b.className = 'alt';
  b.onclick = fn;
  return b;
}
function renderMethods() {
  var box = $('methods');
  box.innerHTML = '';
  if (!methods) { box.innerHTML = '<div class="lnote">Connecting to server...</div>'; return; }
  var n = 0;
  if (methods.tg) { box.appendChild(mkBtn('Verify with Telegram (free)', startTg, false)); n++; }
  if (methods.fb) { box.appendChild(mkBtn('Get SMS code', startFb, n > 0)); n++; }
  if (methods.sms) { box.appendChild(mkBtn(methods.fb ? 'Get SMS code (other)' : 'Get SMS code', otpSend, n > 0)); n++; }
  if (!n) box.innerHTML = '<div class="lnote">Login is not set up on the server yet.</div>';
}
function closeTw() {
  tgWait = null;
  if (tgTimer) { clearInterval(tgTimer); tgTimer = null; }
  if (tw) { var w = tw; tw = null; try { w.close(); } catch (e) {} }
}
function resetLogin() {
  vstate = null; fbConfirm = null;
  closeTw();
  $('code').style.display = 'none'; $('code').value = '';
  $('name').style.display = 'none';
  $('tgbox').style.display = 'none';
  $('resend').style.display = 'none';
  $('lbtn').style.display = 'none';
  $('methods').style.display = 'block';
  $('lnote').textContent = 'Enter your mobile number, then choose how to verify it.';
}
function phoneChanged() {
  if (vstate && fullPhone() != vstate.phone) { resetLogin(); $('lerr').textContent = ''; }
}
function needPhone() {
  var ph = fullPhone();
  if (!ph) $('lerr').textContent = 'Enter a valid mobile number.';
  else { try { localStorage.setItem('cc', $('cc').value); } catch (e) {} }
  return ph;
}
function showCodeStep(kind, ph, isnew, note) {
  vstate = { phone: ph, kind: kind };
  $('lerr').textContent = '';
  $('methods').style.display = 'none';
  $('tgbox').style.display = 'none';
  $('code').style.display = 'block'; $('code').value = '';
  $('name').style.display = isnew ? 'block' : 'none';
  $('resend').style.display = 'block';
  $('lbtn').style.display = 'block';
  $('lbtn').textContent = isnew ? 'Create account' : 'Verify and continue';
  $('lnote').textContent = note;
}
function resendCode() {
  if (!vstate) return;
  if (vstate.kind == 'fb') { fbVer = null; startFb(); } else otpSend();
}
/* --- server SMS (Twilio or test mode) --- */
function otpSend() {
  if (otpBusy) return;
  var ph = needPhone();
  if (!ph) return;
  otpBusy = true;
  $('lerr').textContent = 'Sending code...';
  var w = new WebSocket(wsUrl()), done = false;
  function fin(msg) { if (done) return; done = true; otpBusy = false; if (msg != null) $('lerr').textContent = msg; try { w.close(); } catch (e) {} }
  w.onopen = function () { w.send(JSON.stringify({ type: 'sendotp', phone: ph })); };
  w.onerror = function () { fin('No internet or the server is waking up. Try again in a moment.'); };
  w.onclose = function () { fin('Could not reach the server. Try again.'); };
  w.onmessage = function (e) {
    var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (d.type == 'otpsent') {
      var note = 'We sent a code to +' + ph + '.' + (d.isnew ? ' New number: also enter your name.' : '');
      showCodeStep('sms', ph, d.isnew, note);
      if (d.demo) { $('code').value = d.demo; $('lnote').textContent += ' (TEST MODE: code filled in automatically)'; }
      fin('');
    } else if (d.type == 'otperr') fin(otpErrText(d.reason));
  };
}
function otpErrText(r) {
  return r == 'wait' ? 'Please wait 30 seconds before asking for a new code.'
    : r == 'limit' ? 'Too many tries. Please try again later.'
    : r == 'phone' ? 'Enter a valid mobile number.'
    : r == 'nosms' ? 'This login method is not set up on the server yet.'
    : 'Could not send the SMS. Check the number and try again.';
}
/* --- Telegram --- */
var tgWait = null;
function tgMsg(d) {
  if (!tgWait) return;
  if (d.type == 'tgready') {
    var ph = tgWait.phone;
    tgWait.id = d.id;
    vstate = { phone: ph, kind: 'tg', tgid: d.id };
    $('lerr').textContent = '';
    $('methods').style.display = 'none';
    $('tgbox').style.display = 'block';
    $('tglink').href = d.link;
    $('tgbot').textContent = '@' + d.bot;
    $('tgcmd').textContent = '/start ' + d.id;
    $('name').style.display = d.isnew ? 'block' : 'none';
    $('lnote').textContent = d.isnew ? 'New number: enter your name below while you verify.' : 'Verifying +' + ph;
    if (tgTimer) clearInterval(tgTimer);
    tgTimer = setInterval(function () {
      if (!tgWait) return;
      if (tw && tw.readyState == 1) tw.send(JSON.stringify({ type: 'tgcheck', id: tgWait.id }));
      else if (!tw || tw.readyState > 1) tgListen();
    }, 2500);
  } else if (d.type == 'tgok') {
    closeTw();
    if ($('name').style.display != 'none' && $('name').value.trim().length < 2) {
      $('tgbox').style.display = 'none';
      $('lbtn').style.display = 'block'; $('lbtn').textContent = 'Continue';
      $('lerr').textContent = 'Verified! Enter your name and tap Continue.';
    } else join();
  } else if (d.type == 'otperr') {
    $('lerr').textContent = otpErrText(d.reason);
  }
}
function tgListen() {
  if (!tgWait) return;
  if (tw && tw.readyState < 2) return;
  var w = new WebSocket(wsUrl());
  tw = w;
  w.onopen = function () {
    if (w !== tw || !tgWait) return;
    if (tgWait.id) w.send(JSON.stringify({ type: 'tgcheck', id: tgWait.id }));
    else w.send(JSON.stringify({ type: 'tgstart', phone: tgWait.phone }));
  };
  w.onmessage = function (e) {
    if (w !== tw) return;
    var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    tgMsg(d);
  };
  w.onclose = function () { if (w === tw && tgWait) { tw = null; setTimeout(tgListen, 1500); } };
}
document.addEventListener('visibilitychange', function () { if (!document.hidden && tgWait) { if (!tw || tw.readyState != 1) { tw = null; } tgListen(); } });
function startTg() {
  var ph = needPhone();
  if (!ph) return;
  closeTw();
  $('lerr').textContent = 'Starting...';
  tgWait = { phone: ph, id: '' };
  tgListen();
}
/* --- Firebase SMS --- */
function loadFb(cb) {
  if (window.firebase && firebase.auth) { cb(); return; }
  function ld(u, next) {
    var sc = document.createElement('script');
    sc.src = u; sc.onload = next;
    sc.onerror = function () { $('lerr').textContent = 'Could not load the SMS service. Check your internet.'; };
    document.head.appendChild(sc);
  }
  ld('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', function () {
    ld('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js', cb);
  });
}
function fbErrText(e) {
  var c = e && e.code ? String(e.code) : '';
  return c == 'auth/invalid-phone-number' ? 'This mobile number is not valid.'
    : c == 'auth/too-many-requests' ? 'Too many tries. Please try again later.'
    : c == 'auth/captcha-check-failed' ? 'Security check failed. Try again.'
    : c == 'auth/unauthorized-domain' ? 'This website is not allowed in Firebase settings (Authorized domains).'
    : c == 'auth/operation-not-allowed' ? 'Phone login is not enabled in Firebase yet.'
    : c == 'auth/billing-not-enabled' ? 'Firebase billing (Blaze plan) is not enabled yet.'
    : 'Could not send the SMS. ' + c;
}
function startFb() {
  var ph = needPhone();
  if (!ph || !methods || !methods.fb) return;
  $('lerr').textContent = 'Sending code...';
  loadFb(function () {
    try {
      if (!firebase.apps.length) firebase.initializeApp(methods.fb);
      if (!fbVer) fbVer = new firebase.auth.RecaptchaVerifier('recaptcha-box', { size: 'invisible' });
      firebase.auth().signInWithPhoneNumber('+' + ph, fbVer).then(function (cr) {
        fbConfirm = cr;
        showCodeStep('fb', ph, false, 'We sent a code to +' + ph + '.');
      }).catch(function (e) {
        try { fbVer.clear(); } catch (x) {}
        fbVer = null;
        $('lerr').textContent = fbErrText(e);
      });
    } catch (e) { fbVer = null; $('lerr').textContent = fbErrText(e); }
  });
}
/* --- finish --- */
function loginBtn() {
  if (!vstate) return;
  var n = $('name').value.trim();
  if ($('name').style.display != 'none' && n.length < 2) { $('lerr').textContent = 'Enter your name (at least 2 characters).'; return; }
  if (vstate.kind == 'fb' && !vstate.fbtoken) {
    var c = $('code').value.trim();
    if (c.length < 4 || !fbConfirm) { $('lerr').textContent = 'Enter the code from the SMS.'; return; }
    $('lerr').textContent = 'Checking...';
    fbConfirm.confirm(c).then(function (r) { return r.user.getIdToken(); }).then(function (t) {
      vstate.fbtoken = t; join();
    }).catch(function () { $('lerr').textContent = 'Wrong code. Check the SMS and try again.'; });
    return;
  }
  join();
}
function join() {
  if (!vstate) return;
  var n = $('name').value.trim();
  var code = '', tg = '', fb = '';
  if (vstate.kind == 'sms') { code = $('code').value.trim(); if (code.length < 4) { $('lerr').textContent = 'Enter the code from the SMS.'; return; } }
  else if (vstate.kind == 'tg') tg = vstate.tgid;
  else fb = vstate.fbtoken || '';
  $('lerr').textContent = '';
  pendingPhone = vstate.phone;
  pendingName = ($('name').style.display != 'none' && n) ? n : null;
  pendingProof = { code: code, tg: tg, fb: fb };
  pendingPass = code || tg || fb;
  token = null;
  noReconnect = false;
  show('home');
  setOnline(false);
  connect();
}
loadMethods();

function connect() {
  var w = new WebSocket((location.protocol == 'https:' ? 'wss://' : 'ws://') + location.host);
  ws = w;
  w.onopen = function () {
    tries = 0;
    if (token && !pendingPass) sendJSON({ type: 'join', token: token, cid: cid });
    else sendJSON({ type: 'join', phone: pendingPhone || undefined, name: pendingName || myName, code: pendingProof ? pendingProof.code : '', tg: pendingProof ? pendingProof.tg : '', fb: pendingProof ? pendingProof.fb : '', cid: cid });
  };
  w.onmessage = function (e) {
    if (w !== ws) return;
    var d;
    try { d = JSON.parse(e.data); } catch (x) { return; }
    onServer(d);
  };
  w.onclose = function () {
    if (w !== ws) return;
    joined = false;
    setOnline(false);
    if (noReconnect) return;
    tries++;
    setTimeout(function () { if (!noReconnect && ws === w) connect(); }, Math.min(1000 * tries, 5000));
  };
}
setInterval(function () { sendJSON({ type: 'ping' }); }, 25000);

function onServer(d) {
  if (d.type == 'joined') {
    myName = d.me.name;
    cid = d.me.cid;
    pendingPass = null;
    pendingProof = null;
    vstate = null;
    $('code').value = '';
    if (d.token) token = d.token;
    try { if (window.AndroidApp && token) window.AndroidApp.saveLogin(d.me.cid, token); } catch (e) {}
    try {
      localStorage.setItem('cid', cid);
      if (token) localStorage.setItem('token', token);
    } catch (e) {}
    setBoot(d.boot);
    if (d.ice && d.ice.length) ice = d.ice;
    pendingName = null;
    pendingPhone = null;
    myPhone = (d.me && d.me.phone) || '';
    joined = true;
    setOnline(true);
    try { localStorage.setItem('name', myName); } catch (e) {}
    if (chatOpen && cur) requestOpen(cur.kind == 'group' ? { conv: cur.id } : { peer: cur.peer.cid });
    else show('home');
  }
  else if (d.type == 'join_error') joinError(d.reason);
  else if (d.type == 'users') setUsers(d.list);
  else if (d.type == 'convs') { convs = d.list; renderHome(); }
  else if (d.type == 'calls') { callList = d.list || []; renderCalls(); }
  else if (d.type == 'history') onHistory(d);
  else if (d.type == 'myfiles') onMyFiles(d);
  else if (d.type == 'addres') onAddRes(d);
  else if (d.type == 'nameres') onNameRes(d);
  else if (d.type == 'phoneres') onPhoneRes(d);
  else if (d.type == 'newgroup') onNewGroup(d);
  else if (d.type == 'left') onLeft(d);
  else if (d.type == 'blocks') { blockedSet = {}; (d.list || []).forEach(function (c) { blockedSet[c] = true; }); if (profCid && $('prof').style.display == 'flex') renderProf(); }
  else if (d.type == 'denied') toast(d.reason == 'nocontact' ? 'Add this person as a contact first' : d.reason == 'youblocked' ? 'You blocked this user. Unblock to message.' : d.reason == 'nofile' ? 'This file is no longer available' : 'You cannot message this user');
  else if (d.type == 'chpass') onChpass(d);
  else if (d.type == 'msg') onMsg(d);
  else if (d.type == 'status') onStatus(d);
  else if (d.type == 'typing') onTyping(d);
  else if (d.type == 'call') onCall(d);
  else if (d.type == 'del') onDel(d);
  else if (d.type == 'react') onReact(d);
}

function joinError(reason) {
  if (reason == 'needname') {
    noReconnect = true;
    var w0 = ws; ws = null;
    if (w0) { try { w0.close(); } catch (e) {} }
    joined = false;
    pendingPass = null;
    pendingPass = null;
    $('name').style.display = 'block';
    $('tgbox').style.display = 'none';
    $('methods').style.display = 'none';
    $('lbtn').style.display = 'block'; $('lbtn').textContent = 'Create account';
    $('lerr').textContent = 'New number! Enter your name to create your account.';
    resetUi();
    show('login');
    setOnline(true);
    return;
  }
  noReconnect = true;
  var w = ws; ws = null;
  if (w) { try { w.close(); } catch (e) {} }
  joined = false;
  var keep = pendingName || myName || '';
  try { if (!keep) keep = localStorage.getItem('name') || ''; } catch (e) {}
  pendingName = null;
  pendingPass = null;
  if (reason == 'session') {
    token = null;
    try { localStorage.removeItem('token'); } catch (e) {}
  } else {
    try { localStorage.removeItem('name'); } catch (e) {}
  }
  var msg = reason == 'badcode' ? 'Wrong code. Check the SMS and try again.'
    : reason == 'badpass' ? 'Wrong password for this number.'
    : reason == 'phone' ? 'Enter a valid mobile number.'
    : reason == 'password' ? 'Password must be at least 4 characters.'
    : reason == 'failed' ? 'Could not sign in. Please try again.'
    : reason == 'locked' ? 'Too many wrong attempts. Please wait 10 minutes and try again.'
    : reason == 'session' ? 'Please sign in again.'
    : reason == 'short' ? 'Name must be at least 2 characters.'
    : reason == 'full' ? 'The server is full right now. Try again later.'
    : 'Could not sign in. Please try again.';
  var keepSms = (reason == 'badcode' && vstate && vstate.kind == 'sms');
  if (!keepSms) resetLogin();
  pendingProof = null;
  $('name').value = keep;
  $('code').value = '';
  pendingPhone = null;
  $('lerr').textContent = msg;
  resetUi();
  show('login');
  setOnline(true);
}

function resetUi() {
  chatOpen = false; peopleOpen = false; cur = null; pendingOpen = null;
  $('people').style.display = 'none';
  navStack = [];
}

function logout() {
  try { if (window.AndroidApp) window.AndroidApp.clearLogin(); } catch (e) {}
  blockedSet = {};
  $('menu').style.display = 'none';
  if (ws && ws.readyState == 1) sendJSON({ type: 'logout' });
  noReconnect = true;
  var w = ws; ws = null;
  if (w) { try { w.close(); } catch (e) {} }
  joined = false; myName = null; users = {}; convs = []; token = null; pendingPass = null;
  try { localStorage.removeItem('name'); localStorage.removeItem('token'); } catch (e) {}
  $('name').value = '';
  $('lerr').textContent = '';
  resetLogin();
  resetUi();
  show('login');
  setOnline(true);
}

function toggleMenu(e) {
  if (e) e.stopPropagation();
  var m = $('menu');
  m.style.display = m.style.display == 'block' ? 'none' : 'block';
}
document.addEventListener('click', function () { $('menu').style.display = 'none'; var cm = $('cmenu'); if (cm) cm.style.display = 'none'; });

/* ---------- voice / video calls ---------- */
var ice = [{ urls: 'stun:stun.l.google.com:19302' }];
var call = null, ringer = null;

function newId() { return 'k' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }

function stopStream(s) {
  if (!s) return;
  try { s.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
}

function callSend(op, data) {
  if (!call) return;
  sendJSON({ type: 'call', op: op, to: call.peer, callId: call.id, video: call.video, data: data === undefined ? null : data });
}

function vcons(facing) {
  var portrait = window.innerHeight >= window.innerWidth;
  return {
    facingMode: { ideal: facing },
    width: { ideal: 1280 },
    height: { ideal: 960 },
    frameRate: { ideal: 30, max: 30 }
  };
}

function getMedia(video, ok, fail) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.RTCPeerConnection) {
    fail({ name: 'Unsupported' });
    return;
  }
  var c = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: video ? vcons('user') : false };
  navigator.mediaDevices.getUserMedia(c).then(ok, fail);
}

function mediaError(err) {
  var n = err && err.name;
  if (n == 'NotAllowedError' || n == 'SecurityError') return 'Camera or microphone permission was denied';
  if (n == 'NotFoundError') return 'No camera or microphone found';
  if (n == 'Unsupported') return 'Calls are not supported on this device';
  return 'Could not start the camera or microphone';
}

function startCall(video) {
  if (cur && cur.peer && blockedSet[cur.peer.cid]) { toast('You blocked this user. Unblock to call.'); return; }
  if (call) return;
  if (!cur || cur.kind != 'dm') return;
  var p = cur.peer.cid;
  if (!joined) { toast('Connecting… try again in a moment'); return; }
  if (!users[p] || !users[p].online) { toast(nameOf(p, cur.peer.name) + ' is offline'); return; }
  var c = { id: newId(), peer: p, name: nameOf(p, cur.peer.name), video: video, dir: 'out', state: 'calling',
            pc: null, local: null, pend: [], timer: null, dtimer: null, tick: null, nav: null, muted: false, camOff: false, t0: 0, facing: 'user' };
  call = c;
  showCall();
  getMedia(video, function (stream) {
    if (call !== c) { stopStream(stream); return; }
    c.local = stream;
    attachLocal();
    c.invited = true;
    callSend('invite');
    c.timer = setTimeout(function () { if (call === c) endCall('No answer', true); }, 45000);
  }, function (err) {
    if (call === c) endCall(mediaError(err), false);
  });
}

function onCall(d) {
  var op = d.op;
  if (op == 'invite') {
    if (call) {
      sendJSON({ type: 'call', op: 'busy', to: d.from, callId: d.callId });
      return;
    }
    var c = { id: d.callId, peer: d.from, name: nameOf(d.from, d.name), video: !!d.video, dir: 'in', state: 'ringing',
              pc: null, local: null, pend: [], timer: null, dtimer: null, tick: null, nav: null, muted: false, camOff: false, t0: 0, facing: 'user' };
    call = c;
    showCall();
    startRinger();
    callSend('ringing');
    c.timer = setTimeout(function () { if (call === c) endCall('Missed call', false); }, 50000);
    return;
  }
  if (!call || call.id != d.callId || call.peer != d.from) return;
  var c2 = call;
  if (op == 'ringing') {
    if (c2.state == 'calling') { c2.state = 'ringing_out'; renderCall(); playTone('back'); }
    return;
  }
  if (op == 'accept') {
    stopTone();
    clearTimeout(c2.timer);
    setCallState('connecting');
    makePc();
    startConnTimer();
    var pc = c2.pc;
    pc.createOffer().then(function (o) {
      return pc.setLocalDescription(o).then(function () { callSend('offer', { type: o.type, sdp: o.sdp }); });
    }).catch(function () { if (call === c2) endCall('Could not connect the call', true); });
  } else if (op == 'reject') endCall('Call declined', false);
  else if (op == 'busy') endCall(c2.name + ' is busy on another call', false);
  else if (op == 'unavailable') endCall(c2.name + ' is offline', false);
  else if (op == 'end') endCall(c2.state == 'ringing' ? 'Missed call' : 'Call ended', false);
  else if (op == 'offer') {
    if (!c2.pc || !d.data) return;
    var pc2 = c2.pc;
    pc2.setRemoteDescription(new RTCSessionDescription(d.data)).then(function () {
      drainIce();
      return pc2.createAnswer();
    }).then(function (a) {
      return pc2.setLocalDescription(a).then(function () { callSend('answer', { type: a.type, sdp: a.sdp }); });
    }).catch(function () { if (call === c2) endCall('Could not connect the call', true); });
  } else if (op == 'answer') {
    if (!c2.pc || !d.data) return;
    c2.pc.setRemoteDescription(new RTCSessionDescription(d.data)).then(drainIce).catch(function () {
      if (call === c2) endCall('Could not connect the call', true);
    });
  } else if (op == 'ice') {
    if (!d.data) return;
    c2.rc = c2.rc || {};
    var rt = candType(String(d.data.candidate || ''));
    c2.rc[rt] = (c2.rc[rt] || 0) + 1;
    updDbg();
    if (c2.pc && c2.pc.remoteDescription) {
      try { c2.pc.addIceCandidate(new RTCIceCandidate(d.data)).catch(function () {}); } catch (e) {}
    } else c2.pend.push(d.data);
  }
}

function drainIce() {
  if (!call || !call.pc) return;
  var list = call.pend;
  call.pend = [];
  list.forEach(function (x) {
    try { call.pc.addIceCandidate(new RTCIceCandidate(x)).catch(function () {}); } catch (e) {}
  });
}

function acceptCall() {
  var c = call;
  if (!c || c.dir != 'in' || c.state != 'ringing') return;
  stopRinger();
  clearTimeout(c.timer);
  setCallState('connecting');
  getMedia(c.video, function (stream) {
    if (call !== c) { stopStream(stream); return; }
    c.local = stream;
    attachLocal();
    makePc();
    startConnTimer();
    callSend('accept');
  }, function (err) {
    if (call === c) endCall(mediaError(err), true);
  });
}

function declineCall() {
  var c = call;
  if (!c) return;
  if (c.dir == 'in' && c.state == 'ringing') {
    callSend('reject');
    endCall('', false);
  } else endCall('Call ended', true);
}

function makePc() {
  var c = call;
  var pc = new RTCPeerConnection({ iceServers: ice });
  c.pc = pc;
  if (c.local) c.local.getTracks().forEach(function (t) { pc.addTrack(t, c.local); });
  pc.onicecandidate = function (e) {
    if (e.candidate && call === c) {
      c.lc = c.lc || {};
      var t = candType(e.candidate.candidate || '');
      c.lc[t] = (c.lc[t] || 0) + 1;
      callSend('ice', e.candidate.toJSON ? e.candidate.toJSON() : e.candidate);
    }
    updDbg();
  };
  pc.ontrack = function (e) {
    if (call !== c) return;
    var st = e.streams && e.streams[0];
    if (!st) return;
    var rv = $('rv');
    if (rv.srcObject !== st) rv.srcObject = st;
    var p = rv.play();
    if (p && p.catch) p.catch(function () {});
    rv.onplaying = function () { if (call === c && c.video) rv.style.display = 'block'; };
  };
  pc.onicegatheringstatechange = updDbg;
  pc.oniceconnectionstatechange = function () {
    if (call !== c) return;
    updDbg();
    var s = pc.iceConnectionState;
    c.ics = s;
    if (c.state == 'connecting') $('cstatus').textContent = 'Connecting… (' + s + ')';
    if (s == 'connected' || s == 'completed') {
      clearTimeout(c.dtimer);
      if (c.state != 'live') { goLive(); boostVideo(pc); }
    } else if (s == 'failed') {
      endCall('Connection failed. Try again.', true);
    } else if (s == 'disconnected') {
      clearTimeout(c.dtimer);
      c.dtimer = setTimeout(function () { if (call === c) endCall('Connection lost', true); }, 10000);
    }
  };
}

function boostVideo(pc) {
  try {
    pc.getSenders().forEach(function (sn) {
      if (!sn.track || sn.track.kind != 'video') return;
      var p = sn.getParameters();
      if (!p.encodings || !p.encodings.length) p.encodings = [{}];
      p.encodings[0].maxBitrate = 2500000;
      try { p.degradationPreference = 'maintain-resolution'; } catch (e2) {}
      try { sn.track.contentHint = 'motion'; } catch (e3) {}
      sn.setParameters(p).catch(function () {});
    });
  } catch (e) {}
}

function flipCamera() {
  var c = call;
  if (!c || !c.local || !c.video || c.flipping) return;
  var next = c.facing == 'user' ? 'environment' : 'user';
  var old = c.local.getVideoTracks()[0];
  c.flipping = true;
  if (old) { old.stop(); c.local.removeTrack(old); }
  navigator.mediaDevices.getUserMedia({ video: vcons(next), audio: false }).then(function (s) {
    c.flipping = false;
    var nt = s.getVideoTracks()[0];
    if (call !== c) { nt.stop(); return; }
    if (c.camOff) nt.enabled = false;
    c.local.addTrack(nt);
    c.facing = next;
    var vs = c.pc ? c.pc.getSenders().filter(function (sn) { return !sn.track || sn.track.kind == 'video'; }) : [];
    if (vs.length) vs[0].replaceTrack(nt).catch(function () {});
    $('lv').srcObject = c.local;
    $('lv').style.transform = next == 'user' ? 'scaleX(-1)' : 'none';
  }, function () {
    c.flipping = false;
    toast('Could not switch the camera');
  });
}

function startConnTimer() {
  var c = call;
  c.ctimer = setTimeout(function () {
    if (call === c && c.state != 'live') endCall('Could not connect. The network may be blocking calls.', true);
  }, 25000);
}

function candType(txt) {
  if (txt.indexOf(' typ relay') >= 0) return 'relay';
  if (txt.indexOf(' typ srflx') >= 0) return 'srflx';
  if (txt.indexOf(' typ prflx') >= 0) return 'prflx';
  return 'host';
}

function updDbg() {
  var c = call;
  if (!c) return;
  var el = $('cdbg');
  if (c.state == 'live') { el.textContent = ''; return; }
  var l = c.lc || {}, r = c.rc || {};
  var pc = c.pc;
  el.textContent = 'Me: host ' + (l.host || 0) + ', stun ' + (l.srflx || 0) + ', relay ' + (l.relay || 0) +
    ' | Other: host ' + (r.host || 0) + ', stun ' + (r.srflx || 0) + ', relay ' + (r.relay || 0) +
    (pc ? ' | gather ' + pc.iceGatheringState : '');
}

function goLive() {
  clearTimeout(call.ctimer);
  var c = call;
  c.state = 'live';
  c.t0 = Date.now();
  clearTimeout(c.timer);
  renderCall();
  c.tick = setInterval(function () {
    if (call !== c) return;
    var sec = Math.floor((Date.now() - c.t0) / 1000);
    var mm = Math.floor(sec / 60), ss = sec % 60;
    $('cstatus').textContent = (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
  }, 1000);
  $('cstatus').textContent = '00:00';
}

function setCallState(s) {
  if (!call) return;
  call.state = s;
  renderCall();
}

function attachLocal() {
  var lv = $('lv');
  if (call && call.local && call.video) {
    lv.srcObject = call.local;
    lv.style.display = 'block';
    var p = lv.play();
    if (p && p.catch) p.catch(function () {});
  }
}

function callBack() {
  var c = call;
  if (!c) return;
  c.nav = null;
  if (c.dir == 'in' && c.state == 'ringing') { callSend('reject'); endCall('', false); }
  else endCall('Call ended', true);
}

var swapped = false;
function swapVideos() {
  if (!call || !call.video || call.state != 'live') return;
  swapped = !swapped;
  renderCall();
}
function showCall() {
  var c = call;
  swapped = false;
  $('call').style.display = 'flex';
  $('rv').style.display = 'none';
  $('lv').style.display = 'none';
  paintAv($('cavt'), c.peer, c.name);
  $('cavt').style.backgroundSize = 'cover';
  $('cname').textContent = c.name;
  c.nav = callBack;
  navPush(callBack);
  renderCall();
}

function cbtn(cls, icon, label, fn) {
  var b = document.createElement('button');
  b.className = 'cb ' + cls;
  var i = document.createElement('span');
  i.className = 'ci';
  i.textContent = icon;
  b.appendChild(i);
  b.appendChild(document.createTextNode(label));
  b.onclick = fn;
  return b;
}

function renderCall() {
  var c = call;
  if (!c) return;
  var st = $('cstatus');
  var box = $('cbtns');
  box.innerHTML = '';
  var kind = c.video ? 'Video call' : 'Voice call';
  $('cavt').style.display = (c.video && c.state == 'live') ? 'none' : 'flex';
  $('cinfo').style.marginTop = (c.video && c.state == 'live') ? '8vh' : '12vh';
  var full = c.dir == 'out' && c.video && (c.state == 'calling' || c.state == 'ringing_out');
  $('call').className = (full ? 'selffull' : '') + ((swapped && c.video && c.state == 'live') ? ' swap' : '');
  if (c.state == 'calling') st.textContent = 'Calling…';
  else if (c.state == 'ringing_out') st.textContent = 'Ringing…';
  else if (c.state == 'ringing') st.textContent = 'Incoming ' + kind.toLowerCase();
  else if (c.state == 'connecting') st.textContent = 'Connecting…';
  if (c.dir == 'in' && c.state == 'ringing') {
    box.appendChild(cbtn('red', '✕', 'Decline', declineCall));
    box.appendChild(cbtn('grn', '✓', 'Accept', acceptCall));
    return;
  }
  var mute = cbtn(c.muted ? 'on' : '', c.muted ? '🔇' : '🎤', c.muted ? 'Unmute' : 'Mute', function () {
    c.muted = !c.muted;
    if (c.local) c.local.getAudioTracks().forEach(function (t) { t.enabled = !c.muted; });
    renderCall();
  });
  box.appendChild(mute);
  if (c.video) {
    box.appendChild(cbtn('', '🔄', 'Flip', flipCamera));
    box.appendChild(cbtn(c.camOff ? 'on' : '', '🎥', c.camOff ? 'Camera on' : 'Camera off', function () {
      c.camOff = !c.camOff;
      if (c.local) c.local.getVideoTracks().forEach(function (t) { t.enabled = !c.camOff; });
      renderCall();
    }));
  }
  box.appendChild(cbtn('red', '📞', 'End', declineCall));
}

function logCall(c, msg) {
  if (c.dir != 'out' || !c.invited || !ws || ws.readyState != 1) return;
  var st = null, dur = 0;
  if (c.t0) { st = 'ended'; dur = Math.round((Date.now() - c.t0) / 1000); }
  else if (msg == 'Call declined') st = 'declined';
  else if (msg && msg.indexOf('busy') >= 0) st = 'busy';
  else if (msg && msg.indexOf('offline') >= 0) st = null;
  else st = 'missed';
  if (!st) return;
  sendJSON({ type: 'msg', peer: c.peer, call: { video: !!c.video, status: st, dur: dur } });
}

function endCall(msg, notify) {
  var c = call;
  if (!c) return;
  logCall(c, msg);
  if (notify) sendJSON({ type: 'call', op: 'end', to: c.peer, callId: c.id });
  call = null;
  clearTimeout(c.timer);
  clearTimeout(c.dtimer);
  clearTimeout(c.ctimer);
  clearInterval(c.tick);
  stopRinger();
  try {
    if (c.pc) {
      c.pc.onicecandidate = null; c.pc.ontrack = null; c.pc.oniceconnectionstatechange = null;
      c.pc.close();
    }
  } catch (e) {}
  stopStream(c.local);
  $('rv').srcObject = null;
  $('lv').srcObject = null;
  $('call').style.display = 'none';
  $('call').className = '';
  if (c.nav && navStack.length && navStack[navStack.length - 1] === c.nav) {
    navStack.pop();
    skipPop++;
    try { history.back(); } catch (e) { skipPop--; }
  }
  if (msg) toast(msg);
}

function makeTone(freqs, onMs, offMs, vol) {
  var rate = 8000;
  var n = Math.floor(rate * (onMs + offMs) / 1000);
  var on = Math.floor(rate * onMs / 1000);
  var buf = new ArrayBuffer(44 + n * 2);
  var v = new DataView(buf);
  function str(o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true);
  v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
  for (var i = 0; i < n; i++) {
    var x = 0;
    if (i < on) {
      for (var k = 0; k < freqs.length; k++) x += Math.sin(2 * Math.PI * freqs[k] * i / rate);
      x = x / freqs.length * vol;
      x *= Math.min(1, i / 200, (on - i) / 200);
    }
    v.setInt16(44 + i * 2, Math.round(x * 32767), true);
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

var toneAudio = null, backUrl = null, ringUrls = {}, previewT = null;
var RINGS = ['Chime', 'Melody', 'Classic'];
var themeMode = 'auto';
try { var tm0 = localStorage.getItem('theme'); if (tm0 == 'dark' || tm0 == 'light') themeMode = tm0; } catch (e) {}
function applyTheme() {
  if (themeMode == 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', themeMode);
}
applyTheme();
function cycleTheme() {
  themeMode = themeMode == 'auto' ? 'light' : themeMode == 'light' ? 'dark' : 'auto';
  try { localStorage.setItem('theme', themeMode); } catch (e) {}
  applyTheme();
  if (profCid && $('prof').style.display == 'flex') renderProf();
}
var ringName = 'Chime';
try {
  var savedRing = localStorage.getItem('ring');
  if (savedRing && RINGS.indexOf(savedRing) >= 0) ringName = savedRing;
} catch (e) {}

function wavFrom(samples, rate) {
  var n = samples.length;
  var buf = new ArrayBuffer(44 + n * 2);
  var v = new DataView(buf);
  function str(o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true);
  v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
  for (var i = 0; i < n; i++) {
    var x = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, Math.round(x * 32767), true);
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

// notes: [frequency, startMs, lengthMs, decayMs]
function synthNotes(notes, totalMs, vol) {
  var rate = 16000;
  var n = Math.floor(rate * totalMs / 1000);
  var out = new Float32Array(n);
  for (var k = 0; k < notes.length; k++) {
    var f = notes[k][0];
    var st = Math.floor(rate * notes[k][1] / 1000);
    var len = Math.floor(rate * notes[k][2] / 1000);
    var dec = notes[k][3] / 1000;
    for (var i = 0; i < len && st + i < n; i++) {
      var t = i / rate;
      var env = Math.min(1, i / 120) * Math.exp(-t / dec);
      var y = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2 * t) + 0.12 * Math.sin(2 * Math.PI * f * 3 * t);
      out[st + i] += y * env * vol;
    }
  }
  return wavFrom(out, rate);
}

function ringUrlFor(name) {
  if (ringUrls[name]) return ringUrls[name];
  var u;
  if (name == 'Chime') {
    var c = [1047, 1319, 1568, 2093];
    var nn = [];
    for (var r = 0; r < 2; r++) {
      for (var i = 0; i < c.length; i++) nn.push([c[i], r * 1500 + i * 190, 1100, 260]);
    }
    u = synthNotes(nn, 3600, 0.4);
  } else if (name == 'Melody') {
    var m = [659, 784, 880, 784, 659, 587, 659, 523];
    var nm = [];
    for (var j = 0; j < m.length; j++) nm.push([m[j], j * 300, j == 7 ? 900 : 500, 220]);
    u = synthNotes(nm, 3600, 0.42);
  } else {
    u = makeTone([523, 659], 1400, 1600, 0.9);
  }
  ringUrls[name] = u;
  return u;
}

function cycleRing(e) {
  if (e) e.stopPropagation();
  var i = RINGS.indexOf(ringName);
  ringName = RINGS[(i + 1) % RINGS.length];
  try { localStorage.setItem('ring', ringName); } catch (x) {}
  $('ringbtn').textContent = 'Ringtone: ' + ringName;
  if (call) return;
  playTone('ring');
  clearTimeout(previewT);
  previewT = setTimeout(function () { if (!call) stopTone(); }, 3400);
}
$('ringbtn').textContent = 'Ringtone: ' + ringName;

function playTone(kind) {
  stopTone();
  try {
    if (kind == 'ring') {
      toneAudio = new Audio(ringUrlFor(ringName));
      toneAudio.volume = 1;
    } else {
      if (!backUrl) backUrl = makeTone([425], 1000, 3000, 0.5);
      toneAudio = new Audio(backUrl);
      toneAudio.volume = 0.6;
    }
    toneAudio.loop = true;
    var p = toneAudio.play();
    if (p && p.catch) p.catch(function () {});
  } catch (e) {}
}

function stopTone() {
  if (toneAudio) {
    try { toneAudio.pause(); } catch (e) {}
    toneAudio = null;
  }
}

function startRinger() {
  stopRinger();
  playTone('ring');
  try { if (navigator.vibrate) navigator.vibrate([600, 400, 600, 400, 600, 1200]); } catch (e) {}
  ringer = setInterval(function () {
    try { if (navigator.vibrate) navigator.vibrate([600, 400, 600, 400, 600]); } catch (e) {}
  }, 3200);
}
function stopRinger() {
  if (ringer) { clearInterval(ringer); ringer = null; }
  stopTone();
  try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
}

/* ---------- users ---------- */
function setUsers(list) {
  users = {};
  list.forEach(function (u) { users[u.cid] = u; });
  paintMe();
  if (profCid && $('prof').style.display == 'flex') renderProf();
  renderHome();
  if (peopleOpen) renderPeople();
  if (chatOpen && cur) {
    if (cur.kind == 'dm') {
      $('ctitle').textContent = nameOf(cur.peer.cid, cur.peer.name);
      var et = $('etxt');
      if (et) et.textContent = 'No messages yet. Say hi to ' + nameOf(cur.peer.cid, cur.peer.name) + '!';
      paintAv($('cav'), cur.peer.cid, nameOf(cur.peer.cid, cur.peer.name));
    }
    updateStatus();
    fillPanel();
  }
}

function onlineCount() {
  var n = 0;
  for (var k in users) if (users[k].online) n++;
  return n;
}

/* ---------- home (chat list) ---------- */
function previewText(c) {
  var l = c.last;
  if (!l) return c.type == 'group' ? 'No messages yet' : '';
  var who = l.cid == cid ? 'You: ' : (c.type == 'group' ? nameOf(l.cid, l.name) + ': ' : '');
  var body = l.deleted ? '🚫 Message deleted' : l.call ? (l.call.video ? '🎥 Video call' : '📞 Voice call') : l.kind == 'image' ? '📷 Photo' : l.kind == 'video' ? '🎬 Video'
    : l.kind == 'audio' ? '🎵 Audio' : l.kind == 'file' ? '📄 ' + l.fname : l.text;
  return who + body;
}

function renderHome() {
  $('htitle').textContent = myName || 'IMO Pro';
  $('hsub').textContent = onlineCount() + ' online';
  tabBadge();
  if (homeTab == 1) sendJSON({ type: 'calls' });
  if (homeTab == 2) renderContacts();
  var list = $('clist');
  list.innerHTML = '';
  convs.forEach(function (c) {
    var row = document.createElement('div');
    row.className = 'ci';
    row.onclick = function () { openConv(c); };
    var av = document.createElement('div');
    if (c.type == 'group') { av.className = 'avb grp'; av.textContent = '👥'; }
    else {
      av.className = 'avb';
      paintAv(av, c.peer.cid, nameOf(c.peer.cid, c.peer.name));
      (function (pc) { av.onclick = function (e) { e.stopPropagation(); openProfile(pc); }; })(c.peer.cid);
    }
    var mid = document.createElement('div');
    mid.className = 'cim';
    var r1 = document.createElement('div');
    r1.className = 'cir';
    var t = document.createElement('div');
    t.className = 'cit';
    t.textContent = c.type == 'group' ? (c.name || 'Group') : nameOf(c.peer.cid, c.peer.name);
    var tm = document.createElement('div');
    tm.className = 'cit2';
    tm.textContent = c.last ? fmtTime(c.last.time) : '';
    r1.appendChild(t); r1.appendChild(tm);
    var r2 = document.createElement('div');
    r2.className = 'cir';
    var p = document.createElement('div');
    p.className = 'cip';
    p.textContent = previewText(c);
    r2.appendChild(p);
    if (c.unread > 0) {
      var b = document.createElement('div');
      b.className = 'badge';
      b.textContent = c.unread > 99 ? '99+' : c.unread;
      r2.appendChild(b);
    }
    mid.appendChild(r1); mid.appendChild(r2);
    row.appendChild(av); row.appendChild(mid);
    list.appendChild(row);
  });
  if (convs.length < 1) {
    var h = document.createElement('div');
    h.className = 'hint';
    h.textContent = 'Tap the + button to add a contact by mobile number and start chatting.';
    list.appendChild(h);
  }
}

var homeTab = 0, callList = [], csub = 0, pendingCall = null;
function setTab(n) {
  homeTab = n;
  for (var i = 0; i < 3; i++) $('tab' + i).className = 'tab' + (i == n ? ' on' : '');
  $('clist').style.display = n == 0 ? '' : 'none';
  $('callsv').style.display = n == 1 ? 'block' : 'none';
  $('conv2').style.display = n == 2 ? 'block' : 'none';
  $('fab').style.display = n == 1 ? 'none' : '';
  if (n == 1) { renderCalls(); sendJSON({ type: 'calls' }); }
  if (n == 2) renderContacts();
}
function setCsub(n) {
  csub = n;
  $('cs0').className = n == 0 ? 'on' : '';
  $('cs1').className = n == 1 ? 'on' : '';
  renderCalls();
}
function callWhen(t) {
  var d = new Date(t), n = new Date(), y = new Date(n.getTime() - 86400000);
  if (d.toDateString() == n.toDateString()) return 'Today, ' + hhmm(t);
  if (d.toDateString() == y.toDateString()) return 'Yesterday, ' + hhmm(t);
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ', ' + hhmm(t);
}
function renderCalls() {
  var box = $('callist');
  box.innerHTML = '';
  var n = 0;
  callList.forEach(function (c) {
    var missed = !c.out && (c.status == 'missed' || c.status == 'busy');
    if (csub == 1 && !missed) return;
    n++;
    var row = document.createElement('div');
    row.className = 'ci';
    row.onclick = function () { requestOpen({ peer: c.peer.cid }); };
    var av = document.createElement('div');
    av.className = 'avb';
    paintAv(av, c.peer.cid, nameOf(c.peer.cid, c.peer.name));
    var mid = document.createElement('div');
    mid.className = 'cim';
    var t = document.createElement('div');
    t.className = 'cit' + (missed ? ' miss' : '');
    t.textContent = nameOf(c.peer.cid, c.peer.name);
    var p = document.createElement('div');
    p.className = 'cip' + (missed ? ' miss' : '');
    var arrow = String.fromCharCode(c.out ? 8599 : 8601);
    var extra = '';
    if (c.status == 'ended' && c.dur) { var mm = Math.floor(c.dur / 60), ss = c.dur % 60; extra = ' - ' + mm + ':' + (ss < 10 ? '0' : '') + ss; }
    else if (c.status == 'declined') extra = c.out ? ' - Declined' : ' - You declined';
    else if (c.out && c.status != 'ended') extra = ' - No answer';
    p.textContent = arrow + ' ' + callWhen(c.time) + extra;
    mid.appendChild(t); mid.appendChild(p);
    var b = document.createElement('div');
    b.className = 'cbtn';
    b.innerHTML = c.video ? SVG_VD : SVG_PH;
    b.style.color = '#7a4dff';
    b.onclick = function (e) { e.stopPropagation(); callBack(c.peer.cid, c.video); };
    row.appendChild(av); row.appendChild(mid); row.appendChild(b);
    box.appendChild(row);
  });
  if (!n) {
    var h = document.createElement('div');
    h.className = 'hint';
    h.textContent = csub == 1 ? 'No missed calls.' : 'No calls yet. Open a chat and tap the phone or video button.';
    box.appendChild(h);
  }
}
function callBack(peer, video) {
  pendingCall = { peer: peer, video: video, t: Date.now() };
  requestOpen({ peer: peer });
}
var ROWSVG = {
  addc: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#7a4dff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="8" r="3.6"/><path d="M3.5 20c0-3.6 2.9-5.8 6.5-5.8"/><path d="M18 13.5v6M15 16.5h6"/></svg>',
  grp: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#7a4dff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4.5h10a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H8.5L5.5 16.5v-3H4A1.5 1.5 0 0 1 2.5 12V6A1.5 1.5 0 0 1 4 4.5z"/><path d="M18.5 8.5H20a1.5 1.5 0 0 1 1.5 1.5v6.5a1.5 1.5 0 0 1-1.5 1.5v2.5l-3-2.5h-5a1.5 1.5 0 0 1-1.5-1.5v-1"/></svg>',
  hist: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#7a4dff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h2.7l1.4 3.8-1.9 1.4a10.5 10.5 0 0 0 5.6 5.6l1.4-1.9 3.8 1.4v2.7a2 2 0 0 1-2 2A14.5 14.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/><path d="M14 4h6M14 7.5h4"/></svg>'
};
function actRow(icon, label, fn) {
  var r0 = document.createElement('div');
  r0.className = 'pactrow';
  r0.onclick = fn;
  var i0 = document.createElement('div');
  i0.className = 'pi2 ln';
  i0.innerHTML = ROWSVG[icon];
  var t0 = document.createElement('div');
  t0.textContent = label;
  var ch = document.createElement('div');
  ch.className = 'chev';
  ch.textContent = String.fromCharCode(8250);
  r0.appendChild(i0); r0.appendChild(t0); r0.appendChild(ch);
  return r0;
}
function renderContacts() {
  var box = $('conv2');
  box.innerHTML = '';
  box.appendChild(actRow('addc', 'New Contacts', function () { openAddc('add'); }));
  box.appendChild(actRow('grp', 'New Group', function () { openNewGroupUi(); }));
  box.appendChild(actRow('hist', 'Call History', function () { setTab(1); }));
  var dmPeers = {};
  convs.forEach(function (c) { if (c.type == 'dm' && c.peer) dmPeers[c.peer.cid] = true; });
  var arr = [];
  for (var k in users) if (k != cid && (users[k].contact || dmPeers[k])) arr.push(users[k]);
  arr.sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
  var h = document.createElement('div');
  h.className = 'hint';
  h.style.padding = '14px 16px 6px';
  h.style.textAlign = 'left';
  h.textContent = arr.length ? 'Contacts (' + arr.length + ')' : 'No contacts yet. Add one by mobile number.';
  box.appendChild(h);
  arr.forEach(function (u) {
    var row = document.createElement('div');
    row.className = 'ci';
    row.onclick = function () { requestOpen({ peer: u.cid }); };
    var av = document.createElement('div');
    av.className = 'avb';
    paintAv(av, u.cid, u.name);
    av.onclick = function (e) { e.stopPropagation(); openProfile(u.cid); };
    var mid = document.createElement('div');
    mid.className = 'cim';
    var t = document.createElement('div');
    t.className = 'cit';
    t.textContent = u.name;
    var p = document.createElement('div');
    p.className = 'cip';
    p.textContent = u.online ? 'online' : lastSeen(u.seen);
    mid.appendChild(t); mid.appendChild(p);
    row.appendChild(av); row.appendChild(mid);
    box.appendChild(row);
  });
}
function tabBadge() {
  var n = 0;
  convs.forEach(function (c) { n += c.unread || 0; });
  var b = $('tb0');
  b.style.display = n > 0 ? 'inline-block' : 'none';
  b.textContent = n > 99 ? '99+' : n;
}

function openConv(c) {
  if (c.type == 'group') requestOpen({ conv: c.id });
  else requestOpen({ peer: c.peer.cid });
}

function requestOpen(target) {
  pendingOpen = target;
  var m = { type: 'open' };
  if (target.peer) m.peer = target.peer;
  if (target.conv) m.conv = target.conv;
  sendJSON(m);
}

/* ---------- people (new chat) ---------- */
function openPeople() {
  if (peopleOpen) return;
  peopleOpen = true;
  $('psearch').value = '';
  renderPeople();
  $('people').style.display = 'flex';
  navPush(closePeopleUi);
}
function closePeopleUi() {
  peopleOpen = false;
  fwdMsg = null;
  $('people').style.display = 'none';
}
function renderPeople() {
  var q = $('psearch').value.trim().toLowerCase();
  var arr = [];
  var dmPeers = {};
  convs.forEach(function (c) { if (c.type == 'dm' && c.peer) dmPeers[c.peer.cid] = true; });
  for (var k in users) if (k != cid && (users[k].contact || dmPeers[k])) arr.push(users[k]);
  arr.sort(function (a, b) {
    if (a.online != b.online) return a.online ? -1 : 1;
    return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1;
  });
  var box = $('plist');
  box.innerHTML = '';
  var shown = 0;
  if (fwdMsg) {
    convs.forEach(function (c) {
      if (c.type != 'group') return;
      var gr = document.createElement('div');
      gr.className = 'ci';
      gr.onclick = function () { doForward({ conv: c.id }); };
      var gav = document.createElement('div');
      gav.className = 'avb grp';
      gav.textContent = '👥';
      var gt = document.createElement('div');
      gt.className = 'cit';
      gt.textContent = c.name || 'Group';
      var gm = document.createElement('div');
      gm.className = 'cim';
      gm.appendChild(gt);
      gr.appendChild(gav);
      gr.appendChild(gm);
      box.appendChild(gr);
    });
  } else if (!q) {
    box.appendChild(actRow('addc', 'New Contacts', function () { openAddc('add'); }));
    box.appendChild(actRow('grp', 'New Group', function () { openNewGroupUi(); }));
  }
  arr.forEach(function (u) {
    if (q && u.name.toLowerCase().indexOf(q) < 0) return;
    shown++;
    var row = document.createElement('div');
    row.className = 'ci';
    row.onclick = function () { if (fwdMsg) doForward({ peer: u.cid }); else requestOpen({ peer: u.cid }); };
    var av = document.createElement('div');
    av.className = 'avb';
    paintAv(av, u.cid, u.name);
    (function (pc) { av.onclick = function (e) { e.stopPropagation(); openProfile(pc); }; })(u.cid);
    var mid = document.createElement('div');
    mid.className = 'cim';
    var t = document.createElement('div');
    t.className = 'cit';
    t.textContent = u.name;
    var s = document.createElement('div');
    s.className = 'pstat' + (u.online ? ' on' : '');
    s.textContent = u.online ? 'online' : lastSeen(u.seen);
    mid.appendChild(t); mid.appendChild(s);
    row.appendChild(av); row.appendChild(mid);
    box.appendChild(row);
  });
  if (!shown) {
    var h = document.createElement('div');
    h.className = 'hint';
    h.textContent = arr.length ? 'No one matches your search.' : 'No one else has joined yet. Share the app with your friends!';
    box.appendChild(h);
  }
}

/* ---------- chat screen ---------- */
function closeChatUi() {
  chatOpen = false;
  cur = null;
  pendingOpen = null;
  $('panel').style.display = 'none';
  show('home');
  renderHome();
}

function onHistory(d) {
  if (!pendingOpen && !(cur && cur.id == d.conv)) return;
  pendingOpen = null;
  cur = { id: d.conv, kind: d.kind, peer: d.peer, name: d.name || '', members: d.members || [] };
  buildChat(d.list);
  if (peopleOpen) {
    peopleOpen = false;
    $('people').style.display = 'none';
    navReplaceTop(closeChatUi);
  } else if (!chatOpen) {
    navPush(closeChatUi);
  }
  chatOpen = true;
  sendRead();
  if (pendingCall) {
    var pc = pendingCall;
    pendingCall = null;
    if (Date.now() - pc.t < 8000 && cur.kind == 'dm' && cur.peer.cid == pc.peer) setTimeout(function () { startCall(pc.video); }, 400);
  }
}

function buildChat(list) {
  var group = cur.kind == 'group';
  var box = $('msgs');
  box.innerHTML = '';
  ticks = {};
  msgData = {};
  rowOf = {};
  lastSender = null;
  clearReply();
  syncSend();
  $('sbar').style.display = 'none';
  $('sin').value = '';
  $('panel').style.display = 'none';
  if (group) { $('cav').textContent = '👥'; $('cav').style.background = ''; }
  else paintAv($('cav'), cur.peer.cid, nameOf(cur.peer.cid, cur.peer.name));
  $('ctitle').textContent = group ? (cur.name || 'Group') : nameOf(cur.peer.cid, cur.peer.name);
  $('cvoice').style.display = $('cvideo').style.display = group ? 'none' : 'flex';
  $('typing').textContent = '';
  if (!list.length) showEmpty();
  list.forEach(function (m) { add(m, false); });
  box.scrollTop = box.scrollHeight;
  fillPanel();
  show('chat');
  updateStatus();
}

function showEmpty() {
  var em = document.createElement('div');
  em.id = 'empty';
  var big = document.createElement('div');
  big.className = 'big';
  big.textContent = '👋';
  em.appendChild(big);
  var et = document.createElement('div');
  et.id = 'etxt';
  et.textContent = cur.kind == 'group'
    ? 'No messages yet. Send the first message!'
    : 'No messages yet. Say hi to ' + nameOf(cur.peer.cid, cur.peer.name) + '!';
  em.appendChild(et);
  $('msgs').appendChild(em);
}

function typingNames() {
  var out = [], now = Date.now();
  if (!cur) return out;
  var t = typers[cur.id] || {};
  for (var k in t) {
    if (t[k].until > now) out.push(t[k].name);
    else delete t[k];
  }
  return out;
}

function updateStatus() {
  if (!cur) return;
  var el = $('cstat');
  if (cur.kind == 'group') {
    var on2 = 0;
    (cur.members || []).forEach(function (m) { if (users[m] && users[m].online) on2++; });
    el.textContent = (cur.members || []).length + ' members, ' + on2 + ' online';
    $('cdot').style.display = 'none';
  } else {
    var u = users[cur.peer.cid];
    var typing = typingNames().length > 0;
    el.textContent = typing ? 'typing…' : (u && u.online ? 'online' : lastSeen(u && u.seen));
    $('cdot').style.display = (typing || (u && u.online)) ? 'inline-block' : 'none';
  }
}

function renderTyping() {
  if (!cur) return;
  var names = typingNames();
  if (cur.kind == 'group') {
    $('typing').textContent = names.length ? (names.length > 2 ? 'Several people' : names.join(', ')) + ' typing…' : '';
  } else {
    $('typing').textContent = '';
  }
  updateStatus();
}

function onTyping(d) {
  if (d.cid == cid) return;
  if (!typers[d.conv]) typers[d.conv] = {};
  typers[d.conv][d.cid] = { name: d.name, until: Date.now() + 3000 };
  if (cur && cur.id == d.conv) {
    renderTyping();
    setTimeout(renderTyping, 3100);
  }
}

function typingPing() {
  if (!cur) return;
  var now = Date.now();
  if (now - lastPing > 2000) {
    lastPing = now;
    sendJSON({ type: 'typing', conv: cur.id });
  }
}

function togglePanel() {
  if (!cur || cur.kind != 'group') return;
  var p = $('panel');
  p.style.display = p.style.display == 'block' ? 'none' : 'block';
}

function fillPanel() {
  var p = $('panel');
  p.innerHTML = '';
  var arr = [];
  (cur && cur.members ? cur.members : []).forEach(function (m) { if (users[m]) arr.push(users[m]); });
  var h = document.createElement('div');
  h.className = 'h';
  h.textContent = 'Members (' + arr.length + ') - tap a name to see profile';
  p.appendChild(h);
  arr.forEach(function (u) {
    var r = document.createElement('div');
    r.className = 'u';
    var av = document.createElement('div');
    av.className = 'av';
    paintAv(av, u.cid, u.name);
    var n = document.createElement('div');
    n.className = 'nmx';
    n.textContent = u.name;
    r.appendChild(av);
    r.appendChild(n);
    if (u.cid == cid) {
      var y = document.createElement('div');
      y.className = 'you';
      y.textContent = 'You';
      r.appendChild(y);
    } else {
      r.onclick = function () { openProfile(u.cid); };
    }
    var o = document.createElement('div');
    o.className = 'on' + (u.online ? '' : ' off');
    r.appendChild(o);
    p.appendChild(r);
  });
}

function tickText(st) { return st == 'sent' ? '✓' : '✓✓'; }
function setTick(id, st) {
  var t = ticks[id];
  if (!t) return;
  t.textContent = tickText(st);
  t.className = 'tick' + (st == 'read' ? ' r' : '');
}
function onStatus(d) {
  if (!cur || cur.id != d.conv) return;
  d.ids.forEach(function (id) {
    if (msgData[id]) msgData[id].status = d.status;
    setTick(id, d.status);
  });
}

function onMsg(d) {
  var mine = d.cid == cid;
  if (typers[d.conv]) { delete typers[d.conv][d.cid]; renderTyping(); }
  if (chatOpen && cur && cur.id == d.conv) {
    add(d, true);
    if (!mine) { if (!d.call) beep(); sendRead(); }
  } else if (!mine && !d.call) {
    beep();
  }
}

function sendRead() {
  if (!chatOpen || !cur || document.visibilityState != 'visible') return;
  sendJSON({ type: 'read', conv: cur.id });
}
document.addEventListener('visibilitychange', sendRead);
window.addEventListener('focus', sendRead);

function target() {
  var t = (cur && cur.kind == 'dm') ? { peer: cur.peer.cid } : (cur ? { conv: cur.id } : {});
  if (replyTo) t.reply = replyTo.id;
  return t;
}

function send() {
  var el = $('text');
  var text = el.value.trim();
  if (!text || !cur || !ws || ws.readyState != 1) return;
  var m = target();
  m.type = 'msg';
  m.text = text;
  if (replyTo) m.reply = replyTo.id;
  sendJSON(m);
  clearReply();
  el.value = '';
  syncSend();
  el.focus();
}

/* ---------- message rendering ---------- */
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
  n2.textContent = fmtSize(f.size) + ' · Tap to save';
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
  d.textContent = '🚫 This file is no longer available (removed from the server)';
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
    return voiceBubble(f);
  }
  return fileCard(f);
}

var PLAYC = String.fromCharCode(9654), PAUSEC = String.fromCharCode(10074, 10074);
function voiceBubble(f) {
  var w = document.createElement('div');
  w.className = 'vm';
  var mm = /Voice message ([0-9]+)s/.exec(f.name || '');
  var total = mm ? parseInt(mm[1], 10) : 0;
  var btn = document.createElement('button');
  btn.className = 'vp';
  btn.textContent = PLAYC;
  var trk = document.createElement('div');
  trk.className = 'vt';
  var bar = document.createElement('div');
  bar.className = 'vb';
  trk.appendChild(bar);
  var tm = document.createElement('span');
  tm.className = 'vd';
  function fmt(x) { x = Math.max(0, Math.round(x)); return Math.floor(x / 60) + ':' + (x % 60 < 10 ? '0' : '') + (x % 60); }
  tm.textContent = fmt(total);
  var au = null;
  function ensure() {
    if (au) return au;
    au = new Audio();
    au.preload = 'auto';
    au.src = f.url;
    au.ontimeupdate = function () {
      var d = total || (isFinite(au.duration) ? au.duration : 0);
      bar.style.width = d ? Math.min(100, au.currentTime / d * 100) + '%' : '0%';
      tm.textContent = fmt(au.currentTime);
    };
    au.onended = function () { btn.textContent = PLAYC; bar.style.width = '0%'; tm.textContent = fmt(total); };
    au.onpause = function () { btn.textContent = PLAYC; };
    au.onplay = function () { btn.textContent = PAUSEC; };
    au.onerror = function () { toast('Could not play this voice message'); btn.textContent = PLAYC; };
    return au;
  }
  btn.onclick = function (e) {
    e.stopPropagation();
    var a = ensure();
    if (a.paused) {
      if (window.__va && window.__va !== a) { try { window.__va.pause(); } catch (x) {} }
      window.__va = a;
      var p = a.play();
      if (p && p.catch) p.catch(function () { toast('Could not play this voice message'); });
    } else a.pause();
  };
  w.appendChild(btn);
  var col = document.createElement('div');
  col.className = 'vc';
  col.appendChild(trk);
  col.appendChild(tm);
  w.appendChild(col);
  return w;
}

/* ---------- full-screen viewer ---------- */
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
  navPush(hideViewer);
}
function hideViewer() {
  var v = $('vbody').querySelector('video');
  if (v) { try { v.pause(); } catch (e) {} }
  $('vbody').innerHTML = '';
  $('viewer').style.display = 'none';
}

var msgData = {}, rowOf = {}, replyTo = null, bootId = '', hidden = {};

function setBoot(b) {
  bootId = String(b || '');
  hidden = {};
  try {
    var raw = JSON.parse(localStorage.getItem('hid') || 'null');
    if (raw && raw.boot == bootId && raw.ids) hidden = raw.ids;
  } catch (e) {}
}
function hideForMe(id) {
  hidden[id] = 1;
  var keys = Object.keys(hidden);
  if (keys.length > 600) delete hidden[keys[0]];
  try { localStorage.setItem('hid', JSON.stringify({ boot: bootId, ids: hidden })); } catch (e) {}
}

function kindLabel(m) {
  if (m.deleted) return 'Deleted message';
  if (m.file) {
    var k = m.file.kind;
    var base = k == 'image' ? '📷 Photo' : k == 'video' ? '🎬 Video' : k == 'audio' ? (m.file.name.indexOf('Voice message') == 0 ? '🎤 Voice message' : '🎵 Audio') : '📄 ' + m.file.name;
    return m.text ? base + ' ' + m.text : base;
  }
  return m.text || '';
}

var SVG_PH = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6.6 2.8h2.9a1 1 0 0 1 1 .8l.8 3.5a1 1 0 0 1-.3.9L9.2 9.7a12 12 0 0 0 5.1 5.1l1.7-1.8a1 1 0 0 1 .9-.3l3.5.8a1 1 0 0 1 .8 1v2.9a2 2 0 0 1-2.1 2A16.2 16.2 0 0 1 4.6 4.9a2 2 0 0 1 2-2.1z"/></svg>';
var SVG_VD = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><rect x="2" y="6" width="13.5" height="12" rx="3.2"/><path d="M16.5 10.3l4.9-2.9a.8.8 0 0 1 1.2.7v7.8a.8.8 0 0 1-1.2.7l-4.9-2.9z"/></svg>';
function callCard(d) {
  var mine = d.cid == cid;
  var c = d.call || {};
  var video = !!c.video;
  var miss = !mine && (c.status == 'missed' || c.status == 'busy');
  var title, sub;
  if (c.status == 'ended') {
    title = video ? 'Video call' : 'Voice call';
    var sec = c.dur || 0, mm = Math.floor(sec / 60), ss = sec % 60;
    sub = mm > 0 ? mm + ' min ' + ss + ' sec' : ss + ' sec';
  } else if (c.status == 'declined') {
    title = mine ? 'Declined' : 'Declined ' + (video ? 'video' : 'voice') + ' call';
    sub = mine ? 'Tap to call again' : 'Tap to call back';
  } else if (c.status == 'busy') {
    title = mine ? 'Busy' : 'Missed ' + (video ? 'video' : 'voice') + ' call';
    sub = mine ? 'Tap to call again' : 'Tap to call back';
  } else {
    title = mine ? 'Canceled' : 'Missed ' + (video ? 'video' : 'voice') + ' call';
    sub = mine ? 'Tap to call again' : 'Tap to call back';
  }
  var row = document.createElement('div');
  row.className = 'crow' + (mine ? ' me' : '');
  var card = document.createElement('div');
  card.className = 'ccard';
  card.onclick = function () { if (cur && cur.kind == 'dm') startCall(video); };
  var ico = document.createElement('div');
  ico.className = 'cico' + (miss ? ' miss' : '');
  ico.innerHTML = video ? SVG_VD : SVG_PH;
  var ar = document.createElement('span');
  ar.className = 'carr';
  ar.textContent = String.fromCharCode(mine ? 8599 : 8601);
  ico.appendChild(ar);
  var body = document.createElement('div');
  body.className = 'cbody';
  var t = document.createElement('div');
  t.className = 'ctt' + (miss ? ' miss' : '');
  t.textContent = title;
  var sb = document.createElement('div');
  sb.className = 'csb';
  sb.textContent = sub;
  body.appendChild(t); body.appendChild(sb);
  var tm = document.createElement('div');
  tm.className = 'ctm';
  tm.textContent = hhmm(d.time);
  card.appendChild(ico); card.appendChild(body); card.appendChild(tm);
  row.appendChild(card);
  return row;
}

function callText(d) {
  var mine = d.cid == cid;
  var c = d.call || {};
  var kind = c.video ? 'video' : 'voice';
  var icon = c.video ? '🎥 ' : '📞 ';
  if (c.status == 'ended') {
    var sec = c.dur || 0, mm = Math.floor(sec / 60), ss = sec % 60;
    return icon + (kind == 'video' ? 'Video call' : 'Voice call') + ' · ' + mm + ':' + (ss < 10 ? '0' : '') + ss;
  }
  if (c.status == 'declined') return icon + (mine ? 'Call declined' : 'Declined ' + kind + ' call');
  if (c.status == 'busy') return icon + (mine ? 'Busy' : 'Missed ' + kind + ' call');
  return icon + (mine ? 'No answer' : 'Missed ' + kind + ' call');
}

function buildRow(d, first) {
  var group = cur.kind == 'group';
  var mine = d.cid == cid;
  var nm = nameOf(d.cid, d.name);
  var col = color(d.cid);
  var f = d.file;

  if (d.call) {
    return callCard(d);
  }

  var big = f && (f.kind == 'image' || f.kind == 'video') && !d.deleted;
  var row = document.createElement('div');
  row.className = 'row' + (mine ? ' me' : '') + (first ? ' first' : '') + (d.deleted ? ' deleted' : '');

  if (!mine && group) {
    var av = document.createElement('div');
    av.className = 'av' + (first ? '' : ' hide');
    paintAv(av, d.cid, nm);
    (function (pc) { av.onclick = function () { openProfile(pc); }; })(d.cid);
    row.appendChild(av);
  }

  var b = document.createElement('div');
  b.className = 'bubble' + (big ? ' pic' : '');
  if (d.fwd && !d.deleted) { var fw = document.createElement('div'); fw.className = 'fwd'; fw.textContent = '↪ Forwarded'; b.appendChild(fw); }
  if (!mine && group && first) {
    var n = document.createElement('div');
    n.className = 'nm';
    n.style.color = col;
    n.textContent = nm;
    b.appendChild(n);
  }
  if (d.reply && !d.deleted) {
    var q = document.createElement('div');
    q.className = 'quote';
    var qn = document.createElement('div');
    qn.className = 'qn';
    qn.style.color = color(d.reply.cid);
    qn.textContent = d.reply.cid == cid ? 'You' : nameOf(d.reply.cid, d.reply.name);
    var qt = document.createElement('div');
    qt.className = 'qt';
    qt.textContent = kindLabel(d.reply);
    q.appendChild(qn);
    q.appendChild(qt);
    q.onclick = function (e) {
      e.stopPropagation();
      var target = rowOf[d.reply.id];
      if (target && target.parentNode) {
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        target.classList.add('flash');
        setTimeout(function () { target.classList.remove('flash'); }, 1300);
      } else toast('Original message is not available');
    };
    b.appendChild(q);
  }
  if (d.deleted) {
    var dt = document.createElement('div');
    dt.className = 'tx';
    dt.textContent = '🚫 This message was deleted';
    b.appendChild(dt);
  } else {
    if (f) b.appendChild(mediaNode(f));
    if (d.text) {
      var t = document.createElement('div');
      t.className = 'tx';
      t.textContent = d.text;
      b.appendChild(t);
    }
  }
  var m = document.createElement('div');
  m.className = 'tm';
  var tmv = document.createElement('span');
  tmv.textContent = hhmm(d.time);
  m.appendChild(tmv);
  if (mine) {
    var tk = document.createElement('span');
    m.appendChild(tk);
    ticks[d.id] = tk;
    setTick(d.id, d.status || 'sent');
  }
  b.appendChild(m);

  if (d.reacts && !d.deleted) {
    var counts = {}, order = [], my = null;
    Object.keys(d.reacts).forEach(function (c) {
      var e = d.reacts[c];
      if (!counts[e]) { counts[e] = 0; order.push(e); }
      counts[e]++;
      if (c == cid) my = e;
    });
    if (order.length) {
      var rc = document.createElement('div');
      rc.className = 'reacts';
      order.forEach(function (e) {
        var sp2 = document.createElement('span');
        sp2.textContent = e + (counts[e] > 1 ? ' ' + counts[e] : '');
        if (e == my) sp2.className = 'mine';
        rc.appendChild(sp2);
      });
      b.appendChild(rc);
    }
  }
  row.appendChild(b);

  // long-press (or right-click) opens message options
  var lp = null, sx = 0, sy = 0;
  b.addEventListener('touchstart', function (e) {
    var tt = e.touches[0];
    sx = tt.clientX; sy = tt.clientY;
    clearTimeout(lp);
    lp = setTimeout(function () { openActs(d); }, 480);
  }, { passive: true });
  b.addEventListener('touchmove', function (e) {
    var tt = e.touches[0];
    if (Math.abs(tt.clientX - sx) > 10 || Math.abs(tt.clientY - sy) > 10) clearTimeout(lp);
  }, { passive: true });
  b.addEventListener('touchend', function () { clearTimeout(lp); }, { passive: true });
  b.addEventListener('touchcancel', function () { clearTimeout(lp); }, { passive: true });
  b.addEventListener('contextmenu', function (e) { e.preventDefault(); openActs(d); });
  return row;
}

function add(d, live) {
  if (hidden[d.id]) return;
  var box = $('msgs');
  var em = $('empty');
  if (em) em.remove();

  var mine = d.cid == cid;
  var first = d.cid != lastSender;
  lastSender = d.cid;
  msgData[d.id] = d;
  var row = buildRow(d, first);
  row.setAttribute('data-first', first ? '1' : '');
  rowOf[d.id] = row;

  var atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  box.appendChild(row);
  if (atBottom || mine || !live) box.scrollTop = box.scrollHeight;
  var f = d.file;
  if (f && f.kind == 'image') {
    var im = row.querySelector('img');
    if (im) im.addEventListener('load', function () { if (atBottom || mine || !live) box.scrollTop = box.scrollHeight; });
  }
  if (live && !mine && !d.call) maybeTip();
}

function rebuild(id) {
  var d = msgData[id], old = rowOf[id];
  if (!d || !old || !old.parentNode) return;
  var row = buildRow(d, old.getAttribute('data-first') == '1');
  row.setAttribute('data-first', old.getAttribute('data-first') || '');
  row.style.animation = 'none';
  old.parentNode.replaceChild(row, old);
  rowOf[id] = row;
}

function maybeTip() {
  try {
    if (localStorage.getItem('tip1')) return;
    localStorage.setItem('tip1', '1');
  } catch (e) { return; }
  toast('Tip: press and hold a message to reply, react or delete');
}

function onDel(d) {
  var m = msgData[d.id];
  if (!m) return;
  m.deleted = true; m.text = ''; m.file = null; m.reply = null; m.reacts = null;
  var again = [];
  Object.keys(msgData).forEach(function (k) {
    var x = msgData[k];
    if (x.reply && x.reply.id == d.id) {
      x.reply = { id: d.id, cid: x.reply.cid, name: x.reply.name, text: '', file: null, deleted: true };
      again.push(k);
    }
  });
  if (cur && cur.id == d.conv) {
    rebuild(d.id);
    again.forEach(rebuild);
  }
}
function onReact(d) {
  var m = msgData[d.id];
  if (!m) return;
  m.reacts = d.reacts;
  if (cur && cur.id == d.conv) rebuild(d.id);
}

/* ---------- message options ---------- */
var actNav = null, actMsg = null;
var EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

function openActs(d) {
  if (!cur || actMsg) return;
  try { if (navigator.vibrate) navigator.vibrate(20); } catch (e) {}
  actMsg = d;
  var em = $('actem');
  em.innerHTML = '';
  var btns = $('actbtns');
  btns.innerHTML = '';
  var mine = d.cid == cid;
  var mineEmoji = d.reacts ? d.reacts[cid] : null;
  if (!d.deleted) {
    EMOJIS.forEach(function (e) {
      var b = document.createElement('button');
      b.textContent = e;
      if (e == mineEmoji) b.style.background = 'rgba(61,220,151,.3)';
      b.style.borderRadius = '50%';
      b.onclick = function () {
        sendJSON({ type: 'react', conv: cur.id, id: d.id, emoji: e });
        closeActs();
      };
      em.appendChild(b);
    });
    em.style.display = 'flex';
    addAct('↩️  Reply', function () { setReply(d); });
    if (d.text) addAct('📋  Copy text', function () { copyText(d.text); });
    if (d.text || d.file) addAct('↪️  Forward', function () { startForward(d); });
  } else em.style.display = 'none';
  addAct('🗑️  Delete for me', function () {
    hideForMe(d.id);
    var r = rowOf[d.id];
    if (r && r.parentNode) r.parentNode.removeChild(r);
  });
  if (mine && !d.deleted) addAct('🗑️  Delete for everyone', function () {
    sendJSON({ type: 'del', conv: cur.id, id: d.id });
  }, true);
  $('acts').style.display = 'flex';
  actNav = function () { actNav = null; closeActs(true); };
  navPush(actNav);
}

function addAct(label, fn, red) {
  var b = document.createElement('button');
  b.className = 'ab' + (red ? ' red' : '');
  b.textContent = label;
  b.onclick = function () { closeActs(); fn(); };
  $('actbtns').appendChild(b);
}

function closeActs(viaBack) {
  if (!actMsg && $('acts').style.display != 'flex') return;
  actMsg = null;
  $('acts').style.display = 'none';
  if (!viaBack && actNav && navStack.length && navStack[navStack.length - 1] === actNav) {
    navStack.pop();
    skipPop++;
    try { history.back(); } catch (e) { skipPop--; }
  }
  actNav = null;
}

function copyText(t) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { toast('Copied'); }, function () { fallbackCopy(t); });
      return;
    }
  } catch (e) {}
  fallbackCopy(t);
}
function fallbackCopy(t) {
  var ta = document.createElement('textarea');
  ta.value = t;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  var ok = false;
  try { ok = document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
  toast(ok ? 'Copied' : 'Could not copy');
}

/* ---------- reply bar ---------- */
function setReply(d) {
  replyTo = d;
  $('rqn').textContent = d.cid == cid ? 'You' : nameOf(d.cid, d.name);
  $('rqt').textContent = kindLabel(d);
  $('rbar').style.display = 'flex';
  $('text').focus();
}
function clearReply() {
  replyTo = null;
  $('rbar').style.display = 'none';
}

/* ---------- send / mic button ---------- */
function syncSend() {
  var has = $('text').value.trim().length > 0;
  $('send').style.display = has ? 'flex' : 'none';
  $('mic').style.display = has ? 'none' : 'flex';
}

/* ---------- voice messages ---------- */
var rec = null;
var pdt = 0, holding = false, hx = 0, hy = 0, cancelled = false, locked = false;
function recUI() {
  $('recbar').className = cancelled ? 'cx' : '';
  $('rcan').style.display = locked ? 'block' : 'none';
  $('rsend').style.display = locked ? 'block' : 'none';
  $('rhint').style.display = locked ? 'none' : 'block';
  $('lockh').style.display = (!locked && !cancelled && (holding || rec)) ? 'flex' : 'none';
  $('rhint').textContent = cancelled ? 'Release to cancel' : '< Slide to cancel';
}
function micInit() {
  var m = $('mic');
  m.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  m.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (rec) return;
    try { m.setPointerCapture(e.pointerId); } catch (x) {}
    holding = true; cancelled = false; locked = false; hx = e.clientX; hy = e.clientY; pdt = Date.now();
    recUI();
    startRec();
  });
  m.addEventListener('pointermove', function (e) {
    if (!holding || locked) return;
    if ((e.clientY - hy) < -70) { locked = true; cancelled = false; recUI(); return; }
    var c = (e.clientX - hx) < -70;
    if (c != cancelled) { cancelled = c; recUI(); }
  });
  m.addEventListener('pointerup', function () {
    if (!holding) return;
    holding = false;
    if (locked) return;
    if (Date.now() - pdt < 450 && !cancelled) { locked = true; recUI(); return; }
    if (rec) stopRec(!cancelled);
  });
  m.addEventListener('pointercancel', function () {
    if (!holding) return;
    holding = false;
    if (locked) return;
    locked = true;
    recUI();
  });
}

function startRec() {
  if (rec || !cur) return;
  if (!ws || ws.readyState != 1) { toast('Not connected'); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
    toast('Voice messages are not supported on this device');
    return;
  }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
    if (!holding && !locked) { stopStream(stream); toast('Hold the mic button to record'); return; }
    var mt = '';
    var opts = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < opts.length; i++) {
      try { if (MediaRecorder.isTypeSupported(opts[i])) { mt = opts[i]; break; } } catch (e) {}
    }
    var mr;
    try { mr = mt ? new MediaRecorder(stream, { mimeType: mt }) : new MediaRecorder(stream); }
    catch (e) { stopStream(stream); toast('Could not start recording'); return; }
    var r = { mr: mr, stream: stream, chunks: [], t0: Date.now(), tick: null, send: false, tgt: target(), mime: mr.mimeType || mt || 'audio/webm' };
    rec = r;
    mr.ondataavailable = function (e) { if (e.data && e.data.size) r.chunks.push(e.data); };
    mr.onstop = function () {
      clearInterval(r.tick);
      stopStream(r.stream);
      var secs = (Date.now() - r.t0) / 1000;
      if (rec === r) rec = null;
      $('recbar').style.display = 'none';
      $('lockh').style.display = 'none';
      if (!r.send) return;
      if (secs < 1 || !r.chunks.length) { toast('Hold the mic button longer'); return; }
      var type = String(r.mime).split(';')[0];
      if (type.indexOf('audio/') != 0) type = 'audio/webm';
      var ext = type == 'audio/mp4' ? 'm4a' : type == 'audio/ogg' ? 'ogg' : 'webm';
      var blob = new Blob(r.chunks, { type: type });
      doUpload(blob, 'Voice message ' + Math.round(secs) + 's.' + ext, type, r.tgt);
      clearReply();
    };
    mr.start(250);
    $('recbar').style.display = 'flex';
    $('rtime').textContent = '0:00';
    r.tick = setInterval(function () {
      var s2 = Math.floor((Date.now() - r.t0) / 1000);
      $('rtime').textContent = Math.floor(s2 / 60) + ':' + (s2 % 60 < 10 ? '0' : '') + (s2 % 60);
      if (s2 >= 300) stopRec(true);
    }, 500);
  }, function (err) {
    toast(mediaError(err));
  });
}

function stopRec(send) {
  var r = rec;
  locked = false; holding = false;
  $('lockh').style.display = 'none';
  if (!r) return;
  r.send = !!send;
  try { r.mr.stop(); } catch (e) { stopStream(r.stream); rec = null; $('recbar').style.display = 'none'; }
}

/* ---------- sending photos / videos / files ---------- */
function toggleSheet(on) {
  var s = $('sheet');
  var showIt = (on === undefined) ? s.style.display != 'block' : on;
  s.style.display = showIt ? 'block' : 'none';
}
function pick(id) {
  toggleSheet(false);
  $(id).click();
}
function onFile(inp) {
  var list = inp.files ? Array.prototype.slice.call(inp.files) : [];
  inp.value = '';
  if (list.length) toast('Selected: ' + list[0].name + ' (' + fmtSize(list[0].size) + ')');
  var tgt = target();
  list.forEach(function (f) { uploadFile(f, tgt); });
  if (list.length) clearReply();
}

function uploadFile(file, tgt) {
  if (!file) return;
  if (file.size === 0) { toast('This file is empty'); return; }
  if (file.size > MAXF) { toast('This file is ' + fmtSize(file.size) + '. The limit is 40 MB, please send a smaller file.'); return; }
  var type = file.type || guessType(file.name);
  var shrinkable = type == 'image/jpeg' || type == 'image/png' || type == 'image/webp';
  if (shrinkable && file.size > 1500000) {
    shrink(file, function (blob) {
      if (blob) {
        var base = file.name.lastIndexOf('.') > 0 ? file.name.slice(0, file.name.lastIndexOf('.')) : file.name;
        doUpload(blob, base + '.jpg', 'image/jpeg', tgt);
      } else doUpload(file, file.name, type, tgt);
    });
  } else {
    doUpload(file, file.name, type, tgt);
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

function addPending(name) {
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
  lastSender = null;
  var p = {
    xhr: null,
    set: function (pct) { fill.style.width = pct + '%'; pp.textContent = pct + '%'; },
    remove: function () { if (row.parentNode) row.parentNode.removeChild(row); }
  };
  x.onclick = function () { if (p.xhr) p.xhr.abort(); };
  return p;
}

function doUpload(blob, name, type, tgt) {
  var p = addPending(name);
  var xhr = new XMLHttpRequest();
  p.xhr = xhr;
  xhr.open('POST', '/upload');
  xhr.setRequestHeader('x-cid', cid);
  xhr.setRequestHeader('x-token', token || '');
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
      if (ws && ws.readyState == 1) {
        var m = { type: 'msg', file: { id: r.id } };
        if (tgt && tgt.peer) m.peer = tgt.peer;
        if (tgt && tgt.conv) m.conv = tgt.conv;
        if (tgt && tgt.reply) m.reply = tgt.reply;
        sendJSON(m);
      } else toast('Connection lost, please send again');
    } else if (xhr.status == 413) toast('That file is too large');
    else if (xhr.status == 403) toast('Please sign in first, then send again');
    else toast('Could not send, please try again');
  };
  xhr.onerror = function () { p.remove(); toast('Network problem, could not send'); };
  xhr.onabort = function () { p.remove(); };
  xhr.send(blob);
}

/* The Android app (WebView) photo picker does not return files, so use the plain file chooser there */
if (navigator.userAgent.indexOf('; wv)') > -1) {
  $('fImg').removeAttribute('accept');
  $('fVid').removeAttribute('accept');
  $('fAv').removeAttribute('accept');
}

/* ---------- contacts and groups ---------- */
var addMode = 'add';
function openAddc(mode) {
  addMode = mode;
  $('addct').textContent = mode == 'phone' ? 'Your mobile number' : mode == 'name' ? 'Your name' : 'Add contact';
  $('adbtn').textContent = (mode == 'phone' || mode == 'name') ? 'Save' : 'Add';
  $('addc').querySelector('.phrow').style.display = mode == 'name' ? 'none' : 'flex';
  $('anm').style.display = mode == 'name' ? 'block' : 'none';
  $('anm').value = myName || '';
  $('aph').value = '';
  $('aer').textContent = '';
  $('addc').style.display = 'flex';
}
function closeAddc() { $('addc').style.display = 'none'; }
function doAddc() {
  if (addMode == 'name') {
    var nn = $('anm').value.trim();
    if (nn.length < 2) { $('aer').textContent = 'Name must be at least 2 characters.'; return; }
    sendJSON({ type: 'setname', name: nn });
    return;
  }
  var raw = $('aph').value.trim();
  var dg = raw.replace(/[^0-9]/g, '');
  if (raw.charAt(0) != '+') dg = $('acc').value + dg.replace(/^0+/, '');
  if (dg.length < 8 || dg.length > 15) { $('aer').textContent = 'Enter a valid mobile number.'; return; }
  $('aer').textContent = '';
  sendJSON({ type: addMode == 'phone' ? 'setphone' : 'addcontact', phone: dg });
}
function onAddRes(d) {
  if (!d.ok) {
    $('aer').textContent = d.reason == 'self' ? 'This is your own number.' : d.reason == 'limit' ? 'Too many tries. Please wait.' : 'No IMO Pro account found with this number. Ask them to sign up first.';
    return;
  }
  closeAddc();
  toast(d.already ? d.name + ' is already in your contacts' : 'Added ' + d.name);
  setTimeout(function () { requestOpen({ peer: d.cid }); }, 300);
}
function onNameRes(d) {
  if (!d.ok) { $('aer').textContent = d.reason == 'taken' ? 'This name is already used. Try another.' : 'Name must be at least 2 characters.'; return; }
  myName = d.name;
  try { localStorage.setItem('name', myName); } catch (e) {}
  closeAddc();
  toast('Name changed');
  if (profCid && $('prof').style.display == 'flex') renderProf();
  renderHome();
}
function onPhoneRes(d) {
  if (!d.ok) { $('aer').textContent = d.reason == 'taken' ? 'This number is already used by another account.' : 'Enter a valid mobile number.'; return; }
  myPhone = d.phone;
  closeAddc();
  toast('Number saved');
  if (profCid && $('prof').style.display == 'flex') renderProf();
}
var ngSel = {};
function openNewGroupUi() {
  ngSel = {};
  $('ngname').value = '';
  renderNg();
  $('ng').style.display = 'flex';
  navPush(function () { $('ng').style.display = 'none'; });
}
function renderNg() {
  var box = $('nglist');
  box.innerHTML = '';
  var n = 0;
  var arr = [];
  for (var k in users) if (k != cid && users[k].contact) arr.push(users[k]);
  arr.sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
  if (!arr.length) { var e = document.createElement('div'); e.className = 'fempty'; e.textContent = 'Add contacts first (+ then Add contact by mobile number).'; box.appendChild(e); }
  arr.forEach(function (u) {
    var r = document.createElement('div');
    r.className = 'ngr' + (ngSel[u.cid] ? ' on' : '');
    var av = document.createElement('div');
    av.className = 'avb';
    paintAv(av, u.cid, u.name);
    var t = document.createElement('div');
    t.className = 'cit';
    t.style.flex = '1';
    t.textContent = u.name;
    var ck = document.createElement('div');
    ck.className = 'ck';
    ck.textContent = ngSel[u.cid] ? String.fromCharCode(10003) : '';
    r.appendChild(av); r.appendChild(t); r.appendChild(ck);
    r.onclick = function () { if (ngSel[u.cid]) delete ngSel[u.cid]; else ngSel[u.cid] = true; renderNg(); };
    box.appendChild(r);
  });
  for (var s2 in ngSel) n++;
  $('ngsub').textContent = n ? n + ' selected' : 'Choose members';
}
function createGroup() {
  var nm = $('ngname').value.trim();
  var ids = [];
  for (var k in ngSel) ids.push(k);
  if (!nm) { toast('Enter a group name'); return; }
  if (!ids.length) { toast('Choose at least one member'); return; }
  sendJSON({ type: 'newgroup', name: nm, members: ids });
}
function onNewGroup(d) {
  if (!d.ok) { toast(d.reason == 'name' ? 'Enter a group name' : d.reason == 'members' ? 'Choose at least one member' : 'Could not create the group'); return; }
  $('ng').style.display = 'none';
  toast('Group created');
  setTimeout(function () { requestOpen({ conv: d.conv }); }, 200);
}
function onLeft(d) {
  toast('You left the group');
  if (chatOpen && cur && cur.id == d.conv) { cur = null; chatOpen = false; navBack(); }
}

/* ---------- block, password, search, forward ---------- */
var blockedSet = {};
function toggleBlock(c) {
  var on = !blockedSet[c];
  sendJSON({ type: 'block', cid: c, on: on });
  toast(on ? 'User blocked' : 'User unblocked');
}
function openCpw() {
  $('cpo').value = ''; $('cpn').value = ''; $('cper').textContent = '';
  $('cpw').style.display = 'flex';
}
function closeCpw() { $('cpw').style.display = 'none'; }
function doChpass() {
  var o = $('cpo').value, n = $('cpn').value;
  if (n.length < 4) { $('cper').textContent = 'New password must be at least 4 characters'; return; }
  if (!o) { $('cper').textContent = 'Enter your current password'; return; }
  $('cper').textContent = '';
  sendJSON({ type: 'chpass', old: o, pw: n });
}
function onChpass(d) {
  if (d.ok) { closeCpw(); toast('Password changed'); return; }
  var m = { wrong: 'Current password is wrong', short: 'New password must be at least 4 characters', locked: 'Too many tries, please wait a few minutes' };
  $('cper').textContent = m[d.reason] || 'Could not change password';
}
function toggleCmenu(e) {
  if (e) e.stopPropagation();
  var m = $('cmenu');
  if (m.style.display == 'block') { m.style.display = 'none'; return; }
  var dm = cur && cur.kind == 'dm' && cur.peer;
  $('cm1').style.display = dm ? 'block' : 'none';
  $('cm3').style.display = dm ? 'block' : 'none';
  $('cm5').style.display = (cur && cur.kind == 'group') ? 'block' : 'none';
  $('cm5').textContent = 'Leave group';
  leaveArmed = false;
  if (dm) $('cm3').textContent = blockedSet[cur.peer.cid] ? 'Unblock user' : 'Block user';
  m.style.display = 'block';
}
function cmAct(n) {
  $('cmenu').style.display = 'none';
  if (n == 1) cavTap();
  else if (n == 2) toggleSearch();
  else if (n == 3) { if (cur && cur.peer) toggleBlock(cur.peer.cid); }
  else if (n == 4) openProfile(cid);
  else if (n == 5 && cur && cur.kind == 'group') { sendJSON({ type: 'leavegroup', conv: cur.id }); }
}
var leaveArmed = false;
function toggleSearch() {
  var b = $('sbar');
  var on = b.style.display != 'block';
  b.style.display = on ? 'block' : 'none';
  $('sin').value = '';
  runSearch();
  if (on) $('sin').focus();
}
function runSearch() {
  var q = ($('sin').value || '').trim().toLowerCase();
  Object.keys(rowOf).forEach(function (id) {
    var r = rowOf[id], m = msgData[id];
    if (!r || !m) return;
    var t = ((m.text || '') + ' ' + (m.file ? m.file.name : '')).toLowerCase();
    r.style.display = (!q || t.indexOf(q) >= 0) ? '' : 'none';
  });
}
var fwdMsg = null;
function startForward(d) {
  fwdMsg = { conv: cur.id, id: d.id };
  setTimeout(function () {
    peopleOpen = false;
    openPeople();
    toast('Choose who to forward to');
  }, 300);
}
function doForward(target) {
  var o = { type: 'msg', fwd: fwdMsg };
  if (target.peer) o.peer = target.peer;
  if (target.conv) o.conv = target.conv;
  fwdMsg = null;
  sendJSON(o);
  navBack();
  toast('Forwarded');
}

/* ---------- profiles ---------- */
var profCid = null;
function menuProfile() { $('menu').style.display = 'none'; openProfile(cid); }
function cavTap() { if (cur && cur.kind == 'dm' && cur.peer) openProfile(cur.peer.cid); }
function openProfile(c) {
  if (!c || !users[c]) return;
  if ($('prof').style.display == 'flex') return;
  profCid = c;
  renderProf();
  $('prof').style.display = 'flex';
  navPush(closeProf);
}
function closeProf() {
  $('prof').style.display = 'none';
  profCid = null;
}
function softBg(c) {
  var m = /^#([0-9a-fA-F]{6})$/.exec(c || '');
  if (!m) return c;
  var n = parseInt(m[1], 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',.16)';
}
function mkRow(icon, bg, text, val, fn, cls) {
  var b = document.createElement('button');
  b.className = 'prow' + (cls ? ' ' + cls : '');
  var i = document.createElement('span');
  i.className = 'pi';
  i.style.background = softBg(bg);
  i.textContent = icon;
  var t = document.createElement('span');
  t.className = 'pt';
  t.textContent = text;
  b.appendChild(i);
  b.appendChild(t);
  if (val) { var v = document.createElement('span'); v.className = 'pv'; v.textContent = val; b.appendChild(v); }
  var a = document.createElement('span');
  a.className = 'pa';
  a.textContent = '>';
  b.appendChild(a);
  b.onclick = fn;
  return b;
}
function renderProf() {
  var c = profCid, u = users[c];
  if (!u) return;
  var ae = document.activeElement;
  if (ae && ae.id == 'abin') return;
  var me = c == cid;
  $('ptitle').textContent = me ? 'Me' : 'Profile';
  var box = $('pbody');
  box.innerHTML = '';
  var big = document.createElement('div');
  big.className = 'pbig';
  paintAv(big, c, u.name);
  if (u.avatar) big.onclick = function () { openViewer({ kind: 'image', url: '/f/' + u.avatar, name: u.name }); };
  if (me) {
    var cam = document.createElement('button');
    cam.className = 'pcam';
    cam.textContent = '📷';
    cam.onclick = function (e) { e.stopPropagation(); $('fAv').click(); };
    big.appendChild(cam);
  }
  box.appendChild(big);
  var nm = document.createElement('div');
  nm.className = 'pname';
  nm.textContent = u.name;
  if (me) {
    var pen = document.createElement('span');
    pen.textContent = ' ✏️';
    pen.style.fontSize = '20px';
    nm.appendChild(pen);
    nm.style.cursor = 'pointer';
    nm.onclick = function () { openAddc('name'); };
  }
  box.appendChild(nm);
  var st = document.createElement('div');
  st.className = 'pstat2' + (u.online ? ' on' : '');
  st.textContent = u.online ? 'Online' : (u.seen ? lastSeenText(u.seen) : 'Offline');
  box.appendChild(st);
  var ab = document.createElement('div');
  ab.className = 'pabout';
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.textContent = 'About';
  ab.appendChild(lb);
  if (me) {
    var inp = document.createElement('input');
    inp.id = 'abin';
    inp.maxLength = 80;
    inp.placeholder = 'Write something about you';
    inp.value = u.about || '';
    ab.appendChild(inp);
    var sv = document.createElement('button');
    sv.className = 'sv';
    sv.textContent = 'Save';
    sv.onclick = function () { sendJSON({ type: 'profile', about: inp.value }); inp.blur(); toast('Saved'); };
    ab.appendChild(sv);
  } else {
    var tx = document.createElement('div');
    tx.className = 'tx';
    tx.textContent = u.about || 'Hey there! I am using IMO Pro.';
    ab.appendChild(tx);
  }
  box.appendChild(ab);
  if (!me && chatOpen && cur && cur.kind == 'dm' && cur.peer && cur.peer.cid == c) {
    var ac = document.createElement('div');
    ac.className = 'pacts';
    [['💬', 'Message', function () { navBack(); }], ['📞', 'Voice', function () { navBack(); setTimeout(function () { startCall(false); }, 250); }], ['🎥', 'Video', function () { navBack(); setTimeout(function () { startCall(true); }, 250); }]].forEach(function (x) {
      var b = document.createElement('button');
      var sp = document.createElement('span');
      sp.textContent = x[0];
      b.appendChild(sp);
      b.appendChild(document.createTextNode(x[1]));
      b.onclick = x[2];
      ac.appendChild(b);
    });
    box.appendChild(ac);
  } else if (!me) {
    var ac2 = document.createElement('div');
    ac2.className = 'pacts';
    var mb = document.createElement('button');
    var ms = document.createElement('span');
    ms.textContent = '💬';
    mb.appendChild(ms);
    mb.appendChild(document.createTextNode('Message'));
    mb.onclick = function () { navBack(); setTimeout(function () { requestOpen({ peer: c }); }, 250); };
    ac2.appendChild(mb);
    box.appendChild(ac2);
  }
  var rows = document.createElement('div');
  rows.className = 'prows';
  if (me) {
    rows.appendChild(mkRow('🌓', '#6b5bd6', 'Mode', themeMode == 'auto' ? 'Auto' : themeMode == 'dark' ? 'Dark' : 'Light', cycleTheme));
    rows.appendChild(mkRow('📞', '#7a4dff', myPhone ? 'Mobile number' : 'Add your mobile number', myPhone ? '+' + myPhone : '', function () { openAddc('phone'); }));
    rows.appendChild(mkRow('📁', '#f5a623', 'My Files', '', function () { openFiles(null); }));
    rows.appendChild(mkRow('🔑', '#7a4dff', 'Change password', '', openCpw));
    rows.appendChild(mkRow('🔔', '#7f66ff', 'Ringtone', ringName, function () { cycleRing({ stopPropagation: function () {} }); renderProf(); }));
    if (u.avatar) rows.appendChild(mkRow('🗑️', '#6b7780', 'Remove photo', '', function () { sendJSON({ type: 'profile', clearAvatar: true }); }));
    rows.appendChild(mkRow('🚪', '#e5484d', 'Log out', '', function () { navBack(); setTimeout(logout, 250); }, 'red'));
  } else {
    rows.appendChild(mkRow('📁', '#f5a623', 'Shared files', '', function () { openFiles(c); }));
    rows.appendChild(mkRow('🚫', '#e5484d', blockedSet[c] ? 'Unblock user' : 'Block user', '', function () { toggleBlock(c); }, 'red'));
  }
  box.appendChild(rows);
}
function lastSeenText(t) {
  var d = new Date(t), n = new Date();
  if (d.toDateString() == n.toDateString()) return 'Last seen today at ' + hhmm(t);
  return 'Last seen ' + d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}
var AVMAX = 1500000;
function drawAvatar(src, w, h, done) {
  try {
    var S = 400, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, S, S);
    var m = Math.min(w, h);
    g.drawImage(src, (w - m) / 2, (h - m) / 2, m, m, 0, 0, S, S);
    cv.toBlob(function (blob) { done(blob); }, 'image/jpeg', 0.85);
  } catch (e) { done(null); }
}
function onAvatarPick(inp) {
  var f = inp.files && inp.files[0];
  inp.value = '';
  if (!f) return;
  var finished = false;
  function fail() {
    if (finished) return;
    finished = true;
    var ty = f.type || 'unknown';
    if ((ty == 'image/jpeg' || ty == 'image/png' || ty == 'image/webp') && f.size > 0 && f.size <= AVMAX) { uploadAvatar(f, ty); return; }
    toast('Could not read this photo (' + ty + ', ' + fmtSize(f.size || 0) + '). Please choose a JPG or PNG photo.');
  }
  function good(blob) { if (finished) return; if (!blob) { tryUrl(); return; } finished = true; uploadAvatar(blob, 'image/jpeg'); }
  var stage = 0;
  function tryUrl() {
    stage++;
    if (stage == 1) {
      var url = URL.createObjectURL(f);
      var im = new Image();
      im.onload = function () { URL.revokeObjectURL(url); drawAvatar(im, im.naturalWidth || im.width, im.naturalHeight || im.height, good); };
      im.onerror = function () { URL.revokeObjectURL(url); tryUrl(); };
      im.src = url;
    } else if (stage == 2) {
      try {
        var fr = new FileReader();
        fr.onload = function () {
          var im2 = new Image();
          im2.onload = function () { drawAvatar(im2, im2.naturalWidth || im2.width, im2.naturalHeight || im2.height, good); };
          im2.onerror = function () { tryUrl(); };
          im2.src = fr.result;
        };
        fr.onerror = function () { tryUrl(); };
        fr.readAsDataURL(f);
      } catch (e) { tryUrl(); }
    } else fail();
  }
  if (window.createImageBitmap) {
    createImageBitmap(f).then(function (bm) { drawAvatar(bm, bm.width, bm.height, good); }, function () { tryUrl(); });
  } else tryUrl();
}
function uploadAvatar(blob, ty) {
  var xhr = new XMLHttpRequest();
  xhr.open('POST', '/upload');
  xhr.setRequestHeader('x-cid', cid);
  xhr.setRequestHeader('x-token', token || '');
  xhr.setRequestHeader('x-purpose', 'avatar');
  xhr.setRequestHeader('x-file-name', 'avatar.jpg');
  xhr.setRequestHeader('x-file-type', ty || 'image/jpeg');
  xhr.setRequestHeader('Content-Type', 'application/octet-stream');
  toast('Uploading photo...');
  xhr.onload = function () {
    if (xhr.status == 200) toast('Photo updated');
    else toast('Could not update photo');
  };
  xhr.onerror = function () { toast('Network problem'); };
  xhr.send(blob);
}

var fsx = { tab: 'image', list: [], mine: false, peer: null, req: 0, loading: false };
function openFiles(peer) {
  fsx.peer = peer || null;
  fsx.tab = 'image';
  fsx.mine = false;
  fsx.list = [];
  fsx.loading = true;
  $('ftitle').textContent = peer ? 'Shared files' : 'My Files';
  renderFiles();
  $('pfiles').style.display = 'flex';
  navPush(function () { $('pfiles').style.display = 'none'; });
  fsx.req++;
  var o = { type: 'myfiles', req: fsx.req };
  if (peer) o.peer = peer;
  sendJSON(o);
}
function onMyFiles(d) {
  if (d.req != fsx.req) return;
  fsx.list = d.list || [];
  fsx.loading = false;
  renderFiles();
}
function renderFiles() {
  var tabs = $('ftabs');
  tabs.innerHTML = '';
  [['image', 'Images'], ['video', 'Videos'], ['audio', 'Audio'], ['file', 'Files']].forEach(function (t) {
    var b = document.createElement('button');
    b.textContent = t[1];
    if (fsx.tab == t[0]) b.className = 'on';
    b.onclick = function () { fsx.tab = t[0]; renderFiles(); };
    tabs.appendChild(b);
  });
  var ch = $('fchips');
  ch.innerHTML = '';
  [[false, 'All'], [true, 'Sent by me']].forEach(function (t) {
    var b = document.createElement('button');
    b.textContent = t[1];
    if (fsx.mine == t[0]) b.className = 'on';
    b.onclick = function () { fsx.mine = t[0]; renderFiles(); };
    ch.appendChild(b);
  });
  var box = $('fbody');
  box.innerHTML = '';
  if (fsx.loading) { var l = document.createElement('div'); l.className = 'fempty'; l.textContent = 'Loading...'; box.appendChild(l); return; }
  var arr = fsx.list.filter(function (m) { return m.file && m.file.kind == fsx.tab && (!fsx.mine || m.cid == cid); });
  if (!arr.length) { var e = document.createElement('div'); e.className = 'fempty'; e.textContent = 'Nothing here yet'; box.appendChild(e); return; }
  if (fsx.tab == 'image' || fsx.tab == 'video') {
    var g = document.createElement('div');
    g.className = 'fgrid';
    arr.forEach(function (m) {
      var th = document.createElement('div');
      th.className = 'th';
      var el;
      if (m.file.kind == 'image') { el = document.createElement('img'); el.src = m.file.url; el.loading = 'lazy'; }
      else { el = document.createElement('video'); el.preload = 'metadata'; el.muted = true; el.src = m.file.url + '#t=0.1'; var pl = document.createElement('b'); pl.textContent = String.fromCharCode(9654); th.appendChild(pl); }
      th.insertBefore(el, th.firstChild);
      th.onclick = function () { openViewer(m.file); };
      g.appendChild(th);
    });
    box.appendChild(g);
    return;
  }
  arr.forEach(function (m) {
    var it = document.createElement('div');
    it.className = 'fitem';
    it.appendChild(m.file.kind == 'audio' ? voiceBubble(m.file) : fileCard(m.file));
    var fm = document.createElement('div');
    fm.className = 'fm';
    fm.textContent = (m.cid == cid ? 'You' : m.name) + ' - ' + new Date(m.time).toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + hhmm(m.time);
    it.appendChild(fm);
    box.appendChild(it);
  });
}

/* ---------- start ---------- */
micInit();
$('lv').addEventListener('click', function () { if (!swapped) swapVideos(); });
$('rv').addEventListener('click', function () { if (swapped) swapVideos(); });
(function start() {
  var saved = null;
  try { saved = localStorage.getItem('name'); } catch (e) {}
  if (saved && token) {
    $('name').value = saved;
    pendingName = saved;
    show('home');
    connect();
  } else if (saved) {
    $('name').value = saved;
    show('login');
    setOnline(true);
  } else {
    show('login');
    setOnline(true);
  }
})();
</script></body></html>`;

/* ================= server ================= */

const MAX_FILE = 40 * 1024 * 1024;   // max size of one file
const MAX_TOTAL = 300 * 1024 * 1024; // max total size of stored files
const UPLOAD_DIR = path.join(os.tmpdir(), 'imopro-uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
try { fs.readdirSync(UPLOAD_DIR).forEach(f => fs.unlinkSync(path.join(UPLOAD_DIR, f))); } catch {}

const files = new Map(); // file id -> meta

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
  const meta = files.get(id);
  files.delete(id);
  fs.unlink(path.join(UPLOAD_DIR, id), () => {});
  if (meta && meta.remote && typeof persist !== 'undefined' && persist.on) delObjects(['files/' + id]).catch(() => {});
}

function trimStore() {
  let total = 0;
  files.forEach(f => { total += f.size; });
  for (const [id, f] of files) {
    if (total <= MAX_TOTAL) break;
    if (f.avatar) continue;
    total -= f.size;
    removeFile(id);
  }
}

function sendJson(res, code, obj) {
  if (res.headersSent) return;
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

const pushSeen = new Map();   // cid -> last time the phone's background service checked in
const pendingInv = new Map(); // callee cid -> pending call invite (callee app closed)
const KIND_TXT = { image: 'Photo', video: 'Video', audio: 'Audio message' };
function handlePoll(req, res, url) {
  const pcid = String(url.searchParams.get('cid') || '').slice(0, 60);
  const ptok = String(url.searchParams.get('token') || '').slice(0, 80);
  const pu = users.get(pcid);
  if (!pu || !ptok || !Array.isArray(pu.tokens) || !pu.tokens.includes(sha(ptok))) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    return res.end('{"ok":false}');
  }
  const now = Date.now();
  pushSeen.set(pcid, now);
  const sinceRaw = parseInt(url.searchParams.get('since'), 10);
  const since = Number.isFinite(sinceRaw) ? sinceRaw : -1;
  const items = [];
  if (since >= 0) {
    convs.forEach(c => {
      if (!visibleTo(c, pcid)) return;
      for (let i = c.msgs.length - 1; i >= 0; i--) {
        const m = c.msgs[i];
        if (m.id <= since) break;
        if (m.cid === pcid || m.deleted || now - m.time > 10 * 60 * 1000) continue;
        if (blockedPair(pcid, m.cid)) continue;
        let text;
        if (m.call) {
          if (m.call.status === 'missed' || m.call.status === 'busy') text = m.call.video ? 'Missed video call' : 'Missed voice call';
          else continue;
        } else if (m.file) text = KIND_TXT[m.file.kind] || 'File';
        else text = String(m.text || '').slice(0, 120);
        items.push({ id: m.id, from: m.name, group: c.type === 'group' ? (c.name || 'Group') : '', text });
      }
    });
    items.sort((a, b) => a.id - b.id);
  }
  const inv = pendingInv.get(pcid);
  const invite = (inv && now - inv.time < 45000) ? { from: inv.name, video: !!inv.video } : null;
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ ok: true, now: nextId - 1, items: items.slice(-10), invite }));
}

function handleUpload(req, res) {
  const cid = String(req.headers['x-cid'] || '').slice(0, 60);
  const tok = String(req.headers['x-token'] || '').slice(0, 80);
  let joined = false;
  wss.clients.forEach(c => { if (c.readyState === 1 && c.userName && c.cid === cid && tok && c.token === tok) joined = true; });
  if (!cid || !joined) { res.writeHead(403, { Connection: 'close' }); return res.end('{"error":"not-joined"}'); }

  const len = parseInt(req.headers['content-length'] || '0', 10);
  if (!len) { res.writeHead(411, { Connection: 'close' }); return res.end('{"error":"length"}'); }
  const avatarUp = String(req.headers['x-purpose'] || '') === 'avatar';
  if (len > (avatarUp ? 1500000 : MAX_FILE)) { res.writeHead(413, { Connection: 'close' }); return res.end('{"error":"too-big"}'); }
  if (avatarUp && !/^image\/(jpeg|png|webp)$/.test(String(req.headers['x-file-type'] || '').toLowerCase())) { res.writeHead(415, { Connection: 'close' }); return res.end('{"error":"type"}'); }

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
    if (avatarUp) {
      const au = users.get(cid);
      if (!au) { fs.unlink(fp, () => {}); return sendJson(res, 403, { error: 'user' }); }
      meta.used = true; meta.avatar = true;
      files.set(id, meta);
      if (au.avatar && au.avatar !== id) removeFile(au.avatar);
      au.avatar = id;
      pushUsers();
      return sendJson(res, 200, { id, avatar: true });
    }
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
  ensureLocal(id).then(() => fs.stat(fp, (err, st) => {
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
  }));
}

const server = http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { res.writeHead(400); return res.end(); }
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({
      ok: true, saving: persist.on ? 'on' : (persist.configured ? 'configured-but-off' : 'off'),
      lastSave: persist.lastSave, error: persist.error, users: users.size
    }));
  }
  if (req.method === 'POST' && url.pathname === '/upload') return handleUpload(req, res);
  if (req.method === 'GET' && url.pathname === '/poll') return handlePoll(req, res, url);
  if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname.startsWith('/f/')) {
    return serveFile(req, res, url.pathname.slice(3), url.searchParams.get('dl') === '1');
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(PAGE);
});

const wss = new WebSocketServer({ server, maxPayload: 64 * 1024 });

/* ---------- users, conversations ---------- */

/* ================= saving to Supabase (optional) ================= */
const SUPA_KEY = String(process.env.SUPABASE_KEY || '').trim();
let SUPA_URL = '';
try { if (process.env.SUPABASE_URL) SUPA_URL = new URL(String(process.env.SUPABASE_URL).trim()).origin; } catch {}
const BUCKET = String(process.env.SUPABASE_BUCKET || 'imopro').trim();
const persist = { on: false, configured: !!(SUPA_URL && SUPA_KEY), lastSave: 0, error: '', loaded: false };

async function supa(method, p, opts) {
  opts = opts || {};
  const headers = Object.assign({ apikey: SUPA_KEY }, opts.headers || {});
  if (!SUPA_KEY.startsWith('sb_')) headers.Authorization = 'Bearer ' + SUPA_KEY;
  return fetch(SUPA_URL + '/storage/v1' + p, {
    method, headers, body: opts.body, signal: AbortSignal.timeout(opts.timeout || 30000)
  });
}
async function putObject(name, buf, type) {
  const r = await supa('POST', '/object/' + BUCKET + '/' + name, {
    headers: { 'Content-Type': type, 'x-upsert': 'true' }, body: buf, timeout: 120000
  });
  if (!r.ok) throw new Error('upload ' + r.status + ' ' + (await r.text()).slice(0, 120));
}
async function getObject(name) {
  let r = await supa('GET', '/object/authenticated/' + BUCKET + '/' + name, { timeout: 120000 });
  if (r.status === 400 || r.status === 404) {
    const r2 = await supa('GET', '/object/' + BUCKET + '/' + name, { timeout: 120000 });
    if (r2.ok) r = r2;
  }
  if (r.status === 404 || r.status === 400) return null;
  if (!r.ok) throw new Error('download ' + r.status);
  return Buffer.from(await r.arrayBuffer());
}
async function delObjects(names) {
  if (!names.length) return;
  await supa('DELETE', '/object/' + BUCKET, {
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: names })
  });
}
async function listObjects(prefix, limit) {
  const r = await supa('POST', '/object/list/' + BUCKET, {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, limit, offset: 0, sortBy: { column: 'name', order: 'desc' } })
  });
  if (!r.ok) throw new Error('list ' + r.status + ' ' + (await r.text()).slice(0, 120));
  return r.json();
}
async function ensureBucket() {
  const r = await supa('POST', '/bucket', {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false, file_size_limit: 52428800 })
  });
  if (r.ok) return;
  const t = await r.text();
  if (r.status === 409 || /already exists|Duplicate/i.test(t)) return;
  throw new Error('bucket ' + r.status + ' ' + t.slice(0, 160));
}

function snapshot() {
  const rd = {};
  reads.forEach((m, c) => { rd[c] = Object.fromEntries(m); });
  const fl = [];
  files.forEach(f => { if (f.used) fl.push(f); });
  return JSON.stringify({
    v: 1, boot: BOOT, nextId, users: [...users.values()],
    convs: [...convs.values()].map(c => ({ id: c.id, type: c.type, members: c.members, cap: c.cap, msgs: c.msgs, name: c.name, creator: c.creator, created: c.created })),
    reads: rd, files: fl
  });
}

function restore(st) {
  if (st.boot) BOOT = String(st.boot);
  users.clear(); names.clear(); phones.clear();
  (st.users || []).forEach(u => { users.set(u.cid, u); if (!u.byPhone) names.set(String(u.name).toLowerCase(), u.cid); if (u.phone) phones.set(u.phone, u.cid); });
  (st.convs || []).forEach(c => {
    convs.set(c.id, { id: c.id, type: c.type, members: c.members, msgs: c.msgs || [], cap: c.cap || 300, name: c.name, creator: c.creator, created: c.created || 0 });
  });
  reads.clear();
  Object.keys(st.reads || {}).forEach(c => { reads.set(c, new Map(Object.entries(st.reads[c]).map(([k, v]) => [k, v]))); });
  files.clear();
  (st.files || []).forEach(f => files.set(f.id, f));
  let mx = 0;
  convs.forEach(c => c.msgs.forEach(m => { if (m.id > mx) mx = m.id; }));
  nextId = Math.max(parseInt(st.nextId, 10) || 1, mx + 1);
}

async function loadState() {
  await ensureBucket();
  const list = await listObjects('state', 5);
  const newest = (Array.isArray(list) ? list : []).map(x => x.name).filter(n => /^\d+\.json$/.test(n)).sort().pop();
  if (!newest) return false;
  const buf = await getObject('state/' + newest);
  if (!buf) throw new Error('state file missing');
  restore(JSON.parse(buf.toString('utf8')));
  return true;
}

let lastSnap = '', saving = false, saveCount = 0, syncing = false;
async function saveTick() {
  if (!persist.on || saving) return;
  saving = true;
  try {
    const snap = snapshot();
    if (snap !== lastSnap) {
      const name = 'state/' + String(Date.now()).padStart(15, '0') + '.json';
      await putObject(name, Buffer.from(snap), 'application/json');
      lastSnap = snap;
      persist.lastSave = Date.now();
      persist.error = '';
      if (++saveCount % 12 === 1) {
        const list = await listObjects('state', 50);
        const old = list.map(x => x.name).filter(n => /^\d+\.json$/.test(n)).sort().slice(0, -3).map(n => 'state/' + n);
        await delObjects(old);
      }
    }
  } catch (e) {
    persist.error = 'save: ' + String(e.message || e).slice(0, 160);
  }
  saving = false;
}

async function syncFilesTick() {
  if (!persist.on || syncing) return;
  syncing = true;
  try {
    for (const f of files.values()) {
      if (!f.used || f.remote) continue;
      const fp = path.join(UPLOAD_DIR, f.id);
      let buf;
      try { buf = fs.readFileSync(fp); } catch { continue; }
      await putObject('files/' + f.id, buf, 'application/octet-stream');
      f.remote = true;
      break;
    }
  } catch (e) {
    persist.error = 'files: ' + String(e.message || e).slice(0, 160);
  }
  syncing = false;
}

const downloading = new Map();
function ensureLocal(id) {
  const fp = path.join(UPLOAD_DIR, id);
  if (fs.existsSync(fp)) return Promise.resolve(true);
  const m = files.get(id);
  if (!persist.on || !m || !m.remote) return Promise.resolve(false);
  if (downloading.has(id)) return downloading.get(id);
  const p = (async () => {
    try {
      const buf = await getObject('files/' + id);
      if (!buf) return false;
      fs.writeFileSync(fp, buf);
      return true;
    } catch { return false; } finally { downloading.delete(id); }
  })();
  downloading.set(id, p);
  return p;
}

async function startPersistence() {
  if (!persist.configured) { console.log('Saving is OFF (set SUPABASE_URL and SUPABASE_KEY to keep chats after restarts)'); return; }
  for (let i = 0; i < 3; i++) {
    try {
      const had = await loadState();
      persist.on = true;
      persist.loaded = had;
      persist.error = '';
      lastSnap = had ? snapshot() : '';
      console.log(had ? 'Saved chats loaded: ' + users.size + ' users' : 'Saving is ON (fresh start)');
      setInterval(() => { saveTick(); syncFilesTick(); }, 4000);
      return;
    } catch (e) {
      persist.error = 'load: ' + String(e.message || e).slice(0, 160);
      console.log('Could not load saved chats (' + persist.error + ')' + (i < 2 ? ', retrying' : ''));
      await new Promise(r => setTimeout(r, 2500));
    }
  }
  console.log('Saving stays OFF so that nothing saved is overwritten. Fix the settings and restart.');
}

async function flushAndExit() {
  try { if (persist.on) { await Promise.race([saveTick(), new Promise(r => setTimeout(r, 8000))]); } } catch {}
  process.exit(0);
}
process.on('SIGTERM', flushAndExit);
process.on('SIGINT', flushAndExit);

const GROUP = 'all';
const users = new Map();   // cid -> { cid, name, seen }
const names = new Map();   // lower-case name -> cid
const phones = new Map();  // phone digits -> cid
const convs = new Map();   // conversation id -> { id, type, members, msgs, cap }
const reads = new Map();   // cid -> Map(conversation id -> last read message id)
let nextId = 1;
let BOOT = crypto.randomBytes(6).toString('hex');

convs.set(GROUP, { id: GROUP, type: 'group', members: null, msgs: [], cap: 100 });

function dmId(a, b) { return 'd:' + (a < b ? a + ':' + b : b + ':' + a); }
function getDm(a, b) {
  const id = dmId(a, b);
  let c = convs.get(id);
  if (!c) {
    c = { id, type: 'dm', members: [a, b], msgs: [], cap: 300 };
    convs.set(id, c);
  }
  return c;
}
function membersOf(conv) { return Array.isArray(conv.members) ? conv.members : []; }
function visibleTo(conv, cid) { return Array.isArray(conv.members) && conv.members.includes(cid); }
function isContact(a, b) { const u = users.get(a); return !!(u && Array.isArray(u.contacts) && u.contacts.includes(b)); }
function canDm(a, b) {
  if (a === b || !users.has(a) || !users.has(b)) return false;
  if (isContact(a, b) && isContact(b, a)) return true;
  const c = convs.get(dmId(a, b));
  return !!(c && c.msgs.length);
}
function resolveConv(ws, d) {
  if (d.conv && !d.peer) {
    const c = convs.get(String(d.conv));
    if (c && c.type === 'group' && visibleTo(c, ws.cid)) return { conv: c, peer: null };
    return null;
  }
  if (d.peer) {
    const pu = users.get(String(d.peer));
    if (!pu || pu.cid === ws.cid || !canDm(ws.cid, pu.cid)) return null;
    return { conv: getDm(ws.cid, pu.cid), peer: { cid: pu.cid, name: pu.name } };
  }
  return null;
}
function cleanText(x, max) { return String(x || '').replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
function normPhone(x) {
  const p = String(x || '').replace(/\D/g, '');
  if (p.length < 8 || p.length > 15 || p[0] === '0') return '';
  return p;
}

function socketsOf(cid) {
  const out = [];
  wss.clients.forEach(c => {
    if (c.readyState === 1 && c.userName && (cid === undefined || c.cid === cid)) out.push(c);
  });
  return out;
}
function onlineSet() {
  const s = new Set();
  socketsOf().forEach(c => s.add(c.cid));
  return s;
}
function send(ws, obj) { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); }
function sendTo(cid, obj) {
  const s = JSON.stringify(obj);
  socketsOf(cid).forEach(w => w.send(s));
}
function sendAll(obj) {
  const s = JSON.stringify(obj);
  socketsOf().forEach(w => w.send(s));
}

function lastReadOf(cid, convId) {
  const m = reads.get(cid);
  return (m && m.get(convId)) || 0;
}
function unreadOf(cid, conv) {
  const p = lastReadOf(cid, conv.id);
  let n = 0;
  for (const m of conv.msgs) if (m.id > p && m.cid !== cid) n++;
  return n;
}
function compact(m) {
  if (!m) return null;
  return {
    cid: m.cid, name: m.name, time: m.time,
    text: m.text ? m.text.slice(0, 80) : '',
    kind: m.file ? m.file.kind : '',
    fname: m.file ? m.file.name : '',
    deleted: !!m.deleted,
    call: m.call ? { video: !!m.call.video, status: m.call.status } : null
  };
}

function summary(cid) {
  const list = [];
  for (const conv of convs.values()) {
    if (!visibleTo(conv, cid)) continue;
    if (conv.type === 'dm' && conv.msgs.length === 0) continue;
    const last = conv.msgs[conv.msgs.length - 1];
    const item = { id: conv.id, type: conv.type, last: compact(last), unread: unreadOf(cid, conv), time: last ? last.time : (conv.created || 0) };
    if (conv.type === 'group') { item.name = conv.name || 'Group'; item.count = conv.members.length; }
    if (conv.type === 'dm') {
      const peer = conv.members.find(x => x !== cid);
      const u = users.get(peer);
      item.peer = { cid: peer, name: u ? u.name : '?' };
    }
    list.push(item);
  }
  list.sort((a, b) => b.time - a.time);
  return list;
}
function pushSummary(cid) { sendTo(cid, { type: 'convs', list: summary(cid) }); }

function usersFor(cid, on) {
  const me = users.get(cid);
  if (!me) return [];
  const vis = new Set([cid]);
  const mine = Array.isArray(me.contacts) ? me.contacts : [];
  mine.forEach(x => vis.add(x));
  convs.forEach(c => {
    if (!visibleTo(c, cid)) return;
    if (c.type === 'dm' && !c.msgs.length) return;
    c.members.forEach(x => vis.add(x));
  });
  const out = [];
  vis.forEach(x => {
    const u = users.get(x);
    if (!u) return;
    const it = { cid: u.cid, name: u.name, online: on.has(u.cid), seen: u.seen, avatar: u.avatar || null, about: u.about || '', contact: mine.includes(x) };
    if (x === cid) it.phone = u.phone || '';
    out.push(it);
  });
  return out;
}
function pushUsers() {
  const on = onlineSet();
  socketsOf().forEach(w => send(w, { type: 'users', list: usersFor(w.cid, on) }));
}

const RANK = { sent: 0, delivered: 1, read: 2 };
function notifyStatus(conv, msgs, status) {
  const bySender = new Map();
  msgs.forEach(m => {
    if (!bySender.has(m.cid)) bySender.set(m.cid, []);
    bySender.get(m.cid).push(m.id);
  });
  bySender.forEach((ids, sender) => sendTo(sender, { type: 'status', conv: conv.id, ids, status }));
}

function markDelivered(cid) {
  for (const conv of convs.values()) {
    if (!visibleTo(conv, cid)) continue;
    const upd = [];
    for (const m of conv.msgs) {
      if (m.cid !== cid && RANK[m.status] < RANK.delivered) { m.status = 'delivered'; upd.push(m); }
    }
    if (upd.length) notifyStatus(conv, upd, 'delivered');
  }
}

function markRead(cid, conv) {
  const last = conv.msgs[conv.msgs.length - 1];
  if (!last) return;
  let rm = reads.get(cid);
  if (!rm) { rm = new Map(); reads.set(cid, rm); }
  const before = rm.get(conv.id) || 0;
  rm.set(conv.id, last.id);
  const upd = [];
  for (const m of conv.msgs) {
    if (m.cid !== cid && m.status !== 'read') { m.status = 'read'; upd.push(m); }
  }
  if (upd.length) notifyStatus(conv, upd, 'read');
  if (before !== last.id || upd.length) pushSummary(cid);
}

function iceServers() {
  // easiest: paste the "ICE Servers Array" from your TURN provider into the ICE_JSON environment variable
  if (process.env.ICE_JSON) {
    try {
      const arr = JSON.parse(process.env.ICE_JSON);
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (e) { console.log('ICE_JSON is not valid JSON'); }
  }
  const list = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
  if (!process.env.TURN_URL) {
    // free public relay (Open Relay, time-limited credentials) so calls work across different networks
    const user = String(Math.floor(Date.now() / 1000) + 6 * 3600);
    const cred = crypto.createHmac('sha1', 'openrelayprojectsecret').update(user).digest('base64');
    const h = 'staticauth.openrelay.metered.ca';
    list.push({
      urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turns:openrelay.metered.ca:443?transport=tcp'],
      username: 'openrelayproject', credential: 'openrelayproject'
    });
    list.push({
      urls: ['turn:' + h + ':80', 'turn:' + h + ':80?transport=tcp', 'turn:' + h + ':443', 'turns:' + h + ':443?transport=tcp'],
      username: user, credential: cred
    });
  }
  if (process.env.TURN_URL) {
    list.push({
      urls: process.env.TURN_URL.split(',').map(x => x.trim()).filter(Boolean),
      username: process.env.TURN_USER || '',
      credential: process.env.TURN_PASS || ''
    });
  }
  return list;
}

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
const CALL_OPS = ['invite', 'ringing', 'accept', 'reject', 'end', 'busy', 'offer', 'answer', 'ice'];

function allowRate(ws) {
  const now = Date.now();
  ws.hits = (ws.hits || []).filter(t => now - t < 10000);
  if (ws.hits.length >= 20) return false;
  ws.hits.push(now);
  return true;
}

function httpJson(url, bodyObj, timeoutMs) {
  return new Promise((res, rej) => {
    let u;
    try { u = new URL(url); } catch (e) { return rej(e); }
    const lib = u.protocol === 'http:' ? http : https;
    const body = JSON.stringify(bodyObj || {});
    const rq = lib.request({ hostname: u.hostname, port: u.port || (u.protocol === 'http:' ? 80 : 443), path: u.pathname + u.search, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } }, r => {
      let t = ''; r.on('data', c => t += c);
      r.on('end', () => { let j = {}; try { j = JSON.parse(t); } catch {} res({ status: r.statusCode, json: j }); });
    });
    rq.on('error', rej);
    rq.setTimeout(timeoutMs || 12000, () => rq.destroy(new Error('timeout')));
    rq.write(body); rq.end();
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
// ---- Telegram bot verification (free) ----
const TG_TOKEN = process.env.TG_BOT_TOKEN || '';
const TG_BASE = process.env.TG_API_BASE || 'https://api.telegram.org';
let tgBot = '';
const tgs = new Map(); // session id -> { phone, exp, ok, used, chat, ws }
function tgApi(method, params, to) { return httpJson(TG_BASE + '/bot' + TG_TOKEN + '/' + method, params, to || 15000); }
function tgSay(chat, text, markup) { return tgApi('sendMessage', { chat_id: chat, text, reply_markup: markup }).catch(() => {}); }
async function tgHandle(u) {
  const m = u.message;
  if (!m || !m.from || !m.chat || m.chat.type !== 'private') return;
  const now = Date.now();
  if (m.contact) {
    let hit = null;
    tgs.forEach(s => { if (s.chat === m.chat.id && !s.used && now < s.exp && (!hit || (hit.ok && !s.ok))) hit = s; });
    if (!hit) return tgSay(m.chat.id, 'Open IMO Pro and tap "Verify with Telegram" first.', { remove_keyboard: true });
    if (m.contact.user_id !== m.from.id) {
      return tgSay(m.chat.id, 'This contact is not your own Telegram account. Send /start again and tap the "Share my number" button (do not pick a contact from the attach menu).', { remove_keyboard: true });
    }
    if (normPhone(m.contact.phone_number) !== hit.phone) {
      const tail = x => '...' + String(x || '').replace(/\D/g, '').slice(-3);
      return tgSay(m.chat.id, 'Your Telegram number (ending ' + tail(m.contact.phone_number) + ') is different from the number entered in IMO Pro (ending ' + tail(hit.phone) + '). Go back to IMO Pro, enter the same number that your Telegram uses, and try again.', { remove_keyboard: true });
    }
    const wasOk = hit.ok;
    hit.ok = true;
    if (hit.ws && hit.ws.readyState === 1) send(hit.ws, { type: 'tgok', id: hit.id });
    return tgSay(m.chat.id, 'Verified! Now go back to IMO Pro.', { remove_keyboard: true });
  }
  const text = String(m.text || '');
  if (text.startsWith('/start')) {
    const id = text.split(/\s+/)[1] || '';
    const sess = tgs.get(id);
    if (!sess || now > sess.exp) return tgSay(m.chat.id, 'This link has expired. Go back to IMO Pro and tap "Verify with Telegram" again.');
    sess.chat = m.chat.id;
    return tgSay(m.chat.id, 'To verify +' + sess.phone + ' tap the button below and share your number.', { keyboard: [[{ text: 'Share my number', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true });
  }
  return tgSay(m.chat.id, 'Open IMO Pro and tap "Verify with Telegram".');
}
async function tgLoop() {
  let offset = 0;
  for (;;) {
    try {
      const r = await tgApi('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] }, 40000);
      if (r.json && r.json.ok) {
        for (const u of r.json.result) { offset = u.update_id + 1; try { await tgHandle(u); } catch (e) { console.log('tg handle', e && e.message); } }
      } else await sleep(6000);
    } catch (e) { await sleep(6000); }
  }
}
async function tgInit() {
  if (!TG_TOKEN) return;
  try {
    const r = await tgApi('getMe', {});
    if (r.json && r.json.ok) { tgBot = r.json.result.username; console.log('Telegram login is ON (@' + tgBot + ')'); tgLoop(); }
    else console.log('Telegram token was rejected: Telegram login is OFF');
  } catch (e) { console.log('Telegram start error', e && e.message); }
}
function checkTg(phone, id) {
  const sess = tgs.get(id);
  if (!sess || !sess.ok || sess.used || sess.phone !== phone || Date.now() > sess.exp) return false;
  sess.used = true;
  return true;
}
// ---- Firebase phone SMS (client sends an ID token, server asks Google who it is) ----
const FB_KEY = process.env.FIREBASE_API_KEY || '';
const FB_PROJECT = process.env.FIREBASE_PROJECT_ID || '';
const FB_DOMAIN = process.env.FIREBASE_AUTH_DOMAIN || (FB_PROJECT ? FB_PROJECT + '.firebaseapp.com' : '');
const FB_LOOKUP = process.env.FB_LOOKUP_URL || 'https://identitytoolkit.googleapis.com/v1/accounts:lookup';
async function checkFb(phone, tok) {
  if (!FB_KEY) return false;
  const r = await httpJson(FB_LOOKUP + '?key=' + encodeURIComponent(FB_KEY), { idToken: tok.slice(0, 4000) }, 12000);
  const u = r.json && r.json.users && r.json.users[0];
  return !!(u && u.phoneNumber && normPhone(u.phoneNumber) === phone);
}
function checkProof(phone, d) {
  if (typeof d.tg === 'string' && d.tg) return Promise.resolve(checkTg(phone, d.tg));
  if (typeof d.fb === 'string' && d.fb) return checkFb(phone, d.fb);
  return checkOtp(phone, String(d.code || '').trim());
}
function methodsInfo() {
  return { type: 'methods', tg: !!tgBot, bot: tgBot, fb: (FB_KEY && FB_PROJECT) ? { apiKey: FB_KEY, authDomain: FB_DOMAIN, projectId: FB_PROJECT } : null, sms: SMS_MODE !== 'none' };
}
function handleTgStart(ws, d) {
  ws.tgN = (ws.tgN || 0) + 1;
  if (ws.tgN > 8) return send(ws, { type: 'otperr', reason: 'limit' });
  const phone = normPhone(d.phone);
  if (!phone) return send(ws, { type: 'otperr', reason: 'phone' });
  if (!tgBot) return send(ws, { type: 'otperr', reason: 'nosms' });
  const now = Date.now();
  if (tgs.size > 3000) tgs.forEach((v, k) => { if (now > v.exp) tgs.delete(k); });
  if (tgs.size > 5000) return send(ws, { type: 'otperr', reason: 'limit' });
  const id = crypto.randomBytes(8).toString('hex');
  tgs.set(id, { id, phone, exp: now + 15 * 60 * 1000, ok: false, used: false, chat: null, ws });
  send(ws, { type: 'tgready', id, bot: tgBot, link: 'https://t.me/' + tgBot + '?start=' + id, isnew: !phones.has(phone) });
}
const otps = new Map(); // phone -> { code, exp, tries, last, hour: [] }
const SMS_MODE = (process.env.TWILIO_SID && process.env.TWILIO_TOKEN && process.env.TWILIO_VERIFY_SID) ? 'twilio' : (process.env.OTP_DEMO === '1' ? 'demo' : 'none');
function twilioReq(p, params) {
  return new Promise((res, rej) => {
    const body = new URLSearchParams(params).toString();
    const rq = https.request({ hostname: 'verify.twilio.com', path: '/v2/Services/' + process.env.TWILIO_VERIFY_SID + p, method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body), Authorization: 'Basic ' + Buffer.from(process.env.TWILIO_SID + ':' + process.env.TWILIO_TOKEN).toString('base64') } }, r => {
      let t = ''; r.on('data', c => t += c);
      r.on('end', () => { let j = {}; try { j = JSON.parse(t); } catch {} res({ status: r.statusCode, json: j }); });
    });
    rq.on('error', rej);
    rq.setTimeout(12000, () => rq.destroy(new Error('timeout')));
    rq.write(body); rq.end();
  });
}
async function sendOtp(phone) {
  if (SMS_MODE === 'twilio') {
    const r = await twilioReq('/Verifications', { To: '+' + phone, Channel: 'sms' });
    if (r.status >= 200 && r.status < 300) return { ok: true };
    console.log('Twilio send failed', r.status, r.json && r.json.code, r.json && r.json.message);
    return { ok: false, reason: 'smsfail' };
  }
  const code = String(crypto.randomInt(100000, 1000000));
  otps.set(phone, { code, exp: Date.now() + 10 * 60 * 1000, tries: 0 });
  if (SMS_MODE === 'demo') { console.log('DEMO OTP for ' + phone + ' = ' + code); return { ok: true, demo: code }; }
  return { ok: false, reason: 'nosms' };
}
async function checkOtp(phone, code) {
  if (!/^[0-9]{4,8}$/.test(code)) return false;
  if (SMS_MODE === 'twilio') {
    const r = await twilioReq('/VerificationCheck', { To: '+' + phone, Code: code });
    return !!(r.json && r.json.status === 'approved');
  }
  const o = otps.get(phone);
  if (!o || Date.now() > o.exp) return false;
  o.tries++;
  if (o.tries > 5) { otps.delete(phone); return false; }
  if (!sameHex(sha(code), sha(o.code))) return false;
  otps.delete(phone);
  return true;
}
const otpHist = new Map(); // phone -> [timestamps]
async function handleSendOtp(ws, d) {
  ws.otpN = (ws.otpN || 0) + 1;
  if (ws.otpN > 8) return send(ws, { type: 'otperr', reason: 'limit' });
  const phone = normPhone(d.phone);
  if (!phone) return send(ws, { type: 'otperr', reason: 'phone' });
  if (SMS_MODE === 'none') return send(ws, { type: 'otperr', reason: 'nosms' });
  const now = Date.now();
  const h = (otpHist.get(phone) || []).filter(t => now - t < 3600000);
  if (h.length && now - h[h.length - 1] < 30000) return send(ws, { type: 'otperr', reason: 'wait' });
  if (h.length >= 5) return send(ws, { type: 'otperr', reason: 'limit' });
  h.push(now); otpHist.set(phone, h);
  let r;
  try { r = await sendOtp(phone); } catch (e) { console.log('sendOtp error', e && e.message); r = { ok: false, reason: 'smsfail' }; }
  if (!r.ok) return send(ws, { type: 'otperr', reason: r.reason });
  send(ws, { type: 'otpsent', isnew: !phones.has(phone), demo: r.demo });
}
const failBy = new Map(); // lower-case name -> { n, until }
function hashPw(pw, salt) { return crypto.scryptSync(pw, salt, 32).toString('hex'); }
function sha(t) { return crypto.createHash('sha256').update(t).digest('hex'); }
function sameHex(a, b) {
  const x = Buffer.from(String(a), 'hex'), y = Buffer.from(String(b), 'hex');
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}

function sendBlocks(cid) { const u = users.get(cid); const out = JSON.stringify({ type: 'blocks', list: (u && u.blocked) || [] }); socketsOf(cid).forEach(w => w.send(out)); }
function blockedPair(a, b) {
  const ua = users.get(a), ub = users.get(b);
  if (ua && Array.isArray(ua.blocked) && ua.blocked.includes(b)) return 'youblocked';
  if (ub && Array.isArray(ub.blocked) && ub.blocked.includes(a)) return 'blockedby';
  return '';
}
function enter(ws, u, tok, issued) {
  ws.userName = u.name;
  ws.cid = u.cid;
  ws.token = tok;
  send(ws, { type: 'joined', me: { cid: u.cid, name: u.name, phone: u.phone || '' }, token: issued || undefined, ice: iceServers(), boot: BOOT });
  markDelivered(u.cid);
  sendBlocks(u.cid);
  pushUsers();
  pushSummary(u.cid);
  socketsOf().forEach(w => { if (w.cid !== u.cid) pushSummary(w.cid); });
  const pv = pendingInv.get(u.cid);
  if (pv) {
    pendingInv.delete(u.cid);
    if (Date.now() - pv.time < 45000) send(ws, { type: 'call', op: 'invite', from: pv.from, name: pv.name, callId: pv.callId, video: pv.video, data: null });
  }
}

function handleJoin(ws, d) {
  ws.joinTries = (ws.joinTries || 0) + 1;
  if (ws.joinTries > 12) { try { ws.close(); } catch {} return; }
  const cidIn = String(d.cid || '').toLowerCase();
  if (typeof d.token === 'string' && d.token) {
    const u = users.get(cidIn);
    const t = d.token.slice(0, 80);
    if (!u || !Array.isArray(u.tokens) || !u.tokens.includes(sha(t))) return send(ws, { type: 'join_error', reason: 'session' });
    return enter(ws, u, t, null);
  }
  if (d.phone) {
    const phone = normPhone(d.phone);
    if (!phone) return send(ws, { type: 'join_error', reason: 'phone' });
    const pkey = 'p' + phone;
    const pnow = Date.now();
    const pf = failBy.get(pkey);
    if (pf && pnow < pf.until && pf.n >= 8) return send(ws, { type: 'join_error', reason: 'locked' });
    const pex = phones.get(phone);
    let nm = '';
    if (!pex) {
      nm = cleanText(d.name, 20);
      if (nm.length < 2) return send(ws, { type: 'join_error', reason: 'needname' });
      if (users.size >= 500) return send(ws, { type: 'join_error', reason: 'full' });
    }
    checkProof(phone, d).then(okc => {
      if (ws.readyState !== 1) return;
      if (!okc) {
        const nf = (pf && pnow < pf.until) ? pf : { n: 0, until: pnow + 10 * 60 * 1000 };
        nf.n++; failBy.set(pkey, nf);
        return send(ws, { type: 'join_error', reason: 'badcode' });
      }
      failBy.delete(pkey);
      let pu;
      if (pex) pu = users.get(pex);
      if (!pu) {
        if (phones.has(phone)) pu = users.get(phones.get(phone));
        else {
          let ncid = cidIn;
          if (!/^[a-z0-9]{6,60}$/.test(ncid) || users.has(ncid)) ncid = crypto.randomBytes(10).toString('hex');
          pu = { cid: ncid, name: nm, phone, byPhone: true, seen: Date.now(), tokens: [], contacts: [] };
          users.set(ncid, pu);
          phones.set(phone, ncid);
        }
      }
      if (!pu) return send(ws, { type: 'join_error', reason: 'failed' });
      const pt = crypto.randomBytes(24).toString('hex');
      if (!Array.isArray(pu.tokens)) pu.tokens = [];
      pu.tokens.push(sha(pt));
      while (pu.tokens.length > 6) pu.tokens.shift();
      enter(ws, pu, pt, pt);
    }).catch(() => send(ws, { type: 'join_error', reason: 'failed' }));
    return;
  }
  const name = String(d.name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
  if (name.length < 2) return send(ws, { type: 'join_error', reason: 'short' });
  const password = typeof d.password === 'string' ? d.password : '';
  if (password.length < 4 || password.length > 64) return send(ws, { type: 'join_error', reason: 'password' });
  const key = name.toLowerCase();
  const now = Date.now();
  const f = failBy.get(key);
  if (f && now < f.until && f.n >= 6) return send(ws, { type: 'join_error', reason: 'locked' });
  const existing = names.get(key);
  let u;
  if (existing) {
    u = users.get(existing);
    if (!u || !u.hash || !sameHex(hashPw(password, u.salt), u.hash)) {
      const nf = (f && now < f.until) ? f : { n: 0, until: now + 10 * 60 * 1000 };
      nf.n++;
      failBy.set(key, nf);
      return send(ws, { type: 'join_error', reason: 'badpass' });
    }
    failBy.delete(key);
  } else {
    if (users.size >= 500) return send(ws, { type: 'join_error', reason: 'full' });
    let cid = cidIn;
    if (!/^[a-z0-9]{6,60}$/.test(cid) || users.has(cid)) cid = crypto.randomBytes(10).toString('hex');
    const salt = crypto.randomBytes(16).toString('hex');
    u = { cid, name, seen: now, salt, hash: hashPw(password, salt), tokens: [] };
    users.set(cid, u);
    names.set(key, cid);
  }
  const t = crypto.randomBytes(24).toString('hex');
  if (!Array.isArray(u.tokens)) u.tokens = [];
  u.tokens.push(sha(t));
  while (u.tokens.length > 6) u.tokens.shift();
  enter(ws, u, t, t);
}

wss.on('connection', ws => {
  ws.on('message', raw => {
    let d;
    try { d = JSON.parse(raw); } catch { return; }
    if (!d || typeof d !== 'object') return;
    if (d.type === 'join') return handleJoin(ws, d);
    if (d.type === 'sendotp') return void handleSendOtp(ws, d);
    if (d.type === 'methods') { ws.mN = (ws.mN || 0) + 1; if (ws.mN <= 10) send(ws, methodsInfo()); return; }
    if (d.type === 'tgstart') return handleTgStart(ws, d);
    if (d.type === 'tgcheck') { const sess = tgs.get(String(d.id || '')); if (sess) { sess.ws = ws; if (sess.ok) send(ws, { type: 'tgok', id: sess.id }); } return; }
    if (!ws.userName) return;

    if (d.type === 'logout') {
      const u = users.get(ws.cid);
      if (u && Array.isArray(u.tokens) && ws.token) u.tokens = u.tokens.filter(h => h !== sha(ws.token));
      ws.userName = null; ws.token = null;
      try { ws.close(); } catch {}
      return;
    }

    if (d.type === 'open') {
      const rc = resolveConv(ws, d);
      if (!rc) return send(ws, { type: 'denied', reason: 'nocontact' });
      const conv = rc.conv;
      send(ws, { type: 'history', conv: conv.id, kind: conv.type, peer: rc.peer, name: conv.name || '', members: conv.type === 'group' ? conv.members : undefined, list: conv.msgs.slice(-150) });
      return;
    }

    if (d.type === 'setname') {
      if (!allowRate(ws)) return;
      const su = users.get(ws.cid);
      const nm = cleanText(d.name, 20);
      if (!su || nm.length < 2) return send(ws, { type: 'nameres', ok: false, reason: 'short' });
      if (!su.byPhone) {
        const key = nm.toLowerCase();
        const ow = names.get(key);
        if (ow && ow !== ws.cid) return send(ws, { type: 'nameres', ok: false, reason: 'taken' });
        names.delete(String(su.name).toLowerCase());
        names.set(key, ws.cid);
      }
      su.name = nm;
      socketsOf(ws.cid).forEach(w => { w.userName = nm; });
      send(ws, { type: 'nameres', ok: true, name: nm });
      pushUsers();
      socketsOf().forEach(w => pushSummary(w.cid));
      return;
    }

    if (d.type === 'calls') {
      const outl = [];
      convs.forEach(c => {
        if (c.type !== 'dm' || !visibleTo(c, ws.cid)) return;
        const peer = c.members.find(x => x !== ws.cid);
        const pu = users.get(peer);
        c.msgs.forEach(m => {
          if (m.call) outl.push({ peer: { cid: peer, name: pu ? pu.name : '?' }, time: m.time, out: m.cid === ws.cid, video: !!m.call.video, status: m.call.status, dur: m.call.dur || 0 });
        });
      });
      outl.sort((a, b) => b.time - a.time);
      send(ws, { type: 'calls', list: outl.slice(0, 100) });
      return;
    }

    if (d.type === 'addcontact') {
      if (!allowRate(ws)) return;
      ws.addN = (ws.addN || 0) + 1;
      if (ws.addN > 40) return send(ws, { type: 'addres', ok: false, reason: 'limit' });
      const ph = normPhone(d.phone);
      const tid = ph ? phones.get(ph) : null;
      if (!tid || !users.has(tid)) return send(ws, { type: 'addres', ok: false, reason: 'notfound' });
      if (tid === ws.cid) return send(ws, { type: 'addres', ok: false, reason: 'self' });
      if (blockedPair(ws.cid, tid) === 'blockedby') return send(ws, { type: 'addres', ok: false, reason: 'notfound' });
      const a = users.get(ws.cid), b = users.get(tid);
      if (!Array.isArray(a.contacts)) a.contacts = [];
      if (!Array.isArray(b.contacts)) b.contacts = [];
      const already = a.contacts.includes(tid) && b.contacts.includes(ws.cid);
      if (!a.contacts.includes(tid)) a.contacts.push(tid);
      if (!b.contacts.includes(ws.cid)) b.contacts.push(ws.cid);
      send(ws, { type: 'addres', ok: true, cid: tid, name: b.name, already });
      pushUsers();
      return;
    }

    if (d.type === 'setphone') {
      if (!allowRate(ws)) return;
      const su = users.get(ws.cid);
      const ph = normPhone(d.phone);
      if (!su || !ph) return send(ws, { type: 'phoneres', ok: false, reason: 'phone' });
      const owner = phones.get(ph);
      if (owner && owner !== ws.cid) return send(ws, { type: 'phoneres', ok: false, reason: 'taken' });
      if (su.phone && su.phone !== ph) phones.delete(su.phone);
      su.phone = ph;
      phones.set(ph, ws.cid);
      send(ws, { type: 'phoneres', ok: true, phone: ph });
      pushUsers();
      return;
    }

    if (d.type === 'newgroup') {
      if (!allowRate(ws)) return;
      const gname = cleanText(d.name, 30);
      if (!gname) return send(ws, { type: 'newgroup', ok: false, reason: 'name' });
      const want = Array.isArray(d.members) ? d.members.map(String) : [];
      const mem = [...new Set(want)].filter(x => x !== ws.cid && canDm(ws.cid, x)).slice(0, 49);
      if (!mem.length) return send(ws, { type: 'newgroup', ok: false, reason: 'members' });
      let mine = 0;
      convs.forEach(c => { if (c.type === 'group' && c.creator === ws.cid) mine++; });
      if (mine >= 30) return send(ws, { type: 'newgroup', ok: false, reason: 'limit' });
      const gid = 'g' + crypto.randomBytes(6).toString('hex');
      const gc = { id: gid, type: 'group', name: gname, creator: ws.cid, created: Date.now(), members: [ws.cid, ...mem], msgs: [], cap: 300 };
      convs.set(gid, gc);
      pushUsers();
      gc.members.forEach(c => pushSummary(c));
      send(ws, { type: 'newgroup', ok: true, conv: gid });
      return;
    }

    if (d.type === 'leavegroup') {
      const gc = convs.get(String(d.conv));
      if (!gc || gc.type !== 'group' || !visibleTo(gc, ws.cid)) return;
      gc.members = gc.members.filter(x => x !== ws.cid);
      if (!gc.members.length) convs.delete(gc.id);
      pushUsers();
      pushSummary(ws.cid);
      gc.members.forEach(c => pushSummary(c));
      send(ws, { type: 'left', conv: gc.id });
      return;
    }

    if (d.type === 'block') {
      if (!allowRate(ws)) return;
      const bu = users.get(ws.cid), tcid = String(d.cid || '');
      if (!bu || tcid === ws.cid || !users.has(tcid)) return;
      if (!Array.isArray(bu.blocked)) bu.blocked = [];
      const has = bu.blocked.includes(tcid);
      if (d.on && !has) bu.blocked.push(tcid);
      if (!d.on && has) bu.blocked = bu.blocked.filter(x => x !== tcid);
      sendBlocks(ws.cid);
      return;
    }

    if (d.type === 'chpass') {
      const cu = users.get(ws.cid);
      if (!cu) return;
      const lock = ws.pwFail || 0;
      if (lock >= 5) return send(ws, { type: 'chpass', ok: false, reason: 'locked' });
      const np = typeof d.pw === 'string' ? d.pw : '';
      if (np.length < 4 || np.length > 64) return send(ws, { type: 'chpass', ok: false, reason: 'short' });
      if (!cu.hash || typeof d.old !== 'string' || !sameHex(hashPw(d.old, cu.salt), cu.hash)) {
        ws.pwFail = lock + 1;
        return send(ws, { type: 'chpass', ok: false, reason: 'wrong' });
      }
      ws.pwFail = 0;
      cu.salt = crypto.randomBytes(16).toString('hex');
      cu.hash = hashPw(np, cu.salt);
      cu.tokens = ws.token ? [sha(ws.token)] : [];
      send(ws, { type: 'chpass', ok: true });
      return;
    }

    if (d.type === 'profile') {
      if (!allowRate(ws)) return;
      const pu = users.get(ws.cid);
      if (!pu) return;
      if (typeof d.about === 'string') pu.about = d.about.replace(/[\x00-\x1f\x7f]/g, ' ').trim().slice(0, 80);
      if (d.clearAvatar && pu.avatar) { removeFile(pu.avatar); pu.avatar = null; }
      pushUsers();
      return;
    }

    if (d.type === 'myfiles') {
      let only = null;
      if (d.peer) {
        const pu = users.get(String(d.peer));
        if (!pu || pu.cid === ws.cid) return;
        only = dmId(ws.cid, pu.cid);
      }
      const out = [];
      convs.forEach(cv => {
        if (!visibleTo(cv, ws.cid)) return;
        if (only && cv.id !== only) return;
        cv.msgs.forEach(m => {
          if (m.file && !m.deleted && files.has(m.file.id)) out.push({ id: m.id, conv: cv.id, cid: m.cid, name: m.name, time: m.time, file: m.file });
        });
      });
      out.sort((a, b) => b.time - a.time);
      send(ws, { type: 'myfiles', req: parseInt(d.req, 10) || 0, list: out.slice(0, 400) });
      return;
    }

    if (d.type === 'read') {
      const conv = convs.get(String(d.conv));
      if (conv && visibleTo(conv, ws.cid)) markRead(ws.cid, conv);
      return;
    }

    if (d.type === 'typing') {
      const conv = convs.get(String(d.conv));
      if (!conv || !visibleTo(conv, ws.cid)) return;
      const out = JSON.stringify({ type: 'typing', conv: conv.id, cid: ws.cid, name: ws.userName });
      membersOf(conv).forEach(c => { if (c !== ws.cid) socketsOf(c).forEach(w => w.send(out)); });
      return;
    }

    if (d.type === 'call') {
      const op = String(d.op || '');
      const to = String(d.to || '');
      if (!CALL_OPS.includes(op) || to === ws.cid || !users.has(to)) return;
      if (op === 'invite' && !canDm(ws.cid, to)) { send(ws, { type: 'call', op: 'unavailable', from: to, callId: String(d.callId || '').slice(0, 40) }); return; }
      const now = Date.now();
      ws.chits = (ws.chits || []).filter(t => now - t < 10000);
      if (ws.chits.length >= 300) return;
      ws.chits.push(now);
      const callId = String(d.callId || '').slice(0, 40);
      if (op === 'invite' && blockedPair(ws.cid, to)) { send(ws, { type: 'call', op: 'unavailable', from: to, callId }); return; }
      const targets = socketsOf(to);
      if (!targets.length) {
        const seen = pushSeen.get(to) || 0;
        if (op === 'invite' && Date.now() - seen < 40000) {
          pendingInv.set(to, { from: ws.cid, name: ws.userName, callId, video: !!d.video, time: Date.now() });
          send(ws, { type: 'call', op: 'ringing', from: to, callId });
          return;
        }
        if (op === 'end' || op === 'reject') { const pv = pendingInv.get(to); if (pv && pv.from === ws.cid) pendingInv.delete(to); }
        if (op === 'invite') send(ws, { type: 'call', op: 'unavailable', from: to, callId });
        return;
      }
      const out = JSON.stringify({
        type: 'call', op, from: ws.cid, name: ws.userName, callId,
        video: !!d.video, data: d.data === undefined ? null : d.data
      });
      targets.forEach(w => w.send(out));
      return;
    }

    if (d.type === 'del') {
      const conv = convs.get(String(d.conv));
      if (!conv || !visibleTo(conv, ws.cid)) return;
      const m = conv.msgs.find(x => x.id === parseInt(d.id, 10));
      if (!m || m.cid !== ws.cid || m.deleted || m.call) return;
      if (m.file) removeFile(m.file.id);
      m.deleted = true; m.text = ''; m.file = null; m.reply = null; delete m.reacts;
      conv.msgs.forEach(x => { if (x.reply && x.reply.id === m.id) x.reply = { id: m.id, cid: m.cid, name: m.name, text: '', file: null, deleted: true }; });
      const out = JSON.stringify({ type: 'del', conv: conv.id, id: m.id });
      const on = onlineSet();
      membersOf(conv).forEach(c => { if (on.has(c)) { socketsOf(c).forEach(w => w.send(out)); pushSummary(c); } });
      return;
    }

    if (d.type === 'react') {
      if (!allowRate(ws)) return;
      const conv = convs.get(String(d.conv));
      if (!conv || !visibleTo(conv, ws.cid)) return;
      const m = conv.msgs.find(x => x.id === parseInt(d.id, 10));
      const emoji = String(d.emoji || '');
      if (!m || m.deleted || m.call || !REACTIONS.includes(emoji)) return;
      if (!m.reacts) m.reacts = {};
      if (m.reacts[ws.cid] === emoji) delete m.reacts[ws.cid]; else m.reacts[ws.cid] = emoji;
      const out = JSON.stringify({ type: 'react', conv: conv.id, id: m.id, reacts: m.reacts });
      const on = onlineSet();
      membersOf(conv).forEach(c => { if (on.has(c)) socketsOf(c).forEach(w => w.send(out)); });
      return;
    }

    if (d.type === 'msg') {
      if (!allowRate(ws)) return;
      const rc = resolveConv(ws, d);
      if (!rc) return send(ws, { type: 'denied', reason: 'nocontact' });
      const conv = rc.conv;
      if (conv.type === 'dm') {
        const other = conv.members.find(x => x !== ws.cid);
        const bp = other ? blockedPair(ws.cid, other) : '';
        if (bp) return send(ws, { type: 'denied', reason: bp });
      }
      let text = typeof d.text === 'string' ? d.text.slice(0, 1000) : '';
      let file = null;
      if (d.file && typeof d.file.id === 'string') {
        const meta = files.get(d.file.id);
        if (meta && meta.cid === ws.cid && !meta.used) {
          meta.used = true;
          file = { id: meta.id, name: meta.name, size: meta.size, kind: meta.kind, url: '/f/' + meta.id };
        }
      }
      let fwd = false;
      if (!text && !file && d.fwd && typeof d.fwd === 'object') {
        const oc = convs.get(String(d.fwd.conv));
        const om = oc && visibleTo(oc, ws.cid) ? oc.msgs.find(x => x.id === parseInt(d.fwd.id, 10)) : null;
        if (om && !om.deleted && !om.call) {
          fwd = true;
          text = om.text ? String(om.text).slice(0, 1000) : '';
          if (om.file) {
            const om2 = files.get(om.file.id);
            const src = path.join(UPLOAD_DIR, om.file.id);
            if (om2 && fs.existsSync(src)) {
              const nid = crypto.randomBytes(12).toString('hex');
              try {
                fs.copyFileSync(src, path.join(UPLOAD_DIR, nid));
                files.set(nid, { id: nid, name: om2.name, size: om2.size, type: om2.type, kind: om2.kind, cid: ws.cid, used: true, time: Date.now() });
                file = { id: nid, name: om2.name, size: om2.size, kind: om2.kind, url: '/f/' + nid };
              } catch {}
            }
            if (!file && !text) return send(ws, { type: 'denied', reason: 'nofile' });
          }
        }
      }
      let call = null;
      if (d.call && typeof d.call === 'object' && conv.type === 'dm' && !text && !file) {
        const st = String(d.call.status || '');
        if (['ended', 'missed', 'declined', 'busy'].includes(st)) {
          const dur = Math.max(0, Math.min(86400, parseInt(d.call.dur, 10) || 0));
          call = { video: !!d.call.video, status: st, dur };
        }
      }
      if (!text && !file && !call) return;
      let reply = null;
      if (d.reply !== undefined && !call) {
        const rid = parseInt(d.reply, 10);
        const orig = conv.msgs.find(x => x.id === rid);
        if (orig && !orig.deleted && !orig.call) {
          reply = {
            id: orig.id, cid: orig.cid, name: orig.name, text: orig.text ? orig.text.slice(0, 80) : '',
            file: orig.file ? { kind: orig.file.kind, name: orig.file.name } : null
          };
        }
      }
      const members = membersOf(conv);
      const on = onlineSet();
      const m = {
        id: nextId++, conv: conv.id, cid: ws.cid, name: ws.userName,
        text, file, time: Date.now(), status: 'sent'
      };
      if (reply) m.reply = reply;
      if (call) m.call = call;
      if (fwd) m.fwd = true;
      if (members.some(c => c !== ws.cid && on.has(c))) m.status = 'delivered';
      conv.msgs.push(m);
      while (conv.msgs.length > conv.cap) {
        const old = conv.msgs.shift();
        if (old.file) removeFile(old.file.id);
      }
      const out = JSON.stringify(Object.assign({ type: 'msg' }, m));
      members.forEach(c => { if (on.has(c)) socketsOf(c).forEach(w => w.send(out)); });
      members.forEach(c => { if (on.has(c)) pushSummary(c); });
      return;
    }
    // 'ping' and anything else: ignore
  });

  ws.on('close', () => {
    if (!ws.cid) return;
    const u = users.get(ws.cid);
    if (u && !onlineSet().has(ws.cid)) u.seen = Date.now();
    pushUsers();
  });
});

const PORT = process.env.PORT || 3000;
startPersistence().catch(e => console.log('persistence error', e && e.message)).then(() => {
  server.listen(PORT, '0.0.0.0', () => {
    console.log('IMO Pro is running on port ' + PORT);
    console.log('Login methods: SMS=' + SMS_MODE + ', Firebase=' + (FB_KEY && FB_PROJECT ? 'ON' : 'off') + ', Telegram=' + (TG_TOKEN ? 'starting' : 'off'));
    tgInit();
  });
});
