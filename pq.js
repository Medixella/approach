/* Medixella LUMHS Practice Question Bank: separate section of the Approach app.
   Data comes from pq-data.js (window.PQ_DATA). Saved answers, flags, saved questions and notes stay on this device. */
(function(){
'use strict';
var KEY='mxq-pq-v1', S={a:{},f:{},s:{},n:{}};
try{ var o=JSON.parse(localStorage.getItem(KEY)||'{}'); if(o&&typeof o==='object'){ S.a=o.a||{}; S.f=o.f||{}; S.s=o.s||{}; S.n=o.n||{}; } }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
var L='ABCDE';
var GROUPS={1:{n:'Paper 1',sub:'Respiratory, GIT and liver, poisoning, critical care, geriatrics, genetics'},
            2:{n:'Paper 2',sub:'Haematology, oncology, rheumatology, infectious diseases, endocrine'}};
var LEVELS=['Easy','Medium','Hard'];
var ST={view:'home',g:0,sys:'',lvl:'',show:'all',shuf:false,list:[],i:0,sess:null};
var root=null, onExit=null;

function data(){ return (window.PQ_DATA||[]).filter(function(q){ return q.p===1||q.p===2; }); }
function byId(id){ var d=data(); for(var i=0;i<d.length;i++) if(d[i].id===id) return d[i]; return null; }
function stats(rows){
  var a=0,c=0; rows.forEach(function(q){ var r=S.a[q.id]; if(r){ a++; if(r.ok) c++; } }); return {n:rows.length,a:a,c:c};
}
function inGroup(g){ return data().filter(function(q){ return q.p===g; }); }

/* ---------- styles ---------- */
var css=''+
'.pq{max-width:860px;margin:0 auto}'+
'.pq .bar{display:flex;align-items:center;gap:10px;margin:0 0 12px;flex-wrap:wrap}'+
'.pq .back{border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:7px 14px;font:600 13px var(--f-body);cursor:pointer}'+
'.pq h2{margin:0 0 4px}'+
'.pq .big{display:grid;grid-template-columns:1fr;gap:12px;margin:14px 0}'+
'.pq .gcard{display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:start;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:16px;padding:16px 18px;cursor:pointer;font-family:var(--f-body);width:100%}'+
'.pq .gcard b{font-family:var(--f-head);font-size:18px;display:block}'+
'.pq .gcard span{font-size:13px;color:var(--muted);display:block;margin-top:2px}'+
'.pq .gcard em{font-style:normal;font-size:12px;font-weight:700;color:var(--accent);display:block;margin-top:6px}'+
'.pq .gcard i{font-style:normal;font-size:24px;color:var(--accent)}'+
'.pq .gcard:hover{border-color:var(--accent)}'+
'.pq .tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}'+
'@media(max-width:560px){.pq .tiles{grid-template-columns:repeat(2,1fr)}}'+
'.pq .tile{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 12px;text-align:center}'+
'.pq .tile b{display:block;font-family:var(--f-head);font-size:20px}'+
'.pq .tile small{color:var(--muted);font-size:12px}'+
'.pq .chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}'+
'.pq .chips button{border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:7px 12px;font:600 13px var(--f-body);cursor:pointer}'+
'.pq .chips button[aria-pressed="true"]{background:var(--navy);color:var(--on-navy);border-color:var(--navy)}'+
'.pq .chips small{opacity:.65}'+
'.pq .lab{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700;margin:12px 0 2px}'+
'.pq .go{width:100%;background:var(--accent);color:#fff;border:0;border-radius:14px;padding:14px;font:700 16px var(--f-body);cursor:pointer;margin:6px 0}'+
'.pq .go[disabled]{opacity:.45;cursor:default}'+
'.pq .row2{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}'+
'.pq .ghost{border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;padding:10px 14px;font:600 14px var(--f-body);cursor:pointer}'+
'.pq .ghost[aria-pressed="true"]{border-color:var(--accent);background:var(--accent-soft)}'+
'.pq .prog{height:6px;background:var(--line);border-radius:99px;overflow:hidden;margin:6px 0 12px}'+
'.pq .prog>i{display:block;height:100%;background:var(--accent)}'+
'.pq .meta{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px;font-size:12px;color:var(--muted)}'+
'.pq .tag{display:inline-block;border-radius:999px;padding:2px 9px;font-weight:700;font-size:11px;background:var(--accent-soft);color:var(--accent)}'+
'.pq .tag.Easy{background:var(--green-soft);color:var(--green)}.pq .tag.Medium{background:var(--amber-soft);color:var(--amber)}.pq .tag.Hard{background:var(--red-soft);color:var(--red)}'+
'.pq .tag.mx{background:#e8eefc;color:#1e3a8a}.pq .tag.trap{background:var(--red-soft);color:var(--red)}'+
'.pq .case{background:var(--surface);border:1px solid var(--line);border-inline-start:4px solid var(--accent);border-radius:12px;padding:12px 14px;margin-bottom:10px;font-size:14.5px}'+
'.pq .case b.t{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);margin-bottom:4px}'+
'.pq .case.new{border-inline-start-color:var(--amber)} .pq .case.new b.t{color:var(--amber)}'+
'.pq .stem{font-size:16.5px;font-weight:600;line-height:1.5;margin:6px 0 12px}'+
'.pq .opt{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:start;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;padding:11px 13px;margin:7px 0;font:500 15px/1.45 var(--f-body);cursor:pointer}'+
'.pq .opt .l{flex:0 0 26px;height:26px;border-radius:50%;background:var(--bg);border:1.5px solid var(--line);display:flex;align-items:center;justify-content:center;font:700 13px var(--f-body)}'+
'.pq .opt .tx{flex:1;min-width:0}'+
'.pq .opt .why{display:block;margin-top:6px;font-size:13.5px;color:var(--muted);font-weight:400}'+
'.pq .opt.ok{border-color:var(--green);background:var(--green-soft)} .pq .opt.ok .l{background:var(--green);color:#fff;border-color:var(--green)}'+
'.pq .opt.bad{border-color:var(--red);background:var(--red-soft)} .pq .opt.bad .l{background:var(--red);color:#fff;border-color:var(--red)}'+
'.pq .opt.done{cursor:default}'+
'.pq .opt.struck .tx{opacity:.9}'+
'.pq .expl{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:12px 0;font-size:14.5px}'+
'.pq .expl b.t{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);margin-bottom:4px}'+
'.pq .expl.trap b.t{color:var(--red)} .pq .expl.hook b.t{color:var(--amber)}'+
'.pq .expl.take{background:var(--accent-soft)}'+
'.pq table{font-size:13.5px;margin-top:6px}'+
'.pq .acts{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}'+
'.pq .acts button{border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:8px 14px;font:600 13px var(--f-body);cursor:pointer}'+
'.pq .acts button[aria-pressed="true"]{background:var(--amber-soft);border-color:var(--amber);color:var(--amber)}'+
'.pq textarea{width:100%;min-height:80px;border:1.5px solid var(--line);border-radius:12px;padding:10px;background:var(--surface);color:var(--ink);font:15px var(--f-body);margin-top:6px}'+
'.pq .nav{display:flex;gap:10px;margin:14px 0 30px}'+
'.pq .nav button{flex:1;border:0;border-radius:12px;padding:13px;font:700 15px var(--f-body);cursor:pointer}'+
'.pq .nav .pv{background:var(--surface);color:var(--ink);border:1.5px solid var(--line)} .pq .nav .nx{background:var(--accent);color:#fff}'+
'.pq .src{font-size:12.5px;color:var(--muted);margin-top:8px}'+
'.pq .res{text-align:center;margin:20px 0}.pq .res b{font-family:var(--f-head);font-size:44px;display:block}'+
'.pq .lrow{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:10px 12px;margin:6px 0;width:100%;text-align:start;color:var(--ink);font:14px var(--f-body);cursor:pointer}'+
'.pq .lrow i{font-style:normal;font-weight:700;flex:0 0 22px}.pq .lrow.ok i{color:var(--green)}.pq .lrow.bad i{color:var(--red)}'+
'.pq .empty{color:var(--muted);padding:14px 0}'+
'.pq .note{font-size:13px;color:var(--muted);margin-top:10px}';
var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

/* ---------- filtering ---------- */
function filtered(){
  var rows=inGroup(ST.g);
  if(ST.sys) rows=rows.filter(function(q){ return q.s===ST.sys; });
  if(ST.lvl) rows=rows.filter(function(q){ return q.l===ST.lvl; });
  if(ST.show==='new') rows=rows.filter(function(q){ return !q.old; });
  else if(ST.show==='unans') rows=rows.filter(function(q){ return !S.a[q.id]; });
  else if(ST.show==='wrong') rows=rows.filter(function(q){ return S.a[q.id]&&!S.a[q.id].ok; });
  else if(ST.show==='flag') rows=rows.filter(function(q){ return S.f[q.id]; });
  return rows;
}
function order(rows){
  var r=rows.slice();
  if(ST.shuf){ for(var i=r.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=r[i]; r[i]=r[j]; r[j]=t; } return r; }
  return r; /* data order keeps the parts of one case together */
}

/* ---------- views ---------- */
function render(){
  if(!root) return;
  var v=ST.view;
  if(v==='home') vHome(); else if(v==='group') vGroup(); else if(v==='q') vQ(); else if(v==='res') vRes(); else if(v==='lists') vLists(); else vHome();
  window.scrollTo(0,0);
}
function backBtn(label,fn,id){ return '<div class="bar"><button class="back" id="'+id+'">&lsaquo; '+label+'</button></div>'; }

function vHome(){
  var all=data(), s=stats(all), fl=Object.keys(S.f).length, sv=Object.keys(S.s).length, wr=all.filter(function(q){ return S.a[q.id]&&!S.a[q.id].ok; }).length;
  var h='<div class="pq">'+backBtn('Main menu',function(){},'pqExit');
  h+='<h2>LUMHS Practice Question Bank</h2><p class="lead">Extra Medicine practice for the final year exam: easy, medium and hard questions, case-based questions and questions that mix subjects. Every question explains why the right answer is right and why each wrong option is wrong.</p>';
  h+='<div class="tiles"><div class="tile"><b>'+s.n+'</b><small>questions</small></div><div class="tile"><b>'+s.a+'</b><small>answered</small></div><div class="tile"><b>'+(s.a?Math.round(s.c/s.a*100):0)+'%</b><small>correct</small></div><div class="tile"><b>'+fl+'</b><small>flagged</small></div></div>';
  h+='<div class="big">';
  [1,2].forEach(function(g){ var r=inGroup(g), x=stats(r); h+='<button class="gcard" data-g="'+g+'"><div><b>'+GROUPS[g].n+'</b><span>'+esc(GROUPS[g].sub)+'</span><em>'+r.length+' questions &middot; '+x.a+' answered</em></div><i>&rsaquo;</i></button>'; });
  h+='</div>';
  h+='<div class="row2"><button class="ghost" data-l="flag">&#9873; Flagged ('+fl+')</button><button class="ghost" data-l="save">&#9733; Saved ('+sv+')</button><button class="ghost" data-l="note">&#9998; My notes ('+Object.keys(S.n).filter(function(k){return S.n[k];}).length+')</button><button class="ghost" data-l="wrong">Redo my mistakes ('+wr+')</button></div>';
  h+='<p class="note">Your answers, flags, saved questions and notes are kept on this device only. They work offline.</p></div>';
  root.innerHTML=h;
  root.querySelector('#pqExit').onclick=function(){ if(onExit) onExit(); };
  [].forEach.call(root.querySelectorAll('.gcard'),function(b){ b.onclick=function(){ ST.g=+b.getAttribute('data-g'); ST.sys=''; ST.lvl=''; ST.show='all'; ST.view='group'; render(); }; });
  [].forEach.call(root.querySelectorAll('[data-l]'),function(b){ b.onclick=function(){ ST.lk=b.getAttribute('data-l'); ST.view='lists'; render(); }; });
}

function vGroup(){
  var rows=inGroup(ST.g), sys={}; rows.forEach(function(q){ sys[q.s]=(sys[q.s]||0)+1; });
  var f=filtered();
  var h='<div class="pq">'+backBtn('Question bank',function(){},'pqBack')+'<h2>'+GROUPS[ST.g].n+'</h2><p class="lead">'+esc(GROUPS[ST.g].sub)+'</p>';
  h+='<div class="lab">System</div><div class="chips"><button data-sy="" aria-pressed="'+(!ST.sys)+'">All <small>'+rows.length+'</small></button>'+Object.keys(sys).sort().map(function(k){ return '<button data-sy="'+esc(k)+'" aria-pressed="'+(ST.sys===k)+'">'+esc(k)+' <small>'+sys[k]+'</small></button>'; }).join('')+'</div>';
  h+='<div class="lab">Level</div><div class="chips"><button data-lv="" aria-pressed="'+(!ST.lvl)+'">All</button>'+LEVELS.map(function(l){ return '<button data-lv="'+l+'" aria-pressed="'+(ST.lvl===l)+'">'+l+'</button>'; }).join('')+'</div>';
  h+='<div class="lab">Show</div><div class="chips">'+[['all','All'],['unans','Not answered yet'],['wrong','My mistakes'],['flag','Flagged']].map(function(x){ return '<button data-sh="'+x[0]+'" aria-pressed="'+(ST.show===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>';
  h+='<div class="row2"><button class="ghost" id="pqShuf" aria-pressed="'+ST.shuf+'">Shuffle order</button></div>';
  h+='<button class="go" id="pqGo"'+(f.length?'':' disabled')+'>Start practice ('+f.length+' question'+(f.length===1?'':'s')+')</button>';
  if(!f.length) h+='<p class="empty">No questions match these choices.</p>';
  h+='</div>';
  root.innerHTML=h;
  root.querySelector('#pqBack').onclick=function(){ ST.view='home'; render(); };
  [].forEach.call(root.querySelectorAll('[data-sy]'),function(b){ b.onclick=function(){ ST.sys=b.getAttribute('data-sy'); vGroup(); }; });
  [].forEach.call(root.querySelectorAll('[data-lv]'),function(b){ b.onclick=function(){ ST.lvl=b.getAttribute('data-lv'); vGroup(); }; });
  [].forEach.call(root.querySelectorAll('[data-sh]'),function(b){ b.onclick=function(){ ST.show=b.getAttribute('data-sh'); vGroup(); }; });
  root.querySelector('#pqShuf').onclick=function(){ ST.shuf=!ST.shuf; vGroup(); };
  root.querySelector('#pqGo').onclick=function(){ if(!f.length) return; startSession(order(f),'group'); };
}

function startSession(list,from){ ST.list=list.map(function(q){ return q.id; }); ST.i=0; ST.from=from; ST.sess={c:0,a:0,ids:{}}; ST.view='q'; render(); }

function vQ(){
  var id=ST.list[ST.i], q=byId(id); if(!q){ ST.view='home'; render(); return; }
  var r=S.a[id], sel=(ST.sess&&ST.sess.ids[id]!=null)?ST.sess.ids[id]:(r?r.c:null);
  var shown=(sel!==null&&sel!==undefined);
  var h='<div class="pq">'+backBtn('Stop',function(){},'pqStop');
  h+='<div class="prog"><i style="width:'+Math.round((ST.i+1)/ST.list.length*100)+'%"></i></div>';
  h+='<div class="meta"><b>Question '+(ST.i+1)+' of '+ST.list.length+'</b><span class="tag '+q.l+'">'+q.l+'</span>'+(q.tr?'<span class="tag trap">Trap question</span>':'')+'<span>'+esc(q.s)+'</span>'+(q.mx?'<span class="tag mx">Mixed: '+esc(q.mx)+'</span>':'')+'</div>';
  if(q.cx){ h+='<div class="case"><b class="t">Case'+(q.ct?': '+esc(q.ct):'')+'</b>'+esc(q.cx)+'</div>'; }
  if(q.ni){ h+='<div class="case new"><b class="t">New information</b>'+esc(q.ni)+'</div>'; }
  h+='<div class="stem">'+esc(q.st)+'</div>';
  q.o.forEach(function(t,i){
    var cls='opt';
    if(shown){ cls+=' done'; if(i===q.k) cls+=' ok'; else if(i===sel) cls+=' bad'; }
    h+='<button class="'+cls+'" data-i="'+i+'"'+(shown?' disabled':'')+'><span class="l">'+L[i]+'</span><span class="tx">'+esc(t)+(shown&&q.x[i]&&i!==q.k?'<span class="why">'+esc(q.x[i])+'</span>':'')+'</span></button>';
  });
  if(shown){
    h+='<div class="expl"><b class="t">'+(sel===q.k?'Correct':'The answer is '+L[q.k])+'</b>'+esc(q.w)+'</div>';
    if(q.tb){ h+='<div class="expl"><b class="t">'+esc(q.tb.title||'Table')+'</b><table><tr>'+q.tb.headers.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr>'+q.tb.rows.map(function(r){ return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>'; }).join('')+'</table></div>'; }
    (q.bx||[]).forEach(function(b){ var nm={numbers:'Key numbers',trap:'Trap',hook:'Memory hook',takehome:'Take home'}[b.type]||'Note'; h+='<div class="expl '+esc(b.type)+'"><b class="t">'+nm+'</b>'+esc(b.text)+'</div>'; });
    if(q.h) h+='<div class="expl take"><b class="t">Take home</b>'+esc(q.h)+'</div>';
    h+='<div class="src">Source: '+esc(q.src||'')+'</div>';
  }
  h+='<div class="acts"><button id="pqFl" aria-pressed="'+(!!S.f[id])+'">&#9873; '+(S.f[id]?'Flagged':'Flag')+'</button><button id="pqSv" aria-pressed="'+(!!S.s[id])+'">&#9733; '+(S.s[id]?'Saved':'Save')+'</button><button id="pqNt">&#9998; Note'+(S.n[id]?' (written)':'')+'</button></div>';
  h+='<div id="pqNtBox" hidden><textarea id="pqNtTx" placeholder="Write your own note for this question" maxlength="2000">'+esc(S.n[id]||'')+'</textarea></div>';
  h+='<div class="nav"><button class="pv" id="pqPv"'+(ST.i===0?' disabled':'')+'>&lsaquo; Previous</button><button class="nx" id="pqNx">'+(ST.i===ST.list.length-1?'Finish':'Next &rsaquo;')+'</button></div></div>';
  root.innerHTML=h;
  root.querySelector('#pqStop').onclick=function(){ endSession(); };
  [].forEach.call(root.querySelectorAll('.opt'),function(b){ if(shown) return; b.onclick=function(){ pick(q,+b.getAttribute('data-i')); }; });
  root.querySelector('#pqFl').onclick=function(){ if(S.f[id]) delete S.f[id]; else S.f[id]=1; save(); var y=window.scrollY; vQ(); window.scrollTo(0,y); };
  root.querySelector('#pqSv').onclick=function(){ if(S.s[id]) delete S.s[id]; else S.s[id]=1; save(); var y=window.scrollY; vQ(); window.scrollTo(0,y); };
  var nb=root.querySelector('#pqNtBox'), nt=root.querySelector('#pqNtTx');
  root.querySelector('#pqNt').onclick=function(){ nb.hidden=!nb.hidden; if(!nb.hidden) nt.focus(); };
  if(S.n[id]) nb.hidden=false;
  nt.oninput=function(){ if(nt.value.trim()) S.n[id]=nt.value; else delete S.n[id]; save(); };
  root.querySelector('#pqPv').onclick=function(){ if(ST.i>0){ ST.i--; vQ(); window.scrollTo(0,0); } };
  root.querySelector('#pqNx').onclick=function(){ if(ST.i<ST.list.length-1){ ST.i++; vQ(); window.scrollTo(0,0); } else endSession(); };
}
function pick(q,i){
  var ok=(i===q.k); S.a[q.id]={c:i,ok:ok,t:Date.now()}; save();
  if(ST.sess){ ST.sess.ids[q.id]=i; ST.sess.a++; if(ok) ST.sess.c++; }
  var y=window.scrollY; vQ(); window.scrollTo(0,y);
}
function endSession(){
  if(ST.sess&&ST.sess.a>0){ ST.view='res'; render(); }
  else { ST.view=(ST.from==='list')?'lists':(ST.g?'group':'home'); render(); }
}
function vRes(){
  var s=ST.sess||{a:0,c:0}, pc=s.a?Math.round(s.c/s.a*100):0;
  var h='<div class="pq"><div class="res"><small>Session score</small><b>'+pc+'%</b>'+s.c+' of '+s.a+' answered correctly</div><div class="lab">Questions in this session</div>';
  ST.list.forEach(function(id,ix){ var q=byId(id), r=S.a[id], inS=ST.sess&&ST.sess.ids[id]!=null; if(!q||!inS) return; var ok=r&&r.ok; h+='<button class="lrow '+(ok?'ok':'bad')+'" data-ix="'+ix+'"><i>'+(ok?'&#10003;':'&#10007;')+'</i><span>'+esc(q.st.length>140?q.st.slice(0,140)+'…':q.st)+'</span></button>'; });
  h+='<div class="row2"><button class="go" id="pqDone">Done</button></div></div>';
  root.innerHTML=h;
  [].forEach.call(root.querySelectorAll('.lrow'),function(b){ b.onclick=function(){ ST.i=+b.getAttribute('data-ix'); ST.view='q'; render(); }; });
  root.querySelector('#pqDone').onclick=function(){ ST.view=(ST.from==='list')?'lists':(ST.g?'group':'home'); render(); };
}
function vLists(){
  var k=ST.lk, title={flag:'Flagged questions',save:'Saved questions',note:'My notes',wrong:'My mistakes'}[k]||'Questions';
  var rows=data().filter(function(q){ return k==='flag'?S.f[q.id]:k==='save'?S.s[q.id]:k==='note'?S.n[q.id]:(S.a[q.id]&&!S.a[q.id].ok); });
  var h='<div class="pq">'+backBtn('Question bank',function(){},'pqBack')+'<h2>'+title+'</h2>';
  if(!rows.length) h+='<p class="empty">Nothing here yet.</p>';
  else h+='<button class="go" id="pqGo">Practise these ('+rows.length+')</button>'+rows.map(function(q,ix){ return '<button class="lrow" data-ix="'+ix+'"><i>'+(ix+1)+'</i><span>'+esc(q.st.length>150?q.st.slice(0,150)+'…':q.st)+(k==='note'?'<br><em>'+esc((S.n[q.id]||'').slice(0,160))+'</em>':'')+'</span></button>'; }).join('');
  h+='</div>'; root.innerHTML=h;
  root.querySelector('#pqBack').onclick=function(){ ST.view='home'; render(); };
  var go=root.querySelector('#pqGo'); if(go) go.onclick=function(){ startSession(rows,'list'); };
  [].forEach.call(root.querySelectorAll('.lrow'),function(b){ b.onclick=function(){ startSession(rows.slice(+b.getAttribute('data-ix')).concat(rows.slice(0,+b.getAttribute('data-ix'))),'list'); }; });
}

window.PQApp={
  open:function(container,exit){ root=container; onExit=exit; ST.view='home'; ST.g=0; render(); },
  rerender:function(){ render(); },
  count:function(){ return data().length; }
};
})();
