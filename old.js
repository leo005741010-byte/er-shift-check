// 以前做過、後來換掉的小遊戲，照原來的程式放回來輪流（2026-12-30 主任：加上之前設計的）。第一次玩才載入。
// 接零食、急救車、記憶挑戰、寵物彈珠；翻牌配對、寵物合體、夾娃娃機、寵物大亨 12/31 主任拿掉；兩人麻將在 mj.js。ko＝結束的小劇場
(()=>{
const PG_THINGS=[['🩺','聽診器'],['💉','空針'],['😷','口罩'],['🧤','無菌手套'],['🔋','備用電池'],['🔦','手電筒'],['🌡️','溫度計'],['🩸','血糖機'],['🧯','滅火器'],['🦽','輪椅'],['🧊','冰枕'],['🧴','乾洗手'],['⚖️','磅秤'],['🛏️','病床'],['🔑','鑰匙'],['📢','大聲公'],['🦺','背心'],['📱','手機'],['🔌','延長線'],['🥽','護目鏡']];
const PG_SNK=['🍪','🍎','🍙','🍡','🍓'];
const CSS=`.pgq{height:100%;overflow:auto;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:14px;background:rgba(242,246,247,.86)}
.pgq h3{margin:0;text-align:center;font-size:19px;color:var(--navy-dark);line-height:1.45}
.pg2{display:grid;grid-template-columns:1fr 1fr;gap:9px}.pg3{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.pgq button,.pgsee>div{border:2px solid #c4dade;background:#fff;border-radius:14px;color:var(--txt);font-size:15px;line-height:1.35;overflow-wrap:anywhere}
.pg2 button{min-height:66px;padding:8px}.pg3 button{height:96px;font-size:17px;font-weight:700;padding:4px}.pg3 b{display:block;font-size:38px;line-height:1.25}
.pg3 button.dn{background:var(--navy);border-color:var(--navy);color:#fff;font-size:28px}
.pgsee>div{text-align:center;padding:6px 2px 8px;font-size:14px}.pgsee b{font-size:32px}
.pgq button.ok{background:var(--okbg);border-color:var(--ok)}.pgq button.no{background:var(--badbg);border-color:var(--bad)}`;
{ const e=document.createElement('style'); e.textContent=CSS; document.head.appendChild(e); }
const L={
snack:{
  init(){ pgCanvas((k,x)=>{ if(k!=='up') G.tx=x; }); Object.assign(G,{time:45,px:180,tx:180,L:[],nx:.3,co:0,fv:0,mg:0}); },
  tick(dt){ const g=G, f=g.H-26, lv=Math.min(1,g.t/45); g.fv=Math.max(0,g.fv-dt); g.mg=Math.max(0,g.mg-dt); if(g.dir) g.tx=Math.max(24,Math.min(336,g.px+g.dir*40)); const d=g.tx-g.px, m=620*dt; if(Math.abs(d)>1) g.fc=d; g.px+=Math.abs(d)<m?d:Math.sign(d)*m; g.px=Math.max(26,Math.min(334,g.px));
    if((g.nx-=dt)<=0){ const r=Math.random(), k=g.fv?'k':r<.24+lv*.1?'b':r>.965?'t':r>.93?'g':r>.87?'*':'k'; g.L.push({x:26+Math.random()*308,y:-20,v:175+lv*190+Math.random()*60,k,w:lv>.4&&Math.random()<.4?1:0,p:Math.random()*6,e:k==='b'?'💉':k==='t'?'⏰':k==='g'?'🧲':k==='*'?'⭐':pgPick(PG_SNK)}); g.nx=g.fv?.13:.62-lv*.36; }
    g.L=g.L.filter(o=>{ o.y+=o.v*dt; if(o.w) o.x=Math.max(20,Math.min(340,o.x+Math.sin(g.t*4+o.p)*110*dt)); if(g.mg&&o.k!=='b'&&o.y>g.H*.35) o.x+=(g.px-o.x)*Math.min(1,5*dt);
      if(o.y>f-58&&o.y<f-4&&Math.abs(o.x-g.px)<34){ if(o.k==='b'){ g.sc=Math.max(0,g.sc-3); g.co=0; pgPop('−3',o.x,f-66,'#c0392b'); pgShake(.25); }
        else { g.co++; let n=(o.k==='*'?5:1)*(g.fv?2:1)+(g.co>=10?1:0); if(o.k==='t'){ g.time+=5; pgPop('+5 秒',o.x,f-90,'#2b78ab'); } if(o.k==='g'){ g.mg=6; pgPop('吸吸吸',o.x,f-90,'#2b78ab'); } g.sc+=n; pgPop('+'+n,o.x,f-66); pgBoom(o.x,f-50,PG_GOLD,5); if(g.co%15===0){ g.fv=5; } } return false; }
      if(o.y>g.H+20){ if(o.k==='k'&&!g.fv) g.co=0; return false; } return true; });
    pgClr(); if(g.fv){ g.x.fillStyle='rgba(255,210,62,.28)'; g.x.fillRect(-20,-20,400,g.H+40); pgTxt('零食大放送！分數加倍',180,70,24,'#a85800'); } else if(g.co>2) pgTxt(`連接 ${g.co}`,180,40,18);
    g.L.forEach(o=>{ if(o.k==='b'){ g.x.fillStyle='#fdd9d5'; g.x.beginPath(); g.x.arc(o.x,o.y,19,0,7); g.x.fill(); } pgE(o.e,o.x,o.y,28); }); if(g.mg) pgBub(g.px,f-36,50); pgPet(g.px,f,76,g.fc>0); pgFx(dt); } },
cart:{
  init(){ let I=activeForms().filter(f=>/^cart\d*$/.test(f.id)).flatMap(f=>f.items); const by={}; I.forEach(it=>{ (by[it.s]=by[it.s]||[]).push(it); }); if(Object.keys(by).length<3){ I=CART_SRC.items; Object.keys(by).forEach(k=>delete by[k]); I.forEach(it=>{ (by[it.s]=by[it.s]||[]).push(it); }); }
    Object.assign(G,{time:60,by,all:I}); this.next(); },
  // 名稱有共同的字（通條、Bite、喉頭鏡…好幾層都有）就不拿來當錯的選項，免得兩個都對
  keys(n){ const o=new Set(); (String(n).toLowerCase().match(/[a-z]{3,}/g)||[]).forEach(w=>{ if(!/^(amp|vial|tab|cuff|meq|有|無)$/.test(w)) o.add(w); }); (String(n).replace(/（亮度正常）|小兒|急救/g,' ').match(/[\u4e00-\u9fff]+/g)||[]).forEach(w=>{ for(let i=0;i<w.length-1;i++) o.add(w.slice(i,i+2)); }); return o; },
  next(){ const g=G, S=Object.keys(g.by); let s; do{ s=pgPick(S); }while(s===g.s&&S.length>1); g.s=s; const mine=new Set(g.by[s].flatMap(it=>[...this.keys(it.name)])), ok=pgPick(g.by[s]), bad=pgShuf(g.all.filter(it=>it.s!==s&&![...this.keys(it.name)].some(k=>mine.has(k)))).slice(0,5);
    g.O=pgShuf([ok,...bad]); g.ok=g.O.indexOf(ok); g.wait=0; this.draw(); },
  draw(p){ $('pg-c').innerHTML=`<div class="pgq"><h3>急救車<br>「${esc(G.s.replace(/（.*?）/g,''))}」要有哪一樣？</h3><div class="pg2">${G.O.map((it,i)=>`<button data-act="pg-a" data-i="${i}" class="${p==null?'':i===G.ok?'ok':i===p?'no':''}">${esc(it.name.replace(/^\*/,''))}</button>`).join('')}</div></div>`; },
  pick(i){ if(G.wait) return; const r=i===G.ok; G.wait=r?.45:1.6; if(r) G.sc++; else G.time=Math.max(.1,G.time-3); this.draw(i); },
  tick(dt){ if(G.wait&&(G.wait-=dt)<=0) this.next(); } },
miss:{
  init(){ Object.assign(G,{hp:3,inv:0,sh:0,r:0}); this.next(); },
  next(){ const g=G, n=Math.min(9,4+Math.floor(g.r/2)), T=pgShuf(PG_THINGS); g.more=g.r>=3&&Math.random()<.4; g.S=T.slice(0,n); g.gone=g.more?T[n]:pgPick(g.S); g.O=g.more?pgShuf([g.gone,...pgShuf(g.S).slice(0,3)]):pgShuf([g.gone,...T.slice(n,n+3)]); g.ph='see'; g.w=g.wt=Math.max(2.6,5-g.r*.22); this.draw(); },
  cell:t=>`<div><b>${t[0]}</b>${t[1]}</div>`,
  draw(p){ const g=G, see=g.ph==='see'; $('pg-c').innerHTML=`<div class="pgq"><h3>${see?`第 ${g.r+1} 關，記住這 ${g.S.length} 樣`:g.more?'多了哪一樣？':'少了哪一樣？'}</h3><div class="bar pghp"><i id="pg-w" style="width:100%;background:var(--navy)"></i></div><div class="pg3 pgsee">${(see?g.S:g.R).map(this.cell).join('')}</div>${see?'':`<div class="pg2">${g.O.map((t,i)=>`<button data-act="pg-a" data-i="${i}" class="${p==null?'':t===g.gone?'ok':i===p?'no':''}">${t[0]} ${t[1]}</button>`).join('')}</div>`}</div>`; },
  pick(i){ const g=G; if(g.ph!=='ask') return; const r=g.O[i]===g.gone, fast=g.w/g.wt>.5; g.ph='done'; if(r){ g.sc+=fast?2:1; g.r++; } else g.hp--; this.draw(i); g.w=r?.6:1.5; },
  tick(dt){ const g=G; g.w-=dt; const e=$('pg-w'); if(e&&g.ph!=='done') e.style.width=Math.max(0,g.w/g.wt*100)+'%';
    if(g.w>0) return; if(g.ph==='see'){ g.ph='ask'; g.w=g.wt=8; g.R=pgShuf(g.more?[...g.S,g.gone]:g.S.filter(t=>t!==g.gone)); this.draw(); } else if(g.ph==='ask'){ g.hp--; g.ph='done'; this.draw(-1); g.w=1.5; } else if(g.hp<=0){ g.say=`過了 ${g.r} 關`; pgEnd(); } else this.next(); } },
peg:{
  LV:[['#12355b','#2f7fa8'],['#3b1f63','#9a5bb8'],['#0f4a45','#45a88a'],['#6a2740','#e07a6a'],['#1d2a5e','#5f7fd8'],['#5a3a10','#e0a040']],
  init(){ const g=G, p=petRaw(); pgCanvas((k,x,y)=>{ if(k==='up'){ if(g.am&&!g.B.length&&!g.nxl) PGR.peg.fire(); g.am=0; } else { if(k==='down') g.am=1; if(g.am){ const a=Math.atan2(Math.max(8,y-46),x-180); g.an=Math.max(.12,Math.min(Math.PI-.12,a)); } } }); g.hd=PGR.bell.img(p,'joy',1); const mk=d=>{ const m=new Image(); m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(pgMonster(d).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="320" height="260" ')); return m; }; g.m1=mk(false); g.m2=mk(true); Object.assign(g,{lvl:0,left:8,B:[],an:Math.PI/2,am:0,bx:180,n:0,big:'第 1 關',bt:1.2,nxl:0,sp:0,kill:0}); this.deal(); },
  deal(){ const g=G, H=g.H, v=g.lvl%6, P=[], y0=H*.27, y1=H*.8, hh=y1-y0, add=(x,y,o)=>{ if(x>18&&x<342&&!P.some(p=>Math.hypot(p.x-x,p.y-y)<25)) P.push(Object.assign({x,y,x0:x,y0:y,t:'n',h:0},o)); };
    if(v===0) for(let r=0;r<8;r++) for(let c=0;c<8;c++) add(28+c*43+(r%2)*21,y0+r*hh/7.4); else if(v===1){ [[95,.25],[265,.25],[180,.68]].forEach(([x,a])=>[[62,14],[30,7]].forEach(([r,n])=>{ for(let i=0;i<n;i++){ const t=i/n*Math.PI*2; add(x+Math.cos(t)*r,y0+hh*a+Math.sin(t)*r,{cx:x,cy:y0+hh*a,r,th:t,w:r>40?.35:-.6}); } })); [[28,.62],[332,.62],[28,.8],[332,.8],[28,.98],[332,.98]].forEach(([x,a])=>add(x,y0+hh*a)); }
    else if(v===2) for(let r=0;r<6;r++) for(let c=0;c<11;c++) add(24+c*31,y0+r*hh/5.6+Math.sin(c*.75+r)*20); else if(v===3){ for(let i=0;i<34;i++){ const t=i/34*Math.PI*2, k=[1,.58][i%2]; add(180+16*Math.pow(Math.sin(t),3)*9.6*k,y0+hh*.48-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*9*k); } for(let i=0;i<6;i++){ add(24+(i%2)*312,y0+i*hh/6); add(60+i*48,y1); } }
    else if(v===4) for(let r=0;r<7;r++) for(let c=0;c<7;c++) add(42+c*46,y0+r*hh/6.4,{mx:r%2?26:-26,ph:r*.7}); else for(let i=0;i<52;i++){ const t=i*.62, r=14+i*2.9; add(180+Math.cos(t)*r*1.02,y0+hh*.5+Math.sin(t)*r*Math.min(1.1,hh/330)); }
    const S=pgShuf(P), m=Math.min(20,8+g.lvl*2); S.slice(0,m).forEach(p=>{ p.t='m'; }); S.slice(m,m+3).forEach((p,i)=>{ p.t='p'; p.k=['tw','bg','bm'][i]; }); g.P=P; g.bg=null; },
  mons(){ return G.P.filter(p=>p.t==='m'&&!p.h).length; },
  fire(){ const g=G; if(g.left<=0) return; g.left--; g.n=0; g.ft=0; g.B.push({x:180,y:46,vx:Math.cos(g.an)*560,vy:Math.sin(g.an)*560,r:12,a:0,t:0}); },
  hit(p,b){ const g=G; if(p.h) return; p.h=.001; g.n++; const m=g.n>=20?5:g.n>=12?3:g.n>=6?2:1, v=(p.t==='m'?50:10)*m; g.sc+=v; pgBoom(p.x,p.y,p.t==='m'?['#8d74d6','#c7b6ff','#fff']:p.t==='p'?['#7be08f','#fff']:['#7fe0ff','#fff'],p.t==='m'?12:4); if(p.t==='m'){ g.kill++; pgPop('+'+v,p.x,p.y-14,'#6a52b3'); if(!this.mons()){ g.big='全部打倒！'; g.bt=1.8; g.slow=.9; pgShake(.4); for(let i=0;i<4;i++) pgBoom(50+i*87,g.H*.3,[...PG_FIRE,'#7fe0ff','#ff8fab'],22); } } if([6,12,20].includes(g.n)){ g.big=`連撞 ${g.n} 下　分數 ×${m}`; g.bt=1; }
    if(p.k==='tw'){ pgPop('分身！',p.x,p.y-20,'#1f8a4c'); [-1,1].forEach(s=>g.B.push({x:b.x,y:b.y-4,vx:s*230,vy:-260,r:12,a:0,t:0,cl:1})); } else if(p.k==='bg'){ pgPop('變大！',p.x,p.y-20,'#1f8a4c'); b.r=24; b.bt=4; } else if(p.k==='bm'){ pgPop('轟！',p.x,p.y-20,'#c0392b'); g.ex={x:p.x,y:p.y,t:.5}; pgShake(.4); pgBoom(p.x,p.y,PG_FIRE,34); g.P.forEach(o=>{ if(!o.h&&Math.hypot(o.x-p.x,o.y-p.y)<88) this.hit(o,b); }); } },
  tick(dt){ const g=G, q=g.x, H=g.H; g.bt-=dt; if(g.dir&&!g.B.length) g.an=Math.max(.12,Math.min(Math.PI-.12,g.an-g.dir*dt)); g.slow=Math.max(0,(g.slow||0)-dt); const last=g.P.filter(p=>p.t==='m'&&!p.h), near=last.length===1&&g.B.some(b=>Math.hypot(b.x-last[0].x,b.y-last[0].y)<62), d=dt*(g.slow||near?.35:1); g.sp+=d;
    g.P.forEach(p=>{ if(p.cx!=null){ const a=p.th+g.sp*p.w; p.x=p.cx+Math.cos(a)*p.r; p.y=p.cy+Math.sin(a)*p.r; } else if(p.mx) p.x=p.x0+Math.sin(g.sp*1.1+p.ph)*p.mx; if(p.h) p.h+=d; }); g.P=g.P.filter(p=>p.h<.32);
    g.bx=180+Math.sin(g.sp*(1+Math.min(1.2,g.lvl*.2)))*132; const by=H-30;
    if(g.B.length){ g.ft+=d; for(let s=0;s<4;s++) g.B.forEach(b=>{ const h=d/4; b.vy+=640*h; b.x+=b.vx*h; b.y+=b.vy*h; if(b.x<b.r){ b.x=b.r; b.vx=Math.abs(b.vx)*.86; } if(b.x>360-b.r){ b.x=360-b.r; b.vx=-Math.abs(b.vx)*.86; } if(b.y<b.r){ b.y=b.r; b.vy=Math.abs(b.vy)*.8; }
        for(const p of g.P){ if(p.h>.1) continue; const R=b.r+(p.t==='m'?13:p.t==='p'?11:8.5), dx=b.x-p.x, dy=b.y-p.y, e=dx*dx+dy*dy; if(e>=R*R) continue; const z=Math.sqrt(e)||.01, nx=dx/z, ny=dy/z, vn=b.vx*nx+b.vy*ny; if(b.r<20||p.h){ b.x=p.x+nx*R; b.y=p.y+ny*R; if(vn<0){ b.vx-=1.84*vn*nx; b.vy-=1.84*vn*ny; } b.vx+=(Math.random()-.5)*14; const sp=Math.hypot(b.vx,b.vy); if(sp<150){ b.vx*=150/(sp||1); b.vy*=150/(sp||1); } } this.hit(p,b); } });
      g.B=g.B.filter(b=>{ b.t+=d; b.a+=b.vx*d*.03; if(b.bt&&(b.bt-=d)<=0){ b.r=12; b.bt=0; } if(b.y>by-12&&b.y<by+16&&b.vy>0&&Math.abs(b.x-g.bx)<42){ if(!b.cl||!g.fr){ g.left++; g.fr=1; pgPop('病床接到了，多一球！',180,H*.72,'#1f8a4c'); } pgBoom(b.x,by-10,PG_GOLD,14); return false; } if(b.t>15) return false; return b.y<H+30; });
      if(!g.B.length){ g.fr=0; g.nxl=.35; } }
    else if(g.nxl&&(g.nxl-=dt)<=0){ g.nxl=0; if(!g.P.some(p=>p.t==='m'&&!p.h)){ g.lvl++; const ad=g.lvl<3?3:2; g.left+=ad; g.sc+=100*g.lvl; g.big=`第 ${g.lvl+1} 關！多 ${ad} 球`; g.bt=1.5; this.deal(); } else if(g.left<=0){ g.say=`到第 ${g.lvl+1} 關，打倒 ${g.kill} 隻漏點怪`; pgEnd(); return; } }
    g.hud=`剩 ${g.left} 球`;
    pgClr(); const id=g.cv.width+'x'+g.cv.height+g.lvl; if(!g.bg||g.bi!==id){ g.bi=id; const c=g.bg=document.createElement('canvas'), z=c.getContext('2d',{alpha:false}), [a,b]=this.LV[g.lvl%6]; c.width=g.cv.width; c.height=g.cv.height; z.scale(g.k1,g.k1); const L=z.createLinearGradient(0,0,0,H); L.addColorStop(0,a); L.addColorStop(1,b); z.fillStyle=L; z.fillRect(0,0,360,H); z.fillStyle='rgba(255,255,255,.07)'; for(let i=0;i<26;i++){ const x=(i*83)%360, y=(i*131)%H, r=5+(i*7)%12; z.fillRect(x-r,y-r*.32,r*2,r*.64); z.fillRect(x-r*.32,y-r,r*.64,r*2); } z.fillStyle='rgba(255,255,255,.5)'; for(let i=0;i<40;i++) z.fillRect((i*59)%360,(i*97)%H,1.5,1.5); }
    q.drawImage(g.bg,0,0,360,H); q.fillStyle='rgba(0,0,0,.22)'; q.fillRect(0,H-16,360,16);
    g.P.forEach(p=>{ const s=p.h?1+p.h*2.4:1; q.globalAlpha=p.h?Math.max(0,1-p.h/.32):1; if(p.t==='m') q.drawImage(p.h?g.m2:g.m1,p.x-18*s,p.y-16*s+Math.sin(g.t*4+p.x)*1.2,36*s,29*s); else { const r=(p.t==='p'?11:8.5)*s; q.fillStyle='rgba(0,0,0,.25)'; q.beginPath(); q.arc(p.x+1.5,p.y+2.5,r,0,7); q.fill(); q.fillStyle=p.h?'#fff':p.t==='p'?'#3cc46a':'#58bfe8'; q.beginPath(); q.arc(p.x,p.y,r,0,7); q.fill(); q.fillStyle='rgba(255,255,255,.65)'; q.beginPath(); q.arc(p.x-r*.3,p.y-r*.35,r*.32,0,7); q.fill(); if(p.t==='p'){ q.fillStyle='#fff'; q.fillRect(p.x-5.5,p.y-1.8,11,3.6); q.fillRect(p.x-1.8,p.y-5.5,3.6,11); } } }); q.globalAlpha=1;
    // 會動的病床
    pgBox(g.bx-46,by,92,9,4,'#5d7680'); pgBox(g.bx-44,by-6,88,10,5,'#fff'); pgBox(g.bx-44,by-5,54,9,4,'#7fc4cf'); pgBox(g.bx+20,by-11,22,9,4,'#bfe3ea'); [-34,34].forEach(a=>{ q.fillStyle='#22313a'; q.beginPath(); q.arc(g.bx+a,by+14,5,0,7); q.fill(); });
    const pet=(x,y,r,a,al)=>{ q.save(); q.globalAlpha=al||1; q.translate(x,y); q.fillStyle='#fff'; q.beginPath(); q.arc(0,0,r,0,7); q.fill(); q.rotate(a); q.drawImage(g.hd,-r*1.05,-r*1.05,r*2.1,r*2.1); q.restore(); };
    if(!g.B.length&&g.left>0&&!g.nxl){ let x=180, y=46, vx=Math.cos(g.an)*560, vy=Math.sin(g.an)*560, hitP=0; q.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<44&&!hitP;i++){ vy+=640*.018; x+=vx*.018; y+=vy*.018; if(x<12||x>348) vx=-vx*.86; if(g.P.some(p=>Math.hypot(p.x-x,p.y-y)<22)) hitP=1; if(i%2) { q.beginPath(); q.arc(x,y,2.6,0,7); q.fill(); } } if(hitP){ q.strokeStyle='rgba(255,255,255,.8)'; q.lineWidth=2; q.beginPath(); q.arc(x,y,12,0,7); q.stroke(); } }
    q.save(); q.translate(180,40); q.rotate(g.an-Math.PI/2); pgBox(-15,0,30,34,8,'#ffd23e'); pgBox(-18,28,36,9,4,'#e39a12'); q.restore(); q.fillStyle='#e2574c'; q.beginPath(); q.arc(180,40,23,0,7); q.fill(); q.fillStyle='#ff8d80'; q.beginPath(); q.arc(180,40,19,0,7); q.fill(); if(g.left>0||g.B.length) pet(180,40,16,0); for(let i=0;i<Math.min(10,g.left);i++) pet(14+(i%5)*17,16+(i>4?18:0),7.5,0,.95);
    g.B.forEach(b=>{ if(b.r>20) pgBub(b.x,b.y,b.r+5); pet(b.x,b.y,b.r*1.15,b.a,b.cl?.85:1); }); if(g.ex&&(g.ex.t-=dt)>0) pgE('💥',g.ex.x,g.ex.y,150-g.ex.t*120);
    pgTxt(`還有 ${last.length} 隻`,304,22,16,'#6a52b3'); if(near&&!g.slow) pgTxt('最後一隻！',180,H*.2,28,'#c0392b'); else if(g.bt>0) pgTxt(g.big,180,H*.2,25,'#a85800'); else if(g.t<6&&!g.B.length) pgTxt('按住瞄準，放開發射',180,H*.2,20); pgFx(dt); } }
};
const E={
  snack:g=>({k:'time',t:'時間到！',s:g.say||'',x:.5,y:.4}),
  cart:g=>({k:'time',t:'時間到！',s:g.sc?`答對 ${g.sc} 題`:'',x:.5,y:.4}),
  miss:g=>({k:'give',t:'想不起來了',s:g.say||''}),
  peg:g=>({k:'drain',t:'球用完了！',s:g.say||'',x:.5,y:.95})
};
Object.keys(L).forEach(k=>{ L[k].ko=E[k]; PGR[k]=L[k]; });
})();
