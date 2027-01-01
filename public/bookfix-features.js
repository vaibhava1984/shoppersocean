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
