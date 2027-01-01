// 塞車大作戰（2027-01-01 主任：再做一個塞車遊戲，橫的玩，1/2 上線；左右用橫著轉手機操控）。第一次玩才載入，要先載入 play.js、sport.js（共用的畫筆在 PGH）。
// 手機橫著拿當方向盤，開救護車鑽過車陣，把病人送到急診。車子、路、場景都是自己畫的。
// 座標：x＝車道（一個車道寬 1，路中間 0，四個車道中心 ±0.5、±1.5，再外面是路肩）；z＝公尺；高度也用車道寬當單位。
(()=>{
'use strict';
const {TAU,rnd,clamp,bk,look,petI,MON,others,rr,ci,el,txt,cv,cut5,ban,ok,land,lview,lhud,lban,scnDraw,SCN,tree,palm,lantern}=PGH;
const ZP=9, ZN=2.6, ZF=170, SEG=3, RAIL=2.95, PW=.62, PL=5.2, FULL=24*Math.PI/180;   // ZP＝自己的車離鏡頭多遠；FULL＝手機轉幾度算打到底
const lerp=(a,b,u)=>a+(b-a)*u, hash=i=>{ const s=Math.sin(i*127.1+311.7)*43758.5453; return s-Math.floor(s); };
const shade=(c,k)=>{ const n=parseInt(c.slice(1),16), f=v=>Math.round(clamp(k<0?v*(1+k):v+(255-v)*k,0,255)); return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`; };

// ---- 每一趟：場景、這一趟的特色（sc 機車、big 大車、wall 整排塞死、wide 超寬車、chg 突然換車道）----
const TRIP=[
  {k:'city',n:'上班車潮',s:'轉動手機，鑽過去！',g:['#93c97d','#86bd70'],r:['#6d7683','#727c89'],h:'#dcecf2',sc:.25,big:.18,wall:0,wide:0,chg:.08},
  {k:'park',n:'機車大軍',s:'小心從旁邊冒出來的機車',g:['#bccb7c','#aebf6e'],r:['#77757f','#7d7b86'],h:'#ffe3d2',sc:.75,big:.12,wall:.07,wide:0,chg:.16},
  {k:'sea',n:'連假車陣',s:'整排塞死就開警笛，或走路肩',g:['#f2dfae','#e9d29a'],r:['#727c88','#78838f'],h:'#dff3f4',sc:.15,big:.5,wall:.16,wide:0,chg:.12},
  {k:'dusk',n:'超寬載重',s:'有人載著很大的東西…',g:['#57447c','#4d3b70'],r:['#4a4664','#504c6b'],h:'#e58a86',sc:.2,big:.25,wall:.08,wide:.24,chg:.16,d:1},
  {k:'night',n:'夜市散場',s:'大家都在亂換車道',g:['#463a6c','#3d3260'],r:['#3b3956','#413f5e'],h:'#8a4a78',sc:.45,big:.25,wall:.12,wide:.1,chg:.34,d:1}];
const COL=['#e2574c','#3f8fd8','#f4f6f8','#2f9e8f','#8a6fd0','#f08a3c','#59636e','#e58bb0','#7fb84a'];
const AD=['滷味特價','校外教學','雞排買一送一','前有嬰兒','搬家中','珍奶快送'], TAD=['衛材','冰淇淋','搬家','生鮮','棉被'];
// w 寬、l 長（公尺）、a～b 車身高、c 車頂高（有的話就是轎車那種分兩段的）
const VT={car:{w:.6,l:4.4,a:.09,b:.34,c:.56},taxi:{w:.6,l:4.5,a:.09,b:.34,c:.56},van:{w:.64,l:4.8,a:.09,b:.7},bus:{w:.8,l:10.5,a:.1,b:1.08},truck:{w:.8,l:8,a:.16,b:1.02},moto:{w:.26,l:1.7},wide:{w:1.74,l:9,a:.14,b:.3},brk:{w:.58,l:3.2,a:.09,b:.34,c:.56}};

// ---- 車尾（先畫好存起來，之後只貼圖）----
let RK=0, RC={};
const spr=(id,w,h,f)=>{ const z=Math.max(1.4,Math.min(2.4,G.k1*360/G.W)); if(RK!==z){ RK=z; RC={}; } return RC[id]||(RC[id]=cv(w,h,z,f)); };
const lights=(q,w,y,c)=>{ [[6,1],[w-24,0]].forEach(([x])=>{ rr(q,x,y,18,12,4,'#7d1420'); rr(q,x+2,y+2,14,8,3,c||'#ff4a4a'); q.fillStyle='rgba(255,255,255,.5)'; q.fillRect(x+4,y+3,5,2.5); }); };
const plate=(q,x,y,s)=>{ rr(q,x-19,y,38,12,2.5,'#fff'); q.lineWidth=1; q.strokeStyle='#8a97a3'; q.stroke(); txt(q,s,x,y+6.6,9,'#24303f'); };
const rear=v=>{ const T=VT[v.t], H=Math.round(100*(T.b-T.a)/T.w)+8; return spr(v.t+v.c+(v.ad||''),100,H,q=>{
  if(v.t==='bus'){ rr(q,0,0,100,H-5,9,v.c); q.fillStyle='rgba(255,255,255,.9)'; q.fillRect(0,H*.56,100,H*.13); rr(q,9,9,82,H*.33,7,'#26394a'); rr(q,12,12,76,H*.33-6,5,'#7fb6d2'); rr(q,24,H*.44,52,13,4,'#20262e'); txt(q,'急診專車',50,H*.44+7,9.5,'#ffce4a'); txt(q,v.ad,50,H*.627,11.5,'#c0392b'); lights(q,100,H-36); plate(q,50,H-31,'公車'); rr(q,2,H-15,96,10,4,'#3a444f'); }
  else if(v.t==='truck'){ rr(q,0,0,100,H-16,4,'#f4f1ea'); q.lineWidth=3; q.strokeStyle=v.c; rr(q,2.5,2.5,95,H-21,3); q.stroke(); q.strokeStyle='#b9b4a8'; q.lineWidth=2; q.beginPath(); q.moveTo(50,5); q.lineTo(50,H-20); q.stroke(); [40,56].forEach(x=>rr(q,x,H*.42,4,24,2,'#8a8f96')); txt(q,v.ad,50,H*.27,v.ad.length>2?24:30,v.c); rr(q,0,H-18,100,13,3,'#4a545f'); lights(q,100,H-18); }
  else if(v.t==='van'){ rr(q,0,0,100,H-5,13,v.c); rr(q,10,7,80,H*.36,8,'#26394a'); rr(q,13,10,74,H*.36-6,6,'#8cc0da'); q.fillStyle='rgba(0,0,0,.12)'; q.fillRect(0,H*.5,100,2); lights(q,100,H*.52); plate(q,50,H*.63,v.ad||'讓一讓'); rr(q,2,H-17,96,12,5,shade(v.c,-.3)); }
  else if(v.t==='wide'){ rr(q,0,0,100,H-3,2,'#ffce2e'); q.save(); q.beginPath(); q.rect(0,0,100,H-3); q.clip(); q.fillStyle='#24303f'; for(let x=-10;x<110;x+=12){ q.beginPath(); q.moveTo(x,H); q.lineTo(x+6,H); q.lineTo(x+12,0); q.lineTo(x+6,0); q.fill(); } q.restore(); rr(q,34,1,32,H-6,1.5,'#fff'); txt(q,'超寬載重',50,H/2-1.5,6.6,'#c0392b'); [2,93].forEach(x=>rr(q,x,1,5,H-6,1.5,'#ff4a4a')); }
  else { rr(q,0,0,100,H-4,11,v.c); q.fillStyle='rgba(255,255,255,.28)'; q.fillRect(6,3,88,3); lights(q,100,10,v.t==='brk'?'#ffb52e':0); plate(q,50,12,v.t==='taxi'?'計程車':v.ad||'新手'); rr(q,1,H-16,98,11,5,shade(v.c,-.32)); } }); };

// ---- 自己的救護車：車尾 ----
const AH=Math.round(100*.67/PW);
const ambR=()=>spr('amb',100,AH,q=>{ rr(q,0,2,100,AH-6,9,'#fff'); q.lineWidth=2; q.strokeStyle='#c3ced6'; rr(q,1,3,98,AH-8,8); q.stroke(); q.fillStyle='#e2323f'; q.fillRect(1,AH*.56,98,11); q.fillStyle='#ff9f2e'; q.fillRect(1,AH*.56+11,98,4); rr(q,13,12,34,AH*.38,5,'#26394a'); rr(q,53,12,34,AH*.38,5,'#26394a'); rr(q,15,14,30,AH*.38-4,4,'#a8dcee'); rr(q,55,14,30,AH*.38-4,4,'#a8dcee'); q.strokeStyle='#9fb0bb'; q.lineWidth=1.6; q.beginPath(); q.moveTo(50,7); q.lineTo(50,AH-16); q.stroke(); rr(q,43,AH*.5,4,9,2,'#7d8a96'); rr(q,53,AH*.5,4,9,2,'#7d8a96'); lights(q,100,AH-31); rr(q,31,AH-31,38,13,3,'#fff'); q.lineWidth=1; q.strokeStyle='#8a97a3'; q.stroke(); txt(q,'急診',50,AH-24,11,'#c0392b'); rr(q,1,AH-15,98,11,4,'#46525c'); q.fillStyle='#ffce2e'; for(let i=0;i<6;i++) q.fillRect(8+i*15,AH-12,8,5); });

// ---- 路邊的東西 ----
const SHOP=['滷味','雞排','珍奶','便當'];
const PRP={
  tr:['tr',90,110,1.5,q=>tree(q,45,108,1.05,['#5fb56c','#86cf86'])], sk:['sk',90,110,1.7,q=>tree(q,45,108,1.05,['#ff9fc0','#ffd0e0'],'#7a4c44')], pm:['pm',120,120,2.1,q=>palm(q,48,118,1.1)],
  bd:['bd',120,190,2.6,q=>{ rr(q,4,6,112,184,4,'#c9dbe6'); q.fillStyle='#b3c9d7'; q.fillRect(90,6,26,184); for(let y=0;y<8;y++) for(let x=0;x<5;x++){ q.fillStyle=(x*3+y*5)%7?'#7fb4d0':'#ffe9a8'; q.fillRect(13+x*20,18+y*21,13,13); } }],
  bn:['bn',120,190,2.6,q=>{ rr(q,4,6,112,184,4,'#2b2560'); q.fillStyle='#221c50'; q.fillRect(90,6,26,184); for(let y=0;y<8;y++) for(let x=0;x<5;x++){ q.fillStyle=(x*3+y*5)%4?'#ffd98a':'#473f86'; q.fillRect(13+x*20,18+y*21,13,13); } }],
  lp:['lp',60,150,1.05,q=>{ q.fillStyle='#55617a'; q.fillRect(8,8,5,142); q.fillRect(8,8,38,4.5); rr(q,32,7,22,8,3,'#55617a'); el(q,43,17,11,4.5,'#fff3c4'); }],
  ps:['ps',110,100,1.5,q=>{ q.fillStyle='#fff'; q.fillRect(53,30,4,70); for(let k=0;k<4;k++){ q.fillStyle=k%2?'#fff':'#ff6f7d'; q.beginPath(); q.moveTo(55,4); q.lineTo(5+k*25,40); q.quadraticCurveTo(18+k*25,30,30+k*25,40); q.fill(); } }]};
SHOP.forEach((s,i)=>{ const C=['#e2574c','#3f9fb8','#f0a030','#58a86a'][i]; PRP['s'+i]=['s'+i,130,110,2,q=>{ rr(q,6,26,118,84,3,'#6a4a3a'); rr(q,12,44,106,34,2,'#ffdf9a'); q.fillStyle='#8a5f42'; q.fillRect(2,78,126,32); for(let k=0;k<6;k++){ q.fillStyle=k%2?'#fff':C; q.beginPath(); q.moveTo(k*21+2,24); q.lineTo(k*21+23,24); q.lineTo(k*21+23,42); q.arc(k*21+12.5,42,10.5,0,Math.PI); q.fill(); } rr(q,26,1,78,24,6,C); q.lineWidth=2; q.strokeStyle='#ffe9b0'; q.stroke(); txt(q,s,65,14,16,'#fff'); lantern(q,18,58,.7,'#ff5f4a'); lantern(q,112,58,.7,'#ffb52e'); }]; });
['請讓道','前方塞車','便當 80','急診往前','不要急','開慢點'].forEach((s,i)=>{ PRP['g'+i]=['g'+i,110,96,1.35,q=>{ q.fillStyle='#8a97a3'; q.fillRect(24,40,5,56); q.fillRect(81,40,5,56); rr(q,3,4,104,42,7,i%3===1?'#e2574c':i%3===2?'#f0a030':'#1f8a5c'); q.lineWidth=3; q.strokeStyle='#fff'; rr(q,6.5,7.5,97,35,5); q.stroke(); txt(q,s,55,26,s.length>4?17:20,'#fff'); }]; });
const SIDE={city:['tr','bd','tr','lp','bd','g'],park:['sk','sk','sk','lp','g','sk'],sea:['pm','ps','pm','g','pm','ps'],dusk:['bn','lp','pm','bn','g','lp'],night:['s','lp','s','bn','s','g']};
const ITM={clk:['⏰','+4 秒','#c9730a'],sir:['🚨','警笛 +35%','#3f6fc4'],box:['🍱','+50','#1f8a4c'],hp:['❤️','多一顆心！','#e2323f']};

const jam={
  init(){ const g=G; TILT.ask(); try{ slPets(); }catch(e){} land((k,x,y,id)=>this.touch(k,x,y,id)); const V=others();
    Object.assign(g,{hp:3,lv:0,tl:48,pos:0,v:0,px:-.5,cam:-.4,st2:0,sv:0,C:[],O:[],It:[],nz:95,gap:1,vt:10,sir:0,gs:.6,inv:0,co:0,ct:0,bco:0,nm:0,brk:0,ks:{},bp:{},dr:null,sh:0,shw:0,cr:0,kx:0,V,Tk:[],tz:0,tk:0,bgx:0,sp:[],wl:0,ph:'ask',wa:0,fin:0,s0:0,dl:0,md:'joy',mt:0,fl:0,X:new Float32Array(Math.ceil(ZF/2.5)+3),Y:new Float32Array(Math.ceil(ZF/2.5)+3)});
    g.me=look(petRaw()); ['joy','wah','love'].forEach(m=>petI(g.me,m)); V.slice(0,12).forEach(v=>petI(v.q,'joy')); MON(); this.trip(1);
    g.onpz=on=>{ if(on){ TILT.lock(0); g.dr=null; g.bp={}; } else { TILT.lock(1); g.inv=Math.max(g.inv,1.2); } }; g.bye=()=>TILT.off(); TILT.lock(1); },
  T(){ return TRIP[(G.lv-1)%TRIP.length]; },
  trip(first){ const g=G; g.lv++; if(!g.V.some(v=>v.n)) g.V=others(); g.s0=g.pos; g.D=Math.round((700+Math.min(7,g.lv)*100)/10)*10; g.fin=g.pos+ZP+g.D; g.pa=g.V.length?g.V[(g.lv*3)%g.V.length].q:{k:'dog'}; ['wah','love','low','joy'].forEach(m=>petI(g.pa,m)); g.vm=Math.min(44,27+g.lv*2.2); const T=this.T(); if(!first){ g.tb=1.1; } g.wl=0; return T; },

  // ---- 方向盤：手機橫著轉。只看「畫面的橫邊」斜了幾度，所以手機立著拿、半躺著拿都準 ----
  roll(){ const {b,g}=TILT, ux=-Math.cos(b)*Math.sin(g), uy=Math.sin(b), o=(((screen.orientation&&screen.orientation.angle)!=null?screen.orientation.angle:window.orientation||0)+360)%360, pt=innerHeight>innerWidth;
    const R=({0:[[1,0],[0,-1]],90:[[0,-1],[-1,0]],180:[[-1,0],[0,1]],270:[[0,1],[1,0]]})[o]||[[1,0],[0,-1]], d=R[pt?1:0]; return Math.asin(clamp(-(ux*d[0]+uy*d[1]),-1,1)); },
  steer(dt){ const g=G, k=g.ks; let a=0; if(k.l||k.r) a=(k.r?1:0)-(k.l?1:0); else if(g.bot) a=g.bs||0; else if(TILT.n){ const r=this.roll(), m=Math.abs(r)-.02; a=m<=0?0:Math.sign(r)*Math.pow(Math.min(1,m/(FULL-.02)),1.12); } else if(g.dr) a=clamp(g.dr.dx/85,-1,1); g.st2+=(a-g.st2)*(1-Math.exp(-dt*(TILT.n?17:11))); },
  // 左邊煞車、右邊警笛。只有按鈕附近才算，拇指靠在螢幕上不會一直煞車；沒有感應器時，按鈕以外的地方是拖方向
  btn(){ const g=G, y=g.LH-g.sb-58; return {b:[g.sl+52,y,44],s:[g.W-g.sr-54,y,48]}; },
  touch(k,x,y,id){ const g=G; if(k==='down'){ if(g.ph==='ask'){ g.tp=1; } const B=this.btn(), inb=([X,Y,r])=>Math.hypot(x-X,y-Y)<r+(TILT.n?30:14); if(y<56) return; if(inb(B.s)){ this.siren(); g.bp[id]='s'; return; } if(inb(B.b)){ g.bp[id]='b'; return; } if(TILT.n) return; g.dr={id,x,dx:0}; return; } if(k==='up'){ delete g.bp[id]; if(g.dr&&g.dr.id===id) g.dr=null; return; } if(g.dr&&g.dr.id===id) g.dr.dx=x-g.dr.x; },
  kd(k,on){ const m=({ArrowLeft:'l',ArrowRight:'r',ArrowDown:'b',' ':'s',ArrowUp:'s'})[k]; if(!m) return 0; if(m==='s'){ if(on) this.siren(); } else if(on) G.ks[m]=1; else delete G.ks[m]; if(G.ph==='ask'&&on) G.tp=1; return 1; },
  siren(){ const g=G; if(g.ph!=='go'||g.sir>0) return; if(g.gs<1){ if(g.t-(g.ns||-9)>1){ g.ns=g.t; pgPop('還沒充飽，擦車而過可以充',g.W/2,g.LH*.34,'#3f6fc4'); } return; } g.gs=0; g.sir=5; g.sn=0; ban(g,'喔咿喔咿！','大家讓開～','#2f6fd0'); g.bn.d=1.1; pgShake(.12); },

  // ---- 路：彎道、上下坡 ----
  track(){ const g=G; while(g.tz<g.pos+ZF+60){ const l=rnd(90,190), e=g.tz<160?0:1, c=Math.random()<.22?0:rnd(.35,1)*(Math.random()<.5?-1:1)*(.00055+Math.min(6,g.lv)*.00009); g.Tk.push({z:g.tz,l,k:c*e,h:e*rnd(-1,1)*.0003}); g.tz+=l; } while(g.Tk.length&&g.Tk[0].z+g.Tk[0].l<g.pos-10) g.Tk.shift(); },
  at(z,f){ for(const t of G.Tk) if(z>=t.z&&z<t.z+t.l){ const s=Math.sin((z-t.z)/t.l*Math.PI); return t[f]*s*s; } return 0; },
  bend(){ const g=G, d=2.5; let a=0, x=0, b=0, y=0; for(let i=0;i<g.X.length;i++){ g.X[i]=x; g.Y[i]=y; const z=g.pos+i*d; a+=this.at(z,'k')*d; x+=a*d; b+=this.at(z,'h')*d; y+=b*d; } },
  ox(z,A){ const i=clamp(z/2.5,0,A.length-2), n=Math.floor(i); return A[n]+(A[n+1]-A[n])*(i-n); },
  // 立體座標 → 畫面
  P(x,h,z){ const g=G, s=g.K/z; return [g.W/2+(x+this.ox(z,g.X)-g.cam)*s,g.hz+(g.ch-h-this.ox(z,g.Y))*s]; },

  // ---- 車陣：一排一排出，每一排一定留一個洞，下一排的洞就在旁邊 ----
  mk(t,x,z,o){ const g=G, v=Object.assign({t,x,bx:x,tx:x,z,w:VT[t].w,l:VT[t].l,c:t==='taxi'?'#ffc62e':pgPick(COL),vz:0,ph:rnd(0,9)},o); if(t==='bus') v.ad=pgPick(AD); if(t==='truck') v.ad=pgPick(TAD); if(t==='car'||t==='van') v.ad=pgPick(['新手','慢慢來','讓一讓','趕上班']); if(g.V.length){ const u=new Set(g.C.map(c=>c.nm)), F=g.V.filter(e=>!u.has(e.n)), d=pgPick(F.length?F:g.V); v.nm=d.n; v.pet=d.q; if(t==='bus') v.pe2=pgPick(g.V).q; } g.C.push(v); return v; },
  kind(T){ const r=Math.random(); return r<T.big?pgPick(['bus','truck']):r<T.big+.14?'taxi':r<T.big+.34?'van':'car'; },
  row(){ const g=G, T=this.T(), z=g.nz, L=i=>i-1.5, lv=g.lv, left=g.fin-z; let sp=Math.max(20,45-lv*4.5)+rnd(0,6); const old=g.gap;
    if(left<45&&left>-45){ g.nz+=30; return; }   // 終點前後空出來
    if(Math.random()<T.wall&&g.wl>5&&lv>1){ g.wl=0; for(let i=0;i<4;i++) this.mk(Math.random()<.5?'car':'van',L(i),z+rnd(-.6,.6),{wall:1}); g.nz+=sp+20; g.wn=1; return; }
    g.wl++; let big=0; const o=[...Array(4).keys()].filter(i=>i!==old);
    if(Math.random()<T.wide){ const s=old>=2?-1:1, m=this.mk('wide',s,z,{}); big=m.l; g.gap=old; const e=old>=2?(old===2?3:2):(old===1?0:1); if(Math.random()<.5) this.mk('car',L(e),z+rnd(0,3),{}); }
    else { const pr=clamp(.4+lv*.1,0,.94), R=[]; o.forEach(i=>{ if(Math.random()<pr) R.push(i); }); if(!R.length) R.push(pgPick(o)); const M={}; R.forEach(i=>{ M[i]=this.mk(this.kind(T),L(i),z+rnd(-1,1.5),{ln:i}); });
      // 下一排的洞
      g.gap=clamp(old+pgPick([-1,0,1,1,-1]),0,3); if(M[g.gap]) big=M[g.gap].l;
      // 會換車道的車：先打方向燈，再切進洞裡
      const c=[old-1,old+1].filter(i=>M[i]&&M[i].t!=='bus'&&M[i].t!=='truck'); if(c.length&&Math.random()<T.chg){ const i=pgPick(c); Object.assign(M[i],{chg:1,to:L(old)}); g.gap=i; sp+=9; }
      if(Math.random()<T.sc){ const e=old===0?1:old===3?-1:pgPick([-1,1]); this.mk('moto',L(old)+e*.53,z+rnd(4,11),{vz:rnd(1,3.2),wb:1}); } }
    if(Math.random()<.3){ const r=Math.random(), k=r<.1&&g.hp<3?'hp':r<.42?'clk':r<.68?'sir':'box'; g.It.push({k,x:L(g.gap),z:z+sp*.55}); }
    g.nz+=sp+Math.max(0,big-4.4); },
  traffic(dt){ const g=G; g.vt=10+Math.sin(g.t*.35)*1.2; g.nz+=g.vt*dt; while(g.nz<g.pos+ZF-4) this.row(); const P=g.pos+ZP;
    g.C.forEach(c=>{ const s=c.sta?0:g.vt+c.vz; c.z+=s*dt; if(c.kz){ c.z+=c.kz*dt; c.kz*=Math.exp(-dt*2.2); } const d=c.z-P;
      if(g.sir>0&&!c.yl&&!c.sta&&d>-2&&d<72){ c.yl=1; const s=c.x>=0?1:-1; c.tx=c.t==='wide'?s*2.02:c.t==='moto'?s*(Math.abs(c.x)+1.25):s*(Math.abs(c.x)+.92); c.chg=0; c.say=Math.random()<.3?pgPick(['請過！','快快快','讓讓讓']):''; c.st=1.2; g.sn++; g.sc+=3; }
      if(c.chg===1&&d<62){ c.chg=2; c.cw=Math.max(.6,1-g.lv*.06); } else if(c.chg===2&&(c.cw-=dt)<=0){ c.chg=3; c.tx=c.to; c.cw=.6; } else if(c.chg===3&&(c.cw-=dt)<=0) c.chg=0;
      c.bx+=(c.tx-c.bx)*(1-Math.exp(-dt*(c.yl?6:5))); c.x=c.bx+(c.wb&&!c.yl?Math.sin(g.t*2.3+c.ph)*.05:0); if(c.st>0) c.st-=dt; if(c.sp) c.sp*=Math.exp(-dt*3); });
    g.C=g.C.filter(c=>c.z+c.l>g.pos+ZN&&c.z<g.pos+ZF+70); g.It=g.It.filter(i=>{ i.z+=g.vt*dt; return i.z>g.pos+ZN; });
    // 一直賴在路肩：前面會有故障車
    if(Math.abs(g.px)>2.05) g.shw+=dt; else g.shw=Math.max(0,g.shw-dt*2); if(g.shw>1.1&&!g.C.some(c=>c.wall&&Math.abs(c.z-P-50)<70)){ g.shw=-2.5; this.mk('brk',Math.sign(g.px)*2.45,P+105,{sta:1}); } },

  tick(dt){ const g=G; lview(); if(g.bot) g.bot(g,this); this.steer(dt); g.hz=g.LH*.335; g.K=g.W*.172*ZP; g.ch=g.LH*.535/(g.W*.172); this.track();
    if(g.ph==='ask'){ g.wa=TILT.pend?0:g.wa+dt; const lv=TILT.n&&Math.abs(this.roll())<.2&&innerWidth; g.okt=lv?(g.okt||0)+dt:0; if(TILT.n?g.okt>.9||g.tp&&g.wa>.5:!TILT.pend&&(g.wa>1.5||g.bot)){ g.ph='go'; g.inv=1; ban(g,`第 1 趟：${this.T().n}`,this.T().s,'#c0392b'); g.bn.d=2; } g.tp=0; g.st2*=TILT.n?1:0; this.bend(); this.draw(dt); return; }
    const T=this.T(), on=Math.abs(g.px)>2.05, B=Object.values(g.bp).includes('b')||g.ks.b||g.bb, vm=g.vm*(on?.82:1)*(g.sir>0?1.28:1), slow=g.ph==='over'?.35:1; const d=dt*slow; g.brk=B?1:0;
    if(g.ph==='over') g.v*=Math.exp(-dt*2.4); else if(B) g.v=Math.max(13,g.v-27*d); else g.v+=clamp(vm-g.v,-16*d,(g.v<18?15:9)*d);
    g.pos+=g.v*d; const P=g.pos+ZP, k=this.at(P,'k'); g.kk=k; if(g.ph==='go'){ g.px+=g.st2*3.35*(.3+.7*Math.min(1,g.v/30))*d-k*g.v*g.v*.5*d+g.kx*d; g.sc+=g.v*d/4; g.tl-=dt; } g.kx*=Math.exp(-d*6); g.bgx+=k*g.v*d*520;
    if(Math.abs(g.px)>2.58){ g.px=Math.sign(g.px)*2.58; g.v*=Math.exp(-d*.9); if(Math.random()<d*40&&!petStill()) g.sp.push({x:g.px+Math.sign(g.px)*.3,h:.2,z:ZP,vx:-Math.sign(g.px)*rnd(.5,2),vh:rnd(.6,2),t:.4}); }
    ['inv','sir','tb','mt','cr','fl'].forEach(n=>g[n]=Math.max(0,(g[n]||0)-d)); if(g.mt<=0) g.md=g.tl<8?'low':'joy'; if(g.ct>0&&(g.ct-=d)<=0) g.co=0; if(g.sir<=0&&g.sn){ g.sn=0; }
    g.cam+=(g.px*.8-g.cam)*(1-Math.exp(-dt*9)); this.traffic(d); this.bend();
    if(g.ph==='go'){ this.hits(P); if(g.ph==='go'&&P>=g.fin) this.arrive(); if(g.ph==='go'&&g.tl<=0){ g.tl=0; g.ph='over'; g.w=1.1; g.why='time'; ban(g,'來不及了…','','#c0392b'); } if(g.wn&&g.C.some(c=>c.wall&&c.z-P<78&&c.z>P)){ g.wn=0; pgPop(g.gs>=1?'整排塞死！開警笛！':'整排塞死！走路肩！',g.W/2,g.LH*.33,'#c0392b'); } }
    else if((g.w-=dt)<=0){ this.draw(dt); pgEnd(); return; }
    g.sp=g.sp.filter(s=>{ s.x+=s.vx*d; s.h+=s.vh*d; s.vh-=7*d; return (s.t-=d)>0; }); this.draw(dt); },
  hits(P){ const g=G, S=(x,h)=>{ const a=this.P(x,h,ZP); return a; };
    for(const c of g.C){ const d=c.z-P, gapx=Math.abs(c.x-g.px)-(c.w+PW)/2; if(c.hit) continue;
      if(gapx<-.08&&d<PL*.45&&d>-Math.min(c.l-.6,2.2)){ if(g.inv>0) continue; this.crash(c,d); return; }
      if(!c.ps&&d<.2){ c.ps=1; const m=Math.abs(c.x-g.px)-(c.w+PW)/2; c.mr=m; if(m<.3&&g.inv<=0&&g.v>g.vt+6){ const o=g.C.find(e=>e!==c&&e.ps&&e.mr<.42&&(e.x-g.px)*(c.x-g.px)<0&&Math.abs(e.z-c.z)<4&&!e.dq); g.co=g.ct>0?Math.min(9,g.co+1):1; g.ct=3; g.nm++; g.bco=Math.max(g.bco,g.co); let p=5+5*Math.min(5,g.co), s='擦過！'; if(o){ c.dq=o.dq=1; p*=2; s='鑽車縫！'; } g.sc+=p; if(g.sir<=0){ const was=g.gs; g.gs=Math.min(1,g.gs+(o?.14:.085)); if(was<1&&g.gs>=1) pgPop('警笛充飽了！',g.W-g.sr-90,g.LH-g.sb-130,'#2f6fd0'); } const e=Math.sign(c.x-g.px)||1, a=S(g.px+e*.45,.4); pgPop(`${s}+${p}`,clamp(a[0]+e*70,90,g.W-90),a[1]-10,o?'#c9730a':'#1f8a4c'); pgBoom(a[0],a[1]+30,[...PG_GOLD,'#fff'],o?10:5); g.md='love'; g.mt=.7; } } }
    g.It=g.It.filter(i=>{ const d=i.z-P; if(d>1.4||d<-2||Math.abs(i.x-g.px)>.62) return true; const [,s,c]=ITM[i.k], a=S(g.px,.9); if(i.k==='clk') g.tl+=4; else if(i.k==='sir') g.gs=Math.min(1,g.gs+.35); else if(i.k==='hp') g.hp=Math.min(3,g.hp+1); else g.sc+=50; pgPop(s,a[0],a[1]-20,c); pgBoom(a[0],a[1],[...PG_GOLD,'#7fe0ff'],14); return false; }); },
  crash(c,d){ const g=G, s=Math.sign(g.px-c.x)||1; g.hp--; g.co=0; g.ct=0; g.inv=1.9; g.cr=.5; g.v=c.sta?8:Math.max(8,g.vt*.8); c.hit=1; if(!c.sta){ c.kz=c.t==='bus'||c.t==='truck'||c.t==='wide'?7:15; } c.sp=-s*.5; c.say=pgPick(['叭──！','吼～','我的車！','看路啦！']); c.st=1.6; g.kx=s*(Math.abs(g.px-c.x)>.3?2.6:.8); g.md='wah'; g.mt=1.3; pgShake(.4); const a=this.P(g.px,.5,ZP); pgBoom(a[0]-s*40,a[1],['#fff','#ffd23e','#ff8a5f','#cfd8de'],22); pgPop(c.nm?`撞到${cut5(c.nm)}了！`:'撞到了！',clamp(a[0],120,g.W-120),a[1]-138,'#c0392b'); if(!petStill()) for(let i=0;i<8;i++) g.sp.push({x:g.px-s*.3,h:.4,z:ZP+.5,vx:rnd(-2,2),vh:rnd(1,3),t:.6});
    if(g.hp<=0){ g.ph='over'; g.w=1.15; g.why='hit'; } },
  arrive(){ const g=G, b=Math.round(150+g.lv*50+g.tl*3); g.sc+=b; g.dl++; g.tl=Math.min(70,g.tl+24); if(g.hp<3) g.hp++; ban(g,`送到急診了！+${b}`,`+24 秒　下一位病人上車`,'#1f8a4c'); g.bn.d=1.9; for(let i=0;i<6;i++) pgBoom(g.W*(.1+i*.16),g.LH*.28,[...PG_GOLD,'#ff8fab','#7fe0ff'],11); g.pk=g.T0=this.T().k; g.md='love'; g.mt=1; this.trip(); g.nt=2.1; },
  ko:g=>({k:g.why==='time'?'time':'hit',ob:'cart',t:g.why==='time'?'塞在路上了！':'車子撞壞了！',s:`送到 ${g.dl} 位病人，擦車而過 ${g.nm} 次`,x:.5,y:.7}),

  // ==================== 畫面 ====================
  poly(q,A,c){ q.fillStyle=c; q.beginPath(); q.moveTo(A[0][0],A[0][1]); for(let i=1;i<A.length;i++) q.lineTo(A[i][0],A[i][1]); q.closePath(); q.fill(); },
  // 一個箱子：兩側看得到的那一面、上面；車尾另外貼圖。yw＝車頭往旁邊偏多少
  box(q,x,z,w,l,a,b,c,yw,win){ const z1=Math.max(ZN,z), z2=z+l; if(z2<=ZN+.1) return; yw=yw||0; const e=yw*(z1-z)/l, L1=x-w/2+e, R1=x+w/2+e, L2=x-w/2+yw, R2=x+w/2+yw, P=(X,h,Z)=>this.P(X,h,Z), al=P(L1,b,z1), ar=P(R1,b,z1), bl=P(L2,b,z2), br=P(R2,b,z2), side=(X1,X2,t,u)=>{ this.poly(q,[t,u,P(X2,a,z2),P(X1,a,z1)],shade(c,-.24)); if(win){ const h=(k)=>a+(b-a)*k; for(let i=0;i<win;i++){ const u0=(i+.14)/win, u1=(i+.86)/win, Z=u=>lerp(z,z2,u), X=u=>lerp(X1-e,X2,u); if(Z(u0)<ZN) continue; this.poly(q,[P(X(u0),h(.9),Z(u0)),P(X(u1),h(.9),Z(u1)),P(X(u1),h(.55),Z(u1)),P(X(u0),h(.55),Z(u0))],'#5f92ad'); } } };
    if(br[0]>ar[0]+.3) side(R1,R2,ar,br); if(bl[0]<al[0]-.3) side(L1,L2,al,bl); if(bl[1]<al[1]) this.poly(q,[al,ar,br,bl],shade(c,.2)); },
  // 貼在車尾那一面
  face(q,im,x,z,w,a,b){ if(z<ZN) return 0; const A=this.P(x-w/2,b,z), B=this.P(x+w/2,a,z); q.drawImage(im,A[0],A[1],B[0]-A[0],B[1]-A[1]); return [A[0],A[1],B[0]-A[0],B[1]-A[1]]; },
  shadow(q,x,z,w,l){ const z1=Math.max(ZN,z-.5); if(z+l<ZN) return; this.poly(q,[this.P(x-w*.58,0,z1),this.P(x+w*.58,0,z1),this.P(x+w*.56,0,z+l),this.P(x-w*.56,0,z+l)],'rgba(15,20,40,.3)'); },
  wheels(q,x,z,w,a){ if(z<ZN) return; [-1,1].forEach(e=>{ const A=this.P(x+e*w*.34-w*.095,a+.05,z), B=this.P(x+e*w*.34+w*.095,-.005,z); rr(q,A[0],A[1],B[0]-A[0],B[1]-A[1],(B[0]-A[0])*.25,'#1d242c'); }); },
  pet(q,p,m,x,y,s){ const I=petI(p,m); if(ok(I)) q.drawImage(I,x-s/2,y-s*.51,s,s*1.02); },
  veh(q,c,z,dk){ const g=G, T=VT[c.t], far=z>62, still=petStill(), x=c.x, yw=(c.tx-c.bx)*.35+(c.sp||0); this.shadow(q,x,z,c.w,c.l);
    if(c.t==='moto'){ const [X,Y]=this.P(x,0,z), s=g.K/z, b=still?0:Math.sin(g.t*9+c.ph)*.006; if(z<ZN) return; q.save(); q.translate(X,Y); q.scale(s/100,s/100); q.rotate(Math.sin(g.t*2.3+c.ph+1)*.05); rr(q,-5,-24,10,24,4,'#2b333d'); rr(q,-13,-38,26,20,7,c.c); rr(q,-7,-33,14,6,2.5,'#ff4a4a'); rr(q,-8,-25,16,6,1.5,'#fff'); if(c.pet) this.pet(q,c.pet,c.hit?'wah':'joy',0,-62-b*100,46); else ci(q,0,-58,14,'#ffb52e'); q.restore(); this.say(q,c,z,.95); return; }
    if(T.c){ // 轎車：下面車身、上面車廂
      this.box(q,x,z,c.w,c.l,T.a,T.b,c.c,yw); const z1=z+.55, z2=z+1.15, zt=z+c.l-1.5; if(z1>ZN){ const y1=yw*.13, y2=yw*.25, w1=c.w*.86, w2=c.w*.7, A=[this.P(x-w1/2+y1,T.b,z1),this.P(x+w1/2+y1,T.b,z1),this.P(x+w2/2+y2,T.c,z2),this.P(x-w2/2+y2,T.c,z2)], F=[this.P(x-w2/2+yw*.6,T.c,zt),this.P(x+w2/2+yw*.6,T.c,zt)], f=[this.P(x-w1/2+yw*.75,T.b,zt+.8),this.P(x+w1/2+yw*.75,T.b,zt+.8)]; if(F[1][0]>A[2][0]) this.poly(q,[A[1],A[2],F[1],f[1]],'#3f6178'); if(F[0][0]<A[3][0]) this.poly(q,[A[0],A[3],F[0],f[0]],'#3f6178'); this.poly(q,[A[3],A[2],F[1],F[0]],shade(c.c,.14)); this.poly(q,A,'#26394a'); const m=(i,j,k)=>[lerp(A[i][0],A[j][0],k),lerp(A[i][1],A[j][1],k)], cx=(A[0][0]+A[1][0])/2, cy=(A[0][1]+A[2][1])/2, s=1; this.poly(q,[m(0,2,.1),m(1,3,.1),m(2,0,.1),m(3,1,.1)],'#9fcfe4'); if(!far&&c.pet){ const h=(A[1][1]-A[2][1])*1.25; this.pet(q,c.pet,c.hit?'wah':'joy',cx,cy+h*.06,h); }
        if(c.t==='taxi'){ const a=this.P(x-.09+yw*.4,T.c+.1,z+2), b=this.P(x+.09+yw*.4,T.c,z+2); rr(q,a[0],a[1],b[0]-a[0],b[1]-a[1],(b[1]-a[1])*.3,'#fff'); if(!far) txt(q,'計程車',(a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])*.27,'#c0392b'); } } }
    else { this.box(q,x,z,c.w,c.l,T.a,T.b,c.t==='truck'?'#efebe2':c.t==='wide'?'#8a6a3a':c.c,yw,c.t==='bus'?5:c.t==='van'?2:0); }
    if(!far) this.wheels(q,x,z,c.w,T.a); const R=this.face(q,rear(c),x,z,c.w,T.a-.03,T.b); if(R){ if(!far&&c.pet&&(c.t==='bus'||c.t==='van')){ const h=R[3]*(c.t==='bus'?.29:.34), y=R[1]+R[3]*(c.t==='bus'?.235:.25); if(c.t==='bus'){ this.pet(q,c.pet,c.hit?'wah':'love',R[0]+R[2]*.32,y+(still?0:Math.sin(g.t*6+c.ph)*h*.05),h); if(c.pe2) this.pet(q,c.pe2,c.hit?'wah':'joy',R[0]+R[2]*.68,y+(still?0:Math.sin(g.t*6+c.ph+2)*h*.05),h); } else this.pet(q,c.pet,c.hit?'wah':'joy',R[0]+R[2]*.5,y,h); }
      // 煞車燈、方向燈
      if(dk||c.hit||c.wall){ const r=R[2]*(dk?.2:.15); [.15,.85].forEach(u=>{ const X=R[0]+R[2]*u, Y=R[1]+R[3]-R[2]*(c.t==='bus'||c.t==='van'?.34:.24); q.globalAlpha=.16; ci(q,X,Y,r,'#ff5a4a'); ci(q,X,Y,r*.68,'#ff7a5a'); ci(q,X,Y,r*.4,'#ffc0a0'); }); q.globalAlpha=1; }
      if((c.chg>1||c.sta)&&(still||Math.sin(g.t*17)>-.2)){ const s=c.sta?0:Math.sign(c.to-c.bx)||1; [-1,1].forEach(e=>{ if(s&&s!==e) return; const X=R[0]+R[2]*(e<0?.1:.9), Y=R[1]+R[3]-R[2]*.2; q.globalAlpha=.45; ci(q,X,Y,Math.max(4,R[2]*.2),'#ffb52e'); q.globalAlpha=1; ci(q,X,Y,Math.max(2.5,R[2]*.09),'#ffe14a'); }); } }
    if(c.t==='wide'&&z>ZN){ const I=MON(), [X,Y]=this.P(x,T.b,z+3), s=g.K/(z+3)*1.75; if(ok(I)){ const b=still?0:Math.sin(g.t*2.4+c.ph)*.03; q.save(); q.translate(X,Y); q.scale(1+b,1-b); q.drawImage(I,-s/2,-s*.79,s,s*.8125); q.restore(); q.strokeStyle='#fff'; q.lineWidth=Math.max(1,s*.012); q.beginPath(); q.moveTo(X-s*.46,Y); q.lineTo(X-s*.2,Y-s*.5); q.moveTo(X+s*.46,Y); q.lineTo(X+s*.2,Y-s*.5); q.stroke(); } }
    if(c.sta&&z>ZN+1){ const [X,Y]=this.P(x,0,z-1.6>ZN?z-1.6:z), s=g.K/z*.34; q.lineWidth=Math.max(1.5,s*.16); q.lineJoin='round'; q.strokeStyle='#e2323f'; q.fillStyle='#fff'; q.beginPath(); q.moveTo(X-s/2,Y); q.lineTo(X,Y-s*.9); q.lineTo(X+s/2,Y); q.closePath(); q.fill(); q.stroke(); }
    this.say(q,c,z,(T.c||T.b)+.12); },
  // 車頂上的名牌：誰在開（同事的名字從雲端的寵物來，讀不到就不寫）。太遠的會疊在一起，靠近才浮出來
  tag(q,c,z,h){ const g=G; if(!c.nm||z>40||z<ZN+1.5) return; const [X,Y]=this.P(c.x,h,z), s=clamp(g.K/z*.17,10.5,17), n=cut5(c.nm), b=c.t==='moto', t=(b?'🛵':'')+n; q.font=`800 ${s}px system-ui,sans-serif`; const w=q.measureText(t).width+s*.9; q.globalAlpha=clamp((40-z)/7,0,1); rr(q,X-w/2,Y-s*1.5,w,s*1.45,s*.5,c.hit?'#c0392b':'rgba(18,38,54,.86)'); txt(q,t,X,Y-s*.76,s,'#fff'); q.globalAlpha=1; },
  say(q,c,z,h){ if(!(c.st>0&&c.say)||z>70||z<ZN+1){ this.tag(q,c,z,c.t==='wide'?1.75:h); return; } const [X,Y]=this.P(c.x,h,z), s=clamp(G.K/z*.17,12,24), w=c.say.length*s+s*.9; q.globalAlpha=clamp(c.st*3,0,1); rr(q,X-w/2,Y-s*1.7,w,s*1.55,s*.6,'#fff'); q.beginPath(); q.moveTo(X-s*.3,Y-s*.2); q.lineTo(X,Y+s*.25); q.lineTo(X+s*.3,Y-s*.2); q.fill(); txt(q,c.say,X,Y-s*.88,s,'#c0392b'); q.globalAlpha=1; },
  me(q){ const g=G, still=petStill(), x=g.px, a=.1, b=.73, yw=g.st2*.42; if(g.inv>0&&g.ph==='go'&&!still&&g.cr<=0&&Math.sin(g.t*26)>.35) q.globalAlpha=.45; this.shadow(q,x,ZP,PW,PL); const jp=still?0:Math.sin(g.t*31)*.0045*Math.min(1,g.v/20); q.save(); { const c=this.P(x,0,ZP); q.translate(c[0],c[1]); q.rotate(g.st2*.035+(g.cr>0?Math.sin(g.cr*40)*.06:0)); q.translate(-c[0],-c[1]); } this.box(q,x,ZP,PW,PL,a,b+jp,'#f2f5f7',yw);
    { // 車頂警示燈
      const on=g.sir>0, f=still?1:Math.sin(g.t*(on?15:5))>0, z=ZP+1.2, w=.42, A=this.P(x-w/2+yw*.2,b+.1,z), B=this.P(x+w/2+yw*.2,b,z), W=B[0]-A[0], h=B[1]-A[1]; if(on){ [[0,'#ff3b4a',f],[1,'#3f8fff',!f]].forEach(([i,c,o])=>{ if(!o) return; const X=A[0]+W*(i?.8:.2), r=W*1.15, k=q.createRadialGradient(X,A[1],2,X,A[1],r); k.addColorStop(0,c+'cc'); k.addColorStop(1,c+'00'); q.fillStyle=k; q.fillRect(X-r,A[1]-r,r*2,r*2); }); } rr(q,A[0],A[1],W,h,h*.35,'#39434d'); rr(q,A[0]+2,A[1]+1,W*.4,h-2,h*.3,f?'#ff5a66':'#8f1f2a'); rr(q,A[0]+W*.6-2,A[1]+1,W*.4,h-2,h*.3,f?'#27508f':'#5fa8ff'); }
    this.wheels(q,x,ZP,PW,a); const R=this.face(q,ambR(),x,ZP,PW,a-.01,b+jp); if(R){ const h=R[3]*.36; this.pet(q,g.pa,g.md,R[0]+R[2]*.3,R[1]+R[3]*.285,h); this.pet(q,g.me,g.md==='low'?'wah':g.md,R[0]+R[2]*.7,R[1]+R[3]*.285,h); if(g.brk){ q.globalAlpha=.6; [.15,.85].forEach(u=>ci(q,R[0]+R[2]*u,R[1]+R[3]*.79,R[2]*.13,'#ff5a4a')); q.globalAlpha=1; } } q.restore(); q.globalAlpha=1; },
  prop(q,i,z,T){ const sd=i%2?1:-1, r=hash(i*3.3), S=SIDE[T.k]; let k=S[Math.floor(r*S.length)]; if(k==='g') k='g'+Math.floor(hash(i*7.1)*6); else if(k==='s') k='s'+Math.floor(hash(i*5.7)*4); const [id,w,h,L,f]=PRP[k], X=sd*(RAIL+(k==='lp'?.35:L*.5+.35+hash(i*9.9)*1.1)), s=this.K2/z, [x,y]=this.P(X,0,z), W=L*s, Hh=W*h/w; if(x+W<-20||x-W>G.W+20||z<ZN+.6) return; const im=spr(id,w,h,f); if(k==='lp'&&sd>0){ q.save(); q.translate(x,y); q.scale(-1,1); q.drawImage(im,-W/2,-Hh,W,Hh); q.restore(); } else q.drawImage(im,x-W/2,y-Hh,W,Hh); },
  // 橫跨馬路的綠色牌子、急診拱門
  gantry(q,z,t,end){ if(z<ZN+.5) return; const s=this.K2/z, hh=end?2.5:2.15, w=RAIL+.2, a=this.P(-w,0,z), b=this.P(w,0,z), A=this.P(-w,hh,z), B=this.P(w,hh,z), p=s*(end?.3:.12), c=end?'#e2323f':'#8a97a3'; q.fillStyle=c; q.fillRect(a[0]-p/2,A[1],p,a[1]-A[1]); q.fillRect(b[0]-p/2,B[1],p,b[1]-B[1]); if(end){ rr(q,A[0]-p/2,A[1]-s*.1,B[0]-A[0]+p,s*.95,s*.16,c); q.lineWidth=Math.max(1,s*.05); q.strokeStyle='#fff'; rr(q,A[0]+s*.02,A[1]-s*.02,B[0]-A[0]-s*.04,s*.79,s*.12); q.stroke(); txt(q,'＋ 急診 ＋',(A[0]+B[0])/2,A[1]+s*.38,s*.6,'#fff'); } else { q.fillRect(A[0],A[1],B[0]-A[0],p*.7); const W=s*3; rr(q,(A[0]+B[0])/2-W/2,A[1]-s*.12,W,s*.72,s*.08,'#1f8a5c'); q.lineWidth=Math.max(1,s*.03); q.strokeStyle='#fff'; rr(q,(A[0]+B[0])/2-W/2+s*.05,A[1]-s*.07,W-s*.1,s*.62,s*.06); q.stroke(); if(s>12) txt(q,t,(A[0]+B[0])/2,A[1]+s*.25,s*.38,'#fff'); } },
  sky(q,k,al){ const g=G, Z=.62, w=g.W; q.save(); q.scale(Z,Z); g.W=w/Z; const S=scnDraw(q,k,(g.hz+3)/Z,(g.hz+4)/Z,g.bgx+4000,al); g.W=w; q.restore(); return S; },
  road(q,T){ const g=G, W=g.W, H=g.LH, dk=!!T.d, i1=Math.floor((g.pos+ZF)/SEG), P0=g.pos+ZP; this.K2=g.K; const L=[...g.C.map(c=>({z:c.z-g.pos,c})),...g.It.map(i=>({z:i.z-g.pos,i})),{z:ZP,m:1}]; const gz=Math.ceil((g.fin-g.pos)/250); for(let n=1;n<4;n++){ const z=g.fin-n*250-g.pos; if(z>0&&z<ZF) L.push({z,g:`急診 ${n*250} 公尺`}); } { const z=g.fin-g.pos; if(z<ZF) L.push({z,e:1}); const y=g.s0+ZP-g.pos; if(g.lv>1&&y>0) L.push({z:y,e:1}); } L.sort((a,b)=>b.z-a.z); let n=0;
    const flush=z1=>{ while(n<L.length&&L[n].z>=z1){ const o=L[n++]; if(o.c) this.veh(q,o.c,o.z,dk); else if(o.m) this.me(q); else if(o.e) this.gantry(q,o.z,'',1); else if(o.g) this.gantry(q,o.z,o.g); else this.item(q,o.i,o.z); } };
    const row=(x0,x1,a,b)=>{ q.beginPath(); q.moveTo(a[0]+x0*a[2],a[1]); q.lineTo(a[0]+x1*a[2],a[1]); q.lineTo(b[0]+x1*b[2],b[1]); q.lineTo(b[0]+x0*b[2],b[1]); q.fill(); };
    const C=z=>{ const s=g.K/z; return [W/2+(this.ox(z,g.X)-g.cam)*s,g.hz+(g.ch-this.ox(z,g.Y))*s,s]; };
    for(let i=i1;i*SEG+SEG>g.pos+ZN;i--){ const z1=Math.max(ZN,i*SEG-g.pos), z2=(i+1)*SEG-g.pos, a=C(z1), b=C(z2); if(a[1]>b[1]-.01&&b[1]<H+4){ q.fillStyle=T.g[i>>2&1]; q.fillRect(-12,b[1]-.6,W+24,a[1]-b[1]+1.4); b[1]-=.5; a[1]+=.7; q.fillStyle=T.r[i>>2&1]; row(-RAIL,RAIL,a,b); q.fillStyle=i&1?'#e2574c':'#fff'; row(-2.05,-1.98,a,b); row(1.98,2.05,a,b); q.fillStyle=dk?'rgba(255,255,255,.75)':'#fff'; if(i%4<2){ row(-1.025,-.975,a,b); row(-.025,.025,a,b); row(.975,1.025,a,b); }
        // 護欄
        if(z1<110){ [-1,1].forEach(s=>{ const x=s*RAIL, h1=.2*a[2], h2=.2*b[2]; q.fillStyle=i&1?'#cfd8de':'#b7c3cb'; q.beginPath(); q.moveTo(a[0]+x*a[2],a[1]-h1); q.lineTo(b[0]+x*b[2],b[1]-h2); q.lineTo(b[0]+x*b[2],b[1]-h2*.35); q.lineTo(a[0]+x*a[2],a[1]-h1*.35); q.fill(); }); } }
      if(i%3===0&&i>12&&z1<135) this.prop(q,(i/3)|0,z1,T); flush(z1); }
    flush(-99); },
  item(q,i,z){ if(z<ZN+1||z>120) return; const g=G, s=g.K/z, b=petStill()?0:Math.sin(g.t*4+i.x)*.05, [x,y]=this.P(i.x,.42+b,z), r=s*.27, c=ITM[i.k]; const o=this.P(i.x,0,z); el(q,o[0],o[1],r*.8,r*.2,'rgba(15,20,40,.3)'); ci(q,x,y,r*1.15,'rgba(255,255,255,.92)'); q.lineWidth=Math.max(1,r*.14); q.strokeStyle=c[2]; q.stroke(); if(r>5) pgE(c[0],x,y+r*.05,r*1.35); },
  draw(dt){ const g=G, q=g.x, W=g.W, H=g.LH, still=petStill(), t=still?0:g.t; pgClr(); q.save(); q.scale(360/W,360/W); const T=this.T(), u=g.tb>0?1-g.tb/1.1:1; if(u<1&&g.pk) this.sky(q,g.pk,1); const S=this.sky(q,T.k,u<1?u:1);
    { const a=q.createLinearGradient(0,g.hz-20,0,g.hz+4); a.addColorStop(0,T.h+'00'); a.addColorStop(1,T.h); q.fillStyle=a; q.fillRect(-12,g.hz-20,W+24,26); q.fillStyle=T.h; q.fillRect(-12,g.hz+3,W+24,24); } this.road(q,T);
    g.sp.forEach(s=>{ const [x,y]=this.P(s.x,Math.max(0,s.h),s.z); q.globalAlpha=clamp(s.t*4,0,1); ci(q,x,y,3.4,Math.random()<.5?'#ffd23e':'#fff'); }); q.globalAlpha=1;
    if(S&&S.pt&&!still) for(let i=0;i<22;i++){ const X=((i*67-g.t*(40+i%5*9)-g.pos*.6)%(W+20)+W+20)%(W+20)-10, Y=(i*83+g.t*(50+i%4*12))%(H*.8); q.save(); q.translate(X,Y); q.rotate(g.t*2+i); el(q,0,0,5,3,S.pt); q.restore(); }
    // 速度線、警笛時兩邊的紅藍光
    if(g.v>27&&!still&&g.ph==='go'){ q.strokeStyle=`rgba(255,255,255,${g.sir>0?.5:.2})`; q.lineCap='round'; q.lineWidth=2.5; q.beginPath(); for(let i=0;i<(g.sir>0?18:9);i++){ const a=i*2.399+1, p=((g.t*(1.4+i%3*.3)+i*.37)%1), r0=W*(.3+p*.4), c=Math.cos(a), s=Math.sin(a)*.62; q.moveTo(W/2+c*r0,g.hz+s*r0); q.lineTo(W/2+c*(r0+28+p*40),g.hz+s*(r0+28+p*40)); } q.stroke(); }
    if(g.sir>0){ const f=still?.5:.5+.5*Math.sin(t*7), k=Math.min(1,g.sir*2); [[0,'255,50,70',f],[1,'60,130,255',1-f]].forEach(([s,c,o])=>{ const a=q.createLinearGradient(s?W:0,0,s?W-130:130,0); a.addColorStop(0,`rgba(${c},${(.12+.4*o)*k})`); a.addColorStop(1,`rgba(${c},0)`); q.fillStyle=a; q.fillRect(s?W-130:0,0,130,H); }); }
    if(g.cr>0){ q.fillStyle=`rgba(226,50,63,${g.cr*.55})`; q.fillRect(-12,-12,W+24,H+24); }
    this.hud(q,t); if(g.ph==='ask') this.ask(q,t); if(g.nt>0){ g.nt-=dt; if(g.nt<=0){ ban(g,`第 ${g.lv} 趟：${T.n}`,T.s,'#c0392b'); g.bn.d=1.9; } } pgFx(dt); lban(g,dt,H*.3); q.restore(); },
  wheel(q,x,y,r,a){ q.save(); q.translate(x,y); q.rotate(a); q.lineWidth=r*.24; q.strokeStyle='rgba(20,34,48,.85)'; ci(q,0,0,r); q.stroke(); q.lineWidth=r*.1; q.strokeStyle='rgba(255,255,255,.35)'; q.stroke(); q.strokeStyle='rgba(20,34,48,.85)'; q.lineWidth=r*.24; q.beginPath(); q.moveTo(-r,0); q.lineTo(r,0); q.moveTo(0,0); q.lineTo(0,r); q.stroke(); ci(q,0,0,r*.32,'#e2574c'); q.fillStyle='#ffd23e'; q.fillRect(-r*.08,-r*1.13,r*.16,r*.27); q.restore(); },
  hud(q,t){ const g=G, W=g.W, H=g.LH, B=this.btn(), still=petStill(); if(g.ph==='ask') return; lhud(q,`${'❤️'.repeat(Math.max(0,g.hp))}　${Math.max(0,Math.ceil(g.tl))} 秒　${Math.floor(g.sc)} 分`);
    // 離急診多遠
    { const w=Math.min(230,W*.28), x=W/2-w/2-W*.03, y=24, u=clamp((g.pos-g.s0)/g.D,0,1); rr(q,x-22,y-16,w+50,33,16,'rgba(16,40,56,.72)'); rr(q,x,y-4,w,8,4,'rgba(255,255,255,.3)'); if(u>.02) rr(q,x,y-4,Math.max(8,w*u),8,4,'#5fc47a'); pgE('🏥',x+w+11,y,22); this.pet(q,g.pa,g.md==='wah'?'wah':'joy',x+w*u,y-2,29); }
    // 煞車
    { const [x,y,r]=B.b, on=g.brk; ci(q,x,y+(on?3:0),r,on?'#fff':'rgba(226,87,76,.88)'); q.lineWidth=3.5; q.strokeStyle='#fff'; q.stroke(); txt(q,'煞車',x,y+(on?4:1),21,on?'#e2574c':'#fff'); }
    // 警笛：外圈是充了多少
    { const [x,y,r]=B.s, full=g.gs>=1, on=g.sir>0, p=full&&!still?1+Math.sin(g.t*8)*.05:1, R=r*p; ci(q,x,y,R,on?'#2f6fd0':full?'#e2323f':'rgba(30,50,70,.72)'); q.lineWidth=7; q.strokeStyle='rgba(255,255,255,.35)'; q.stroke(); q.lineCap='round'; q.strokeStyle=on?'#9fd0ff':'#ffd23e'; q.beginPath(); const k=on?g.sir/5:g.gs; q.arc(x,y,R,-Math.PI/2,-Math.PI/2+TAU*k+.001); q.stroke(); q.globalAlpha=full||on?1:.55; pgE('🚨',x,y-7,31); q.globalAlpha=1; txt(q,on?'讓開！':full?'按我':'警笛',x,y+24,14.5,'#fff'); }
    this.wheel(q,B.b[0]+84,B.b[1]+8,24,g.st2*FULL*2.1); txt(q,`${Math.round(g.v*3.6)}`,B.s[0]-82,B.s[1]+2,27,'#fff','rgba(16,34,48,.75)'); txt(q,'公里',B.s[0]-82,B.s[1]+24,12.5,'#fff','rgba(16,34,48,.75)');
    if(g.co>1&&g.ct>0){ const s=1+.12*clamp(g.ct-2.7,0,1)*3; q.save(); q.translate(g.sl+62,86); q.scale(s,s); rr(q,-52,-17,104,34,17,'#f0912c'); txt(q,`連續 ×${Math.min(5,g.co)}`,0,1,18,'#fff'); q.restore(); }
    if(g.tl<8&&g.ph==='go'){ q.globalAlpha=.35+.3*Math.abs(Math.sin(g.t*5)); txt(q,String(Math.ceil(g.tl)),W/2,H*.3,66,'#fff','#e2574c'); q.globalAlpha=1; }
    // 剛開始的提示
    if(g.ph==='go'&&g.lv===1&&g.t<9&&!g.bot){ const s=TILT.n?'像轉方向盤一樣，左右轉手機':g.dr?'':'按住畫面左右拖，就是轉方向'; if(s&&!g.bn) txt(q,s,W/2,H*.3,21,'#fff','rgba(16,40,56,.8)'); } },
  // 開始前：把手機拿正
  ask(q,t){ const g=G, W=g.W, H=g.LH; q.fillStyle='rgba(14,34,50,.62)'; q.fillRect(-12,-12,W+24,H+24); const n=TILT.n, a=n?this.roll():Math.sin(t*2.6)*.42; q.save(); q.translate(W/2,H*.4); q.rotate(a); rr(q,-104,-54,208,108,20,'#22313e'); q.lineWidth=4; q.strokeStyle='#fff'; q.stroke(); rr(q,-90,-44,180,88,9,'#7cc4ef'); this.wheel(q,0,0,31,0); ci(q,-97,0,3,'#fff'); [-1,1].forEach(s=>{ ci(q,s*104,16,15,'#ffd9b8'); rr(q,s*104-12,16,24,34,12,'#ffd9b8'); }); q.restore();
    q.lineWidth=6; q.lineCap='round'; q.strokeStyle='#ffd23e'; [-1,1].forEach(s=>{ q.beginPath(); q.arc(W/2,H*.4,138,s<0?Math.PI*.9:-Math.PI*.1,s<0?Math.PI*1.1:Math.PI*.1); q.stroke(); [-1,1].forEach(e=>{ const A=(s<0?Math.PI:0)+e*Math.PI*.1, X=W/2+Math.cos(A)*138, Y=H*.4+Math.sin(A)*138; ci(q,X,Y,6,'#ffd23e'); }); });
    txt(q,TILT.pend?'請按「允許」':n?(g.okt>0?'很好，出發！':'手機橫著拿正'):'手機橫著拿，當方向盤',W/2,H*.76,29,'#fff','rgba(14,34,50,.8)'); txt(q,n?(g.okt>0||g.wa<2.5?'左手煞車、右手警笛':'或點一下畫面，直接出發'):'左手煞車、右手警笛',W/2,H*.76+34,17,'#ffe9a8','rgba(14,34,50,.8)'); }
};
Object.assign(PGR,{jam});
})();
