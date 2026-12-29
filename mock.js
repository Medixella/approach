/* Medixella LUMHS Mock Tests: separate section of the Approach app.
   Each mock is a complete page in the mock/ folder, opened inside the app. Saved attempts stay on this device. */
(function(){
'use strict';
var SUBJECTS=[
 {id:'medicine',n:'Medicine',sub:'Paper 1 and Paper 2 style mocks',mocks:[
   {t:'Medicine I · Mock 01',d:'21LM practice series',q:100,m:120,f:'mock/medicine-1-mock-01.html',j:'mock/medicine-1-mock-01.json',k:'medixella.21lm.m1.01.v1'}]},
 {id:'surgery',n:'Surgery',sub:'Mocks will be added here',mocks:[]},
 {id:'paediatrics',n:'Paediatrics',sub:'Mocks will be added here',mocks:[]},
 {id:'obstetrics',n:'Obstetrics',sub:'Mocks will be added here',mocks:[]},
 {id:'gynaecology',n:'Gynaecology',sub:'Mocks will be added here',mocks:[]}];
var host=null, backCb=null, view='subjects', curS=null, FK='mxq-mock-flags', FS={}, DATA={}, curSys=null, poll=null;
try{ var fo=JSON.parse(localStorage.getItem(FK)||'{}'); if(fo&&typeof fo==='object') FS=fo; }catch(e){}
function saveFS(){ try{ localStorage.setItem(FK,JSON.stringify(FS)); }catch(e){} }
function allMocks(){ var r=[]; SUBJECTS.forEach(function(s){ s.mocks.forEach(function(m){ r.push({s:s,m:m}); }); }); return r; }
/* copy the flags a student set inside a mock into the app's own list, so they survive a fresh attempt */
function syncFlags(){
  allMocks().forEach(function(x){ var m=x.m; if(!m.k) return;
    try{ var v=JSON.parse(localStorage.getItem(m.k)||'null'); if(!v||!v.S||!v.S.ids) return;
      var cur=FS[m.k]||(FS[m.k]={}); v.S.ids.forEach(function(i){ if(v.S.f&&v.S.f[i]) cur[i]=1; else delete cur[i]; }); }catch(e){} });
  saveFS();
}
function loadData(cb){
  var todo=allMocks().filter(function(x){ return x.m.j&&!DATA[x.m.j]; }); if(!todo.length) return cb();
  var n=todo.length; todo.forEach(function(x){ fetch(x.m.j).then(function(r){ return r.json(); }).then(function(d){ DATA[x.m.j]=d; }).catch(function(){}).then(function(){ if(--n===0) cb(); }); });
}
function flaggedOf(sub){ /* [{m,q,sys}] for one subject */
  var r=[]; sub.mocks.forEach(function(m){ var d=DATA[m.j]; if(!d) return; var f=FS[m.k]||{}; Object.keys(f).forEach(function(i){ var q=d.q[+i]; if(q) r.push({m:m,q:q,sys:d.sys[q.s]||'Other'}); }); });
  return r;
}
function flagCount(){ var n=0; Object.keys(FS).forEach(function(k){ n+=Object.keys(FS[k]).length; }); return n; }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function find(id){ for(var i=0;i<SUBJECTS.length;i++) if(SUBJECTS[i].id===id) return SUBJECTS[i]; return null; }
function total(){  var n=0; SUBJECTS.forEach(function(s){ n+=s.mocks.length; }); return n; }
var CSS='.mk{max-width:760px;margin:0 auto}.mk h2{font-family:var(--f-head);font-size:26px;margin:6px 0 4px}.mk .lead{color:var(--muted);margin:0 0 16px}'+
 '.mkb{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;padding:9px 14px;font:600 14px var(--f-body);cursor:pointer;margin-bottom:14px}'+
 '.mkl{display:grid;gap:12px}.mkc{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:start;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:16px;padding:18px;cursor:pointer;font-family:var(--f-body)}'+
 '.mkc b{font-family:var(--f-head);font-size:19px;display:block}.mkc span{display:block;font-size:13.5px;color:var(--muted);margin-top:3px}.mkc em{font-style:normal;font-weight:700;font-size:13px;color:var(--accent);white-space:nowrap}'+
 '.mkc.fl{border-color:var(--amber);background:var(--amber-soft)}.mkc.fl em{color:var(--amber)}.mkq{border:1px solid var(--line);background:var(--surface);border-radius:14px;padding:14px;margin:10px 0}.mkq small{color:var(--muted);font-weight:700;font-size:12px}.mkq p{margin:6px 0 8px;line-height:1.5}.mkq .a{background:var(--green-soft);border-radius:10px;padding:8px 10px;font-weight:600;margin:6px 0}.mkq details{margin-top:6px}.mkq summary{cursor:pointer;font-weight:700;color:var(--accent)}.mkq .w{font-size:13.5px;margin:6px 0;color:var(--muted)}.mkq .rm{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;padding:7px 12px;font:600 13px var(--f-body);cursor:pointer;margin-top:8px}.mkc.off{opacity:.62;cursor:default}.mkc.off em{color:var(--muted)}.mkc:not(.off):hover{border-color:var(--accent)}'+
 '.mkf{position:fixed;inset:0;z-index:50;background:var(--bg);display:flex;flex-direction:column}.mkf .bar{display:flex;align-items:center;gap:12px;padding:8px 12px;background:var(--navy);color:var(--on-navy)}'+
 '.mkf .bar button{border:0;border-radius:10px;padding:8px 12px;font:600 14px var(--f-body);background:rgba(255,255,255,.14);color:inherit;cursor:pointer}.mkf .bar span{font-weight:600;font-size:14px}.mkf iframe{flex:1;border:0;width:100%;background:#fff}';
function css(){ if(document.getElementById('mkcss')) return; var s=document.createElement('style'); s.id='mkcss'; s.textContent=CSS; document.head.appendChild(s); }
function setHash(h){ try{ history.replaceState(null,'',location.pathname+location.search+(h?'#'+h:'')); }catch(e){} }
function crumb(){ var t=document.getElementById('sub'); if(t) t.textContent=view==='subjects'?'LUMHS Mock Tests':view==='flag'?'Flagged questions':(curS?curS.n+' · Mock Tests':'LUMHS Mock Tests'); }
function drawSubjects(){
  view='subjects'; curS=null; crumb(); document.title='LUMHS Mock Tests · Medixella'; setHash('mock'); window.scrollTo(0,0);
  host.innerHTML='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; Menu</button><h2>LUMHS Mock Tests</h2><p class="lead">Choose a subject. Each mock is a full timed paper, like the real exam.</p><div class="mkl">'+
   SUBJECTS.map(function(s){ var n=s.mocks.length; return '<button class="mkc'+(n?'':' off')+'" data-s="'+s.id+'"><div><b>'+esc(s.n)+'</b><span>'+esc(s.sub)+'</span></div><em>'+(n?n+(n===1?' mock':' mocks')+' &rsaquo;':'Coming soon')+'</em></button>'; }).join('')+'</div></div>';
  syncFlags(); var fc=flagCount(), l=host.querySelector('.mkl');
  l.insertAdjacentHTML('afterbegin','<button class="mkc fl" id="mkFl"><div><b>&#9873; Flagged questions</b><span>Every question you flagged, by subject and system, to review again</span></div><em>'+fc+' &rsaquo;</em></button>');
  document.getElementById('mkFl').addEventListener('click',drawFlagSubjects);
  document.getElementById('mkBack').addEventListener('click',function(){ if(backCb) backCb(); });
  [].forEach.call(host.querySelectorAll('.mkc[data-s]'),function(b){ b.addEventListener('click',function(){ var s=find(b.getAttribute('data-s')); if(s&&s.mocks.length) drawSubject(s); }); });
}
function drawSubject(s){
  view='subject'; curS=s; crumb(); document.title=s.n+' Mock Tests · Medixella'; setHash('mock-'+s.id); window.scrollTo(0,0);
  host.innerHTML='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; All subjects</button><h2>'+esc(s.n)+'</h2><p class="lead">'+esc(s.sub)+'</p><div class="mkl">'+
   s.mocks.map(function(m,i){ return '<button class="mkc" data-i="'+i+'"><div><b>'+esc(m.t)+'</b><span>'+m.q+' questions · '+'you choose the time · '+esc(m.d)+'</span></div><em>Open &rsaquo;</em></button>'; }).join('')+'</div></div>';
  document.getElementById('mkBack').addEventListener('click',drawSubjects);
  [].forEach.call(host.querySelectorAll('.mkc'),function(b){ b.addEventListener('click',function(){ runMock(s,s.mocks[+b.getAttribute('data-i')]); }); });
}
function drawFlagSubjects(){
  view='flag'; curS=null; curSys=null; crumb(); setHash('mock-flagged'); window.scrollTo(0,0); document.title='Flagged questions · Medixella';
  syncFlags(); host.innerHTML='<div class="mk"><p class="lead">Loading…</p></div>';
  loadData(function(){
    var tot=0, cards=SUBJECTS.map(function(s){ var n=flaggedOf(s).length; tot+=n; return '<button class="mkc'+(n?'':' off')+'" data-s="'+s.id+'"><div><b>'+esc(s.n)+'</b><span>'+(n?'Open by system':'Nothing flagged yet')+'</span></div><em>'+n+(n?' &rsaquo;':'')+'</em></button>'; }).join('');
    host.innerHTML='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; Mock tests</button><h2>&#9873; Flagged questions</h2><p class="lead">'+tot+' flagged. Choose a subject, then a system. Flag a question inside any mock and it appears here.</p><div class="mkl">'+cards+'</div></div>';
    document.getElementById('mkBack').addEventListener('click',drawSubjects);
    [].forEach.call(host.querySelectorAll('.mkc'),function(b){ b.addEventListener('click',function(){ var s=find(b.getAttribute('data-s')); if(s&&flaggedOf(s).length) drawFlagSystems(s); }); });
  });
}
function drawFlagSystems(s){
  view='flagsub'; curS=s; curSys=null; crumb(); setHash('mock-flagged'); window.scrollTo(0,0);
  var list=flaggedOf(s), by={}; list.forEach(function(x){ by[x.sys]=(by[x.sys]||0)+1; });
  var names=Object.keys(by).sort(function(a,b){ return by[b]-by[a]; });
  host.innerHTML='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; All subjects</button><h2>'+esc(s.n)+' · flagged</h2><p class="lead">'+list.length+' flagged, grouped by system.</p><div class="mkl">'+
   '<button class="mkc fl" data-y="*"><div><b>All '+esc(s.n)+'</b><span>'+names.length+' system'+(names.length===1?'':'s')+'</span></div><em>'+list.length+' &rsaquo;</em></button>'+
   names.map(function(n){ return '<button class="mkc" data-y="'+esc(n)+'"><div><b>'+esc(n)+'</b></div><em>'+by[n]+' &rsaquo;</em></button>'; }).join('')+'</div></div>';
  document.getElementById('mkBack').addEventListener('click',drawFlagSubjects);
  [].forEach.call(host.querySelectorAll('.mkc'),function(b){ b.addEventListener('click',function(){ drawFlagList(s,b.getAttribute('data-y')); }); });
}
function drawFlagList(s,sy){
  view='flaglist'; curS=s; curSys=sy; crumb(); window.scrollTo(0,0);
  var L='ABCDE', list=flaggedOf(s).filter(function(x){ return sy==='*'||x.sys===sy; }).sort(function(a,b){ return a.sys.localeCompare(b.sys)||a.q.i-b.q.i; }), last='';
  var h='<div class="mk"><button class="mkb" id="mkBack">&lsaquo; Systems</button><h2>'+esc(s.n)+(sy==='*'?'':' · '+esc(sy))+'</h2><p class="lead">'+list.length+' flagged question'+(list.length===1?'':'s')+'. Tap "Answer and explanation" to check.</p>';
  if(!list.length) h+='<p class="lead">No flagged questions left here.</p>';
  list.forEach(function(x,n){
    if(sy==='*'&&x.sys!==last){ last=x.sys; h+='<h3 style="margin:18px 0 0;font-family:var(--f-head)">'+esc(x.sys)+'</h3>'; }
    var q=x.q; h+='<div class="mkq"><small>'+esc(x.m.t)+' · Question '+(q.i+1)+' · '+esc(q.t)+'</small><p>'+q.st+'</p>'+
     '<details><summary>Answer and explanation</summary><div class="a">'+L[q.k]+'. '+q.o[q.k][0]+'</div><div class="w">'+q.o[q.k][1]+'</div>'+
     q.o.map(function(o,j){ return j===q.k?'':'<div class="w"><b>'+L[j]+'. '+o[0]+'</b> — '+o[1]+'</div>'; }).join('')+
     (q.tr?'<div class="w"><b>Trap and memory cue:</b> '+q.tr+'</div>':'')+'</details>'+
     '<button class="rm" data-k="'+esc(x.m.k)+'" data-i="'+q.i+'">Remove flag</button></div>';
  });
  host.innerHTML=h+'</div>';
  document.getElementById('mkBack').addEventListener('click',function(){ drawFlagSystems(s); });
  [].forEach.call(host.querySelectorAll('.rm'),function(b){ b.addEventListener('click',function(){ var k=b.getAttribute('data-k'), i=b.getAttribute('data-i');
    delete (FS[k]||{})[i]; saveFS();
    try{ var v=JSON.parse(localStorage.getItem(k)||'null'); if(v&&v.S&&v.S.f&&v.S.f[i]){ v.S.f[i]=false; localStorage.setItem(k,JSON.stringify(v)); } }catch(e){}
    if(flaggedOf(s).length) drawFlagList(s,sy); else drawFlagSubjects(); }); });
}
function runMock(s,m){
  var o=document.createElement('div'); o.className='mkf';
  o.innerHTML='<div class="bar"><button id="mkX">&lsaquo; Back</button><span>'+esc(m.t)+'</span></div><iframe title="'+esc(m.t)+'" src="'+esc(m.f)+'"></iframe>';
  document.body.appendChild(o);
  if(poll) clearInterval(poll); poll=setInterval(syncFlags,3000);
  document.getElementById('mkX').addEventListener('click',function(){ clearInterval(poll); poll=null; syncFlags(); o.remove(); if(view==='subjects') drawSubjects(); });
}
window.MockApp={
  count:function(){ return total(); },
  open:function(app,back,sid){ host=app; backCb=back; css(); if(sid==='flagged'){ drawFlagSubjects(); return; } var s=sid&&find(sid); if(s&&s.mocks.length) drawSubject(s); else drawSubjects(); },
  rerender:function(){ if(!host) return; if(view==='subject'&&curS) drawSubject(curS); else if(view==='flag') drawFlagSubjects(); else if(view==='flagsub'&&curS) drawFlagSystems(curS); else if(view==='flaglist'&&curS) drawFlagList(curS,curSys); else drawSubjects(); }
};
})();
