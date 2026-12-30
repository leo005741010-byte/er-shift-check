// 兩人麻將（2026-12-26 主任；12/29 換掉，12/30 放回來輪流）。照原來的程式，第一次玩才載入。
// 線上名單、收邀請、點數結算在 index.html「線上的同事」那一段，跟寵物優諾共用；邀請多一個 gm:'mj' 分辨是哪個遊戲。
(()=>{
const MJ_TURN=45, MJ_AWAY=55, LS_MJ='erCheck_mj', mjBn=b=>b?`1 分 ${b} 點`:'不賭';
{ const e=document.createElement('style'); e.textContent=`.mjt{display:inline-block;width:25px;height:34px;flex:none;vertical-align:top}
.mjp{display:flex;align-items:center;gap:7px;height:40px;flex:none;border-radius:12px;padding:0 10px 0 3px;background:rgba(0,0,0,.2);border:2px solid transparent;white-space:nowrap}
.mjp.on{border-color:#ffd23e}.mjp b{font-size:16px}.mjp i{font-style:normal;font-size:13px;font-weight:700;background:#c8322b;border-radius:6px;padding:1px 6px}.mjp em{font-style:normal;font-size:14px}.mjp u{text-decoration:none;font-size:14px;font-weight:700;color:#ffe27a}
.mjk{display:flex;flex:none}.mjk .mjt{width:7px;height:18px;overflow:hidden}
.mje{flex:1;min-width:0;display:flex;gap:7px}.mje>span{display:flex;min-width:0}.mje .mjt{flex:0 1 22px;width:22px;min-width:0;height:30px}
.mjc{flex:1;min-height:0;display:flex;flex-direction:column;gap:4px}
.mjd{flex:1 1 0;min-height:0;overflow:auto;display:flex;flex-wrap:wrap;align-content:flex-start;gap:2px;background:rgba(0,0,0,.13);border-radius:10px;padding:4px 5px}
.mjt.hot,.hot .mjt{outline:3px solid #ffd23e;border-radius:5px}.mjt.lst{outline:2px solid rgba(255,255,255,.75);border-radius:5px}
.mjg{display:flex;align-items:center;gap:8px;font-size:15px;padding:0 4px;white-space:nowrap}.mjg b{color:#ffe27a;font-size:17px}.mjg em{font-style:normal;font-weight:700;color:#ffd23e;font-variant-numeric:tabular-nums}
.mjn{display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px;font-weight:700;color:#ffe27a;margin-left:auto}.mjn span{display:inline-flex;align-items:flex-end;gap:1px}.mjn .mjt{width:21px;height:29px}.mjn small{color:#fff;font-size:13px}
.mjh{display:flex;justify-content:center;gap:2px;flex:none;padding-top:9px}
.mjh button{flex:0 1 46px;min-width:0;border:0;background:none;padding:0;cursor:pointer;line-height:0;transition:transform .1s}.mjh .mjt{width:100%;height:auto;aspect-ratio:44/60}.mjh button.up{transform:translateY(-9px)}.mjh button.up .mjt{outline:3px solid #ffd23e;border-radius:6px}.mjh button.nw{margin-left:8px}.mjh button.nw .mjt{outline:2.5px solid #7fe0ff;border-radius:6px}.mjh button.nw.up .mjt{outline-color:#ffd23e}
.mjw svg{width:120px;height:120px}
.mjz{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 6px;background:#1d6152;border-radius:12px;padding:8px 6px;margin:6px 0}.mjz>span{display:inline-flex;flex-wrap:wrap;justify-content:center}.mjz .mjt{width:25px;height:34px}
.mjy{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}.mjy span{background:#fff3da;color:#7a4a00;border-radius:999px;padding:2px 10px;font-size:14px}
.mjs{display:flex;justify-content:center;gap:34px}.mjs span{font-size:14px;color:var(--mut)}.mjs b{display:block;font-size:30px;line-height:1.2;color:var(--navy)}
.mjb .mjt{width:21px;height:29px;margin-left:1px}`; document.head.appendChild(e); }
// ---------- 兩人對戰麻將（2026-12-26 主任：寵物合體改成兩人麻將，可以跟線上的同事對戰）----------
// 牌：0–8 萬、9–17 筒、18–24 東南西北中發白、25–32 花。沒有條子（兩個人打比較快），一共 108 張，每人 16 張。
// 規則這一段是純計算：同一個 seed 加上同樣的出牌順序，兩支手機算出來的牌局一定一樣，所以雲端只要存「誰出了什麼」。
const MJ={
  KEEP:16, NM:[...'一二三四五六七八九'].map(c=>c+'萬').concat([...'一二三四五六七八九'].map(c=>c+'筒'),[...'東南西北中發白春夏秋冬梅蘭竹菊']),
  deal(seed,dl){ const w=[]; for(let t=0;t<25;t++) w.push(t,t,t,t); for(let t=25;t<33;t++) w.push(t);
    let a=seed>>>0; const rnd=()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
    for(let i=w.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [w[i],w[j]]=[w[j],w[i]]; }
    const S={w,h:[[],[]],m:[[],[]],f:[[],[]],d:[[],[]],dl,t:dl,ph:'dis',dr:null,last:null,kd:0,fin:null,n:0};
    for(let i=0;i<16;i++){ S.h[dl].push(w.shift()); S.h[1-dl].push(w.shift()); }
    [dl,1-dl].forEach(p=>{ for(let i=0;i<S.h[p].length;i++) while(S.h[p][i]>=25){ S.f[p].push(S.h[p][i]); S.h[p][i]=w.pop(); } S.h[p].sort((x,y)=>x-y); });
    this.draw(S,dl,0); return S; },
  left:S=>Math.max(0,S.w.length-MJ.KEEP),
  draw(S,p,tail){ for(;;){ if(!this.left(S)){ S.ph='end'; S.dr=null; S.fin={w:-1}; return; } const x=tail?S.w.pop():S.w.shift(); if(x>=25){ S.f[p].push(x); tail=1; continue; } S.h[p].push(x); S.dr=x; S.t=p; S.ph='dis'; S.last=null; return; } },
  cnt(h){ const c=new Array(25).fill(0); h.forEach(x=>c[x]++); return c; },
  // 能不能胡：拿一對、剩下全部是刻子或順子
  sets(c,i){ while(i<25&&!c[i]) i++; if(i>=25) return true; if(c[i]>=3){ c[i]-=3; const r=this.sets(c,i); c[i]+=3; if(r) return true; } if(i<18&&i%9<7&&c[i+1]&&c[i+2]){ c[i]--; c[i+1]--; c[i+2]--; const r=this.sets(c,i); c[i]++; c[i+1]++; c[i+2]++; if(r) return true; } return false; },
  win(h){ if(h.length%3!==2) return false; const c=this.cnt(h); for(let i=0;i<25;i++) if(c[i]>1){ c[i]-=2; const r=this.sets(c,0); c[i]+=2; if(r) return true; } return false; },
  waits(h){ const c=this.cnt(h), o=[]; for(let t=0;t<25;t++) if(c[t]<4&&this.win([...h,t])) o.push(t); return o; },
  // 現在輪到的人可以做什麼
  opts(S){ const o={h:0,p:0,k:0,c:[],a:[],x:[],n:0}; if(S.ph==='end') return o; const p=S.t, h=S.h[p], c=this.cnt(h), can=this.left(S)>0;
    if(S.ph==='dis'){ if(S.dr!=null){ o.h=this.win(h)?1:0; if(can){ for(let t=0;t<25;t++) if(c[t]===4) o.a.push(t); S.m[p].forEach(m=>{ if(m.k==='p'&&c[m.t]) o.x.push(m.t); }); } } return o; }
    const x=S.last.x; o.n=1; o.h=this.win([...h,x])?1:0; if(S.ph==='rob') return o;
    if(c[x]>=2) o.p=1; if(c[x]>=3&&can) o.k=1; if(x<18) for(let b=x-2;b<=x;b++) if(b>=0&&Math.floor(b/9)===Math.floor(x/9)&&b%9<7&&[b,b+1,b+2].every(y=>y===x||c[y])) o.c.push(b); return o; },
  // 出一手。m：d5 打牌、h 胡、n 過、p 碰、k 槓、c3 吃（順子最小那張）、a5 暗槓、x5 加槓。不合規則回傳 false，牌局不變
  play(S,m){ const k=String(m)[0], v=+String(m).slice(1), p=S.t, q=1-p, H=S.h[p], o=this.opts(S), rm=(x,n)=>{ for(let i=0;i<n;i++) H.splice(H.indexOf(x),1); };
    if(S.ph==='end') return false; if(k==='h'){ if(!o.h) return false; const self=S.ph==='dis', x=self?S.dr:S.last.x; if(!self){ H.push(x); if(S.ph==='claim') S.d[q].pop(); else { const g=S.m[q].find(y=>y.k==='x'&&y.t===x); g.k='p'; } } S.fin=Object.assign({w:p,x,self},this.tai(S,p,x,self,S.ph==='rob')); S.ph='end'; S.n++; return true; }
    if(S.ph==='dis'){
      if(k==='d'){ if(!H.includes(v)) return false; rm(v,1); H.sort((a,b)=>a-b); S.d[p].push(v); S.dr=null; S.kd=0; S.last={p,x:v}; S.t=q; S.ph='claim'; const z=this.opts(S); if(!z.h&&!z.p&&!z.k&&!z.c.length) this.draw(S,q,0); }
      else if(k==='a'){ if(!o.a.includes(v)) return false; rm(v,4); H.sort((a,b)=>a-b); S.m[p].push({k:'a',t:v}); S.kd=1; this.draw(S,p,1); }
      else if(k==='x'){ if(!o.x.includes(v)) return false; rm(v,1); H.sort((a,b)=>a-b); S.m[p].find(y=>y.k==='p'&&y.t===v).k='x'; S.dr=null; S.last={p,x:v}; S.t=q; S.ph='rob'; if(!this.opts(S).h){ S.kd=1; this.draw(S,p,1); } }
      else return false;
    } else if(k==='n'){ if(S.ph==='rob'){ S.kd=1; this.draw(S,q,1); } else this.draw(S,p,0); }
    else if(S.ph==='claim'){ const x=S.last.x;
      if(k==='p'&&o.p){ rm(x,2); S.m[p].push({k:'p',t:x}); } else if(k==='k'&&o.k){ rm(x,3); S.m[p].push({k:'k',t:x}); } else if(k==='c'&&o.c.includes(v)){ [v,v+1,v+2].forEach(y=>{ if(y!==x) rm(y,1); }); S.m[p].push({k:'c',t:v,x}); } else return false;
      S.d[q].pop(); S.ph='dis'; S.dr=null; S.last=null; if(k==='k'){ S.kd=1; this.draw(S,p,1); } }
    else return false;
    S.n++; return true; },
  // 算台：所有拆法裡挑台數最多的
  tai(S,p,x,self,rob){ const H=S.h[p], M=S.m[p], all=[...H,...M.map(m=>m.t)], c=this.cnt(H), suit=new Set(all.filter(t=>t<18).map(t=>t<9?0:1)), hon=all.some(t=>t>=18), B=[];
    if(M.every(m=>m.k==='a')) B.push(self?['門清自摸',3]:['門清',1]); else if(self) B.push(['自摸',1]);
    if(H.length===2&&!self&&M.every(m=>m.k!=='a')) B.push(['全求人',2]); if(S.kd&&self) B.push(['槓上開花',1]); if(rob) B.push(['搶槓',1]); if(self&&!this.left(S)) B.push(['海底撈月',1]);
    if(S.f[p].length) B.push(['花牌',S.f[p].length]); if(!suit.size) B.push(['字一色',16]); else if(suit.size===1) B.push(hon?['混一色',4]:['清一色',8]);
    const h2=H.slice(); h2.splice(h2.indexOf(x),1); const W=this.waits(h2).length; if(W===1&&H.length>2) B.push(['獨聽',1]);
    let best=null; const wind=p===S.dl?18:20, sum=L=>L.reduce((a,y)=>a+y[1],0);
    const done=(pr,T,R)=>{ const L=[], tr=[...T,...M.filter(m=>m.k!=='c').map(m=>m.t)], dn=tr.filter(t=>t>=22).length, wn=tr.filter(t=>t>=18&&t<22).length;
      if(dn===3) L.push(['大三元',8]); else if(dn===2&&pr>=22) L.push(['小三元',4]); else tr.filter(t=>t>=22).forEach(t=>L.push([this.NM[t]+'刻',1]));
      if(wn===4) L.push(['大四喜',16]); else if(wn===3&&pr>=18&&pr<22) L.push(['小四喜',8]); else if(tr.includes(wind)) L.push([this.NM[wind]+'風',1]);
      if(tr.length===5&&suit.size) L.push(['碰碰胡',4]);
      const inRun=R.some(b=>x<18&&x>=b&&x<=b+2), an=T.length-(!self&&T.includes(x)&&!inRun&&pr!==x?1:0)+M.filter(m=>m.k==='a').length; if(an>=3) L.push([['三','四','五'][an-3]+'暗刻',[2,5,8][an-3]]);
      if(!tr.length&&!hon&&!self&&!S.f[p].length&&W>1&&R.some(b=>x===b&&b%9<6||x===b+2&&b%9>0)) L.push(['平胡',2]);
      if(!best||sum(L)>sum(best)) best=L; };
    const go=(i,pr,T,R)=>{ while(i<25&&!c[i]) i++; if(i>=25){ if(pr>=0) done(pr,T,R); return; } if(pr<0&&c[i]>1){ c[i]-=2; go(i,i,T,R); c[i]+=2; } if(c[i]>2){ c[i]-=3; go(i,pr,[...T,i],R); c[i]+=3; } if(i<18&&i%9<7&&c[i+1]&&c[i+2]){ c[i]--; c[i+1]--; c[i+2]--; go(i,pr,T,[...R,i]); c[i]++; c[i+1]++; c[i+2]++; } };
    go(0,-1,[],[]); const L=[...B,...(best||[])], t=sum(L); return {L,tai:t,pt:t+3}; },
  // 還差幾張（電腦打牌用）
  shan(h,open){ const c=this.cnt(h), need=5-open; let best=99; const go=(i,s,d,pr)=>{ while(i<25&&!c[i]) i++; if(i>=25){ const u=Math.min(d,need-s); best=Math.min(best,2*(need-s)-u-(pr?1:0)); return; }
      const f=i<18, r=i%9; if(c[i]>2&&s<need){ c[i]-=3; go(i,s+1,d,pr); c[i]+=3; } if(f&&r<7&&c[i+1]&&c[i+2]&&s<need){ c[i]--; c[i+1]--; c[i+2]--; go(i,s+1,d,pr); c[i]++; c[i+1]++; c[i+2]++; }
      if(c[i]>1){ c[i]-=2; if(!pr) go(i,s,d,1); if(s+d<need) go(i,s,d+1,pr); c[i]+=2; } if(s+d<need&&f){ if(r<8&&c[i+1]){ c[i]--; c[i+1]--; go(i,s,d+1,pr); c[i]++; c[i+1]++; } if(r<7&&c[i+2]){ c[i]--; c[i+2]--; go(i,s,d+1,pr); c[i]++; c[i+2]++; } }
      const k=c[i]; c[i]=0; go(i+1,s,d,pr); c[i]=k; }; go(0,0,0,0); return best; },
  bestDis(S,p,H,open){ const c=this.cnt(H), seen=this.cnt([...S.d[0],...S.d[1],...S.m[1-p].flatMap(m=>m.k==='c'?[m.t,m.t+1,m.t+2]:[m.t,m.t,m.t])]); let b=null;
    [...new Set(H)].forEach(t=>{ const h=H.slice(); h.splice(h.indexOf(t),1); const s=this.shan(h,open), near=t<18?[[-2,1],[-1,2],[1,2],[2,1]].reduce((a,[o,w])=>{ const y=t+o; return a+(y>=0&&Math.floor(y/9)===Math.floor(t/9)&&y<18?c[y]*w:0); },0)+(t%9>1&&t%9<7?.6:0):0, v=s*100+(c[t]-1)*4+near-seen[t]*.7; if(!b||v<b.v) b={t,s,v}; }); return b; },
  bot(S){ const o=this.opts(S), p=S.t, H=S.h[p], op=S.m[p].length; if(o.h) return 'h'; if(S.ph==='rob') return 'n';
    if(S.ph==='dis'){ const b=this.bestDis(S,p,H,op); for(const t of o.a) if(this.shan(H.filter(y=>y!==t),op+1)<=b.s) return 'a'+t; for(const t of o.x){ const h=H.slice(); h.splice(h.indexOf(t),1); if(this.shan(h,op)<=b.s) return 'x'+t; } return 'd'+b.t; }
    const x=S.last.x, now=this.shan(H,op), rm=L=>{ const h=H.slice(); L.forEach(y=>h.splice(h.indexOf(y),1)); return h; }; let b=null; const tr=(m,L)=>{ const s=this.bestDis(S,p,rm(L),op+1).s; if(s<now&&(!b||s<b.s)) b={m,s}; };
    if(o.k&&this.shan(rm([x,x,x]),op+1)<=now-(x>=18?0:1)) return 'k'; if(o.p) tr('p',[x,x]); o.c.forEach(l=>tr('c'+l,[l,l+1,l+2].filter(y=>y!==x))); return b?b.m:'n'; }
};
const mjOpK=g=>g.seat?g.v.hk:g.v.gk, mjBase=g=>Math.min(g.cap,3*g.b);
function mjSettle(g){ const F=g.S.fin; if(!g.b||g.bot||g.sd||!F||F.w<0) return; g.sd=1; const x=Math.min(g.cap,F.pt*g.b), w=F.w===g.seat; g.win=w?x:-x; mjMove(g.v.id,g.win); if(w) write('PUT',`${MJP}due/${mjOpK(g)}/${g.v.id}`,{x:-x,n:me(),t:Date.now()}); else mjClr(g.v.id); }
// 答應或拒絕別人的邀請
async function mjAnswer(v,ok){ const n=me(); if(ok&&v.b&&mjFd()<3*v.b){ toast(`點數不夠，要有 ${3*v.b} 點才能賭`); return; } mjHide();
  try{ const g=await fb('GET',MJP+'g/'+v.hk); fb('DELETE',MJP+'inv/'+authKey(n)).catch(()=>{}); if(!g||g.id!==v.id||g.st!=='wait'){ if(ok) toast('對方已經取消了'); return; }
    await fb('PATCH',MJP+'g/'+v.hk,ok?{st:'on',f1:mjFd()}:{st:'no'}); if(!ok||me()!==n) return; if(!fvs||!fvs.pet) await openPet(); pgOpen('mj'); if(G&&G.k==='mj') mjStart(Object.assign(g,{st:'on',f1:mjFd()}),1); }catch(e){ toast('連不上雲端，等一下再試'); } }
function mjLobby(){ const g=G; g.st='lobby'; g.L=g.L||null; g.bye=()=>mjBye(g); $('pgv').classList.remove('mjx'); document.body.classList.remove('mjrot'); $('pg-pz').hidden=true; $('pg-hud').textContent=''; $('pg-c').innerHTML=''; mjList(); if(g.iv) return;
  g.iv=setInterval(()=>mjTick(g),1000); g.nl=0;
  const r=lsGet(LS_MJ,null); if(r&&r.who===me()&&Date.now()-r.t<20*60e3) fb('GET',MJP+'g/'+r.hk).then(v=>{ if(G===g&&g.st==='lobby'&&!g.wait&&v&&v.id===r.id&&v.st==='on'){ toast('接著打剛剛那一局'); mjStart(v,r.seat); } }).catch(()=>{}); }
function mjList(){ const g=G; if(!g||g.st!=='lobby') return; const D=PG.mj;
  if(g.wait){ mjCard(`<h3>等 ${esc(g.wait.n)} 回應</h3><p>${g.wait.b?`賭 ${mjBn(g.wait.b)}`:'不賭'}</p><div class="mjw">${petSvg({k:g.wait.p},{icon:1,mood:'joy'})}</div><p id="mj-wt"></p><button class="btn big outline" data-act="pg-m" data-m="cancel">取消</button>`); return; }
  const L=g.L, row=u=>`<button class="mju" data-act="pg-m" data-m="inv" data-k="${esc(u.key)}"${u.s==='y'?'':' disabled'}><span class="mjf">${petSvg({k:mjKind(u.k)},{icon:1})}</span><b>${esc(u.n)}</b><span>${u.s==='y'?'邀請':u.s==='p'?'打牌中':'點班中'}</span></button>`;
  const h=`<h3>${D.e} ${D.n}</h3><div class="mjl"><small>賭點數（你有 🪙 ${petPts(petRaw())}）</small><div class="mjq">${MJ_BET.map(b=>`<button class="chip${b===mjBet0()?' on':''}" data-act="pg-m" data-m="bet" data-b="${b}">${mjBn(b)}</button>`).join('')}</div></div><div class="mjl"><small>線上的同事</small>${!L?`<p>${g.off?'連不上雲端':'讀取中…'}</p>`:L.length?L.map(row).join(''):'<p>現在沒有人在線上</p>'}</div><button class="btn big" data-act="pg-m" data-m="bot">先跟電腦打一局</button><details class="mjr"${g.dt?' open':''}><summary>怎麼打</summary><ul class="pgi">${D.t.map(x=>`<li>${x}</li>`).join('')}</ul></details>${pgBoard('mj')}`;
  if(g.lh===h&&$('pg-o').querySelector('.mjl')) return; g.lh=h; const d=$('pg-o').querySelector('.mjr'), o=d&&d.open; mjCard(h); if(o) $('pg-o').querySelector('.mjr').open=true; }
async function mjWho(g){ try{ const v=await fb('GET',MJP+'on')||{}; if(G!==g) return; const k0=authKey(me()); g.off=0; g.L=Object.keys(v).map(key=>Object.assign({key},v[key])).filter(u=>u.key!==k0&&u.n&&u.v===MJV&&Math.abs(Date.now()-u.t)<100e3).sort((a,b)=>(a.s==='y'?0:1)-(b.s==='y'?0:1)||String(a.n).localeCompare(b.n,'zh-Hant')); }catch(e){ g.off=1; } if(G!==g||g.st!=='lobby') return; if(g.k==='un') unList(); else if(!g.wait) mjList(); }
async function mjInvite(key){ const g=G, u=(g.L||[]).find(x=>x.key===key); if(!u||g.wait) return; if(pgLock()){ toast('這一班還有單子沒點，點完再來玩'); return; } const b=mjBet0(); if(b&&mjFd()<3*b){ toast(`點數不夠，要有 ${3*b} 點才能賭`); return; }
  const hk=authKey(me()), v={v:MJV,id:mjId(),hk,h:me(),hp:petRaw().k,g:u.n,gk:key,gp:mjKind(u.k),st:'wait',sd:mjSeed(),dl:Math.random()<.5?0:1,sc:[0,0],b,f0:mjFd()}; const w=g.wait={b,n:u.n,p:v.gp,key,hk,id:v.id,till:Date.now()+MJ_INV*1000}; mjList(); mjBeat();
  try{ await fb('PUT',MJP+'g/'+hk,v); await fb('PUT',MJP+'inv/'+key,{v:MJV,gm:'mj',id:v.id,hk,n:me(),k:v.hp,b,t:Date.now()}); if(G!==g||g.wait!==w){ mjCancel(w); return; }
    w.live=mjLive(MJP+'g/'+hk,x=>{ if(G!==g||g.wait!==w||!x||x.id!==v.id) return; if(x.st==='on'){ w.live.close(); g.wait=null; mjStart(x,0); } else if(x.st==='no'){ w.live.close(); g.wait=null; toast(`${u.n} 現在不方便`); mjList(); } });
  }catch(e){ if(G===g&&g.wait===w){ g.wait=null; toast('連不上雲端，等一下再試'); mjList(); } } }
function mjCancel(w){ if(w.live) w.live.close(); fb('PATCH',MJP+'g/'+w.hk,{st:'x'}).catch(()=>{}); fb('GET',MJP+'inv/'+w.key).then(v=>{ if(v&&v.id===w.id) return fb('DELETE',MJP+'inv/'+w.key); }).catch(()=>{}); }

// ---- 牌局 ----
function mjStart(v,seat){ const g=G; if(!g||g.k!=='mj') return; koX(); (g.kot||[]).forEach(clearTimeout); g.shn=0; if(g.wait){ mjCancel(g.wait); g.wait=null; } clearTimeout(g.tm); const same=g.live&&g.v&&g.v.hk===v.hk&&!v.bot; if(g.live&&!same){ g.live.close(); g.live=null; }
  if(!g.iv){ g.bye=()=>mjBye(g); g.iv=setInterval(()=>mjTick(g),1000); }
  Object.assign(g,{st:'mj',v,seat,bot:!!v.bot,S:MJ.deal(v.sd,v.dl),sel:-1,gone:0,over:0,again:0,again2:0,out:[],at:Date.now(),paid:0,sd:0,win:0,b:0,cap:0,op:seat?{n:v.h,k:mjKind(v.hp)}:{n:v.g,k:mjKind(v.gp)}}); { const f=Math.min(+v.f0||0,+v.f1||0,MJ_CAP); if(!g.bot&&MJ_BET.includes(v.b)&&v.b&&f>=3*v.b){ g.b=v.b; g.cap=f; } } $('pg-o').hidden=true; $('pgv').classList.add('opq','mjx'); document.body.classList.add('mjrot');
  if(!g.bot){ lsSet(LS_MJ,{who:me(),hk:v.hk,id:v.id,seat,t:Date.now()}); if(!g.live) g.live=mjLive(MJP+'g/'+v.hk,x=>{ if(G===g) mjSync(x); }); if(v.l) mjSync(v); }
  mjBeat(); mjDraw(); mjNext(); }
function mjBot(sc,dl,k){ mjStart({bot:1,id:mjId(),sd:mjSeed(),dl:dl==null?(Math.random()<.5?0:1):dl,sc:sc||[0,0],h:me(),hp:petRaw().k,g:'電腦',gp:k||pgPick(Object.keys(PET_KIND).filter(x=>x!==petRaw().k))},0); }
function mjSync(x){ const g=G; if(!g||!g.S||g.bot||!x) return; if(x.id!==g.v.id){ if(g.over&&x.st==='on') mjStart(x,g.seat); return; }
  const S=g.S; let ch=0; for(;;){ const e=x.l&&x.l['m'+S.n]; if(!e||S.ph==='end') break; const i=String(e).indexOf(':'); if(e.slice(0,i)!==g.v.id||!MJ.play(S,e.slice(i+1))) break; ch=1; }
  if(ch){ g.at=Date.now(); g.gone=0; g.sel=-1; } if(x.r&&x.r['s'+(1-g.seat)]===g.v.id&&!g.again2){ g.again2=1; if(g.over) mjOver(1); }
  if(x.st==='x'&&g.gone!==2){ g.gone=2; if(g.b&&x.q===1-g.seat&&!g.sd&&S.ph!=='end'){ g.sd=1; g.win=mjBase(g); mjMove(g.v.id,g.win); mjClr(g.v.id); } ch=1; if(g.over) mjOver(1); } if(ch){ mjDraw(); mjNext(); } if(g.over&&g.again&&g.again2&&!g.seat) mjNew(); }
// 出一手：先在自己手機上動，再傳上去（沒網路就一直重試，順序不會亂）
function mjPlay(m){ const g=G, S=g.S; if(S.ph==='end'||S.t!==g.seat) return; const i=S.n; if(!MJ.play(S,m)) return; g.sel=-1; g.at=Date.now(); if(!g.bot){ g.out.push([i,m]); mjSend(g); } mjDraw(); mjNext(); }
async function mjSend(g){ if(g.snd) return; g.snd=1; const v=g.v, L=g.out; while(L.length&&g.v===v&&!g.bot){ try{ await fb('PUT',`${MJP}g/${v.hk}/l/m${L[0][0]}`,v.id+':'+L[0][1]); L.shift(); g.net=0; }catch(e){ if(!g.net){ g.net=1; if(G===g) mjDraw(); } if(g.dead&&(g.tr=(g.tr||0)+1)>5) break; await new Promise(r=>setTimeout(r,1800)); } } g.snd=0; if(g.out!==L&&g.out.length) mjSend(g); if(G===g&&g.S&&!g.over) mjDraw(); }
function mjNext(){ const g=G, S=g.S; clearTimeout(g.tm); if(S.ph==='end'){ mjSettle(g); if(!g.over) g.tm=setTimeout(()=>{ if(G===g&&g.S===S) mjOver(); },S.fin.w<0?500:1100); return; }
  if(g.bot&&S.t!==g.seat) g.tm=setTimeout(()=>{ if(G===g&&g.S===S&&g.bot&&S.t!==g.seat&&S.ph!=='end'){ MJ.play(S,MJ.bot(S)); g.at=Date.now(); mjDraw(); mjNext(); } },S.ph==='dis'?750:450); }
function mjTick(g){ if(G!==g){ clearInterval(g.iv); return; } if(g.who!==me()){ pgClose(); return; } if(document.hidden) return; const now=Date.now();
  if(g.st==='lobby'){ if(g.wait){ const s=Math.ceil((g.wait.till-now)/1000), e=$('mj-wt'); if(e) e.textContent=`${Math.max(0,s)} 秒`; if(s<=0){ const w=g.wait; g.wait=null; mjCancel(w); toast(`${w.n} 沒有回應`); mjList(); } } else if(now>=(g.nl||0)){ g.nl=now+5000; mjWho(g); } return; }
  const S=g.S; if(!S||g.bot) return; if(g.live&&g.live.old>45e3) g.live.kick(); if(g.over||g.gone===2) return; const s=(now-g.at)/1000, t=$('mj-tm');
  if(S.t===g.seat&&S.ph!=='end'){ const l=Math.ceil(MJ_TURN-s); if(t) t.textContent=l<=20?`${Math.max(0,l)} 秒`:''; if(l<=0){ const o=MJ.opts(S); mjPlay(o.h?'h':S.ph==='dis'?'d'+(S.dr!=null?S.dr:MJ.bestDis(S,g.seat,S.h[g.seat],S.m[g.seat].length).t):'n'); toast('時間到，自動出牌'); } }
  else if(S.ph!=='end'){ if(Math.floor(s)%8===7&&g.live) g.live.pull(); if(s>MJ_AWAY&&!g.gone){ g.gone=1; mjDraw(); } } }
function mjBye(g){ clearInterval(g.iv); clearTimeout(g.tm); if(g.wait){ mjCancel(g.wait); g.wait=null; } if(g.live) g.live.close(); if(g.S&&!g.bot&&g.st==='mj'&&g.who===me()){ lsSet(LS_MJ,null); if(g.gone!==2){ const q=g.b&&!g.gone&&!g.sd&&g.S.ph!=='end', x=q?mjBase(g):0; if(q){ g.sd=1; mjMove(g.v.id,-x); write('PUT',`${MJP}due/${mjOpK(g)}/${g.v.id}`,{x,n:me(),t:Date.now()}); toast(`中途離開算輸，−${x} 點`); } fb('PATCH',MJP+'g/'+g.v.hk,q?{st:'x',q:g.seat}:{st:'x'}).catch(()=>{}); } } }
function mjTake(){ const g=G; if(!g.gone||g.bot||g.over) return; if(g.gone!==2) fb('PATCH',MJP+'g/'+g.v.hk,{st:'x'}).catch(()=>{}); lsSet(LS_MJ,null); if(g.live) g.live.close(); g.live=null; g.bot=true; g.b=0; g.gone=0; g.op={n:'電腦',k:g.op.k}; mjDraw(); mjNext(); mjBeat(); }
async function mjNew(){ const g=G, S=g.S, v=g.v; if(g.nw) return; g.nw=1; const x=Object.assign({},v,{id:mjId(),st:'on',sd:mjSeed(),dl:S.fin.w<0?v.dl:S.fin.w,sc:mjSc(g)}); if(g.win){ x.f0=Math.max(0,x.f0+g.win); x.f1=Math.max(0,x.f1-g.win); } delete x.l; delete x.r;
  try{ await fb('PUT',MJP+'g/'+v.hk,x); if(G===g&&g.v===v) mjStart(x,0); }catch(e){ if(G===g) setTimeout(()=>{ if(G===g&&g.v===v&&g.gone!==2) mjNew(); },2000); } g.nw=0; }
const mjSc=g=>{ const a=toArrN(g.v.sc), F=g.S.fin; if(F&&F.w>=0) a[F.w]+=F.pt; return a; }, toArrN=s=>[+(s&&s[0])||0,+(s&&s[1])||0];
// 打完：點數和其他小遊戲一樣（每天前 3 局）；贏線上同事才算這週的勝場
function mjPay(g){ g.paid=1; g.got=0; lsSet(LS_MJ,null); const p=petRaw(); if(!p||petOK!==me()) return; const t=ymd(new Date()), n=p.gd===t?+p.gn||0:0; g.got=n<PG_FREE?PG_PT:0; petSave(Object.assign({gd:t,gn:Math.min(PG_FREE,n+1),fd:Math.min(9999,(+p.fd||0)+g.got)},n<PG_FREE?{m:petNow(p).m+5}:{}));
  if(!g.bot&&g.S.fin.w===g.seat&&!p.pv) pgPut('mj',0,1); }
function mjOver(re){ const g=G, S=g.S, F=S.fin, me0=g.seat, w=F.w; if(!re){ g.over=1; if(!g.paid) mjPay(g); g.shn=1; koShow(w<0?{k:'give',t:'流局',s:'牌摸完了，沒有人胡'}:w===me0?{k:'win',t:'胡了！',s:`${F.tai} 台，+${F.pt} 分`}:{k:'give',t:'輸了……',s:`${g.op.n} 胡了，${F.tai} 台`},()=>{ g.shn=0; mjOver(1); }); return; } if(g.shn) return; const sc=mjSc(g), H=w<0?[]:S.h[w].slice(); if(w>=0){ H.splice(H.lastIndexOf(F.x),1); H.sort((a,b)=>a-b); }
  const wait=g.again&&!g.again2, left=g.gone===2; mjCard(`<div class="mjo2"><div><h3>${w<0?'流局':w===me0?'🎉 你胡了！':`${esc(g.op.n)}胡了`}</h3>${w<0?'<p>牌摸完了，沒有人胡</p>':`<div class="mjz">${S.m[w].map(mjMeld).join('')}<span>${H.map(t=>mjT(t)).join('')}</span><span class="hot">${mjT(F.x)}</span></div><div class="mjy">${F.L.map(([n,v])=>`<span>${n} ${v}</span>`).join('')||'<span>沒有台</span>'}</div><p><b>${F.tai} 台，+${F.pt} 分</b></p>`}</div><div class="mjo"><div class="mjs"><span>你<b>${sc[me0]}</b></span><span>${esc(g.op.n)}<b>${sc[1-me0]}</b></span></div>${g.win?`<p class="mjv${g.win<0?' ng':''}">🪙 ${g.win>0?'+':'−'}${Math.abs(g.win)} 點</p>`:''}<p class="pgn">${g.got?`玩一局 +${g.got} 點`:'今天玩遊戲的點數拿完了'}</p>
  ${left?`<p>${esc(g.op.n)} 先離開了</p>`:`<button class="btn big" data-act="pg-m" data-m="again"${wait?' disabled':''}>${wait?`等 ${esc(g.op.n)}…`:g.again2?`${esc(g.op.n)} 想再來一局`:'再來一局'}</button>`}<button class="btn big outline" data-act="pg-m" data-m="lobby">回大廳</button></div></div>`); if(g.over&&g.again&&g.again2&&!g.seat) mjNew(); }
function mjBack(){ const g=G; if(!g||g.k!=='mj'||g.st!=='mj'||g.over) return false; if(g.ask){ g.ask=0; return false; } g.ask=1; mjCard(`<h3>這一局還沒打完</h3>${g.bot?'':g.b&&!g.gone?`<p>現在離開算輸，要給 ${esc(g.op.n)} ${mjBase(g)} 點</p>`:`<p>離開後，${esc(g.op.n)} 會改跟電腦打</p>`}<button class="btn big" data-act="pg-m" data-m="stay">繼續打</button><button class="btn big outline" data-act="pg-x">離開</button>`); return true; }
function mjAct(m,ds){ const g=G; if(!g||g.k!=='mj') return; const S=g.S;
  if(m==='bet'){ lsSet(LS_MJB,+ds.b); mjList(); return; } if(m==='inv'){ mjInvite(ds.k); return; } if(m==='bot'){ if(pgLock()){ toast('這一班還有單子沒點，點完再來玩'); return; } mjBot(); return; }
  if(m==='cancel'){ const w=g.wait; g.wait=null; if(w) mjCancel(w); mjList(); mjBeat(); return; } if(m==='stay'){ g.ask=0; $('pg-o').hidden=true; return; }
  if(m==='lobby'){ pgStop(); pgOpen('mj'); mjBeat(); return; }
  if(!S) return; if(m==='take'){ mjTake(); return; }
  if(m==='again'){ if(!g.over||g.again) return; if(pgLock()){ toast('這一班還有單子沒點，點完再來玩'); return; } if(g.bot){ mjBot(mjSc(g),S.fin.w<0?g.v.dl:S.fin.w,g.op.k); return; } g.again=1; mjOver(1); const go=()=>{ if(G===g&&g.over&&g.again) fb('PUT',`${MJP}g/${g.v.hk}/r/s${g.seat}`,g.v.id).catch(()=>setTimeout(go,2000)); }; go(); return; }
  if(m==='t'){ const i=+ds.i; if(g.sel===i&&S.t===g.seat&&S.ph==='dis'){ mjPlay('d'+S.h[g.seat][i]); return; } g.sel=g.sel===i?-1:i; mjDraw(); return; }
  if(m==='go'){ mjPlay(ds.v); } }

// ---- 畫面 ----
const mjName=t=>MJ.NM[t];
// 牌面用向量圖畫一次，之後重複使用
function mjDefs(){ if($('mj-defs')) return; const F='"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif', tx=(s,y,z,c)=>`<text x="22" y="${y}" font-size="${z}" font-weight="700" text-anchor="middle" fill="${c}" font-family='${F}'>${s}</text>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r*.62}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r*.34}" fill="${c}"/>`, B='#1d5fa8', G2='#1f8a4c', R='#c8322b';
  const P=[[[22,30,14,R]],[[22,17,8.5,G2],[22,43,8.5,B]],[[11,14,7,B],[22,30,7,R],[33,46,7,G2]],[[12.5,17,7.5,B],[31.5,17,7.5,G2],[12.5,43,7.5,G2],[31.5,43,7.5,B]],[[11,14,6.8,B],[33,14,6.8,G2],[22,30,6.8,R],[11,46,6.8,G2],[33,46,6.8,B]],[[13,13,6.8,G2],[31,13,6.8,G2],[13,31,6.8,R],[31,31,6.8,R],[13,47.5,6.8,R],[31,47.5,6.8,R]],[[9,10,5.6,G2],[22,15.5,5.6,G2],[35,21,5.6,G2],[13.5,35,6,R],[30.5,35,6,R],[13.5,49,6,R],[30.5,49,6,R]],[0,1,2,3].flatMap(i=>[[13,10.5+i*13,5.8,B],[31,10.5+i*13,5.8,B]]),[0,1,2].flatMap(i=>[[9,13+i*17,5.9,[G2,R,B][i]],[22,13+i*17,5.9,[G2,R,B][i]],[35,13+i*17,5.9,[G2,R,B][i]]])];
  const face=t=>t<9?tx('一二三四五六七八九'[t],27,24,'#1b3a57')+tx('萬',52,23,R):t<18?P[t-9].map(a=>dot(...a)).join(''):t<24?tx('東南西北中發'[t-18],42,34,t===22?R:t===23?G2:'#1b3a57'):t===24?`<rect x="9" y="10" width="26" height="40" rx="3" fill="none" stroke="${B}" stroke-width="4"/>`:tx('春夏秋冬梅蘭竹菊'[t-25],37,27,t<29?R:G2)+tx('1234'[(t-25)%4],54,14,'#5d7680');
  const d=document.createElement('div'); d.id='mj-defs'; d.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML=`<svg width="0" height="0" aria-hidden="true"><defs>${Array.from({length:33},(_,t)=>`<symbol id="mj${t}" viewBox="0 0 44 60"><rect x=".5" y=".5" width="43" height="59" rx="6" fill="#d3c6a4"/><rect x=".5" y=".5" width="43" height="56.5" rx="6" fill="#fffdf6"/>${face(t)}</symbol>`).join('')}<symbol id="mjb" viewBox="0 0 44 60"><rect width="44" height="60" rx="6" fill="#0c4651"/><rect x="3" y="3" width="38" height="52" rx="5" fill="#2c8c7c"/></symbol></defs></svg>`; document.body.appendChild(d); }
const mjT=(t,c)=>`<svg class="mjt${c?' '+c:''}" viewBox="0 0 44 60" role="img" aria-label="${t<0?'蓋著的牌':mjName(t)}"><use href="#mj${t<0?'b':t}"/></svg>`;
const mjMeld=m=>`<span>${m.k==='c'?[m.t,m.t+1,m.t+2].map(t=>mjT(t)).join(''):m.k==='a'?mjT(-1)+mjT(m.t)+mjT(m.t)+mjT(-1):mjT(m.t).repeat(m.k==='p'?3:4)}</span>`;
function mjDraw(){ const g=G, S=g.S; if(!S||!$('pg-c')) return; mjDefs(); const a=g.seat, b=1-a, sc=g.over?mjSc(g):toArrN(g.v.sc), my=S.t===a&&S.ph!=='end', o=my?MJ.opts(S):null, H=S.h[a], end=S.ph==='end'; $('pg-hud').textContent=`剩 ${MJ.left(S)} 張`;
  const seen=t=>H.filter(x=>x===t).length+[0,1].reduce((n,p)=>n+S.d[p].filter(x=>x===t).length+S.m[p].reduce((k,m)=>k+(m.k==='c'?(t>=m.t&&t<=m.t+2&&t<18?1:0):m.k==='a'&&p===b?0:m.t===t?(m.k==='p'?3:4):0),0),0);
  let h16=null; if(!end){ if(my&&S.ph==='dis'){ if(g.sel>=0){ h16=H.slice(); h16.splice(g.sel,1); } } else h16=H; } const W=h16?MJ.waits(h16):[];
  const side=(p,op)=>`<div class="mjp${S.t===p&&!end?' on':''}">${op?'<button class="mjx1" data-act="pg-x" aria-label="離開">‹</button>':''}<span class="mjf">${op?petSvg({k:g.op.k},{icon:1,mood:end&&S.fin.w===a?'low':'joy'}):petSvg(petRaw()||{k:'cat'},{icon:1,mood:end&&S.fin.w===b?'low':'joy'})}</span><b>${op?esc(g.op.n):'你'}</b>${S.dl===p?'<i>莊</i>':''}<em>${sc[p]} 分</em><div class="mje">${S.m[p].map(mjMeld).join('')}${S.f[p].length?`<span class="fl">${S.f[p].map(t=>mjT(t)).join('')}</span>`:''}</div>${op?`<span class="mjk">${S.h[p].map(()=>mjT(-1)).join('')}</span><u>剩 ${MJ.left(S)} 張</u>`:g.bot?'':`<u>${g.b?`🪙 ${petPts(petRaw())}・${mjBn(g.b)}`:g.v.b?'點數不夠，這局不賭':'不賭'}</u>`}</div>`;
  const dis=p=>`<div class="mjd">${S.d[p].map((t,i)=>mjT(t,S.last&&S.last.p===p&&S.ph==='claim'&&i===S.d[p].length-1?'hot':!S.last&&p!==S.t&&i===S.d[p].length-1?'lst':'')).join('')}</div>`;
  const B=[]; const bt=(v,l,c)=>B.push(`<button class="mjb${c?' '+c:''}" data-act="pg-m" data-m="go" data-v="${v}">${l}</button>`);
  if(o){ if(o.h) bt('h','胡','win'); if(o.p) bt('p','碰'); if(o.k) bt('k','槓'); o.a.forEach(t=>bt('a'+t,`暗槓${mjT(t)}`)); o.x.forEach(t=>bt('x'+t,`加槓${mjT(t)}`)); o.c.forEach(t=>bt('c'+t,`吃${[t,t+1,t+2].map(y=>mjT(y)).join('')}`)); if(o.n) bt('n','過','no'); if(S.ph==='dis'&&g.sel>=0) bt('d'+H[g.sel],`打 ${mjName(H[g.sel])}`,'no'); }
  const msg=end?'':g.gone?`<div class="mjg"><span>${esc(g.op.n)} ${g.gone===2?'先離開了'+(g.win>0?`，你贏 ${g.win} 點`:''):'好像去忙了'}</span><button class="btn mini" data-act="pg-m" data-m="take">換電腦接手</button></div>`:`<div class="mjg"><span>${g.net?'網路不穩，重新傳送中…':my?(S.ph==='dis'?'<b>換你出牌</b>':S.ph==='rob'?`<b>${esc(g.op.n)} 加槓，要搶嗎？</b>`:`<b>要${mjName(S.last.x)}嗎？</b>`):`${esc(g.op.n)} 想牌中…`}</span><em id="mj-tm"></em></div>`;
  $('pg-c').innerHTML=`<div class="mj">${side(b,1)}<div class="mjc">${dis(b)}${dis(a)}</div><div class="mja">${msg}${B.join('')}${W.length?`<div class="mjn">聽 ${W.map(t=>`<span>${mjT(t)}<small>${4-seen(t)}</small></span>`).join('')}</div>`:''}</div>${side(a)}<div class="mjh">${H.map((t,i)=>`<button class="${i===g.sel?'up':''}${S.dr!=null&&my&&S.ph==='dis'&&i===H.length-1?' nw':''}" data-act="pg-m" data-m="t" data-i="${i}" aria-label="${mjName(t)}">${mjT(t)}</button>`).join('')}</div></div>`; }
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&G&&G.k==='mj'){ G.at=Date.now(); if(G.live) G.live.kick(); if(G.wait&&G.wait.live) G.wait.live.kick(); } });
PGR.mj={lobby:mjLobby,ans:mjAnswer,back:mjBack,act:mjAct,dev:{MJ}};
})();
