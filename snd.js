// 聲音（2026-12-30 主任：抽卡和遊戲要有音效、語音唸台詞；預設關閉，打開才載入這個檔案）
// 音效全部用 Web Audio 即時合成，沒有音檔；語音用手機內建的中文語音。旋律都是自己編的短音。
// 遊戲本身不用改：這裡把每個遊戲的動作包一層，動作發生時加聲音。新遊戲要特別的聲音，加在 WIRE 裡。
(()=>{
'use strict';
let ac=null, out=null, nb=null; const last={}, now=()=>performance.now();
const ctx=()=>{ if(!ac&&sndAc){ ac=sndAc; const c=ac.createDynamicsCompressor(); out=ac.createGain(); out.gain.value=.8; out.connect(c); c.connect(ac.destination); nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const d=nb.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } return ac&&ac.state==='running'?ac:null; };
// 一個音：f0→f1 頻率、t 幾秒後開始、d 長度、w 波形、v 音量
const tone=(f0,f1,t,d,w,v)=>{ const c=ctx(); if(!c) return; v=Math.min(.95,(v||.3)*(!w||w==='sine'?1.15:1.9)); d=Math.max(d,.07); const o=c.createOscillator(), g=c.createGain(), s=c.currentTime+(t||0); o.type=w||'sine'; o.frequency.setValueAtTime(Math.max(20,f0),s); if(f1&&f1!==f0) o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),s+d); g.gain.setValueAtTime(.0001,s); g.gain.exponentialRampToValueAtTime(v||.3,s+Math.min(.012,d*.2)); g.gain.exponentialRampToValueAtTime(.0001,s+d); o.connect(g); g.connect(out); o.start(s); o.stop(s+d+.03); };
// 一陣沙沙聲：濾波頻率 f0→f1
const nz=(f0,f1,t,d,v,ty,q)=>{ const c=ctx(); if(!c) return; v=(v||.3)*(ty==='highpass'?.7:ty==='lowpass'?1.7:4.5); d=Math.max(d,.07); const b=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(), s=c.currentTime+(t||0); b.buffer=nb; b.loop=true; f.type=ty||'bandpass'; f.Q.value=q||1; f.frequency.setValueAtTime(f0,s); f.frequency.exponentialRampToValueAtTime(Math.max(30,f1||f0),s+d); g.gain.setValueAtTime(.0001,s); g.gain.exponentialRampToValueAtTime(v||.3,s+Math.min(.01,d*.2)); g.gain.exponentialRampToValueAtTime(.0001,s+d); b.connect(f); f.connect(g); g.connect(out); b.start(s,Math.random()*.5); b.stop(s+d+.03); };
// 有抖音的長音（唱歌用）
const vib=(f,t,d,v)=>{ const c=ctx(); if(!c) return; const s=c.currentTime+t, o=c.createOscillator(), l=c.createOscillator(), lg=c.createGain(), g=c.createGain(); o.type='triangle'; o.frequency.value=f; l.frequency.value=5.6; lg.gain.setValueAtTime(0,s); lg.gain.linearRampToValueAtTime(f*.014,s+Math.min(.35,d*.6)); l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(.0001,s); g.gain.linearRampToValueAtTime(v*1.5,s+.06); g.gain.setValueAtTime(v*1.5,s+d*.7); g.gain.linearRampToValueAtTime(.0001,s+d); o.connect(g); g.connect(out); o.start(s); l.start(s); o.stop(s+d+.03); l.stop(s+d+.03); };
const seq=(L,st,d,w,v)=>L.forEach((f,i)=>f&&tone(f,f,i*st,d,w||'triangle',v||.26)), R=(a,b)=>a+Math.random()*(b-a);

// 名字:[同一種聲音最短間隔（毫秒）, 怎麼發聲]
const FX={
  tap:[40,()=>tone(620,760,0,.05,'triangle',.16)], pop:[60,()=>tone(R(420,520),R(760,900),0,.09,'sine',.24)], step:[70,()=>tone(R(300,340),220,0,.05,'triangle',.12)],
  coin:[55,n=>{ const f=880*Math.pow(1.045,Math.min(12,n||0)); tone(f,f,0,.07,'square',.09); tone(f*1.5,f*1.5,.06,.13,'square',.08); }], good:[90,()=>seq([660,880],.07,.13,'triangle',.24)], great:[200,()=>seq([660,830,990,1320],.06,.15,'triangle',.24)],
  bad:[160,()=>{ tone(260,170,0,.2,'sawtooth',.15); }], hurt:[260,()=>{ tone(420,110,0,.28,'sawtooth',.2); nz(900,200,0,.18,.22,'lowpass'); }], heal:[200,()=>seq([523,784,1047],.08,.18,'sine',.24)],
  boom:[170,()=>{ nz(1400,70,0,.55,.6,'lowpass'); tone(130,38,0,.5,'sine',.5); }], thud:[130,()=>{ tone(150,52,0,.16,'sine',.42); nz(500,120,0,.09,.2,'lowpass'); }], spark:[130,()=>[0,1,2].forEach(i=>tone(R(1500,2600),R(2400,3400),i*.045,.09,'sine',.09))], puff:[110,()=>nz(1200,400,0,.1,.13)],
  swish:[75,()=>nz(700,2600,0,.13,.24,'bandpass',1.4)], whoosh:[160,()=>nz(300,3200,0,.36,.34,'bandpass',.9)], slice:[45,()=>{ nz(5200,1500,0,.09,.3,'highpass'); tone(R(900,1200),240,0,.08,'triangle',.2); }], chop:[45,()=>{ nz(2600,700,0,.06,.32); tone(210,90,0,.06,'square',.13); }],
  jump:[90,()=>tone(300,680,0,.15,'square',.1)], slide:[130,()=>nz(1800,500,0,.2,.2)], ball:[80,()=>{ tone(340,170,0,.1,'sine',.42); nz(1500,500,0,.05,.16); }], smash:[120,()=>{ nz(4200,300,0,.2,.45); tone(520,85,0,.2,'square',.17); }], bat:[120,()=>{ nz(3400,900,0,.06,.5); tone(980,420,0,.09,'square',.2); }], whis:[400,()=>{ tone(2350,2350,0,.13,'square',.06); tone(2350,2300,.17,.26,'square',.06); }],
  bump:[45,n=>{ const f=520*Math.pow(1.0595,(n||0)%14); tone(f,f*1.02,0,.09,'square',.1); tone(f*2,f*2,0,.12,'sine',.1); }], flip:[45,()=>{ nz(2600,900,0,.045,.25); tone(190,120,0,.05,'square',.1); }], twang:[150,()=>{ tone(170,340,0,.24,'sawtooth',.14); nz(500,2600,.02,.22,.2); }], knock:[85,()=>{ tone(R(180,240),110,0,.07,'triangle',.32); nz(1300,500,0,.04,.17); }], launch:[200,()=>{ tone(110,900,0,.26,'triangle',.24); nz(400,3000,0,.24,.18); }],
  drop:[90,()=>tone(560,230,0,.13,'sine',.3)], dice:[60,()=>[0,1,2,3,4,5].forEach(i=>nz(R(1500,3200),900,i*.085,.035,.28))], tile:[60,()=>{ tone(1500,1050,0,.035,'triangle',.24); nz(3600,1700,0,.03,.28); }], bell:[180,()=>{ tone(1245,1245,0,.4,'sine',.18); tone(1660,1660,.12,.45,'sine',.14); }], work:[120,()=>nz(1500,2200,0,.07,.1)],
  card:[70,()=>nz(1700,4300,0,.1,.26,'bandpass',1.2)], tear:[400,()=>{ for(let i=0;i<9;i++) nz(R(2500,5200),R(1800,4200),i*.05,.055,.34,'highpass'); nz(500,3500,.42,.35,.35); }], beat:[180,p=>{ tone(92,46,0,.13,'sine',.5+(p||0)*.2); tone(78,42,.16,.13,'sine',.34); }],
  gC:[200,()=>seq([523,659],.08,.18)], gB:[200,()=>seq([523,659,784],.08,.2)], gA:[200,()=>seq([587,740,880,1175],.085,.24)], gS:[300,()=>{ seq([523,659,784,1047,1319],.09,.32); FX.spark[1](); }], gL:[300,()=>{ FX.boom[1](); seq([392,523,659,784,1047],.11,.45,'sawtooth',.1); }],
  omen:[1500,()=>{ tone(880,880,0,1.5,'sine',.13); tone(62,34,1.56,.34,'sine',.8); tone(62,34,1.84,.34,'sine',.7); nz(300,4000,1.6,1,.26); tone(200,1200,1.75,1,'sawtooth',.07); }], omen2:[1500,()=>{ tone(70,55,0,2.1,'sawtooth',.13); [0,.5,.95,1.3,1.6,1.85,2.05].forEach(t=>tone(95,48,t,.14,'sine',.5)); nz(200,3600,1.2,1.1,.24); }],
  fan:[600,()=>{ seq([523,659,784,0,659,784,1047],.105,.2,'triangle',.24); [1047,1319,1568].forEach(f=>tone(f,f,.78,.75,'triangle',.15)); }], win:[600,()=>{ seq([587,740,880,1175,880,1175,1480],.1,.2,'triangle',.24); }], lose:[600,()=>seq([440,392,349,262],.17,.28,'triangle',.24)], rec:[800,()=>{ FX.fan[1](); FX.spark[1](); }], start:[300,()=>seq([523,784,1047],.09,.15,'triangle',.22)],
  // 唱歌：一個音階、哼一小段、飆高音、大合唱（都是自己編的）
  note:[20,i=>{ const f=523.25*Math.pow(2,[0,2,4,5,7,9,11,12][i||0]/12); tone(f,f,0,.24,'triangle',.24); tone(f*2,f*2,0,.16,'sine',.08); }], hum:[1500,()=>[[659,0,.42],[784,.4,.3],[740,.68,.3],[587,.96,.55],[659,1.5,.3],[880,1.78,.75]].forEach(([f,t,d])=>vib(f,t,d,.2))], high:[1500,()=>{ vib(1046.5,0,1.75,.26); vib(1318.5,.35,1.4,.12); }], choir:[1500,()=>[392,494,587,784].forEach((f,i)=>{ vib(f,i*.05,.8,.12); vib(f*1.125,.85+i*.03,1.5,.12); })],
  land:[500,()=>{ tone(150,32,0,.6,'sine',.75); nz(2600,80,0,.6,.5,'lowpass'); }], bolt:[260,()=>{ nz(6000,200,0,.4,.55,'lowpass'); }], roll:[500,d=>{ const n=Math.min(40,Math.floor((d||1)/.05)); for(let i=0;i<n;i++) tone(520+i*16,520+i*16,i*.05,.03,'square',.035); }], text:[90,()=>tone(R(520,640),R(820,960),0,.07,'triangle',.18)], cap:[250,()=>nz(900,2600,0,.12,.13)], glug:[120,()=>[0,.09,.18].forEach(t=>tone(R(190,230),R(330,400),t,.08,'sine',.32))]
};
const fx=(k,o)=>{ const F=FX[k]; if(!F||document.hidden) return; const t=now(); if(t-(last[k]||0)<F[0]) return; last[k]=t; F[1](o); };

// ---- 語音：優先用台灣中文；手機沒有中文語音就只有音效 ----
const SS=window.speechSynthesis; let vo=null;
const voice=()=>{ if(!SS) return null; const L=SS.getVoices()||[], f=r=>L.filter(v=>r.test(v.lang)); return (f(/^zh[-_](Hant[-_])?TW/i)[0]||f(/^zh[-_]Hant/i)[0]||f(/^zh/i)[0]||f(/^cmn/i)[0]||null); };
if(SS&&SS.addEventListener) SS.addEventListener('voiceschanged',()=>{ vo=voice(); });
const clean=s=>String(s||'').replace(/<br\s*\/?>/gi,'，').replace(/<[^>]*>/g,'').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F★☆]/gu,'').replace(/×/g,'乘').replace(/[~～]+/g,'').replace(/\+(\d)/g,'加 $1').replace(/[『』「」|]/g,' ').trim();
const say=(s,o)=>{ o=o||{}; if(!SS||document.hidden) return; const t=clean(s); if(!/[\p{L}\p{N}]/u.test(t)) return; if(o.low&&SS.speaking) return; vo=vo||voice(); if(!vo) return; try{ if(SS.speaking||SS.pending) SS.cancel(); const u=new SpeechSynthesisUtterance(t); u.voice=vo; u.lang=vo.lang; u.rate=o.r||1.12; u.pitch=o.p||1.15; u.volume=1; SS.speak(u); }catch(e){} };
const hush=()=>{ try{ if(SS) SS.cancel(); }catch(e){} };

// ---- 共用：分數跳出來的字、畫面上的大字、少一顆心 ----
let cn=0, ct=0; const pop=s=>{ s=String(s||''); if(/[−-]\d/.test(s)) fx('bad'); else if(/[+＋]\d/.test(s)){ cn=now()-ct<900?cn+1:0; ct=now(); fx('coin',cn); } else fx('pop'); };
const tick=g=>{ if(!g) return; const S=g._s||(g._s={hp:g.hp,big:g.big,bn:null,sc:Math.floor(g.sc||0)}); if(g.hp!=null&&S.hp!=null&&g.hp!==S.hp) fx(g.hp<S.hp?'hurt':'heal'); S.hp=g.hp;
  if(g.big!==S.big){ S.big=g.big; if(typeof g.big==='string'&&g.big){ fx('good'); say(g.big); } } let b=g.bn&&typeof g.bn==='object'?g.bn:null; if(/^o[c2]$/.test(g.k)&&PGR.oc&&PGR.oc.dev){ const W=PGR.oc.dev.W; b=W&&W.bn; if(W&&W.me){ const a=W.me.act; if(a&&a!==S.act) fx('work'); S.act=a; if(W.cured!==S.cu){ if(S.cu!=null&&W.cured>S.cu) fx('great'); S.cu=W.cured; } } } if(b&&b!==S.bn){ S.bn=b; const t=b.a||b.s; if(t){ fx('great'); say(t); } }
  const n=Math.floor(g.sc||0); if(g.k==='stair'&&n>S.sc) fx('step'); S.sc=n; };

// ---- 每個遊戲的動作：[方法, 之前（回傳值給之後用）, 之後] ----
const af=(m,f,b)=>[m,b||null,f];
const WIRE={
  run:[af('jump',()=>fx('jump'))], dash:[af('key',(r,b,k)=>fx(k==='U'?'jump':k==='D'?'slide':'swish'))], bell:[af('hit',(r,b)=>{ if(G&&G.sc>b) fx('bell'); },()=>G.sc),af('all',()=>{ fx('fan'); say('全家出動！'); })],
  ball:[af('swing',()=>fx('swish')),af('run',(r,b,n)=>{ if(G&&G.b){ fx('bat'); if(n>=4){ fx('fan'); say('全壘打！'); } } }),af('out',(r,b,s)=>say(s))],
  sling:[af('fire',()=>fx('twang')),af('hit',(r,b,c)=>{ if(G&&G.ph!=='aim'&&c.collision.depth>.6) fx('knock'); }),af('skill',()=>{ fx('launch'); const g=G, n=g&&g.pl&&g.pl.sh&&PGR.sling.SN[PGR.sling.SK[g.pl.sh.q&&g.pl.sh.q.k]]; if(n) say(n); }),af('blow',()=>fx('boom')),af('dead',()=>fx('pop'))],
  pin:[af('add',()=>fx('bump',Math.floor(Math.random()*14))),af('shoot',()=>fx('launch')),af('press',(r,b,s,on)=>{ if(on) fx('flip'); }),af('say',(r,b,s)=>say(s,{low:1}))],
  kl:[af('mv',()=>fx('card')),af('stock',()=>fx('card'))],
  snk:[af('slash',(r,b)=>{ if(!G) return; if(G.big&&G.cut>b) fx('chop'); else if(G.cut>b) fx('slice'); },()=>G.cut),af('order',()=>fx('bell')),af('give',(r,b)=>{ if(G&&G.done>b){ fx('great'); say(pgPick(['好吃！','上菜囉！','謝謝老闆！']),{low:1}); } },()=>G.done),af('touch',(r,b,k)=>{ if(k==='down') fx('swish'); })],
  vb:[af('btn',(r,b)=>{ if(G&&G.me) fx(b&&G.me.y<0?'jump':'swish'); },()=>G.me&&G.me.y>=0),af('hit',(r)=>{ if(r&&G&&G.bl) fx(G.bl.sm?'smash':'ball'); }),af('point',(r,b,s)=>{ if(b){ fx('whis'); setTimeout(()=>{ if(G&&G.k==='vb'){ fx(s>0?'good':'bad'); say(s>0?'得分！':'漏接了'); } },260); } },()=>G.ph==='rally')],
  cart:[af('pick',(r,b,i)=>{ if(b) fx(i===G.ok?'good':'bad'); },()=>!G.wait)], memo:[af('pick',(r,b)=>{ if(!G) return; fx('card'); if(G.sc>b) fx('good'); },()=>G.sc)], miss:[af('pick',(r,b)=>{ if(!b||!G) return; fx(G.sc>b.s?'good':'bad'); },()=>G.ph==='ask'?{s:G.sc}:null)],
  rich:[af('roll',()=>fx('dice')),af('pay',()=>fx('coin')),af('use',()=>fx('card')),af('land',()=>fx('tap'))], merge:[af('drop',()=>fx('drop'))], peg:[af('fire',()=>fx('launch')),af('hit',()=>{ if(G) fx('bump',G.n); })], claw:[af('take',()=>fx('great')),af('boom',()=>fx('boom'))]
};
const wrap=(o,m,bf,f)=>{ const x=o[m]; if(typeof x!=='function'||x._w) return; const w=function(...a){ let b; if(sndOn&&bf) try{ b=bf(...a); }catch(e){} const r=x.apply(this,a); if(sndOn) try{ f(r,b,...a); }catch(e){} return r; }; w._w=1; o[m]=w; };
const wire=k=>{ (WIRE[k]||[]).forEach(([m,bf,f])=>PGR[k]&&wrap(PGR[k],m,bf,f)); if(k==='mj'&&PGR.mj&&PGR.mj.dev&&PGR.mj.dev.MJ) wrap(PGR.mj.dev.MJ,'play',null,(r,b,S,m)=>{ if(!r) return; const t={p:'碰！',k:'槓！',c:'吃！',h:'胡了！',a:'暗槓！',x:'加槓！'}[String(m)[0]]; if(t){ fx('great'); say(t); } else if(String(m)[0]==='d') fx('tile'); }); };
let unE=null; wrap(UN,'play',null,(r,b,S)=>{ if(!r||!S.ev||unE===S.ev) return; const E=unE=S.ev; if(E.t==='p'){ fx('card'); const t=E.u?'優諾！':{s:'跳過！',r:'轉向！',d:'加二！',w:'變色！',f:'加四！'}[E.v]; if(t){ fx('good'); say(t); } } else if(E.t==='d') fx('flip'); });

// ---- 抽卡 ----
const over=(n,bf,f)=>{ const x=window[n]; if(typeof x!=='function'||x._w) return; const w=function(...a){ let b; if(sndOn&&bf) try{ b=bf(...a); }catch(e){} const r=x.apply(this,a); if(sndOn) try{ f(r,b,...a); }catch(e){} return r; }; w._w=1; window[n]=w; };
const at=(f,ms)=>{ const S=pcS; setTimeout(()=>{ if(sndOn&&pcS===S&&S) f(S); },ms); };
let bt=0; setInterval(()=>{ if(!sndOn||typeof pcS==='undefined'||!pcS||pcS.st!=='pack'||!pcS.on) return; const p=pcS.pw||0, t=now(); if(t-bt>760-p*480){ bt=t; fx('beat',p); } },60);
over('pcTear',null,()=>fx('tear'));
over('pcNext',null,(r,b,how)=>{ if(how!=='tear') fx('card'); const S=pcS, c=S&&S.L&&S.L[S.i]&&S.L[S.i].c, i=S&&S.i; if(!c||petStill()) return; if(/^(SSR|X)$/.test(c.g)) at(S=>{ if(S.i===i&&S.st==='wait') fx('omen'); },how==='tear'?1150:520); else if(c.g==='L') at(S=>{ if(S.i===i&&S.st==='wait') fx('omen2'); },how==='tear'?1150:520); });
over('pcTap',()=>pcS&&pcS.st,(r,b)=>{ if(b!=='back'||!pcS) return; const S0=pcS, c=S0.L[S0.i].c, i=S0.i, nm=c.p.n; fx('whoosh'); if(/^(SSR|X|L)$/.test(c.g)&&!petStill()) return; at(S=>{ if(S.i!==i) return; fx({SSR:'fan',X:'fan',L:'gL',S:'gS',A:'gA',R:'gA',B:'gB'}[c.g]||'gC'); say(c.p.it?nm:`${c.g==='SSR'?'SSR':c.g+' 級'}，${nm}`); },420); });
over('pcGo',()=>pcS&&pcS.st==='shown',(r,b)=>{ if(b) fx('swish'); }); over('pcSum',()=>pcS&&pcS.st,(r,b)=>{ if(b!=='sum'&&pcS&&pcS.L){ fx(pcTop(pcS.L[pcS.L.length-1].c.g)?'fan':'good'); } }); over('pcClose',null,()=>hush()); over('pcSseOff',null,()=>hush());
// 限定卡的登場（不是短片的那一種）
over('pcSse',null,(r,b,v,c)=>{ if(window.PCF&&(c.g==='SSR'&&!c.p.it||c.g==='L'&&PCF.has(c.p.h))) return; fx('whoosh'); setTimeout(()=>{ if(sndOn&&v.isConnected&&v._sK){ fx('fan'); say(c.p.n); } },1500); });

// ---- 開場短片（ssr.js）：字幕、諧音、爆炸、登場 ----
const film=(S,later)=>{ const h=(m,f)=>{ const x=S[m]; S[m]=(...a)=>{ try{ f(...a); }catch(e){} return x(...a); }; }, go=(t,k,o)=>later((t||0),()=>{ if(sndOn) fx(k,o); }), sp=(t,s,o)=>later((t||0),()=>{ if(sndOn) say(s,o); });
  h('cap',(t,o)=>{ o=o||{}; const [a,b]=String(t).split('|'), T=o.t==null?160:o.t; go(T,'cap'); sp(T+60,b?b+'，'+a:a); }); h('boom',(x,y,t)=>go(t,'boom')); h('bolt',(x,t)=>go(t,'bolt')); h('ring',(c,t)=>go(t,'spark')); h('shake',t=>go(t,'thud')); h('burst',(K,n,o)=>go((o||{}).t,'spark')); h('gate',(k,t)=>go(t,'whoosh')); h('star',(k,s,x,y,t)=>go((t||0)+60,'whoosh'));
  h('cnt',(a,b,t,d)=>go(t,'roll',d/1000)); h('tx',(s,x,y,z,t)=>go(t,/^咕/.test(s)?'glug':'text')); h('word',(m,t)=>{ go(t,'great'); sp((t||0)+260,S.c.a.n); }); };
const land=(later,t,s)=>{ later(t,()=>{ if(sndOn){ fx('land'); fx('fan'); } }); later(t+280,()=>{ if(sndOn) say(s,{r:1.05}); }); };

Object.keys(PGR).forEach(wire); vo=voice();
window.SND={fx,say,hush,pop,tick,wire,film,land,FX,clean,has:()=>!!voice(),off:hush};
})();
