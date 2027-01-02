/* Medixella LUMHS Mock Tests: separate section of the Approach app.
   Each mock is a complete page in the mock/ folder, opened inside the app. Saved attempts stay on this device. */
(function(){
'use strict';
var SUBJECTS=[
 {id:'medicine',n:'Medicine',sub:'Paper 1 and Paper 2 style mocks',mocks:[
   {t:'Medicine I · Mock 01',d:'Predicted paper · core topics and past-paper patterns',q:100,m:120,f:'mock/medicine-1-mock-01.html',j:'mock/medicine-1-mock-01.json',k:'medixella.21lm.m1.01.v1'},
   {t:'Medicine I · Mock 02',d:'Alternative angles · new decisions in familiar cases',q:100,m:120,f:'mock/medicine-1-mock-02.html',j:'mock/medicine-1-mock-02.json',k:'medixella.21lm.m1.02.v1'},
   {t:'Medicine I · Mock 03',d:'Final challenge · close differentials and lab results',q:100,m:120,f:'mock/medicine-1-mock-03.html',j:'mock/medicine-1-mock-03.json',k:'medixella.21lm.m1.03.v1'}]},
 {id:'surgery',n:'Surgery',sub:'Mocks will be added here',mocks:[]},
 {id:'paediatrics',n:'Paediatrics',sub:'Mocks will be added here',mocks:[]},
 {id:'obstetrics',n:'Obstetrics',sub:'Mocks will be added here',mocks:[]},
 {id:'gynaecology',n:'Gynaecology',sub:'Mocks will be added here',mocks:[]}];
var host=null, backCb=null, view='subjects', curS=null, FK='mxq-mock-flags', FS={}, DATA={}, curSys=null, poll=null;
try{ var fo=JSON.parse(localStorage.getItem(FK)||'{}'); if(fo&&typeof fo==='object') FS=fo; }catch(e){}
function saveFS(){ try{ localStorage.setItem(FK,JSON.stringify(FS)); }catch(e){} }
function allMocks(){ var r=[]; SUBJECTS.forEach(function(s){ s.mocks.forEach(function(m){ r.push({s:s,m:m}); }); }); return r; }
/* every time a mock is opened it is a new attempt with its own saved answers, so one mock can be done many times */
var AK='mxq-mock-att', AT={}, FAK='mxq-mock-fa', FA={};
try{ var ao=JSON.parse(localStorage.getItem(AK)||'{}'); if(ao&&typeof ao==='object') AT=ao; }catch(e){}
try{ var fa=JSON.parse(localStorage.getItem(FAK)||'{}'); if(fa&&typeof fa==='object') FA=fa; }catch(e){}
function saveAT(){ try{ localStorage.setItem(AK,JSON.stringify(AT)); }catch(e){} try{ localStorage.setItem(FAK,JSON.stringify(FA)); }catch(e){} }
function akey(m,id){ return m.k+(id?'.'+id:''); }
function readSt(key){ try{ var v=JSON.parse(localStorage.getItem(key)||'null'); return v&&v.S?v:null; }catch(e){ return null; } }
function newAttempt(m){ var id=Date.now().toString(36); (AT[m.k]=AT[m.k]||[]).push(id); saveAT(); return id; }
function attemptsOf(m){ var ids=(AT[m.k]||[]).slice(); if(ids.indexOf('')<0&&readSt(akey(m,''))) ids.unshift(''); return ids; }
function listAttempts(prune){
  var r=[]; allMocks().forEach(function(x){ var keep=[]; (AT[x.m.k]||[]).forEach(function(id){ if(readSt(akey(x.m,id))) keep.push(id); else if(!prune) keep.push(id); });
    if(prune&&keep.length!==(AT[x.m.k]||[]).length){ AT[x.m.k]=keep; saveAT(); }
    attemptsOf(x.m).forEach(function(id){ var v=readSt(akey(x.m,id)); if(v) r.push({s:x.s,m:x.m,id:id,v:v,S:v.S}); }); });
  r.sort(function(a,b){ return (b.S.beg||0)-(a.S.beg||0); }); return r;
}
function delAttempt(m,id){ try{ localStorage.removeItem(akey(m,id)); }catch(e){} AT[m.k]=(AT[m.k]||[]).filter(function(x){ return x!==id; }); delete FA[akey(m,id)]; saveAT(); }
/* copy the flags a student sets inside any attempt into the app's own list, so they survive */
function syncFlags(){
  allMocks().forEach(function(x){ var m=x.m; if(!m.k) return; var cur=FS[m.k]||(FS[m.k]={});
    attemptsOf(m).forEach(function(id){ var key=akey(m,id), v=readSt(key); if(!v||!v.S.ids) return; var f=v.S.f||{}, was=FA[key]||{}, now={};
      v.S.ids.forEach(function(i){ if(f[i]){ now[i]=1; if(!was[i]) cur[i]=1; } else if(was[i]) delete cur[i]; });
      FA[key]=now; }); });
  saveFS(); saveAT();
}
function loadData(cb){
  var todo=allMocks().filter(function(x){ return x.m.j&&!DATA[x.m.j]; }); if(!todo.length) return cb();
  var n=todo.length; todo.forEach(function(x){ fetch(x.m.j).then(function(r){ return r.json(); }).then(function(d){ DATA[x.m.j]=d; }).catch(function(){}).then(function(){ if(--n===0) cb(); }); });
}
function flaggedOf(sub){ /* [{m,q,sys}] for one subject: flagged or favourite, whichever list is open */
  var r=[], all=kind==='fav'?favs():FS; sub.mocks.forEach(function(m){ var d=DATA[m.j]; if(!d) return; var f=all[m.k]||{}; Object.keys(f).forEach(function(i){ var q=d.q[+i]; if(q) r.push({m:m,q:q,sys:d.sys[q.s]||'Other'}); }); });
  return r;
}
function flagCount(){ var n=0; Object.keys(FS).forEach(function(k){ n+=Object.keys(FS[k]).length; }); return n; }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function find(id){ for(var i=0;i<SUBJECTS.length;i++) if(SUBJECTS[i].id===id) return SUBJECTS[i]; return null; }
function total(){  var n=0; SUBJECTS.forEach(function(s){ n+=s.mocks.length; }); return n; }
/* Qbank colours and shapes, so the mock section matches the Medixella Qbank */
var CSS=[
'body.mk-on{background:linear-gradient(180deg,#F4F1EA 0%,#F9F7F2 40%)}',
'.mk,.mkf{--navy:#0F2A3F;--navy-2:#153B57;--teal:#0F6E56;--teal-l:#E1F5EE;--card:#fff;--ink:#16241F;--soft:#5B6B66;--line:#DDE3DD;--gold:#C9A24B;--gold-l:#FAF1DB;--danger:#A32D2D;--danger-l:#FCEBEB;--paper:#F7F5F0;--serif:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif}',
'html[data-theme=dark] body.mk-on{background:#0b1620}',
'html[data-theme=dark] .mk,html[data-theme=dark] .mkf{--paper:#0b1620;--card:#13222f;--ink:#e6edf0;--soft:#9fb0b8;--line:#243645;--teal-l:#12342d;--gold-l:#2c2616;--danger-l:#3d1c1c}',
'.mk{max-width:720px;margin:0 auto;color:var(--ink);padding-bottom:30px}',
'.mk h2{font:700 21px var(--serif);margin:6px 0 4px;color:var(--ink)}.mk .lead{color:var(--soft);font-size:13.5px;margin:0 0 16px;line-height:1.55}',
'.mk h3{font:700 13px var(--serif);text-transform:uppercase;letter-spacing:.9px;color:var(--ink);display:flex;align-items:center;gap:10px;margin:20px 0 10px}.mk h3:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--gold),transparent)}',
'.mkb{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:20px;padding:8px 14px;font-family:inherit;font-weight:600;font-size:13px;cursor:pointer;margin-bottom:12px}',
'.mkl{display:grid;gap:12px}.mkc{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:start;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:14px;padding:16px 14px;cursor:pointer;font-family:inherit;box-shadow:0 4px 14px -8px rgba(15,42,63,.28)}',
'.mkc:active{transform:scale(.98)}.mkc b{font-size:15.5px;display:block}.mkc span{display:block;font-size:12.5px;color:var(--soft);margin-top:3px}.mkc em{font-style:normal;font-weight:700;font-size:13px;color:var(--teal);white-space:nowrap}.mkc.off{opacity:.55}',
'html[data-theme=dark] .mkc em{color:#5eead4}',
'.mkc.og{background:linear-gradient(135deg,var(--navy),var(--navy-2));color:#fff;border-color:transparent}.mkc.og span{color:#cfe0e6}.mkc.og em,html[data-theme=dark] .mkc.og em{color:#E8CB86}',
'.mkc.fl,.mkc.fv{border-color:var(--gold);background:var(--gold-l)}',
'.mkq{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:14px;margin:10px 0}.mkq small{color:var(--soft);font-weight:700;font-size:11.5px}.mkq p{margin:6px 0 8px;line-height:1.55;font-size:14.5px}',
'.mkq .bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.mkq .go{border:0;border-radius:8px;padding:10px 16px;background:linear-gradient(135deg,var(--navy),var(--navy-2));color:#fff;font-family:inherit;font-weight:700;font-size:13.5px;cursor:pointer}',
'.mkq .pg{height:7px;border-radius:7px;background:var(--line);margin:8px 0;overflow:hidden}.mkq .pg i{display:block;height:100%;background:var(--teal)}',
'.mkq .rm{border:1px solid var(--line);background:var(--card);color:var(--soft);border-radius:20px;padding:6px 12px;font-family:inherit;font-weight:600;font-size:12px;cursor:pointer;margin-top:8px}.mkq .bt .rm{margin-top:0}',
'.mkq details{margin-top:6px}.mkq summary{cursor:pointer;font-weight:700;font-size:13px;color:var(--teal)}html[data-theme=dark] .mkq summary{color:#5eead4}',
'.mkq h4{font-size:11.5px;text-transform:uppercase;letter-spacing:.5px;color:var(--soft);margin:12px 0 6px}',
'.mkq .a{background:var(--teal-l);border-radius:8px;padding:9px 11px;font-weight:700;font-size:13.5px;margin-top:8px}.mkq .w{font-size:13.5px;line-height:1.55;margin:6px 0}.mkq .w.x{border:1px solid var(--line);border-radius:8px;padding:8px 10px}',
'.mkf{position:fixed;inset:0;z-index:50;background:var(--paper);display:flex;flex-direction:column}.mkf .bar{display:flex;align-items:center;gap:12px;padding:8px 12px;background:var(--navy);color:#fff}.mkf .bar[hidden]{display:none}',
'.mkf .bar button{border:0;border-radius:10px;padding:8px 12px;font-family:inherit;font-weight:600;font-size:14px;background:rgba(255,255,255,.14);color:inherit;cursor:pointer}.mkf .bar span{font-weight:600;font-size:14px}.mkf iframe{flex:1;border:0;width:100%;background:var(--paper)}'
].join('');
/* while the mock section is on screen it follows the Day / Night chosen on a question; the app's own theme comes back on leaving */
var ORIG, watching=null;
function applyTheme(){ var t=''; try{ t=(JSON.parse(localStorage.getItem('mxq-mock-set')||'{}')||{}).theme||''; }catch(e){}
  if(ORIG===undefined) ORIG=document.documentElement.getAttribute('data-theme'); document.body.classList.add('mk-on'); document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light'); }
function watch(){ applyTheme(); if(watching) return; watching=new MutationObserver(function(){ if(host.querySelector('.mk')) return; watching.disconnect(); watching=null; document.body.classList.remove('mk-on');
  if(ORIG===null) document.documentElement.removeAttribute('data-theme'); else if(ORIG!==undefined) document.documentElement.setAttribute('data-theme',ORIG); ORIG=undefined; }); watching.observe(host,{childList:true}); }
var FVK='mxq-mock-fav';
function favs(){ try{ var f=JSON.parse(localStorage.getItem(FVK)||'{}'); return f&&typeof f==='object'?f:{}; }catch(e){ return {}; } }
function favCount(){ var f=favs(), n=0; Object.keys(f).forEach(function(k){ n+=Object.keys(f[k]).length; }); return n; }
var KIND={flag:{h:'&#9873; Flagged questions',one:'flagged',none:'Nothing flagged yet',how:'Flag a question inside any mock and it appears here.',rm:'Remove flag',title:'Flagged questions'},
  fav:{h:'&#9829; Favourites',one:'favourite',none:'No favourites yet',how:'Tap the heart on a question inside any mock and it appears here.',rm:'Remove from favourites',title:'Favourites'}}, kind='flag';
function css(){ if(document.getElementById('mkcss')) return; var s=document.createElement('style'); s.id='mkcss'; s.textContent=CSS; document.head.appendChild(s); }
function setHash(h){ try{ history.replaceState(null,'',location.pathname+location.search+(h?'#'+h:'')); }catch(e){} }
function crumb(){ var t=document.getElementById('sub'); if(t) t.textContent=view==='subjects'?'LUMHS Mock Tests':view==='flag'?KIND[kind].title:view==='ongoing'?'Ongoing blocks':(curS?curS.n+' · Mock Tests':'LUMHS Mock Tests'); }
function drawSubjects(){
  view='subjects'; curS=null; crumb(); document.title='LUMHS Mock Tests · Medixella'; setHash('mock'); window.scrollTo(0,0);
  host.innerHTML='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; Menu</button><h2>LUMHS Mock Tests</h2><p class="lead">Choose a subject. Each mock is a full timed paper, like the real exam.</p><div class="mkl">'+
   SUBJECTS.map(function(s){ var n=s.mocks.length; return '<button class="mkc'+(n?'':' off')+'" data-s="'+s.id+'"><div><b>'+esc(s.n)+'</b><span>'+esc(s.sub)+'</span></div><em>'+(n?n+(n===1?' mock':' mocks')+' &rsaquo;':'Coming soon')+'</em></button>'; }).join('')+'</div></div>';
  syncFlags(); var fc=flagCount(), l=host.querySelector('.mkl'), vc=favCount(), on=listAttempts(true).filter(function(a){ return !a.S.end; }).length;
  l.insertAdjacentHTML('afterbegin','<button class="mkc og" id="mkOg"><div><b>&#9654; Ongoing blocks</b><span>Mocks you started and paused. Resume where you stopped.</span></div><em>'+on+' &rsaquo;</em></button><button class="mkc fl" id="mkFl"><div><b>&#9873; Flagged questions</b><span>Every question you flagged, by subject and system, to review again</span></div><em>'+fc+' &rsaquo;</em></button><button class="mkc fv" id="mkFv"><div><b>&#9829; Favourites</b><span>Every question you marked with a heart</span></div><em>'+vc+' &rsaquo;</em></button>');
  document.getElementById('mkFl').addEventListener('click',function(){ kind='flag'; drawFlagSubjects(); });
  document.getElementById('mkFv').addEventListener('click',function(){ kind='fav'; drawFlagSubjects(); });
  document.getElementById('mkOg').addEventListener('click',drawOngoing);
  document.getElementById('mkBack').addEventListener('click',function(){ if(backCb) backCb(); });
  [].forEach.call(host.querySelectorAll('.mkc[data-s]'),function(b){ b.addEventListener('click',function(){ var s=find(b.getAttribute('data-s')); if(s&&s.mocks.length) drawSubject(s); }); });
}
function drawSubject(s){
  view='subject'; curS=s; crumb(); document.title=s.n+' Mock Tests · Medixella'; setHash('mock-'+s.id); window.scrollTo(0,0);
  host.innerHTML='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; All subjects</button><h2>'+esc(s.n)+'</h2><p class="lead">'+esc(s.sub)+'</p><div class="mkl">'+
   s.mocks.map(function(m,i){ return '<button class="mkc" data-i="'+i+'"><div><b>'+esc(m.t)+'</b><span>'+m.q+' questions · choose exam or learning mode every time · '+esc(m.d)+'</span></div><em>Start &rsaquo;</em></button>'; }).join('')+'</div></div>';
  document.getElementById('mkBack').addEventListener('click',drawSubjects);
  [].forEach.call(host.querySelectorAll('.mkc'),function(b){ b.addEventListener('click',function(){ var mk=s.mocks[+b.getAttribute('data-i')]; runMock(s,mk,newAttempt(mk)); }); });
}
function leftTxt(S){ if(!S.exam||!S.deadline) return 'Learning mode'; var ms=S.deadline-Date.now(); if(ms<=0) return 'Exam · time is up'; var mn=Math.ceil(ms/60000); return 'Exam · '+(mn>=60?Math.floor(mn/60)+' h '+(mn%60)+' min':mn+' min')+' left'; }
function drawOngoing(){
  view='ongoing'; curS=null; crumb(); setHash('mock-ongoing'); window.scrollTo(0,0); document.title='Ongoing blocks · Medixella';
  if(!window.__mkLoaded){ window.__mkLoaded=1; loadData(function(){ if(view==='ongoing') drawOngoing(); }); }
  var all=listAttempts(true), on=all.filter(function(a){ return !a.S.end; }), dn=all.filter(function(a){ return a.S.end; });
  function when(t){ try{ return new Date(t).toLocaleString([], {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }catch(e){ return ''; } }
  function cnt(S){ var n=0; Object.keys(S.a||{}).forEach(function(k){ if(S.a[k]!==undefined&&S.a[k]!==null) n++; }); return n; }
  var h='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; Mock tests</button><h2>&#9654; Ongoing blocks</h2><p class="lead">Mocks you started but did not finish. Resume any of them, or start the same mock again from its subject. You can do each mock as many times as you like.</p>';
  h+='<h3 style="font-family:var(--f-head);margin:14px 0 0">Ongoing ('+on.length+')</h3>';
  if(!on.length) h+='<p class="lead">Nothing ongoing. Start a mock and leave it half way, and it will wait here.</p>';
  on.forEach(function(a,n){ var S=a.S, tot=(S.ids||[]).length||1, c=cnt(S);
    h+='<div class="mkq"><small>'+esc(a.s.n)+' · '+esc(S.retry?'Retry of missed questions':a.m.t)+' · started '+when(S.beg)+'</small><p><b>'+c+' of '+tot+' answered</b> · '+leftTxt(S)+'</p><div class="pg"><i style="width:'+Math.round(100*c/tot)+'%"></i></div>'+
     '<div class="bt"><button class="go" data-r="'+n+'">Resume &rsaquo;</button><button class="rm" data-d="'+n+'">Delete</button></div></div>'; });
  h+='<h3 style="font-family:var(--f-head);margin:22px 0 0">Completed ('+dn.length+')</h3>';
  if(!dn.length) h+='<p class="lead">Finished attempts will appear here with their score.</p>';
  dn.forEach(function(a,n){ var S=a.S, tot=(S.ids||[]).length||1, g=0; (S.ids||[]).forEach(function(i){ var q=DATA[a.m.j]&&DATA[a.m.j].q[i]; if(q&&S.a&&S.a[i]===q.k) g++; });
    var known=!!DATA[a.m.j];
    h+='<div class="mkq"><small>'+esc(a.s.n)+' · '+esc(S.retry?'Retry of missed questions':a.m.t)+' · '+when(S.end)+'</small><p><b>'+(known?(g*1.5)+' / '+(tot*1.5)+' marks · '+Math.round(100*g/tot)+'%':'Finished')+'</b> · '+(S.exam?'Exam':'Learning')+' mode</p>'+
     '<div class="bt"><button class="go" data-v="'+n+'">View results &rsaquo;</button><button class="rm" data-x="'+n+'">Delete</button></div></div>'; });
  host.innerHTML=h+'</div>';
  document.getElementById('mkBack').addEventListener('click',drawSubjects);
  function bind(attr,fn,list){ [].forEach.call(host.querySelectorAll('['+attr+']'),function(b){ b.addEventListener('click',function(){ fn(list[+b.getAttribute(attr)]); }); }); }
  bind('data-r',function(a){ runMock(a.s,a.m,a.id); },on); bind('data-v',function(a){ runMock(a.s,a.m,a.id); },dn);
  bind('data-d',function(a){ delAttempt(a.m,a.id); drawOngoing(); },on); bind('data-x',function(a){ delAttempt(a.m,a.id); drawOngoing(); },dn);
}
function drawFlagSubjects(){
  var K=KIND[kind]; view='flag'; curS=null; curSys=null; crumb(); setHash('mock-flagged'); window.scrollTo(0,0); document.title=K.title+' · Medixella';
  syncFlags(); host.innerHTML='<div class="mk"><p class="lead">Loading…</p></div>';
  loadData(function(){
    var tot=0, cards=SUBJECTS.map(function(s){ var n=flaggedOf(s).length; tot+=n; return '<button class="mkc'+(n?'':' off')+'" data-s="'+s.id+'"><div><b>'+esc(s.n)+'</b><span>'+(n?'Open by system':K.none)+'</span></div><em>'+n+(n?' &rsaquo;':'')+'</em></button>'; }).join('');
    host.innerHTML='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; Mock tests</button><h2>'+K.h+'</h2><p class="lead">'+tot+' saved. Choose a subject, then a system. '+K.how+'</p><div class="mkl">'+cards+'</div></div>';
    document.getElementById('mkBack').addEventListener('click',drawSubjects);
    [].forEach.call(host.querySelectorAll('.mkc'),function(b){ b.addEventListener('click',function(){ var s=find(b.getAttribute('data-s')); if(s&&flaggedOf(s).length) drawFlagSystems(s); }); });
  });
}
function drawFlagSystems(s){
  view='flagsub'; curS=s; curSys=null; crumb(); setHash('mock-flagged'); window.scrollTo(0,0);
  var list=flaggedOf(s), by={}; list.forEach(function(x){ by[x.sys]=(by[x.sys]||0)+1; });
  var names=Object.keys(by).sort(function(a,b){ return by[b]-by[a]; });
  host.innerHTML='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; All subjects</button><h2>'+esc(s.n)+' · '+KIND[kind].one+'</h2><p class="lead">'+list.length+' saved, grouped by system.</p><div class="mkl">'+
   '<button class="mkc fl" data-y="*"><div><b>All '+esc(s.n)+'</b><span>'+names.length+' system'+(names.length===1?'':'s')+'</span></div><em>'+list.length+' &rsaquo;</em></button>'+
   names.map(function(n){ return '<button class="mkc" data-y="'+esc(n)+'"><div><b>'+esc(n)+'</b></div><em>'+by[n]+' &rsaquo;</em></button>'; }).join('')+'</div></div>';
  document.getElementById('mkBack').addEventListener('click',drawFlagSubjects);
  [].forEach.call(host.querySelectorAll('.mkc'),function(b){ b.addEventListener('click',function(){ drawFlagList(s,b.getAttribute('data-y')); }); });
}
function drawFlagList(s,sy){
  view='flaglist'; curS=s; curSys=sy; crumb(); window.scrollTo(0,0);
  var L='ABCDE', list=flaggedOf(s).filter(function(x){ return sy==='*'||x.sys===sy; }).sort(function(a,b){ return a.sys.localeCompare(b.sys)||a.q.i-b.q.i; }), last='';
  var h='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; Systems</button><h2>'+esc(s.n)+(sy==='*'?'':' · '+esc(sy))+'</h2><p class="lead">'+list.length+' '+KIND[kind].one+' question'+(list.length===1?'':'s')+'. Tap "Answer and explanation" to check.</p>';
  if(!list.length) h+='<p class="lead">No questions left here.</p>';
  list.forEach(function(x,n){
    if(sy==='*'&&x.sys!==last){ last=x.sys; h+='<h3 style="margin:18px 0 0;font-family:var(--f-head)">'+esc(x.sys)+'</h3>'; }
    var q=x.q; h+='<div class="mkq"><small>'+esc(x.m.t)+' · Question '+(q.i+1)+' · '+esc(q.t)+'</small><p>'+q.st+'</p>'+
     '<details><summary>Answer and explanation</summary><div class="a">Answer: '+L[q.k]+'. '+q.o[q.k][0]+'</div><h4>Why this is correct</h4><div class="w">'+q.o[q.k][1]+'</div><h4>Why the others are wrong</h4>'+
     q.o.map(function(o,j){ return j===q.k?'':'<div class="w x"><b>'+L[j]+'. '+o[0]+'</b><br>'+o[1]+'</div>'; }).join('')+
     (q.tr?'<h4>Take-home pearl</h4><div class="w">'+q.tr+'</div>':'')+'</details>'+
     '<button class="rm" data-k="'+esc(x.m.k)+'" data-i="'+q.i+'">'+KIND[kind].rm+'</button></div>';
  });
  host.innerHTML=h+'</div>';
  document.getElementById('mkBack').addEventListener('click',function(){ drawFlagSystems(s); });
  [].forEach.call(host.querySelectorAll('.rm'),function(b){ b.addEventListener('click',function(){ var k=b.getAttribute('data-k'), i=b.getAttribute('data-i');
    if(kind==='fav'){ var all=favs(); delete (all[k]||{})[i]; try{ localStorage.setItem(FVK,JSON.stringify(all)); }catch(e){} }
    else { delete (FS[k]||{})[i]; saveFS();
    /* also clear it inside every saved attempt of that mock */
    allMocks().forEach(function(y){ if(y.m.k!==k) return; attemptsOf(y.m).forEach(function(id){ var key=akey(y.m,id);
    try{ var v=JSON.parse(localStorage.getItem(key)||'null'); if(v&&v.S&&v.S.f&&v.S.f[i]){ v.S.f[i]=false; localStorage.setItem(key,JSON.stringify(v)); } }catch(e){} if(FA[key]) delete FA[key][i]; }); }); saveAT(); }
    if(flaggedOf(s).length) drawFlagList(s,sy); else drawFlagSubjects(); }); });
}
var closeFrame=null;
function runMock(s,m,id){
  var o=document.createElement('div'); o.className='mkf';
  o.innerHTML='<div class="bar"><button id="mkX">&lsaquo; Back</button><span>'+esc(m.t)+'</span></div><iframe title="'+esc(m.t)+'" src="'+esc(m.f+(id?'?a='+id:''))+'"></iframe>';
  document.body.appendChild(o); var oldO=document.body.style.overflow; document.body.style.overflow='hidden';
  if(poll) clearInterval(poll); poll=setInterval(syncFlags,3000);
  closeFrame=function(){ closeFrame=null; clearInterval(poll); poll=null; syncFlags(); o.remove(); document.body.style.overflow=oldO; listAttempts(true); applyTheme(); window.MockApp.rerender(); };
  document.getElementById('mkX').addEventListener('click',closeFrame);
}
window.MockApp={
  count:function(){ return total(); },
  /* called by the question screen inside the frame: it has its own back button, so the extra bar is hidden */
  ready:function(){ var b=document.querySelector('.mkf .bar'); if(b) b.hidden=true; },
  close:function(){ if(closeFrame) closeFrame(); },
  open:function(app,back,sid){ host=app; backCb=back; css(); watch(); if(sid==='flagged'){ kind='flag'; drawFlagSubjects(); return; } if(sid==='ongoing'){ drawOngoing(); return; } var s=sid&&find(sid); if(s&&s.mocks.length) drawSubject(s); else drawSubjects(); },
  rerender:function(){ if(!host) return; if(view==='subject'&&curS) drawSubject(curS); else if(view==='ongoing') drawOngoing(); else if(view==='flag') drawFlagSubjects(); else if(view==='flagsub'&&curS) drawFlagSystems(curS); else if(view==='flaglist'&&curS) drawFlagList(curS,curSys); else drawSubjects(); }
};
})();
