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
'.pq .opt .why{display:block;border:0;background:none;box-shadow:none;padding:0;margin-top:6px;font-size:13.5px;color:var(--muted);font-weight:400}'+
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
'.pq .note{font-size:13px;color:var(--muted);margin-top:10px}'+
'.pq .srch{width:100%;border:1.5px solid var(--line);border-radius:12px;padding:11px 12px;background:var(--surface);color:var(--ink);font:15px var(--f-body);margin:6px 0 10px}'+
'.pq .card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:10px 0}'+
'.pq .acc{border:1px solid var(--line);background:var(--surface);border-radius:12px;margin:7px 0;overflow:hidden}'+
'.pq .acc>button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:8px;border:0;background:none;color:var(--ink);padding:12px 14px;font:700 15px var(--f-body);cursor:pointer;text-align:start}'+
'.pq .acc>button small{color:var(--muted);font-weight:600;margin-inline-start:auto;margin-inline-end:6px}'+
'.pq .acc .tp{padding:0 12px 10px}'+
'.pq .tpc{display:flex;align-items:center;gap:10px;width:100%;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);border-radius:10px;padding:9px 11px;margin:6px 0;font:500 14px var(--f-body);cursor:pointer;text-align:start}'+
'.pq .tpc .c{flex:0 0 18px;height:18px;border-radius:50%;border:2px solid var(--line)}'+
'.pq .tpc.on{border-color:var(--accent);background:var(--accent-soft)} .pq .tpc.on .c{background:var(--accent);border-color:var(--accent)}'+
'.pq .tpc small{margin-inline-start:auto;color:var(--muted);font-weight:700}'+
'.pq .step{display:flex;align-items:center;gap:10px;margin:8px 0}'+
'.pq .step button{width:38px;height:38px;border-radius:50%;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:700 18px var(--f-body);cursor:pointer}'+
'.pq .step b{min-width:40px;text-align:center;font:700 20px var(--f-head)}'+
'.pq .qtop{display:flex;align-items:center;gap:10px;margin:0 0 10px}'+
'.pq .qtop .x{border:0;background:none;color:var(--ink);font-size:22px;cursor:pointer;padding:2px 6px}'+
'.pq .qtop .prog{flex:1;margin:0}'+
'.pq .qtop .cnt{font:700 13px var(--f-body);color:var(--muted);white-space:nowrap}'+
'.pq .qtop .tm{font:700 13px var(--f-body);color:var(--accent);min-width:44px;text-align:end}'+
'.pq .opt.sel{border-color:var(--green);background:var(--green-soft)} .pq .opt.sel .l{background:var(--green);color:#fff;border-color:var(--green)}'+
'.pq .flg{border:0;background:none;color:var(--muted);font:700 13px var(--f-body);cursor:pointer;padding:6px 0;margin:2px 0 6px}'+
'.pq .flg[aria-pressed="true"]{color:var(--amber)}'+
'.pq .bot{display:flex;gap:10px;margin:14px 0 30px}'+
'.pq .bot button{flex:1;border-radius:12px;padding:13px;font:700 15px var(--f-body);cursor:pointer}'+
'.pq .bot .sk{background:var(--surface);color:var(--ink);border:1.5px solid var(--line)} .pq .bot .sb{background:var(--accent);color:#fff;border:0} .pq .bot .sb[disabled]{opacity:.45}';
var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

/* ---------- build a block (same layout as the Medixella Qbank) ---------- */
var B={paper:0,q:'',topics:{},systems:{},open:{},size:20,inc:'all',mode:'untimed',review:'each'};
function tkey(s,t){ return s+'||'+t; }
function basePool(){ return data().filter(function(q){ return !B.paper||q.p===B.paper; }); }
function pool(){
  var rows=basePool(), tk=Object.keys(B.topics), sk=Object.keys(B.systems), qq=B.q.trim().toLowerCase();
  if(tk.length||sk.length) rows=rows.filter(function(q){ return B.systems[q.s]||B.topics[tkey(q.s,q.t)]; });
  if(qq){ rows=rows.filter(function(q){ return (q.st+' '+q.s+' '+q.t+' '+(q.cx||'')).toLowerCase().indexOf(qq)>-1; }); }
  if(B.inc==='new') rows=rows.filter(function(q){ return !S.a[q.id]||!S.a[q.id].ok; });
  else if(B.inc==='flag') rows=rows.filter(function(q){ return S.f[q.id]; });
  return rows;
}
function shuffle(a){ var r=a.slice(); for(var i=r.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=r[i]; r[i]=r[j]; r[j]=t; } return r; }
function tree(){
  var t={}; basePool().forEach(function(q){ var s=t[q.s]=t[q.s]||{n:0,t:{}}; s.n++; s.t[q.t]=(s.t[q.t]||0)+1; });
  return t;
}
function render(){
  if(!root) return;
  var v=ST.view;
  if(v==='home') vHome(); else if(v==='build') vBuild(); else if(v==='q') vQ(); else if(v==='res') vRes(); else if(v==='lists') vLists(); else vHome();
  window.scrollTo(0,0);
}
function backBtn(label,fn,id){ return '<div class="bar"><button class="back" id="'+id+'">&lsaquo; '+label+'</button></div>'; }

function vHome(){
  var all=data(), s=stats(all), fl=Object.keys(S.f).length, sv=Object.keys(S.s).length, wr=all.filter(function(q){ return S.a[q.id]&&!S.a[q.id].ok; }).length;
  var h='<div class="pq">'+backBtn('Main menu',function(){},'pqExit');
  h+='<h2>LUMHS Practice Question Bank</h2><p class="lead">Extra Medicine practice for the final year exam. Pick topics, build a block and practise. Every question explains why the right answer is right and why each wrong option is wrong.</p>';
  h+='<div class="tiles"><div class="tile"><b>'+s.n+'</b><small>questions</small></div><div class="tile"><b>'+s.a+'</b><small>answered</small></div><div class="tile"><b>'+(s.a?Math.round(s.c/s.a*100):0)+'%</b><small>correct</small></div><div class="tile"><b>'+wr+'</b><small>to revise</small></div></div>';
  h+='<div class="big"><button class="gcard" id="pqSub"><div><b>Medicine</b><span>Final Year MBBS: Paper 1 and Paper 2</span><em>'+s.n+' questions &middot; '+s.a+' answered</em></div><i>&rsaquo;</i></button></div>';
  h+='<div class="row2"><button class="ghost" data-l="flag">&#9873; Flagged ('+fl+')</button><button class="ghost" data-l="save">&#9733; Saved ('+sv+')</button><button class="ghost" data-l="note">&#9998; My notes ('+Object.keys(S.n).filter(function(k){return S.n[k];}).length+')</button><button class="ghost" data-l="wrong">&#10007; My mistakes ('+wr+')</button></div>';
  h+='<p class="note">Your answers, flags, saved questions and notes are kept on this device only. They work offline.</p></div>';
  root.innerHTML=h;
  root.querySelector('#pqExit').onclick=function(){ if(onExit) onExit(); };
  root.querySelector('#pqSub').onclick=function(){ ST.view='build'; render(); };
  [].forEach.call(root.querySelectorAll('[data-l]'),function(b){ b.onclick=function(){ ST.lk=b.getAttribute('data-l'); ST.view='lists'; render(); }; });
}

function vBuild(keepScroll){
  var y=window.scrollY, T=tree(), P=pool(), allN=basePool().length;
  var maxN=P.length; if(B.size>maxN) B.size=maxN; if(B.size<1&&maxN) B.size=Math.min(20,maxN);
  var h='<div class="pq">'+backBtn('Question bank',function(){},'pqBack')+'<h2>Medicine</h2><p class="lead">Final Year MBBS</p>';
  h+='<input class="srch" id="pqSrch" type="search" placeholder="Search topics or keywords…" value="'+esc(B.q)+'">';
  h+='<div class="card"><div class="lab" style="margin-top:0">Which papers?</div><div class="chips"><button data-pp="0" aria-pressed="'+(!B.paper)+'">All questions <small>'+data().length+'</small></button>'+[1,2].map(function(p){ var n=data().filter(function(q){return q.p===p;}).length; return '<button data-pp="'+p+'" aria-pressed="'+(B.paper===p)+'">Paper '+p+' <small>'+n+'</small></button>'; }).join('')+'</div></div>';
  h+='<div class="lab">Build your block</div><div class="lab" style="margin-top:2px">Browse by topic</div>';
  var qq=B.q.trim().toLowerCase();
  Object.keys(T).sort().forEach(function(sn){
    var sy=T[sn], open=B.open[sn]||!!qq;
    var tn=Object.keys(sy.t).sort();
    if(qq){ tn=tn.filter(function(t){ return (sn+' '+t).toLowerCase().indexOf(qq)>-1 || basePool().some(function(q){ return q.s===sn&&q.t===t&&(q.st+' '+(q.cx||'')).toLowerCase().indexOf(qq)>-1; }); }); if(!tn.length) return; }
    var nsel=tn.filter(function(t){ return B.topics[tkey(sn,t)]; }).length;
    h+='<div class="acc"><button data-ac="'+esc(sn)+'"><span>'+esc(sn)+'</span><small>'+sy.n+(nsel?' &middot; '+nsel+' picked':'')+'</small><span>'+(open?'&#9652;':'&#9662;')+'</span></button>';
    if(open){ h+='<div class="tp">'+tn.map(function(t){ var on=B.topics[tkey(sn,t)]; var done=basePool().filter(function(q){return q.s===sn&&q.t===t&&S.a[q.id];}).length; return '<button class="tpc'+(on?' on':'')+'" data-tp="'+esc(tkey(sn,t))+'"><span class="c"></span><span>'+esc(t)+'</span><small>'+done+'/'+sy.t[t]+'</small></button>'; }).join('')+'</div>'; }
    h+='</div>';
  });
  h+='<div class="lab">Or pick whole systems (all)</div><div class="row2"><button class="ghost" id="pqAll">Select all</button><button class="ghost" id="pqClr">Clear</button></div><div class="chips">'+Object.keys(T).sort().map(function(sn){ return '<button data-sy="'+esc(sn)+'" aria-pressed="'+(!!B.systems[sn])+'">'+esc(sn)+' <small>'+T[sn].n+'</small></button>'; }).join('')+'</div>';
  h+='<div class="lab">Block size</div><div class="step"><button id="pqMin">&minus;</button><b>'+(maxN?B.size:0)+'</b><button id="pqPlus">+</button><button class="ghost" id="pqAllN" style="width:auto;border-radius:12px;padding:0 14px;font-size:14px">All ('+maxN+')</button></div>';
  h+='<div class="lab">Questions to include</div><div class="chips">'+[['all','All questions'],['new','New or wrong only'],['flag','Flagged only']].map(function(x){ return '<button data-in="'+x[0]+'" aria-pressed="'+(B.inc===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>';
  h+='<div class="lab">Mode</div><div class="chips">'+[['timed','Timed (~90s per question)'],['untimed','Untimed']].map(function(x){ return '<button data-md="'+x[0]+'" aria-pressed="'+(B.mode===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>';
  h+='<div class="lab">Review style</div><div class="chips">'+[['each','After each Q'],['end','At block end']].map(function(x){ return '<button data-rv="'+x[0]+'" aria-pressed="'+(B.review===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>';
  h+='<button class="go" id="pqGo"'+(maxN?'':' disabled')+'>Start block ('+(maxN?B.size:0)+' questions)</button>';
  if(!maxN) h+='<p class="empty">No questions match these choices.</p>';
  h+='</div>'; root.innerHTML=h;
  root.querySelector('#pqBack').onclick=function(){ ST.view='home'; render(); };
  var sr=root.querySelector('#pqSrch'); sr.oninput=function(){ B.q=sr.value; var p=sr.selectionStart; vBuild(true); var n=root.querySelector('#pqSrch'); n.focus(); try{n.setSelectionRange(p,p);}catch(e){} };
  function bind(sel,attr,fn){ [].forEach.call(root.querySelectorAll(sel),function(b){ b.onclick=function(){ fn(b.getAttribute(attr)); vBuild(true); }; }); }
  bind('[data-pp]','data-pp',function(v){ B.paper=+v; B.topics={}; B.systems={}; });
  bind('[data-ac]','data-ac',function(v){ B.open[v]=!B.open[v]; });
  bind('[data-tp]','data-tp',function(v){ if(B.topics[v]) delete B.topics[v]; else B.topics[v]=1; B.size=20; });
  bind('[data-sy]','data-sy',function(v){ if(B.systems[v]) delete B.systems[v]; else B.systems[v]=1; B.size=20; });
  bind('[data-in]','data-in',function(v){ B.inc=v; });
  bind('[data-md]','data-md',function(v){ B.mode=v; });
  bind('[data-rv]','data-rv',function(v){ B.review=v; });
  root.querySelector('#pqAll').onclick=function(){ Object.keys(T).forEach(function(k){ B.systems[k]=1; }); vBuild(true); };
  root.querySelector('#pqClr').onclick=function(){ B.systems={}; B.topics={}; vBuild(true); };
  root.querySelector('#pqMin').onclick=function(){ B.size=Math.max(1,B.size-5>0?B.size-5:1); vBuild(true); };
  root.querySelector('#pqPlus').onclick=function(){ B.size=Math.min(maxN,B.size+5); vBuild(true); };
  root.querySelector('#pqAllN').onclick=function(){ B.size=maxN; vBuild(true); };
  root.querySelector('#pqGo').onclick=function(){ if(!maxN) return; startSession(shuffle(P).slice(0,B.size),'build'); };
  if(keepScroll) window.scrollTo(0,y);
}

var tick=null;
function stopTick(){ if(tick){ clearInterval(tick); tick=null; } }
function startSession(list,from){
  ST.list=list.map(function(q){ return q.id; }); ST.i=0; ST.from=from; ST.pend=null;
  ST.sess={c:0,a:0,ids:{},sub:{},done:false,mode:from==='build'?B.mode:'untimed',review:from==='build'?B.review:'each',end:0};
  if(ST.sess.mode==='timed') ST.sess.end=Date.now()+ST.list.length*90000;
  ST.view='q'; render(); startTick();
}
function startTick(){
  stopTick(); if(!ST.sess||ST.sess.mode!=='timed'||ST.sess.done) return;
  tick=setInterval(function(){
    var el=root&&root.querySelector('#pqTm'); if(!el){ stopTick(); return; }
    var left=Math.max(0,Math.round((ST.sess.end-Date.now())/1000));
    el.textContent=Math.floor(left/60)+':'+('0'+(left%60)).slice(-2);
    if(!left){ stopTick(); endSession(true); }
  },500);
}
function vQ(){
  var id=ST.list[ST.i], q=byId(id); if(!q){ ST.view='home'; render(); return; }
  var se=ST.sess, sub=se.sub[id], reviewOn=(se.review==='each'&&sub!=null)||(se.done&&sub!=null);
  var pend=(sub==null)?ST.pend:null, shown=reviewOn;
  var sel=sub!=null?sub:pend;
  var h='<div class="pq"><div class="qtop"><button class="x" id="pqStop" aria-label="Close">&times;</button><div class="prog"><i style="width:'+Math.round((ST.i+1)/ST.list.length*100)+'%"></i></div><span class="cnt">'+(ST.i+1)+'/'+ST.list.length+'</span>'+(se.mode==='timed'&&!se.done?'<span class="tm" id="pqTm">0:00</span>':'')+'</div>';
  h+='<div class="meta"><span class="tag">'+esc(q.s)+'</span><span class="tag mx">'+esc(q.t)+'</span><span class="tag '+q.l+'">'+q.l+'</span>'+(q.tr?'<span class="tag trap">Trap question</span>':'')+(q.mx?'<span class="tag mx">Mixed: '+esc(q.mx)+'</span>':'')+'</div>';
  if(q.cx){ h+='<div class="case"><b class="t">Case'+(q.ct?': '+esc(q.ct):'')+'</b>'+esc(q.cx)+'</div>'; }
  if(q.ni){ h+='<div class="case new"><b class="t">New information</b>'+esc(q.ni)+'</div>'; }
  h+='<div class="stem">'+esc(q.st)+'</div>';
  h+='<button class="flg" id="pqFl" aria-pressed="'+(!!S.f[id])+'">&#9873; '+(S.f[id]?'Flagged for review':'Flag for review')+'</button>';
  q.o.forEach(function(t,i){
    var cls='opt';
    if(shown){ cls+=' done'; if(i===q.k) cls+=' ok'; else if(i===sel) cls+=' bad'; }
    else if(sel===i) cls+=' sel';
    h+='<button class="'+cls+'" data-i="'+i+'"'+((sub!=null)?' disabled':'')+'><span class="l">'+L[i]+'</span><span class="tx">'+esc(t)+(shown&&q.x[i]&&i!==q.k?'<span class="why">'+esc(q.x[i])+'</span>':'')+'</span></button>';
  });
  if(shown){
    h+='<div class="expl"><b class="t">'+(sel===q.k?'Correct':'The answer is '+L[q.k])+'</b>'+esc(q.w)+'</div>';
    if(q.tb){ h+='<div class="expl"><b class="t">'+esc(q.tb.title||'Table')+'</b><table><tr>'+q.tb.headers.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr>'+q.tb.rows.map(function(r){ return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>'; }).join('')+'</table></div>'; }
    (q.bx||[]).forEach(function(b){ var nm={numbers:'Key numbers',trap:'Trap',hook:'Memory hook',takehome:'Take home'}[b.type]||'Note'; h+='<div class="expl '+esc(b.type)+'"><b class="t">'+nm+'</b>'+esc(b.text)+'</div>'; });
    if(q.h) h+='<div class="expl take"><b class="t">Take home</b>'+esc(q.h)+'</div>';
    h+='<div class="src">Source: '+esc(q.src||'')+'</div>';
    h+='<div class="acts"><button id="pqSv" aria-pressed="'+(!!S.s[id])+'">&#9733; '+(S.s[id]?'Saved':'Save')+'</button><button id="pqNt">&#9998; Note'+(S.n[id]?' (written)':'')+'</button></div><div id="pqNtBox" hidden><textarea id="pqNtTx" placeholder="Write your own note for this question" maxlength="2000">'+esc(S.n[id]||'')+'</textarea></div>';
  }
  var last=ST.i===ST.list.length-1;
  if(sub==null) h+='<div class="bot"><button class="sk" id="pqSk">Skip</button><button class="sb" id="pqSb"'+(pend==null?' disabled':'')+'>Submit answer</button></div>';
  else h+='<div class="bot"><button class="sk" id="pqPv"'+(ST.i===0?' disabled':'')+'>&lsaquo; Previous</button><button class="sb" id="pqNx">'+(last?'Finish':'Next &rsaquo;')+'</button></div>';
  h+='</div>';
  root.innerHTML=h;
  var y=window.scrollY;
  root.querySelector('#pqStop').onclick=function(){ endSession(); };
  [].forEach.call(root.querySelectorAll('.opt'),function(b){ if(sub!=null) return; b.onclick=function(){ ST.pend=+b.getAttribute('data-i'); var yy=window.scrollY; vQ(); window.scrollTo(0,yy); }; });
  root.querySelector('#pqFl').onclick=function(){ if(S.f[id]) delete S.f[id]; else S.f[id]=1; save(); var yy=window.scrollY; vQ(); window.scrollTo(0,yy); };
  var sb=root.querySelector('#pqSb'); if(sb) sb.onclick=function(){ submit(q); };
  var sk=root.querySelector('#pqSk'); if(sk) sk.onclick=function(){ ST.pend=null; if(ST.i<ST.list.length-1){ ST.i++; vQ(); window.scrollTo(0,0); } else endSession(); };
  var sv=root.querySelector('#pqSv'); if(sv) sv.onclick=function(){ if(S.s[id]) delete S.s[id]; else S.s[id]=1; save(); var yy=window.scrollY; vQ(); window.scrollTo(0,yy); };
  var nb=root.querySelector('#pqNtBox'), nt=root.querySelector('#pqNtTx');
  if(nb){ root.querySelector('#pqNt').onclick=function(){ nb.hidden=!nb.hidden; if(!nb.hidden) nt.focus(); }; if(S.n[id]) nb.hidden=false; nt.oninput=function(){ if(nt.value.trim()) S.n[id]=nt.value; else delete S.n[id]; save(); }; }
  var pv=root.querySelector('#pqPv'); if(pv) pv.onclick=function(){ if(ST.i>0){ ST.i--; ST.pend=null; vQ(); window.scrollTo(0,0); } };
  var nx=root.querySelector('#pqNx'); if(nx) nx.onclick=function(){ ST.pend=null; if(!last){ ST.i++; vQ(); window.scrollTo(0,0); } else endSession(); };
  if(se.mode==='timed'&&!se.done){ var el=root.querySelector('#pqTm'); if(el){ var left=Math.max(0,Math.round((se.end-Date.now())/1000)); el.textContent=Math.floor(left/60)+':'+('0'+(left%60)).slice(-2); } startTick(); }
}
function submit(q){
  var i=ST.pend; if(i==null) return;
  var ok=(i===q.k); S.a[q.id]={c:i,ok:ok,t:Date.now()}; save();
  var se=ST.sess; se.sub[q.id]=i; se.ids[q.id]=i; se.a++; if(ok) se.c++;
  ST.pend=null;
  if(se.review==='end'){ if(ST.i<ST.list.length-1){ ST.i++; vQ(); window.scrollTo(0,0); } else endSession(); }
  else { var y=window.scrollY; vQ(); window.scrollTo(0,y); }
}
function endSession(timeUp){
  stopTick();
  if(ST.sess&&ST.sess.a>0){ ST.sess.done=true; ST.view='res'; render(); }
  else { ST.view=(ST.from==='list')?'lists':(ST.from==='build'?'build':'home'); render(); }
}
function vRes(){
  var s=ST.sess||{a:0,c:0}, pc=s.a?Math.round(s.c/s.a*100):0;
  var h='<div class="pq"><div class="res"><small>Block score</small><b>'+pc+'%</b>'+s.c+' of '+s.a+' answered correctly'+(s.a<ST.list.length?' ('+(ST.list.length-s.a)+' skipped)':'')+'</div><div class="lab">Questions in this block</div>';
  ST.list.forEach(function(id,ix){ var q=byId(id), r=S.a[id], inS=ST.sess&&ST.sess.ids[id]!=null; if(!q||!inS) return; var ok=r&&r.ok; h+='<button class="lrow '+(ok?'ok':'bad')+'" data-ix="'+ix+'"><i>'+(ok?'&#10003;':'&#10007;')+'</i><span>'+esc(q.st.length>140?q.st.slice(0,140)+'…':q.st)+'</span></button>'; });
  h+='<div class="row2"><button class="go" id="pqDone">Done</button></div></div>';
  root.innerHTML=h;
  [].forEach.call(root.querySelectorAll('.lrow'),function(b){ b.onclick=function(){ ST.i=+b.getAttribute('data-ix'); ST.view='q'; render(); }; });
  root.querySelector('#pqDone').onclick=function(){ ST.view=(ST.from==='list')?'lists':(ST.from==='build'?'build':'home'); render(); };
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
  open:function(container,exit){ root=container; onExit=exit; ST.view='home'; ST.g=0; stopTick(); render(); },
  rerender:function(){ render(); },
  count:function(){ return data().length; }
};
})();
