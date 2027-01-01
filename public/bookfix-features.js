/* Shoppers Ocean front-end restoration. Extracted from the last known feature-complete bookfix Worker version 106. Each module is self-contained. */
/* BODY — restored from Shoppers Ocean bookfix version 106 */
(function(){
  var SID='so-intro-style';
  function css(){
    if(document.getElementById(SID)) return;
    var st=document.createElement('style'); st.id=SID;
    st.textContent='.so-book-intro{font-family:"Poppins","Inter","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif!important;font-size:15px!important;line-height:1.7!important;color:#000!important;font-weight:400!important;letter-spacing:.005em;}.so-book-intro,.so-book-intro *{color:#000!important;}@media(min-width:640px){.so-book-intro{font-size:18px!important;line-height:1.72!important;}}.so-intro-clamp{display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;}.so-book-intro a[href^="/book/"]{color:#1d4ed8!important;font-weight:600!important;font-size:.9em!important;}';
    (document.head||document.documentElement).appendChild(st);
  }
  function report(o){ try{ fetch('/book/__cfdiag',{method:'POST',body:JSON.stringify(o)}); }catch(e){} }
  function fullFromPayload(prefix){
    var sc=document.querySelectorAll('script');
    for(var i=0;i<sc.length;i++){
      var t=sc[i].textContent||'';
      var idx=t.indexOf(prefix);
      if(idx<0) continue;
      var o='',j=idx;
      while(j<t.length){
        var c=t.charAt(j);
        if(c==='\\'){ o+=t.charAt(j+1); j+=2; continue; }
        if(c==='"') break;
        o+=c; j++;
      }
      if(o.length>prefix.length+20) return o;
    }
    return null;
  }
  function list(){
    var res=[], ds=document.querySelectorAll('div.mt-2');
    for(var i=0;i<ds.length;i++){
      var d=ds[i], a=d.querySelector('a[href^="/book/"]');
      if(!a) continue;
      if((a.textContent||'').replace(/\s+/g,' ').trim().toLowerCase()!=='read more') continue;
      res.push({d:d,a:a});
    }
    return res;
  }
  function decorate(d,a){
    if(d.getAttribute('data-so-intro')==='1') return false;
    d.setAttribute('data-so-intro','1');
    d.className=d.className+' so-book-intro';
    var span=document.createElement('span');
    span.className='so-intro-clamp';
    var nodes=[];
    for(var n=d.firstChild;n&&n!==a;n=n.nextSibling) nodes.push(n);
    var raw='';
    for(var k=0;k<nodes.length;k++){ raw+=(nodes[k].textContent||''); span.appendChild(nodes[k]); }
    d.insertBefore(span,a);
    var pre=raw.replace(/\.\.\.$/,'').replace(/\s+$/,'');
    if(pre.length>=40){
      var full=fullFromPayload(pre);
      if(full&&full.length>pre.length){ span.textContent=full.replace(/\s+$/,'')+'\u2026'; }
    }
    return true;
  }
  function apply(){
    if(location.pathname!=='/'&&location.pathname!=='') return null;
    css();
    var l=list(), n=0;
    for(var i=0;i<l.length;i++){ if(decorate(l[i].d,l[i].a)) n++; }
    return {cards:l.length,decorated:n};
  }
  function apiExtend(){
    try{
      fetch('/api/homepage_sections',{headers:{accept:'application/json'}}).then(function(r){return r.json();}).then(function(data){
        var map={};
        (function walk(o){
          if(!o||typeof o!=='object') return;
          if(Array.isArray(o)){ for(var i=0;i<o.length;i++) walk(o[i]); return; }
          if(o.id!=null&&typeof o.description==='string'&&o.description.length>0) map[String(o.id)]=o.description;
          for(var k in o) walk(o[k]);
        })(data);
        var keys=Object.keys(map);
        if(!keys.length) return;
        var ds=document.querySelectorAll('div[data-so-intro="1"]');
        for(var i=0;i<ds.length;i++){
          var d=ds[i], a=d.querySelector('a[href^="/book/"]'); if(!a) continue;
          var id=(a.getAttribute('href')||'').split('/').pop().split('?')[0];
          var full=map[id]; if(!full) continue;
          var span=d.querySelector('.so-intro-clamp'); if(!span) continue;
          if(full.length>span.textContent.length) span.textContent=full.replace(/\s+$/,'')+'\u2026';
        }
        report({p:location.pathname,api:keys.length});
      }).catch(function(){});
    }catch(e){}
  }
  var t=null, done=false;
  function sched(){ if(t) return; t=setTimeout(function(){ t=null; try{ var r=apply(); if(r&&r.cards&&!done){ done=true; apiExtend(); report({p:location.pathname,cards:r.cards,decorated:r.decorated}); } }catch(e){} },150); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',sched);
  sched(); window.addEventListener('load',sched);
  try{ new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  var n=0,iv=setInterval(function(){ sched(); if(++n>240) clearInterval(iv); },500);
})();

/* BALLS — restored from Shoppers Ocean bookfix version 106 */
(function(){
  var HTML = "<section id=\"language-balls\" class=\"so-lang-section\"><style>.so-lang-section{position:relative;padding:30px 10px 34px;overflow:hidden;isolation:isolate;background:linear-gradient(180deg,#f8fafc 0%,#ffffff 60%,#f8fafc 100%);}.so-lang-inner{max-width:1120px;margin:0 auto;position:relative;z-index:1;}.so-lang-title{margin:0 0 10px;text-align:center;font-family:inherit;font-size:clamp(24px,6.4vw,38px);font-weight:900;letter-spacing:-.02em;line-height:1.15;color:#1d4ed8;background:linear-gradient(90deg,#b45309 0%,#b91c1c 26%,#6d28d9 56%,#1d4ed8 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 6px rgba(29,78,216,.3));}.so-lang-sub{display:block;max-width:94%;margin:0 auto 16px;text-align:center;font-family:inherit;font-size:clamp(14px,4vw,19px);font-weight:800;line-height:1.5;color:#4c1d95;}.so-lang-subtext{background:linear-gradient(90deg,#9a3412 0%,#9d174d 34%,#5b21b6 68%,#1e3a8a 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}.so-lang-grid{position:relative;height:360px;margin:0 auto;max-width:1120px;border-radius:22px;background:radial-gradient(120% 90% at 50% 0%,rgba(59,130,246,.07),rgba(255,255,255,0) 70%);}@media (min-width:640px){.so-lang-grid{height:300px;}}.so-lang-card{position:absolute;left:0;top:0;width:62px;height:62px;text-decoration:none;color:#fff;-webkit-tap-highlight-color:transparent;will-change:transform;}@media (min-width:640px){.so-lang-card{width:74px;height:74px;}}.so-lang-face{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;height:100%;border-radius:50%;padding:5px;text-align:center;background:radial-gradient(circle at 32% 26%, var(--so-from,#60a5fa) 0%, var(--so-to,#1d4ed8) 78%);box-shadow:0 10px 18px -8px rgba(15,23,42,.55),inset 0 -7px 14px rgba(0,0,0,.22), inset 0 7px 14px rgba(255,255,255,.28);transition:box-shadow .2s ease;}.so-lang-face::before{content:'';position:absolute;top:9%;left:16%;width:44%;height:32%;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 42% 42%, rgba(255,255,255,.8), rgba(255,255,255,0) 72%);}.so-lang-card:active .so-lang-face{box-shadow:0 18px 28px -10px rgba(15,23,42,.7),inset 0 -7px 14px rgba(0,0,0,.22), inset 0 7px 14px rgba(255,255,255,.4);}.so-lang-flag{flex:none;display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.94);font-size:11px;line-height:1;box-shadow:0 1px 4px rgba(0,0,0,.25);}@media (min-width:640px){.so-lang-flag{width:26px;height:26px;font-size:13px;}}.so-lang-name{font-size:8.5px;font-weight:800;line-height:1.1;letter-spacing:0;text-shadow:0 1px 2px rgba(0,0,0,.3);max-width:100%;word-break:break-word;}@media (min-width:640px){.so-lang-name{font-size:9.5px;}}</style><div class=\"so-lang-inner\"><h2 class=\"so-lang-title\">Books in Your Language</h2><p class=\"so-lang-sub\"><span class=\"so-lang-subtext\">Ten languages, one shelf. Tap a ball to see every book we publish in it.</span></p><div class=\"so-lang-grid\"><a class=\"so-lang-card\" style=\"--so-from:#fbbf24;--so-to:#d97706\" href=\"/bookShelf?lang=Bengali&amp;source=homepage\" aria-label=\"Books in Bengali\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇧🇩</span><span class=\"so-lang-name\">Bengali</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#60a5fa;--so-to:#1d4ed8\" href=\"/bookShelf?lang=English&amp;source=homepage\" aria-label=\"Books in English\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇬🇧</span><span class=\"so-lang-name\">English</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#818cf8;--so-to:#4338ca\" href=\"/bookShelf?lang=French&amp;source=homepage\" aria-label=\"Books in French\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇫🇷</span><span class=\"so-lang-name\">French</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#94a3b8;--so-to:#1e293b\" href=\"/bookShelf?lang=German&amp;source=homepage\" aria-label=\"Books in German\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇩🇪</span><span class=\"so-lang-name\">German</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#fb923c;--so-to:#c2410c\" href=\"/bookShelf?lang=Hindi&amp;source=homepage\" aria-label=\"Books in Hindi\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇮🇳</span><span class=\"so-lang-name\">Hindi</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#f87171;--so-to:#b91c1c\" href=\"/bookShelf?lang=Indonesian&amp;source=homepage\" aria-label=\"Books in Indonesian\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇮🇩</span><span class=\"so-lang-name\">Indonesian</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#4ade80;--so-to:#15803d\" href=\"/bookShelf?lang=Italian&amp;source=homepage\" aria-label=\"Books in Italian\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇮🇹</span><span class=\"so-lang-name\">Italian</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#fb7185;--so-to:#be123c\" href=\"/bookShelf?lang=Japanese&amp;source=homepage\" aria-label=\"Books in Japanese\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇯🇵</span><span class=\"so-lang-name\">Japanese</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#2dd4bf;--so-to:#0f766e\" href=\"/bookShelf?lang=Portuguese&amp;source=homepage\" aria-label=\"Books in Portuguese\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇵🇹</span><span class=\"so-lang-name\">Portuguese</span></span></a><a class=\"so-lang-card\" style=\"--so-from:#facc15;--so-to:#a16207\" href=\"/bookShelf?lang=Spanish&amp;source=homepage\" aria-label=\"Books in Spanish\"><span class=\"so-lang-face\"><span class=\"so-lang-flag\" aria-hidden=\"true\">🇪🇸</span><span class=\"so-lang-name\">Spanish</span></span></a></div></div></section>";
  var raf = null, balls = [], box = null, W = 0, H = 0, SIZE = 0;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}
  function hideSubscribe(){
    var els = document.querySelectorAll('a,button');
    for (var i=0;i<els.length;i++){
      var t = (els[i].textContent || '').replace(/\s+/g,' ').trim().toLowerCase();
      if (t === 'subscribe now' || t === 'subscribe') {
        var n = els[i], target = n;
        for (var k=0;k<6 && n;k++){
          var cs = null;
          try { cs = window.getComputedStyle(n); } catch(e){}
          if (cs && (cs.position === 'fixed' || cs.position === 'sticky')) { target = n; break; }
          n = n.parentElement;
        }
        target.style.display = 'none';
      }
    }
  }
  function findTrending(){
    var hs = document.querySelectorAll('h1,h2,h3');
    for (var --- TRUNCATED --- 14,508 chars

/* AUTH — restored from Shoppers Ocean bookfix version 106 */
(function(){
  var p = location.pathname;
  if (!/sign-?in|sign-?up|login|register/i.test(p)) return;
  function clearBg(el){
    el.style.setProperty('background','transparent','important');
    el.style.setProperty('background-image','none','important');
    el.style.setProperty('background-color','transparent','important');
  }
  function highlight(){
    var want = /sign-?up|register|create/i.test(p) ? 'sign up' : 'sign in';
    var hs = document.querySelectorAll('h1,h2,h3,legend');
    for (var i=0;i<hs.length;i++){
      var t = (hs[i].textContent || '').replace(/\s+/g,' ').trim().toLowerCase();
      if (t === want || t === 'create account'){
        var h = hs[i];
        h.style.transition = 'transform .35s ease, color .35s ease, text-shadow .35s ease';
        h.style.transform = 'scale(1.14)';
        h.style.color = '#1d4ed8';
        h.style.textShadow = '0 0 20px rgba(29,78,216,.6)';
        setTimeout(function(){ h.style.transform=''; h.style.color=''; h.style.textShadow=''; }, 1800);
        return;
      }
    }
  }
  function build(){
    if (document.getElementById('so-home-bg')) return;
    var form = document.querySelector('form');
    if (!form) return;
    var card = form;
    for (var i=0;i<8 && card.parentElement;i++){
      if (window.getComputedStyle(card).backgroundColor === 'rgb(255, 255, 255)') break;
      card = card.parentElement;
    }
    var el = card.parentElement;
    while (el && el !== document.documentElement){ clearBg(el); el = el.parentElement; }
    clearBg(document.body);
    document.documentElement.style.setProperty('background','transparent','important');
    var hd = document.querySelectorAll('header,nav');
    for (var j=0;j<hd.length;j++){ hd[j].style.display = 'none'; }
    var all = document.querySelectorAll('div,main,section');
    for (var k=0;k<all.length;k++){
      var n = all[k];
      if (n === card || card.contains(n)) continue;
      var r = n.getBoundingClientRect();
      if (r.width < window.innerWidth * 0.7 || r.height < window.innerHeight * 0.4) continue;
      var bg = window.getComputedStyle(n).backgroundColor;
      var mm = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(bg || '');
      if (mm){ var rr=+mm[1], gg=+mm[2], bb=+mm[3]; if (bb>120 && bb>rr+30 && bb>gg+10) clearBg(n); }
    }
    var fr = document.createElement('iframe');
    fr.id = 'so-home-bg';
    fr.src = '/';
    fr.setAttribute('aria-hidden','true');
    fr.setAttribute('tabindex','-1');
    fr.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;border:0;z-index:-2;pointer-events:none;';
    document.body.appendChild(fr);
    var dim = document.createElement('div');
    dim.setAttribute('aria-hidden','true');
    dim.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;background:rgba(255,255,255,.45);z-index:-1;pointer-events:none;';
    document.body.appendChild(dim);
    highlight();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  build();
  setTimeout(build, 600);
  setTimeout(build, 1400);
})();

/* SOUND — restored from Shoppers Ocean bookfix version 106 */
(function(){
  var NEW='https://raw.githubusercontent.com/vaibhava1984/shoppersocean/main/public/pageturning.mp3';
  function fix(u){ try{ if(typeof u==='string' && /\.mp3/i.test(u) && u.indexOf('pageturning.mp3')<0) return NEW; }catch(e){} return u; }
  try{
    var OA=window.Audio;
    if(OA){
      var NA=function(src){ var a=new OA(); try{ if(src) a.src=fix(src); }catch(e){} return a; };
      NA.prototype=OA.prototype;
      window.Audio=NA;
    }
  }catch(e){}
  try{
    var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
    if(d&&d.set){
      Object.defineProperty(HTMLMediaElement.prototype,'src',{ configurable:true, get:d.get, set:function(v){ try{ return d.set.call(this, fix(v)); }catch(e){ return d.set.call(this, v); } } });
    }
  }catch(e){}
  try{
    document.addEventListener('play', function(e){
      var el=e.target;
      if(el && el.tagName==='AUDIO'){
        var s=el.currentSrc||el.getAttribute('src')||'';
        if(/\.mp3/i.test(s) && s.indexOf('pageturning.mp3')<0){ try{ el.src=NEW; el.play(); }catch(x){} }
      }
    }, true);
  }catch(e){}
})();

/* ADMINFIX — restored from Shoppers Ocean bookfix version 106 */
(function(){
var HIDE=['Enter the book price in Indian rupees and US dollars','Set the exact price for this book in Indian rupees and US dollars','Book prices by currency'];
function norm(s){return (s||'').replace(/\s+/g,' ').trim();}
function hasField(e){return !!e.querySelector('input,select,textarea,button');}
function hideEl(e){e.style.setProperty('display','none','important');e.setAttribute('data-cfhide','1');}
function killTextNode(ph){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null,false),n;while((n=w.nextNode())){var t=norm(n.nodeValue);if(!t||t.indexOf(ph)<0)continue;var p=n.parentElement;if(!p)continue;if(p.tagName==='SCRIPT'||p.tagName==='STYLE')continue;if(!hasField(p)){hideEl(p);}else{n.nodeValue='';}return true;}return false;}
function killElement(ph){var els=document.querySelectorAll('p,div,li,section,small,h1,h2,h3,h4,h5,h6,label,span');var best=null,bestH=1e9;for(var i=0;i<els.length;i++){var e=els[i];if(e.getAttribute('data-cfhide')==='1')continue;var t=norm(e.textContent);if(!t||t.indexOf(ph)<0)continue;if(e.offsetHeight<bestH){best=e;bestH=e.offsetHeight;}}if(!best)return false;if(!hasField(best)){hideEl(best);return true;}var w=document.createTreeWalker(best,NodeFilter.SHOW_TEXT,null,false),n,ok=false;while((n=w.nextNode())){if(norm(n.nodeValue).indexOf(ph)>-1){n.nodeValue='';ok=true;}}return ok;}
function hideNotes(){for(var i=0;i<HIDE.length;i++){var ph=HIDE[i];if(killTextNode(ph))continue;killElement(ph);}}
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
var DOW=['S','M','T','W','T','F','S'];
function pad(n){return ('0'+n).slice(-2);}
function dmy(d){return pad(d.getDate())+'-'+pad(d.getMonth()+1)+'-'+d.getFullYear();}
function parseVal(v){
v=String(v||'').trim();
var m=v.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
if(m)return new Date(+m[3],+m[2]-1,+m[1]);
m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
if(m)return new Date(+m[1],+m[2]-1,+m[3]);
return null;
}
function isDateInput(t){
if(!t||t.tagName!=='INPUT')return false;
var ty=(t.type||'').toLowerCase();
if(ty==='file'||ty==='hidden'||ty==='checkbox'||ty==='radio'||ty==='submit'||ty==='button'||ty==='reset')return false;
var v=String(t.value||'').trim();
if(/^\d{1,2}-\d{1,2}-\d{4}$/.test(v))return true;
if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(v))return true;
var p=t.parentElement,h=0;
while(p&&h<4){
var txt=norm(p.textContent);
if(txt.indexOf('Published Date')>-1&&txt.length<220)return true;
p=p.parentElement;h++;
}
return false;
}
var pop=null,cur=new Date(),tgt=null;
function closePop(){if(pop&&pop.parentNode){pop.parentNode.removeChild(pop);}pop=null;}
function setVal(inp,v){
if(!inp||!document.body.contains(inp))return;
var prev=inp.value;
try{var d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');if(d&&d.set){d.set.call(inp,v);}else{inp.value=v;}}catch(e){try{inp.value=v;}catch(x){}}
try{if(inp._valueTracker){inp._valueTracker.setValue(prev);}}catch(e){}
try{inp.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){}
try{inp.dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}
try{var ks=Object.keys(inp);for(var i=0;i<ks.length;i++){if(ks[i].indexOf('__reactProps$')===0){var pr=inp[ks[i]];if(pr&&typeof pr.onChange==='function'){pr.onChange({target:inp,currentTarget:inp,nativeEvent:{target:inp},preventDefault:function(){},stopPropagation:function(){}});}break;}}}catch(e){}
}
function position(){if(!pop||!tgt)return;var r=tgt.getBoundingClientRect();var w=pop.offsetWidth||268;var h=pop.offsetHeight||300;var left=Math.min(Math.max(8,r.left),window.innerWidth-w-8);var top=r.bottom+6;if(top+h>window.innerHeight-8){top=Math.max(8,r.top-h-6);}pop.style.left=left+'px';pop.style.top=top+'px';}
function renderCal(){
if(!pop)return;
var y=cur.getFullYear(),m=cur.getMonth();
var first=new Date(y,m,1).getDay();
var days=new Date(y,m+1,0).getDate();
var selDate=tgt?parseVal(tgt.value):null;
var sel=selDate?dmy(selDate):'';
var today=dmy(new Date());
var h='';
h+='<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:linear-gradient(135deg,#6a1b6d,#a52a5f);color:#fff">';
h+='<button type="button" data-nav="-1" style="width:26px;height:26px;border-radius:50%;border:none;background:rgba(255,255,255,.18);color:#fff;font-size:15px;line-height:1;cursor:pointer">&#8249;</button>';
h+='<div style="font-weight:700;font-size:13px">'+MON[m]+' '+y+'</div>';
h+='<button type="button" data-nav="1" style="width:26px;height:26px;border-radius:50%;border:none;background:rgba(255,255,255,.18);color:#fff;font-size:15px;line-height:1;cursor:pointer">&#8250;</button>';
h+='</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;padding:6px 6px 2px">';
for(var d=0;d<7;d++){h+='<div style="text-align:center;font-size:10px;font-weight:700;color:#a52a5f;padding:2px 0">'+DOW[d]+'</div>';}
for(var i=0;i<first;i++){h+='<div></div>';}
for(var day=1;day<=days;day++){var di=dmy(new Date(y,m,day));var isSel=di===sel;var isTod=di===today;var bg=isSel?'#1e6fd9':(isTod?'#fdf1cf':'transparent');var col=isSel?'#fff':'#2a0d47';var bd=isTod&&!isSel?'1px solid #e8c15a':'1px solid transparent';h+='<button type="button" data-day="'+di+'" style="padding:5px 0;border-radius:7px;border:'+bd+';background:'+bg+';color:'+col+';font-size:12px;font-weight:600;cursor:pointer;-webkit-tap-highlight-color:transparent">'+day+'</button>';}
h+='</div><div style="display:flex;gap:6px;padding:6px 8px 8px">';
h+='<button type="button" data-act="today" style="flex:1;padding:5px 0;border-radius:7px;border:1px solid #e8c15a;background:#fff8e6;color:#8a5a00;font-size:11px;font-weight:700;cursor:pointer">Today</button>';
h+='<button type="button" data-act="close" style="flex:1;padding:5px 0;border-radius:7px;border:1px solid #f0c4c4;background:#fff2f2;color:#a52a5f;font-size:11px;font-weight:700;cursor:pointer">Close</button>';
h+='</div>';
pop.innerHTML=h;
}
function openCal(inp){
closePop();tgt=inp;
var d=parseVal(inp.value);
cur=d?new Date(d.getFullYear(),d.getMonth(),1):new Date();
pop=document.createElement('div');
pop.setAttribute('data-cfcal','1');
pop.style.cssText='position:fixed;z-index:2147483000;width:min(268px,92vw);background:#fff;border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.35);font-family:system-ui,sans-serif;overflow:hidden;color:#2a0d47';
document.body.appendChild(pop);
renderCal();position();
}
document.addEventListener('click',function(e){
var t=e.target;
if(pop){
if(pop.contains(t))return;
if(t&&t.getAttribute&&t.getAttribute('data-nav')!==null){var b=t;var dir=b.getAttribute('data-nav')==='1'?1:-1;e.preventDefault();e.stopPropagation();cur=new Date(cur.getFullYear(),cur.getMonth()+dir,1);renderCal();position();return;}
if(t&&t.getAttribute&&t.getAttribute('data-day')){e.preventDefault();e.stopPropagation();setVal(tgt,t.getAttribute('data-day'));closePop();return;}
if(t&&t.getAttribute&&t.getAttribute('data-act')){e.preventDefault();e.stopPropagation();if(t.getAttribute('data-act')==='today'){setVal(tgt,dmy(new Date()));}closePop();return;}
if(tgt&&t===tgt)return;
closePop();
}
if(!isDateInput(t))return;
e.preventDefault();e.stopPropagation();
openCal(t);
},true);
document.addEventListener('focusin',function(e){
var t=e.target;
if( --- TRUNCATED --- 7,952 chars


/* LANGFIX — restored from Shoppers Ocean bookfix version 106 */
(function(){
  var ID='so-lang-ui';
  var WANT=['Bengali','English','French','German','Hindi','Indonesian','Italian','Japanese','Portuguese','Spanish'];
  var COL={Bengali:'#d97706',English:'#1d4ed8',French:'#4338ca',German:'#1e293b',Hindi:'#c2410c',Indonesian:'#b91c1c',Italian:'#15803d',Japanese:'#be123c',Portuguese:'#0f766e',Spanish:'#a16207'};
  var OLD=['Russian','Kannada','Malayalam','Tamil','Telugu'];
  var picked=null, pickedAt=0;
  function report(o){ try{ o.p=location.pathname; fetch('/__solang',{method:'POST',body:JSON.stringify(o)}); }catch(e){} }
  function onAdmin(){ return location.pathname.indexOf('/admin_panel')===0; }
  function findSel(){ var s=document.querySelectorAll('select'); for(var i=0;i<s.length;i++){ if((s[i].getAttribute('name')||'')==='language') return s[i]; } return null; }
  function findBtn(){ var b=document.querySelector('button#language'); if(b) return b; var all=document.querySelectorAll('button[role="combobox"]'); for(var i=0;i<all.length;i++){ var t=(all[i].textContent||'').trim(); if(WANT.indexOf(t)!==-1||OLD.indexOf(t)!==-1) return all[i]; } return null; }
  function ensureOpts(sel){ for(var i=0;i<WANT.length;i++){ var f=false; for(var j=0;j<sel.options.length;j++){ if(sel.options[j].value===WANT[i]){ f=true; break; } } if(!f){ var o=document.createElement('option'); o.value=WANT[i]; o.textContent=WANT[i]; sel.appendChild(o); } } }
  function reactProps(el){ try{ var ks=Object.keys(el); for(var i=0;i<ks.length;i++){ if(ks[i].indexOf('__reactProps$')===0) return el[ks[i]]; } }catch(e){} return null; }
  function setNative(sel,val){
    ensureOpts(sel);
    try{ var d=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value'); if(d&&d.set) d.set.call(sel,val); else sel.value=val; }catch(e){ try{ sel.value=val; }catch(x){} }
    try{ sel.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
    try{ sel.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){}
    try{ var pr=reactProps(sel); if(pr&&typeof pr.onChange==='function'){ pr.onChange({target:sel,currentTarget:sel,nativeEvent:{target:sel},preventDefault:function(){},stopPropagation:function(){}}); } }catch(e){}
  }
  function setLabel(el,val){ if(el._soLabel===val) return; el._soLabel=val; var w=document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, done=false; while((n=w.nextNode())){ var t=(n.nodeValue||'').trim(); if(t&&(WANT.indexOf(t)!==-1||OLD.indexOf(t)!==-1)){ n.nodeValue=(n.nodeValue||'').replace(t,val); done=true; break; } } if(!done){ el.appendChild(document.createTextNode(' '+val)); } }
  function closePop(){ var p=document.getElementById(ID+'-pop'); if(p&&p.parentNode) p.parentNode.removeChild(p); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('mousedown', outside, true); }
  function outside(e){ var p=document.getElementById(ID+'-pop'); var b=document.getElementById(ID); if(p&&!p.contains(e.target)&&b&&!b.contains(e.target)) closePop(); }
  function openPop(btn,sel){
    closePop();
    var p=document.createElement('div'); p.id=ID+'-pop';
    var r=btn.getBoundingClientRect();
    var w=Math.max(260, Math.min(r.width, window.innerWidth-16));
    var left=Math.max(8, Math.min(r.left, window.innerWidth-w-8));
    p.style.cssText='position:fixed;z-index:2147483000;left:'+left+'px;top:'+(r.bottom+6)+'px;width:'+w+'px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 18px 40px -12px rgba(15,23,42,.35);padding:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px;touch-action:manipulation;';
    for(var i=0;i<WANT.length;i++){ (function(lang){
      var row=document.createElement('div'); row.setAttribute('role','button');
      row.style.cssText='display:flex;align-items:center;gap:8px;padding:11px 10px;border-radius:9px;font-size:14px;font-weight:700;color:#111827;background:'+(sel.value===lang?'#eef2ff':'#f8fafc')+';cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;';
      var dot=document.createElement('span'); dot.style.cssText='flex:none;width:12px;height:12px;border-radius:50%;background:'+(COL[lang]||'#1d4ed8')+';';
      var tx=document.createElement('span'); tx.textContent=lang;
      row.appendChild(dot); row.appendChild(tx);
      function pick(ev){
        if(ev){ ev.preventDefault(); ev.stopPropagation(); }
        var before=sel.value;
        setNative(sel,lang);
        var after=sel.value;
        setLabel(btn,lang);
        picked=lang; pickedAt=Date.now();
        closePop();
        report({ev:'pick',lang:lang,before:before,after:after,ok:after===lang});
      }
      row.addEventListener('pointerdown', pick, true);
      row.addEventListener('click', pick, true);
      p.appendChild(row);
    })(WANT[i]); }
    document.body.appendChild(p);
    var pr=p.getBoundingClientRect();
    if(pr.bottom>window.innerHeight-8){ p.style.top=Math.max(8,r.top-pr.height-6)+'px'; }
    setTimeout(function(){ document.addEventListener('pointerdown', outside, true); document.addEventListener('mousedown', outside, true); },0);
    report({ev:'open',selVal:sel.value,opts:sel.options.length,react:!!reactProps(sel)});
  }
  function build(btn,sel){
    var old=document.getElementById(ID); if(old&&old.parentNode) old.parentNode.removeChild(old);
    closePop();
    var b=btn.cloneNode(true);
    b.id=ID; b.type='button';
    b.removeAttribute('aria-controls'); b.removeAttribute('aria-expanded'); b.removeAttribute('aria-haspopup');
    b.style.cursor='pointer';
    setLabel(b, sel.value || WANT[0]);
    b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); var p=document.getElementById(ID+'-pop'); if(p) closePop(); else openPop(b,sel); });
    if(btn.style.display!=='none') btn.style.setProperty('display','none','important');
    btn.parentNode.insertBefore(b,btn);
    b._soSel=sel;
    return b;
  }
  function apply(){
    if(!onAdmin()) return;
    var btn=findBtn(), sel=findSel();
    if(!btn||!sel||!btn.parentNode) return;
    var cur=document.getElementById(ID);
    if(!cur||cur._soSel!==sel){ build(btn,sel); return; }
    if(btn.style.display!=='none') btn.style.setProperty('display','none','important');
    if(picked && Date.now()-pickedAt>5000) picked=null;
    if(!picked) setLabel(cur, sel.value || WANT[0]);
  }
  var t=null;
  function schedule(){ if(document.getElementById(ID+'-pop')) return; if(t) return; t=setTimeout(function(){ t=null; try{ apply(); }catch(e){} },250); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',schedule);
  schedule();
  window.addEventListener('load',schedule);
  try{ new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  var k=0, iv=setInterval(function(){ schedule(); if(++k>240) clearInterval(iv); },500);
})();

/* RATE — restored from Shoppers Ocean bookfix version 106 */
(function(){
  var parts=location.pathname.split('/').filter(Boolean);
  var bid=(parts.length>1&&parts[0]==='book')?decodeURIComponent(parts[1]):null;
  if(!bid) return;
  var SID='so-rate-style';
  var CARD='so-rate-card';
  var SUM='so-rate-summary';
  var CSS='.so-rate-summary{flex:0 0 100%;width:100%;box-sizing:border-box;margin-top:14px;padding:0;border:0;background:none;box-shadow:none;text-align:center;font-family:"Inter","Segoe UI",system-ui,-apple-system,sans-serif}'+
    '.so-sum-stars{position:relative;display:inline-block;line-height:0}'+
    '.so-sum-base{display:flex;gap:3px;color:#e6e8ee}'+
    '.so-sum-base svg{flex:none;width:18px;height:18px;fill:currentColor}'+
    '.so-sum-fill{position:absolute;top:0;left:0;bottom:0;display:flex;gap:3px;width:0;overflow:hidden;color:#f2a93b;transition:width .5s cubic-bezier(.22,.61,.36,1)}'+
    '.so-sum-fill svg{flex:none;width:18px;height:18px;fill:currentColor}'+
    '.so-sum-value{display:block;margin-top:8px;font-size:34px;font-weight:800;line-height:1;letter-spacing:-.02em;background:linear-gradient(135deg,#f59e0b,#ef4444);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-variant-numeric:tabular-nums}'+
    '.so-sum-count{display:block;margin-top:6px;font-size:13px;font-weight:600;letter-spacing:.02em;color:#7c3aed}'+
    '.so-sum-note{display:block;margin-top:8px;min-height:16px;font-size:12.5px;font-weight:600;letter-spacing:.02em;color:#059669}'+
    '.so-sum-note.mine{color:#7c3aed}'+
    '.so-rate-summary.is-updated .so-sum-value,.so-rate-summary.is-updated .so-sum-count{animation:so-rate-pulse .9s ease-out both}'+
    '@keyframes so-rate-pulse{0%{opacity:.3;transform:translateY(-2px)}100%{opacity:1;transform:none}}'+
    '.so-rate-card{flex:0 0 100%;width:100%;box-sizing:border-box;margin-top:12px;padding:18px 18px 16px;border:1px solid #eceef3;border-radius:18px;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.05),0 16px 32px -20px rgba(16,24,40,.3);font-family:"Inter","Segoe UI",system-ui,-apple-system,sans-serif;text-align:center;position:relative;overflow:hidden}'+
    '.so-rate-card::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#f59e0b,#ef4444,#8b5cf6)}'+
    '.so-rate-label{margin:0;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#7c3aed}'+
    '.so-rate-btn{display:none;width:100%;margin-top:12px;padding:12px 16px;border:0;border-radius:999px;background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 10px 20px -10px rgba(239,68,68,.7)}'+
    '.so-rate-btn[data-show="1"]{display:block}'+
    '.so-rate-msg{margin:12px 0 0;min-height:18px;font-size:13px;font-weight:600;color:#6b7280}'+
    '.so-rate-msg.err{color:#b91c1c}'+
    '@media (prefers-reduced-motion:reduce){.so-sum-fill{transition:none}.so-rate-summary.is-updated .so-sum-value,.so-rate-summary.is-updated .so-sum-count{animation:none}}';
  function css(){ var e=document.getElementById(SID); if(e){ if(e.textContent!==CSS) e.textContent=CSS; return; } var st=document.createElement('style'); st.id=SID; st.textContent=CSS; (document.head||document.documentElement).appendChild(st); }
  var STAR='M12 2.4l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.42 6.12 20.5l1.12-6.55L2.48 9.32l6.58-.96L12 2.4z';
  function starSvg(){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+STAR+'"/></svg>'; }
  function row(){ var s='',i; for(i=0;i<5;i++) s+=starSvg(); return s; }
  var st={count:0,average:0,mine:0};
  var pending=0;
  var el=null;
  var pulseTimer=null;
  var loaded=false;
  function findHost(){
    var btn=document.querySelector('button[aria-label$="star rating"]');
    if(btn&&btn.parentElement) return {host:btn.parentElement,stars:true};
    var c=document.getElementById('book-comments');
    if(c) return {host:c,stars:false};
    return null;
  }
  function build(){
    var a=findHost();
    if(!a) return null;
    var host=a.host;
    if(a.stars) host.style.flexWrap='wrap';
    var s=host.querySelector('.'+SUM);
    if(s&&s._refs&&s.isConnected) return s._refs;
    s=document.createElement('div');
    s.className=SUM;
    s.style.display='none';
    s.innerHTML='<span class="so-sum-stars"><span class="so-sum-base">'+row()+'</span><span class="so-sum-fill">'+row()+'</span></span><span class="so-sum-value">0.0</span><span class="so-sum-count"></span><span class="so-sum-note"></span>';
    host.appendChild(s);
    var refs={summary:s,host:host,hasStars:a.stars,sumFill:s.querySelector('.so-sum-fill'),value:s.querySelector('.so-sum-value'),count:s.querySelector('.so-sum-count'),note:s.querySelector('.so-sum-note'),root:null,label:null,btn:null,msg:null};
    if(a.stars){
      var d=document.createElement('div');
      d.className=CARD;
      d.innerHTML='<p class="so-rate-label">Rate this book</p><button type="button" class="so-rate-btn">Submit your rating</button><p class="so-rate-msg"></p>';
      host.appendChild(d);
      refs.root=d;
      refs.label=d.querySelector('.so-rate-label');
      refs.btn=d.querySelector('.so-rate-btn');
      refs.msg=d.querySelector('.so-rate-msg');
      refs.btn.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); if(pending&&!st.mine) submit(pending); });
    }
    s._refs=refs;
    return refs;
  }
  function updateBtn(){ if(!el||!el.btn) return; el.btn.setAttribute('data-show',(!st.mine&&pending>0)?'1':'0'); }
  function setMsg(t,cls){ if(!el||!el.msg) return; el.msg.textContent=t||''; el.msg.className='so-rate-msg'+(cls?' '+cls:''); }
  function note(t,cls){ if(!el||!el.note) return; el.note.textContent=t||''; el.note.className='so-sum-note'+(cls?' '+cls:''); }
  function pulse(){
    if(!el||!el.summary) return;
    el.summary.classList.remove('is-updated');
    void el.summary.offsetWidth;
    el.summary.classList.add('is-updated');
    clearTimeout(pulseTimer);
    pulseTimer=setTimeout(function(){ if(el&&el.summary) el.summary.classList.remove('is-updated'); },900);
  }
  function paint(){
    if(!el) return;
    if(!st.count){ el.summary.style.display='none'; updateBtn(); return; }
    el.summary.style.display='';
    var pct=Math.max(0,Math.min(100,(st.average/5)*100));
    el.sumFill.style.width=pct+'%';
    el.value.textContent=st.average.toFixed(1);
    el.count.textContent=st.count+(st.count===1?' rating':' ratings');
    updateBtn();
  }
  function settled(){
    if(!el) return;
    if(st.mine){
      if(el.root) el.root.style.display='none';
      note('You rated this '+st.mine+(st.mine===1?' star':' stars'),'mine');
    } else {
      if(el.root){ el.root.style.display=''; el.label.textContent='Rate this book'; setMsg(pending>0?'Tap Submit your rating to confirm':'Tap a star to rate',''); }
      note('','');
    }
    updateBtn();
  }
  function selectStar(v){
    if(st.mine) return;
    pending=v;
    setMsg('Tap Submit your rating to confirm','');
    updateBtn();
  }
  function clearRating(){
    if(!el) return;
    setMsg('Clearing your rating…','');
    fetch('/api/rate-book?bookId='+encodeURIComponent(bid)+'&t='+Date.now(),{method:'DELETE',cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(j){
        st.count=Number(j.count)||0; st.average=Number(j.average)||0; st.mine=0; pending=0;
        if(!el||!el.summary||!el.summary.isConnected) el=build();
        if(!el) return;
        paint(); settled();
      })
      .catch(function(){ setMsg('Could not clear your rating.','err'); });
  }
  function submit(v){
    setMsg('Submitting your rating…','');
    fetch('/api/rate-book?bookId='+encodeURIComponent(bid)+'&t='+Date.now(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({bookId:bid,rating:v})})
      .then(function(r){ return r.json().then(function(j){ return {ok:r.ok,j:j}; }); })
      .then(function(x){
        if(!x.ok){
          if(x.j&&x.j.already){ st.mine=x.j.mine||v; st.count=x.j.count; st.average=x.j.average; pending=0; paint(); settled(); return; }
          setMsg(x.j.error||'Could not save your rating.','err'); updateBtn(); return;
        }
        st.count=x.j.count; st.average=x.j.average; st.mine=x.j.mine||v; pending=0;
        paint(); pulse();
        if(el&&el.root) el.root.style.display='none';
        note('Rating submitted','ok');
        setTimeout(function(){ settled(); },4500);
      })
      .catch(function(){ setMsg('Could not save your rating.','err'); updateBtn(); });
  }
  document.addEventListener('click',function(e){
    var node=e.target;
    while(node&&node!==document){
      if(node.tagName==='BUTTON'&&el&&el.host&&el.host.contains(node)&&(node.textContent||'').trim()==='Clear'){ clearRating(); return; }
      node=node.parentNode;
    }
    var t=e.target, n=0;
    while(t&&t!==document){
      if(t.getAttribute){
        var al=t.getAttribute('aria-label');
        if(al&&al.length>11&&al.slice(-11)==='star rating'){ n=parseInt(al,10); break; }
      }
      t=t.parentNode;
    }
    if(n>=1&&n<=5){
      if(st.mine){ e.preventDefault(); e.stopPropagation(); return; }
      selectStar(n);
    }
  },true);
  function load(){
    fetch('/api/rate-book?bookId='+encodeURIComponent(bid)+'&t='+Date.now(),{cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(j){
        st.count=Number(j.count)||0; st.average=Number(j.average)||0; st.mine=Number(j.mine)||0;
        if(!el||!el.summary||!el.summary.isConnected) el=build();
        if(!el) return;
        paint(); settled();
      })
      .catch(function(){});
  }
  function go(){
    try{
      css();
      if(!el||!el.summary||!el.summary.isConnected){ el=build(); if(!el) return; paint(); settled(); }
      if(!loaded){ loaded=true; load(); }
    }catch(e){}
  }
  if(document.readyState!=='loading') go(); else document.addEventListener('DOMContentLoaded',go);
  var n=0,iv=setInterval(function(){ go(); if(++n>240) clearInterval(iv); },500);
  try{ new MutationObserver(function(){ go(); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
})();

/* DIAG — restored from Shoppers Ocean bookfix version 106 */
(function(){
try{if(location.pathname.toLowerCase().indexOf('admin')<0)return;}catch(e){return;}
setTimeout(function(){
try{fetch('/book/__backfill',{method:'POST'}).catch(function(){});}catch(e){}
try{
var ins=document.querySelectorAll('input'),list=[],i;
for(i=0;i<ins.length;i++){
var t=ins[i],lab=null;
try{lab=t.closest?t.closest('label'):null;}catch(e){}
var chain=[],n=t,k;
for(k=0;k<5&&n;k++){chain.push(n.tagName+(n.id?'#'+n.id:''));n=n.parentElement;}
list.push({type:t.type,name:t.name,id:t.id,ph:t.placeholder,aria:t.getAttribute('aria-label'),val:String(t.value||'').slice(0,24),inLabel:!!lab,labelFor:lab?lab.getAttribute('for'):null,labelText:lab?(lab.textContent||'').replace(/\s+/g,' ').trim().slice(0,70):null,chain:chain.join(' < ')});
}
var hasPub=document.body.innerHTML.indexOf('Published')>-1;
fetch('/book/__cfdiag',{method:'POST',body:JSON.stringify({p:location.pathname,hasPublished:hasPub,inputs:list})});
}catch(e){}
},2500);
})();

/* RATING_UI — restored from Shoppers Ocean bookfix version 106 */
(function(){
 if(location.pathname.indexOf("/book/")!==0)return;
 var bid=decodeURIComponent(location.pathname.split("/")[2]||"");if(!bid)return;
 var css=".so-new-rating{margin:34px 0 28px;padding:22px 20px;border:1px solid #e9d5ff;border-radius:20px;background:linear-gradient(135deg,#faf5ff 0%,#fff 48%,#fff7ed 100%);box-shadow:0 8px 24px rgba(91,33,182,.08);font-family:Georgia,serif;color:#312e81}.so-new-rating h2{font-size:25px;font-weight:800;margin:0 0 5px}.so-new-rating p{margin:0}.so-new-rating .so-sub{font:500 13px Arial,sans-serif;color:#6d28d9}.so-new-rating .so-summary{display:flex;align-items:center;gap:13px;flex-wrap:wrap;margin:18px 0}.so-new-rating .so-stars{display:flex;gap:5px;align-items:center}.so-new-rating .so-star{font:38px/1 Arial,sans-serif;border:0;background:none;padding:0;cursor:pointer;color:#cbd5e1}.so-new-rating .so-display{font:36px/1 Arial,sans-serif;font-weight:800;color:#ea580c}.so-new-rating .so-count{font:700 13px Arial,sans-serif;background:#fff;border:1px solid #e9d5ff;color:#6d28d9;border-radius:30px;padding:8px 12px}.so-new-rating .so-action{font:700 13px Arial,sans-serif;border:0;border-radius:10px;padding:10px 16px;background:linear-gradient(90deg,#7c3aed,#c026d3);color:white;cursor:pointer}.so-new-rating .so-clear{font:700 12px Arial,sans-serif;color:#be123c;border:1px solid #fecdd3;background:#fff;border-radius:20px;padding:8px 13px;cursor:pointer}.so-new-rating .so-msg{font:600 13px Arial,sans-serif;color:#6d28d9;margin-top:12px}.so-rating-modal{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:18px}.so-rating-dialog{width:min(360px,100%);background:white;border-radius:22px;padding:25px;text-align:center;box-shadow:0 20px 60px #0f172a55;font-family:Arial,sans-serif}.so-rating-dialog h3{font-size:21px;color:#4c1d95;margin:0 0 8px}.so-rating-dialog .so-modal-stars{font-size:29px;color:#f59e0b;letter-spacing:3px;margin:16px 0}.so-rating-dialog button{border:0;border-radius:10px;padding:11px 21px;font-weight:800;margin:4px;cursor:pointer}.so-rating-dialog .so-yes{background:linear-gradient(90deg,#7c3aed,#db2777);color:#fff}.so-rating-dialog .so-no{background:#f1f5f9;color:#475569}";
 if(!document.getElementById("so-new-rating-css")){var st=document.createElement("style");st.id="so-new-rating-css";st.textContent=css;document.head.appendChild(st);}
 function hideOld(){
  var all=document.querySelectorAll("body *");
  for(var i=0;i<all.length;i++){var e=all[i];if(e.children.length>4)continue;var t=(e.innerText||"").trim();if(t==="Optional rating"||/^You rated this \d stars$/i.test(t)){var p=e;for(var k=0;k<1&&p.parentElement;k++)p=p.parentElement;p.style.setProperty("display","none","important");}}
  for(var j=0;j<all.length;j++){var q=all[j];var tx=(q.innerText||"").trim();if(tx&&tx.length<100&&/\b\d+ ratings?\b/i.test(tx)&&q.querySelectorAll("*").length<8){var p2=q;for(var z=0;z<1&&p2.parentElement;z++)p2=p2.parentElement;if(p2.innerText&&/You rated this/i.test(p2.innerText))p2.style.setProperty("display","none","important");}}
 }
 function findComments(){
  var hs=document.querySelectorAll("h1,h2,h3,h4,h5,div,p");
  for(var i=0;i<hs.length;i++){if((hs[i].innerText||"").trim()==="Comments")return hs[i];}
  return null;
 }
 function starText(v){return "★".repeat(5).split("").map(function(_,i){var pct=Math.max(0,Math.min(100,(v-i)*100));return '<span style="background:linear-gradient(90deg,#f59e0b '+pct+'%,#cbd5e1 '+pct+'%);-webkit-background-clip:text;background-clip:text;color:transparent">★</span>';}).join("");}
 function mount(){
  hideOld();if(document.getElementById("so-new-rating"))return;
  var heading=findComments();if(!heading)return;
  var box=document.createElement("section");box.id="so-new-rating";box.className="so-new-rating";
  box.innerHTML='<h2>Rate this book</h2><p class="so-sub">Your stars help other readers discover wonderful books.</p><div class="so-summary"><div><div id="so-avg-stars" class="so-stars"></div><div id="so-avg" class="so-display">0.0</div></div><span id="so-count" class="so-count">0 ratings</span></div><div id="so-rating-choice"></div><div id="so-rating-msg" class="so-msg" role="status"></div>';
  heading.parentNode.insertBefore(box,heading);
  load();
 }
 var state={total:0,average:0,myRating:0,signedIn:false,busy:false,pending:0};
 function render(){
  var avg=document.getElementById("so-avg-stars"),num=document.getElementById("so-avg"),count=document.getElementById("so-count"),choice=document.getElementById("so-rating-choice");if(!avg||!choice)return;
  avg.innerHTML=starText(state.average);num.textContent=state.average.toFixed(1);count.textContent=state.total+" "+(state.total===1?"rating":"ratings");
  if(!state.signedIn){choice.innerHTML='<p class="so-sub">Please sign in to submit your rating. Ratings are anonymous.</p>';return;}
  var stars="";for(var i=1;i<=5;i++)stars+='<button type="button" class="so-star" data-rate="'+i+'" aria-label="Rate '+i+' stars" style="color:'+(i<=state.myRating?"#f59e0b":"#cbd5e1")+'">★</button>';
  choice.innerHTML='<p style="font:700 14px Arial,sans-serif;color:#334155;margin-bottom:8px">'+(state.myRating?"Your rating":"Choose your rating")+'</p><div class="so-stars">'+stars+(state.myRating?'<button class="so-clear" id="so-clear-rating" type="button">Clear</button>':"")+'</div>';
  choice.querySelectorAll("[data-rate]").forEach(function(b){b.onclick=function(){state.pending=Number(b.getAttribute("data-rate"));modal();};});
  var clear=document.getElementById("so-clear-rating");if(clear)clear.onclick=clearRating;
 }
 function message(t){var m=document.getElementById("so-rating-msg");if(m)m.textContent=t;}
 async function load(){try{var r=await fetch("/api/book-rating?bookId="+encodeURIComponent(bid)+"&t="+Date.now(),{cache:"no-store",credentials:"same-origin"});var d=await r.json();if(r.ok){state.total=Number(d.total||0);state.average=Number(d.average||0);state.myRating=Number(d.myRating||0);state.signedIn=!!d.signedIn;render();}else message(d.error||"Unable to load ratings.");}catch(e){message("Unable to load ratings.");}}
 function modal(){
  var m=document.createElement("div");m.className="so-rating-modal";m.innerHTML='<div class="so-rating-dialog" role="dialog" aria-modal="true"><h3>Submit your rating?</h3><p style="font-size:13px;color:#64748b">You selected '+state.pending+' out of 5 stars.</p><div class="so-modal-stars">'+ "★".repeat(state.pending)+"☆".repeat(5-state.pending)+'</div><button class="so-no" type="button">Cancel</button><button class="so-yes" type="button">Yes</button></div>';document.body.appendChild(m);
  m.querySelector(".so-no").onclick=function(){m.remove();};m.querySelector(".so-yes").onclick=async function(){if(state.busy)return;state.busy=true;this.textContent="Submitting...";try{var r=await fetch("/api/book-rating",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({bookId:bid,rating:state.pending})});var d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to submit.");state.total=d.total;state.average=d.average;state.myRating=d.myRating;message("Thank you! Your rating has been submitted.");m.remove();render();}catch(e){message(e.message||"Unable to submit rating.");this.textContent="Yes";}finally{state.busy=false;}};
 }
 async function clearRating(){if(state.busy)return;if(!confirm("Clear your rating for this book?"))return;state.busy=true;try{var r=await fetch("/api/book-rating?bookId="+encodeURIComponent(bid),{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({bookId:bid})});var d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to clear.");state.total=d.total;state.average=d.average;state.myRating=0;message("Your rating has been cleared.");render();}catch(e){message(e.message||"Unable to clear rating.");}finally{state.busy=false;}}
 var tries=0;var timer=setInterval(function(){tries++;mount();if(document.getElementById("so-new-rating")||tries>40)clearInterval(timer);},500);
 try{new MutationObserver(function(){mount();}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
})();
