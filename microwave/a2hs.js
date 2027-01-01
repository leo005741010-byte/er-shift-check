/* 「變成手機 App」教學（共用元件 a2hs.js，2026-12-02）
   第一次用手機打開連結會自動跳出教學，之後畫面最下面留一顆「變成手機 App」按鈕；已經從主畫面圖示開的就什麼都不顯示。
   會自己分：iPhone Safari／iPhone 其他瀏覽器／iPad／Android（能一鍵安裝就給按鈕）／三星瀏覽器／LINE 等 App 內建瀏覽器／電腦。
   用法：<script src="a2hs.js"></script> 放在主程式之前，內容讀到之後呼叫
     A2HS.init({name:'圖示底下的名字', andName:'manifest 裡的名字（和 name 不同才要）', color:'#0f766e', manifest:'manifest.json', bar:true, auto:true});
   ・manifest 只給 Android／電腦掛（iPhone 掛了會只存 start_url，連結 # 後面的代碼會不見）。頁面本身不要再寫 <link rel="manifest">。
   ・網址有 # 代碼時，頁面要自己把代碼記在 localStorage，沒有 # 就用記住的（Android 裝好的 App 從 start_url 開，跟瀏覽器共用儲存空間）。 */
(function(){
'use strict';
if(window.A2HS) return;
var ua=navigator.userAgent, ev=null, opt=null, done=false, tab='';
var IOS=/iP(hone|ad|od)/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var IPAD=IOS&&!/iPhone|iPod/.test(ua), AND=/Android/i.test(ua);
var LINE=/\bLine\//i.test(ua), INAPP=LINE||/FBAN|FBAV|FB_IAB|Instagram|MicroMessenger|; wv\)/i.test(ua);
var standalone=function(){ return !!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)); };
window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); ev=e; redraw(); });
window.addEventListener('appinstalled',function(){ ev=null; done=true; close(); var b=document.getElementById('a2-bar'); if(b) b.remove(); document.body.classList.remove('a2-pad'); });

var ic=function(p,f){ return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="'+(f?'currentColor':'none')+'" stroke="'+(f?'none':'currentColor')+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'; };
var I={ share:ic('<path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/>'), plus:ic('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>'),
  dots:ic('<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',1), vdots:ic('<circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>',1),
  menu:ic('<path d="M4 6h16M4 12h16M4 18h16"/>'), inst:ic('<path d="M12 4v9M8 9.5l4 4 4-4M5 19h14"/>') };
var k=function(icon,text){ return '<span class="a2-k">'+(icon?I[icon]:'')+(text?'<b>'+text+'</b>':'')+'</span>'; };
var esc=function(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
// LINE 看到網址有 openExternalBrowser=1 會交給手機的瀏覽器開
var extUrl=function(){ var q=location.search; if(!/openExternalBrowser=1/.test(q)) q=(q?q+'&':'?')+'openExternalBrowser=1'; return location.origin+location.pathname+q+location.hash; };

function steps(t){
  var nm='<b>'+esc(t==='and'?opt.andName:opt.name)+'</b>', last='手機桌面就有 '+nm+' 的圖示，以後點它就好';
  if(INAPP&&t===mine()) return LINE
    ?['<a class="a2-go" href="'+esc(extUrl())+'">'+(IOS?'用 Safari 開啟':'用瀏覽器開啟')+'</a>','沒有跳過去：點畫面角落的 '+k(IOS?'dots':'vdots')+'，選 '+k('','使用預設瀏覽器開啟'),'打開之後照畫面上的步驟做']
    :['點畫面角落的 '+k(IOS?'dots':'vdots')+'，選 '+k('',IOS?'在 Safari 開啟':'在瀏覽器開啟'),'找不到就 <button type="button" class="a2-go" data-a2="copy">複製連結</button> 貼到 '+(IOS?'Safari':'Chrome')+' 打開','打開之後照畫面上的步驟做'];
  if(t==='ios'){
    var other=IOS&&/CriOS|FxiOS|EdgiOS/.test(ua);
    var first=other?'點網址列旁邊的 '+k('share','分享')
      :IPAD?'點右上角的 '+k('share','分享')
      :'點下面的 '+k('dots')+'，再點 '+k('share','分享')+'<small>下面沒有 ⋯，就直接點 '+I.share+'</small>';
    return [first,'往下滑，點 '+k('plus','加入主畫面')+'<small>找不到：滑到最下面點「編輯動作」，把它加進來</small>',
      (other?'點 ':'「打開為網頁 App」開著，點 ')+k('','加入'),last];
  }
  if(t==='and'){
    if(ev&&t===mine()) return ['<button type="button" class="a2-go" data-a2="install">安裝</button>',last];
    if(/SamsungBrowser/i.test(ua)) return ['點右下角的 '+k('menu'),'點 '+k('plus','新增頁面至')+'，選 '+k('','主畫面'),'點 '+k('','新增'),last];
    return ['點右上角的 '+k('vdots'),'點 '+k('inst','安裝並建立捷徑')+'<small>有的手機寫「加到主畫面」</small>','點 '+k('','安裝'),last];
  }
  return [];
}
function mine(){ return IOS?'ios':AND?'and':''; }
function css(){
  if(document.getElementById('a2-css')) return;
  var s=document.createElement('style'); s.id='a2-css';
  s.textContent='.a2-pad{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}'
  +'#a2-bar{position:fixed;left:0;right:0;bottom:0;z-index:9990;display:flex;justify-content:center;padding:10px 14px calc(12px + env(safe-area-inset-bottom));pointer-events:none}'
  +'#a2-bar button{pointer-events:auto;width:100%;max-width:560px;min-height:52px;border:0;border-radius:14px;background:var(--a2);color:#fff;font-family:inherit;font-weight:700;font-size:18px;line-height:1.2;box-shadow:0 4px 14px rgba(0,0,0,.22);cursor:pointer}'
  +'#a2-mask{position:fixed;inset:0;z-index:9991;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center}'
  +'#a2-mask .a2-sheet{background:#fff;color:#16211f;width:100%;max-width:520px;max-height:90vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box;-webkit-overflow-scrolling:touch}'
  +'@media(min-width:620px){#a2-mask{align-items:center}#a2-mask .a2-sheet{border-radius:20px}}'
  +'#a2-mask h2{margin:0 0 14px;font-size:22px;line-height:1.3}'
  +'.a2-tabs{display:flex;gap:8px;margin:0 0 14px}.a2-tabs button{flex:1;min-height:44px;border:1px solid #cfd8d6;border-radius:12px;background:#fff;color:inherit;font-family:inherit;font-weight:600;font-size:17px;line-height:1;cursor:pointer}.a2-tabs button.on{background:var(--a2);border-color:var(--a2);color:#fff}'
  +'#a2-mask ol{list-style:none;margin:0;padding:0;counter-reset:a2}'
  +'#a2-mask li{counter-increment:a2;position:relative;padding:12px 0 12px 48px;font-size:18px;line-height:1.75;border-top:1px solid #e6ecea}#a2-mask li:first-child{border-top:0}'
  +'#a2-mask li:before{content:counter(a2);position:absolute;left:0;top:12px;width:34px;height:34px;border-radius:50%;background:var(--a2);color:#fff;font-weight:700;font-size:18px;line-height:34px;text-align:center}'
  +'#a2-mask li small{display:block;font-size:15px;line-height:1.5;color:#5d6b68}#a2-mask li small svg{width:17px;height:17px;vertical-align:-3px}'
  +'.a2-k{display:inline-flex;align-items:center;gap:6px;vertical-align:middle;padding:3px 10px;min-height:34px;border:1px solid #cfd8d6;border-radius:10px;background:#f3f7f6;line-height:1.2;white-space:nowrap;box-sizing:border-box}'
  +'.a2-go{display:inline-block;border:0;border-radius:12px;background:var(--a2);color:#fff!important;text-decoration:none;font-family:inherit;font-weight:700;font-size:18px;line-height:1.2;padding:12px 22px;cursor:pointer}'
  +'#a2-mask .a2-ok{display:block;width:100%;margin-top:16px;min-height:50px;border:1px solid #cfd8d6;border-radius:14px;background:#fff;color:inherit;font-family:inherit;font-weight:600;font-size:18px;line-height:1;cursor:pointer}'
  +'#a2-bar button:focus-visible,#a2-mask button:focus-visible,#a2-mask a:focus-visible{outline:3px solid #1d6fd1;outline-offset:2px}';
  document.head.appendChild(s);
}
function html(){
  var m=mine(), t=tab||m||'ios';
  return '<div class="a2-sheet" role="dialog" aria-modal="true" aria-label="變成手機 App"><h2>變成手機 App</h2>'
    +(m?'':'<div class="a2-tabs"><button type="button" data-a2="ios"'+(t==='ios'?' class="on"':'')+'>iPhone</button><button type="button" data-a2="and"'+(t==='and'?' class="on"':'')+'>Android</button></div>')
    +'<ol>'+(m?'':'<li>用手機打開這個連結</li>')+steps(t).map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ol>'
    +'<button type="button" class="a2-ok" data-a2="close">知道了</button></div>';
}
function redraw(){ var x=document.getElementById('a2-mask'); if(x) x.innerHTML=html(); }
function open(){
  if(!opt||document.getElementById('a2-mask')) return; css();
  var x=document.createElement('div'); x.id='a2-mask'; x.style.setProperty('--a2',opt.color); x.innerHTML=html();
  x.addEventListener('click',function(e){
    if(e.target===x){ close(); return; }
    var b=e.target.closest&&e.target.closest('[data-a2]'); if(!b) return; var a=b.getAttribute('data-a2');
    if(a==='close') close();
    else if(a==='ios'||a==='and'){ tab=a; redraw(); }
    else if(a==='install'&&ev){ var p=ev; p.prompt(); if(p.userChoice) p.userChoice.then(function(r){ ev=null; if(r&&r.outcome==='accepted') close(); else redraw(); },function(){}); }
    else if(a==='copy'){ copy(location.href,b); }
  });
  document.body.appendChild(x); var ok=x.querySelector('.a2-ok'); if(ok) ok.focus({preventScroll:true});
}
function copy(s,b){
  var ok=function(){ b.textContent='已複製'; };
  var old=function(){ var t=document.createElement('textarea'); t.value=s; t.style.cssText='position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try{ if(document.execCommand('copy')) ok(); }catch(e){} t.remove(); };
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(ok,old); else old();
}
function close(){ var x=document.getElementById('a2-mask'); if(x) x.remove(); if(opt) try{ localStorage.setItem(opt.key,'1'); }catch(e){} }
document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
function init(o){
  var first=!opt;
  opt={name:o.name||document.title,andName:o.andName||o.name||document.title,color:o.color||'#0f766e',bar:o.bar!==false,auto:o.auto!==false,key:o.key||('a2hs_seen:'+location.pathname)};
  var tt=document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if(!tt){ tt=document.createElement('meta'); tt.name='apple-mobile-web-app-title'; document.head.appendChild(tt); }
  tt.content=opt.name;   // iPhone 加到主畫面時帶出來的名字
  if(!first||done||standalone()) return;
  if(o.manifest&&!IOS&&!document.querySelector('link[rel=manifest]')){ var l=document.createElement('link'); l.rel='manifest'; l.href=o.manifest; document.head.appendChild(l); }
  css();
  if(opt.bar){ var b=document.createElement('div'); b.id='a2-bar'; b.style.setProperty('--a2',opt.color); b.innerHTML='<button type="button">📲 變成手機 App</button>';
    b.firstChild.addEventListener('click',open); document.body.appendChild(b); document.body.classList.add('a2-pad'); }
  var seen=false; try{ seen=!!localStorage.getItem(opt.key); }catch(e){}
  if(opt.auto&&!seen&&mine()) setTimeout(open,500);   // 電腦不自動跳，按按鈕才看
}
window.A2HS={init:init,open:open,close:close};
})();
