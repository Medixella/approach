/* Medixella LUMHS Practice Question Bank: separate section of the Approach app.
   Data comes from pq-data.js (window.PQ_DATA). Saved answers, flags, saved questions and notes stay on this device. */
(function(){
'use strict';
var KEY='mxq-pq-v1', S={a:{},f:{},s:{},n:{},h:{}}, SKEY='mxq-pq-set', SET={fs:'S',bold:0,theme:'',hl:''};
try{ var so=JSON.parse(localStorage.getItem(SKEY)||'{}'); if(so&&typeof so==='object'){ SET.fs=so.fs||'S'; SET.bold=so.bold?1:0; SET.theme=so.theme||''; SET.hl=so.hl||''; } }catch(e){}
var BKEY='mxq-pq-blocks', BK={ongoing:[],done:[]};
try{ var bo=JSON.parse(localStorage.getItem(BKEY)||'{}'); if(bo&&typeof bo==='object'){ BK.ongoing=bo.ongoing||[]; BK.done=bo.done||[]; } }catch(e){}
function saveBK(){ try{ localStorage.setItem(BKEY,JSON.stringify(BK)); }catch(e){} }
function saveSet(){ try{ localStorage.setItem(SKEY,JSON.stringify(SET)); }catch(e){} }
try{ var o=JSON.parse(localStorage.getItem(KEY)||'{}'); if(o&&typeof o==='object'){ S.a=o.a||{}; S.f=o.f||{}; S.s=o.s||{}; S.n=o.n||{}; S.h=o.h||{}; } }catch(e){}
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
'.pq[data-fs=M] .stem{font-size:18.5px}.pq[data-fs=M] .opt{font-size:16.5px}.pq[data-fs=M] .expl{font-size:16.5px}'+
'.pq[data-fs=L] .stem{font-size:20.5px}.pq[data-fs=L] .opt{font-size:18px}.pq[data-fs=L] .expl{font-size:18px}'+
'.pq[data-fs=XL] .stem{font-size:23px}.pq[data-fs=XL] .opt{font-size:20.5px}.pq[data-fs=XL] .expl{font-size:20.5px}'+
'.pq[data-bold="1"] .stem,.pq[data-bold="1"] .opt .ot,.pq[data-bold="1"] .expl{font-weight:700}'+
'.pq .qtop{position:relative}'+
'.pq .qtb{flex:none;width:34px;height:34px;border-radius:50%;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;position:relative}'+
'.pq .qtb.on{background:#fde047;color:#0F2A3F;border-color:#e0c400}'+
'.pq .qtb .dot{display:none;position:absolute;top:3px;right:3px;width:9px;height:9px;border-radius:50%;background:#f97316}.pq .qtb.has .dot{display:block}'+
'.pq .qs-panel{position:absolute;right:0;top:calc(100% + 8px);width:min(320px,calc(100vw - 20px));background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:0 14px 40px rgba(0,0,0,.28);padding:14px 14px 10px;z-index:60}'+
'.pq .qs-h{font-size:11.5px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--muted);margin:4px 0 8px}'+
'.pq .qs-r{display:flex;align-items:center;gap:10px;margin-bottom:10px}.pq .qs-r>span{width:38px;font-size:13px;font-weight:700;color:var(--muted)}'+
'.pq .qs-seg{display:flex;gap:6px;margin-bottom:12px;flex:1}.pq .qs-r .qs-seg{margin-bottom:0}'+
'.pq .qs-seg button{flex:1;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;padding:9px 4px;font:600 14px var(--f-body);cursor:pointer}'+
'.pq .qs-seg button.on{background:var(--navy);border-color:var(--navy);color:var(--on-navy)}'+
'.pq .qn-card{background:#fde68a;color:#3b2f05;border-radius:6px 6px 18px 6px;padding:10px 12px 12px;margin:0 0 14px;box-shadow:0 6px 14px rgba(0,0,0,.16)}'+
'.pq .qn-h{display:flex;justify-content:space-between;align-items:center;font-size:13px;margin-bottom:6px}.pq .qn-h span{font-size:11px;opacity:.7}'+
'.pq .qn-card textarea{width:100%;border:none;outline:none;resize:vertical;min-height:84px;background:repeating-linear-gradient(transparent,transparent 23px,rgba(120,90,0,.22) 24px);color:#3b2f05;font:15px/24px var(--f-body);padding:0;margin:0}'+
'.pq .hl-strip{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px;padding:8px 10px;background:var(--surface);border:1px solid var(--line);border-radius:12px}'+
'.pq .hl-lbl{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--muted)}'+
'.pq .hl-sd{width:28px;height:28px;border-radius:50%;border:2px solid rgba(0,0,0,.15);cursor:pointer;padding:0}'+
'.pq .hl-sd.on{border-color:#0F2A3F;box-shadow:0 0 0 3px rgba(201,162,74,.6);transform:scale(1.1)}'+
'.pq .hl-sd.hl-se{background:#fff;color:#b3261e;font-weight:800;font-size:13px;line-height:1}'+
'.pq .hl-hint{flex-basis:100%;font-size:11.5px;color:var(--muted)}'+
'.pq mark.hl{color:#111;border-radius:3px;padding:0 1px}'+
'.pq mark.hl-y{background:#fde047}.pq mark.hl-o{background:#fdba74}.pq mark.hl-g{background:#86efac}.pq mark.hl-p{background:#d8b4fe}'+
'.hl-bar{position:fixed;z-index:10000;display:flex;gap:10px;padding:8px 12px;background:#0b2447;border:1px solid #c9a24a;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.35)}'+
'.hl-dot{width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.85);cursor:pointer;padding:0}.hl-dot.hl-x{background:#fff;color:#b3261e;font-weight:800;font-size:14px;line-height:1}'+
'.pq .rr-i{border-inline-start:5px solid var(--green);background:var(--surface);border-radius:8px;padding:8px 12px;margin:6px 0}.pq .rr-i.no{border-inline-start-color:var(--red)}'+
'.pq .rr-q{font-size:13px;color:var(--muted)}.pq .rr-a{font-size:15px;margin-top:2px}.pq .rr-a span{font-weight:400;color:var(--muted)}'+
'.pq .rr-gh{background:#0F6E56;color:#fff;border-radius:8px;padding:8px 12px;font-weight:700;margin:14px 0 4px}'+
'.pq .pkc{display:flex;gap:12px;align-items:center;justify-content:space-between;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;margin:10px 0}.pq .pkc.click{cursor:pointer}'+
'.pq .pkm{flex:1;min-width:0}.pq .pkt{font-weight:700;font-size:15px;line-height:1.3;margin-bottom:4px}.pq .pks{font-size:12.5px;color:var(--muted);margin:2px 0}'+
'.pq .go2{background:var(--navy);color:var(--on-navy);border-color:var(--navy)}.pq .del{color:#a5281b;border-color:#e3b4ae}'+
'.pq .ring{flex:0 0 64px;height:64px;border-radius:50%;border:5px solid var(--amber);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.pq .ring small{font-size:9px;color:var(--muted)}.pq .ring b{font-size:14px}'+
'.pq .ring.g{border-color:var(--green)}.pq .ring.r{border-color:var(--red)}'+
'.pq .bot .sk{background:var(--surface);color:var(--ink);border:1.5px solid var(--line)} .pq .bot .sb{background:var(--accent);color:#fff;border:0} .pq .bot .sb[disabled]{opacity:.45}';
var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
var st2=document.createElement('style'); st2.textContent=".pq .quiz-topbar{background:var(--navy);color:#fff;padding:10px 14px;display:flex;align-items:center;gap:10px;}\n.pq .quiz-topbar .qexit{background:none;border:none;color:#fff;font-size:18px;cursor:pointer;padding:4px 6px;}\n.pq .progress-wrap{flex:1;height:6px;background:rgba(255,255,255,.18);border-radius:4px;overflow:hidden;}\n.pq .progress-fill{height:100%;background:var(--teal);border-radius:4px;transition:width .2s;}\n.pq .quiz-topbar .timer{font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;background:rgba(255,255,255,.12);padding:5px 10px;border-radius:8px;}\n.pq .quiz-topbar .qcount{font-size:12.5px;color:#cfe0e6;white-space:nowrap;}\n.pq .qbody{padding:18px 18px 10px;flex:1;overflow-y:auto;}\n.pq .qmeta{display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;}\n.pq .tag{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;padding:3px 9px;border-radius:20px;}\n.pq .tag.subj{background:var(--teal-light);color:var(--teal);}\n.pq .tag.sys{background:#EEEDFE;color:#534AB7;}\n.pq .tag.new{background:var(--coral-light);color:var(--coral);}\n.pq .qstem{font-size:16.5px;line-height:1.55;margin:0 0 18px;white-space:pre-line;}\n.pq .explain-sec p{white-space:pre-line}\n.pq .qoptions{display:flex;flex-direction:column;gap:10px;}\n.pq .qopt{display:flex;align-items:flex-start;gap:12px;border:1.5px solid var(--line);border-radius:var(--radius-sm);padding:13px 14px;cursor:pointer;background:var(--card);transition:border-color .1s;}\n.pq .qopt:active{background:#f4f3ee;}\n.pq .qopt .letter{width:26px;height:26px;border-radius:50%;border:1.5px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700;flex-shrink:0;margin-top:1px;}\n.pq .qopt .otext{font-size:14.5px;line-height:1.45;padding-top:1px;}\n.pq .qopt.picked{border-color:var(--navy);}\n.pq .qopt.picked .letter{background:var(--navy);border-color:var(--navy);color:#fff;}\n.pq .qopt.correct{border-color:var(--teal);background:var(--teal-light);}\n.pq .qopt.correct .letter{background:var(--teal);border-color:var(--teal);color:#fff;}\n.pq .qopt.incorrect{border-color:var(--danger);background:var(--danger-light);}\n.pq .qopt.incorrect .letter{background:var(--danger);border-color:var(--danger);color:#fff;}\n.pq .qopt.disabled{cursor:default;}\n.pq .flag-row{display:flex;justify-content:flex-end;margin:2px 0 14px;}\n.pq .flag-btn{background:none;border:1px solid var(--line);border-radius:20px;padding:6px 12px;font-size:12px;color:var(--ink-soft);cursor:pointer;display:flex;align-items:center;gap:5px;}\n.pq .flag-btn.flagged{background:var(--gold-light);border-color:var(--gold);color:var(--gold);font-weight:700;}\n.pq .explain-box{font-size:16.5px;margin-top:16px;border-top:1px dashed var(--line);padding-top:16px;}\n.pq .explain-verdict{display:flex;align-items:center;gap:8px;font-size:1em;font-weight:700;margin-bottom:12px;}\n.pq .explain-verdict.ok{color:var(--teal);}\n.pq .explain-verdict.no{color:var(--danger);}\n.pq .explain-sec{margin-bottom:14px;}\n.pq .explain-sec h4{font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:var(--ink-soft);margin:0 0 6px;font-weight:700;}\n.pq .explain-sec p{font-size:1em;line-height:1.65;margin:0;color:var(--ink);}\n.pq .wrong-item{font-size:.97em;line-height:1.6;margin:0 0 8px;padding-left:14px;border-left:2px solid var(--line);}\n.pq .wrong-item b{color:var(--ink);}\n.pq .explain-sec.ex-good,.pq .explain-sec.ex-bad{border-radius:12px;padding:12px 14px;border-left:5px solid}\n.pq .explain-sec.ex-good h4,.pq .explain-sec.ex-bad h4{margin-top:0}\n.pq .explain-sec.ex-good{background:#e3f6e8;border-left-color:#3fae62}\n.pq .explain-sec.ex-good h4{color:#1f7a3d}\n.pq .explain-sec.ex-bad{background:#fdeaea;border-left-color:#e0605c}\n.pq .explain-sec.ex-bad h4{color:#b3302c}\n.pq .ex-bad .wrong-item{border-left:0;padding-left:0;margin:0 0 8px}\n.pq .ex-bad .wrong-item:last-child{margin-bottom:0}\n.pq .pearl-box{background:var(--gold-light);border-radius:var(--radius-sm);padding:12px 14px;font-size:.97em;line-height:1.6;color:#5c3d0c;}\n.pq .explain-box b.xk{font-weight:800;color:#0b3d36}\n.pq .explain-box i.xi{font-style:italic}\n.pq .pearl-box b.xk{color:#3d2606}\nhtml[data-theme=dark] .pq .explain-box b.xk{color:#fff}\nhtml[data-theme=dark] .pq .pearl-box b.xk{color:#fff}\n.pq .qyr{white-space:nowrap;font-weight:700;color:var(--teal);}\n.pq .source-line{font-size:11.5px;color:var(--ink-soft);margin-top:12px;font-style:italic;}\n.pq .quiz-footer{padding:12px 16px;border-top:1px solid var(--line);background:var(--paper);display:flex;gap:10px;}\n.pq .quiz-footer button{flex:1;padding:13px;border-radius:var(--radius-sm);font-size:14.5px;font-weight:700;cursor:pointer;border:none;}\n.pq .nav-prev{background:var(--card);border:1.5px solid var(--line) !important;color:var(--ink);}\n.pq .nav-skip{background:var(--card);border:1.5px solid var(--line) !important;color:var(--ink-soft);flex:0 0 auto;padding-left:18px;padding-right:18px;}\n.pq .nav-submit{background:var(--navy);color:#fff;}\n.pq .nav-submit:disabled{opacity:.35;}\n.pq .nav-next{background:var(--navy);color:#fff;}\n.pq .timer.low{color:#ff8a7a;font-weight:800}\n.pq .qstem,.pq .otext,.pq .explain-box p{-webkit-user-select:text;user-select:text}\n.pq .quiz-topbar{position:relative}\n.pq .qopt.picked{background:#e8f3f1;border-color:#0F6E56;border-width:2px}\n.pq .qopt.picked .letter{background:#0F6E56;border-color:#0F6E56;color:#fff}\nhtml[data-theme=dark] .pq .qopt.picked{background:#14383a;border-color:#5EEAD4}\nhtml[data-theme=dark] .pq .qopt.picked .letter{background:#5EEAD4;border-color:#5EEAD4;color:#06283A}\nhtml[data-theme=dark] .pq .qopt.picked .otext{color:#fff}\n.pq .qbody{padding:22px 28px 10px}\nhtml body .pq .tag.sys{background:#E6EDF2;color:var(--navy)}\nhtml body .pq .tag.new{background:var(--teal-light);color:var(--teal)}\nhtml[data-theme=dark] .pq .qopt:active{background:#1b3041}\nhtml[data-theme=dark] .pq .qopt.correct{background:#0f3a33;border-color:#34d3b4}\nhtml[data-theme=dark] .pq .qopt.correct .letter{background:#34d3b4;border-color:#34d3b4;color:#06283A}\nhtml[data-theme=dark] .pq .qopt.correct .otext{color:#e3fbf6}\nhtml[data-theme=dark] .pq .qopt.incorrect{background:#43202a;border-color:#ff8f8f}\nhtml[data-theme=dark] .pq .qopt.incorrect .letter{background:#ff8f8f;border-color:#ff8f8f;color:#3a0d12}\nhtml[data-theme=dark] .pq .qopt.incorrect .otext{color:#ffe3e3}\nhtml[data-theme=dark] .pq .explain-verdict.ok{color:#5EEAD4}\nhtml[data-theme=dark] .pq .explain-verdict.no{color:#ff9d9d}\nhtml[data-theme=dark] .pq .pearl-box{background:#16352f;color:#d9f5ee;border-left:3px solid #34d3b4}\nhtml[data-theme=dark] .pq .wrong-item{border-left-color:#3b5266;color:#d3dde2}\nhtml[data-theme=dark] .pq .wrong-item b{color:#fff}\nhtml[data-theme=dark] .pq .explain-sec h4{color:#a9bcc5}\nhtml[data-theme=dark] .pq .explain-sec.ex-good{background:#143626;border-left-color:#3fae62}\nhtml[data-theme=dark] .pq .explain-sec.ex-good h4{color:#7fe0a1}\nhtml[data-theme=dark] .pq .explain-sec.ex-bad{background:#3a1d20;border-left-color:#e0605c}\nhtml[data-theme=dark] .pq .explain-sec.ex-bad h4{color:#ff9d99}\nhtml[data-theme=dark] .pq .flag-btn.flagged{background:#3a3115;color:#ffe08a;border-color:#8a742a}\nhtml[data-theme=dark] .pq .lr-badge,html[data-theme=dark] .pq .tag.subj{color:#5EEAD4}\n.pq.qv{--navy:#0F2A3F;--navy-2:#153B57;--teal:#0F6E56;--teal-light:#E1F5EE;--coral:#D85A30;--coral-light:#FAECE7;--paper:#F7F5F0;--card:#FFFFFF;--ink:#16241F;--ink-soft:#5B6B66;--line:#DDE3DD;--danger:#A32D2D;--danger-light:#FCEBEB;--gold:#BA7517;--gold-light:#FAEEDA;--radius-sm:8px;max-width:780px;margin:-6px auto 0;background:var(--paper);color:var(--ink);min-height:calc(100vh - 80px);display:flex;flex-direction:column;border-radius:0 0 14px 14px;overflow:visible}\nhtml[data-theme=dark] .pq.qv{--paper:#0b1620;--card:#13222f;--ink:#e6edf0;--ink-soft:#9fb0b8;--line:#243645;--teal-light:#12342d;--coral-light:#3a2119;--gold-light:#2c2616}\n@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]) .pq.qv{--paper:#0b1620;--card:#13222f;--ink:#e6edf0;--ink-soft:#9fb0b8;--line:#243645;--teal-light:#12342d;--coral-light:#3a2119;--gold-light:#2c2616}}\n.pq.qv .qbody{flex:1}\n.pq.qv .quiz-footer{position:sticky;bottom:0;z-index:15}\n.pq.qv .qtb{flex:none;width:34px;height:34px;border-radius:50%;border:none;background:rgba(255,255,255,.14);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}\n.pq.qv .qtb.on{background:#fde047;color:#0F2A3F}\n.pq.qv .qtb.qtn .qn-dot{display:none;position:absolute;top:3px;right:3px;width:9px;height:9px;border-radius:50%;background:#f97316;border:2px solid #0F2A3F}\n.pq.qv .qtb.has .qn-dot{display:block}\n.pq.qv .qs-panel{position:absolute;right:10px;top:calc(100% + 8px);width:min(320px,calc(100vw - 20px));background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:0 14px 40px rgba(0,0,0,.28);padding:14px 14px 10px;z-index:60;opacity:0;pointer-events:none;visibility:hidden}\n.pq.qv .qs-panel.open{opacity:1;pointer-events:auto;visibility:visible}\n.pq.qv .qs-seg button.on{background:#0F2A3F;border-color:#0F2A3F;color:#fff}\nhtml[data-theme=dark] .pq.qv .qs-seg button.on{background:#5eead4;border-color:#5eead4;color:#06222b}\n.pq.qv .qn-card{margin:0 0 14px}\n.pq.qv[data-fs=M] .qstem{font-size:18.5px}.pq.qv[data-fs=M] .qopt .otext{font-size:16.2px}.pq.qv[data-fs=M] .explain-box{font-size:17.8px}\n.pq.qv[data-fs=L] .qstem{font-size:20.5px}.pq.qv[data-fs=L] .qopt .otext{font-size:18px}.pq.qv[data-fs=L] .explain-box{font-size:19.5px}\n.pq.qv[data-fs=XL] .qstem{font-size:23px}.pq.qv[data-fs=XL] .qopt .otext{font-size:20.5px}.pq.qv[data-fs=XL] .explain-box{font-size:22px}\n.pq.qv[data-bold=\"1\"] .qstem,.pq.qv[data-bold=\"1\"] .qopt .otext,.pq.qv[data-bold=\"1\"] .explain-box p{font-weight:700}\n.pq.qv .qopt{user-select:text}\n.pq.qv .qstem{white-space:pre-line}\n"; document.head.appendChild(st2);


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
  if(v==='home') vHome(); else if(v==='build') vBuild(); else if(v==='q') vQ(); else if(v==='res') vRes(); else if(v==='lists') vLists(); else if(v==='pick') vPick(); else vHome();
  window.scrollTo(0,0);
}
function backBtn(label,fn,id){ return '<div class="bar"><button class="back" id="'+id+'">&lsaquo; '+label+'</button></div>'; }

function vHome(){
  var all=data(), s=stats(all), fl=Object.keys(S.f).length, sv=Object.keys(S.s).length, wr=all.filter(function(q){ return S.a[q.id]&&!S.a[q.id].ok; }).length;
  var h='<div class="pq">'+backBtn('Main menu',function(){},'pqExit');
  h+='<h2>LUMHS Practice Question Bank</h2><p class="lead">Extra Medicine practice for the final year exam. Pick topics, build a block and practise. Every question explains why the right answer is right and why each wrong option is wrong.</p>';
  h+='<div class="tiles"><div class="tile"><b>'+s.n+'</b><small>questions</small></div><div class="tile"><b>'+s.a+'</b><small>answered</small></div><div class="tile"><b>'+(s.a?Math.round(s.c/s.a*100):0)+'%</b><small>correct</small></div><div class="tile"><b>'+wr+'</b><small>to revise</small></div></div>';
  h+='<div class="big"><button class="gcard pk" id="pqPick"><div><b>Pick up where you left off</b><span>Ongoing and completed blocks</span><em>'+BK.ongoing.length+' ongoing &middot; '+BK.done.length+' completed</em></div><i>&rsaquo;</i></button><button class="gcard" id="pqSub"><div><b>Medicine</b><span>Final Year MBBS: Paper 1 and Paper 2</span><em>'+s.n+' questions &middot; '+s.a+' answered</em></div><i>&rsaquo;</i></button></div>';
  h+='<div class="row2"><button class="ghost" data-l="flag">&#9873; Flagged ('+fl+')</button><button class="ghost" data-l="save">&#9733; Saved ('+sv+')</button><button class="ghost" data-l="note">&#9998; My notes ('+Object.keys(S.n).filter(function(k){return S.n[k];}).length+')</button><button class="ghost" data-l="wrong">&#10007; My mistakes ('+wr+')</button></div>';
  h+='<p class="note">Your answers, flags, saved questions and notes are kept on this device only. They work offline.</p></div>';
  root.innerHTML=h;
  root.querySelector('#pqExit').onclick=function(){ if(onExit) onExit(); };
  root.querySelector('#pqSub').onclick=function(){ ST.view='build'; render(); };
  root.querySelector('#pqPick').onclick=function(){ ST.pt='ongoing'; ST.view='pick'; render(); };
  [].forEach.call(root.querySelectorAll('[data-l]'),function(b){ b.onclick=function(){ ST.lk=b.getAttribute('data-l'); ST.view='lists'; render(); }; });
}


function fmtWhen(t){ return new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true}); }
function vPick(){
  var tab=ST.pt||'ongoing', ong=BK.ongoing.slice().sort(function(a,b){ return (b.updated||0)-(a.updated||0); }), dn=BK.done.slice().sort(function(a,b){ return (b.date||0)-(a.date||0); });
  var h='<div class="pq">'+backBtn('Question bank',function(){},'pqBack')+'<h2>Pick up where you left off</h2>';
  h+='<div class="chips"><button data-pt="ongoing" aria-pressed="'+(tab==='ongoing')+'">Ongoing ('+ong.length+')</button><button data-pt="completed" aria-pressed="'+(tab==='completed')+'">Completed ('+dn.length+')</button></div>';
  if(tab==='ongoing'){
    if(!ong.length) h+='<p class="empty">Nothing in progress.<br>Start a block and it will wait for you here.</p>';
    ong.forEach(function(b){ var tot=b.qids.length, done=Object.keys(b.sub||{}).length+Object.keys(b.skip||{}).filter(function(k){ return !(b.sub||{})[k]; }).length, pc=tot?Math.round(done/tot*100):0;
      h+='<div class="pkc"><div class="pkm"><div class="pkt">'+esc(b.title||'Block')+'</div><div class="pks">'+tot+' questions &middot; '+fmtWhen(b.updated||b.created)+(b.mode==='timed'?' &middot; '+Math.floor((b.left||0)/60)+':'+('0'+((b.left||0)%60)).slice(-2)+' left':'')+'</div><div class="pks">Answered: '+done+' / '+tot+'</div><div class="prog"><i style="width:'+pc+'%"></i></div><div class="row2"><button class="ghost go2" data-rs="'+esc(b.id)+'">Continue &rsaquo;</button><button class="ghost del" data-dl="'+esc(b.id)+'">Delete</button></div></div><div class="ring o"><small>Done</small><b>'+done+'/'+tot+'</b></div></div>'; });
  } else {
    if(!dn.length) h+='<p class="empty">No completed blocks yet.<br>When you finish a block, its score is saved here.</p>';
    dn.forEach(function(x){ var pc=x.total?Math.round(x.correct/x.total*100):0, cl=pc>=75?'g':(pc>=50?'o':'r');
      h+='<div class="pkc click" data-rv="'+esc(x.id)+'"><div class="pkm"><div class="pkt">'+esc(x.title||'Block')+'</div><div class="pks">'+x.total+' questions<br>'+fmtWhen(x.date)+'</div><div class="pks">Correct: '+x.correct+' / '+x.total+'</div><div class="pks" style="color:var(--accent);font-weight:700">Tap to review all questions &rsaquo;</div></div><div class="ring '+cl+'"><small>Score</small><b>'+pc+'%</b></div></div>'; });
  }
  h+='</div>'; root.innerHTML=h; applySet();
  root.querySelector('#pqBack').onclick=function(){ ST.view='home'; render(); };
  [].forEach.call(root.querySelectorAll('[data-pt]'),function(b){ b.onclick=function(){ ST.pt=b.getAttribute('data-pt'); vPick(); }; });
  [].forEach.call(root.querySelectorAll('[data-rs]'),function(b){ b.onclick=function(){ resumeBlock(b.getAttribute('data-rs')); }; });
  [].forEach.call(root.querySelectorAll('[data-dl]'),function(b){ b.onclick=function(){ if(b.getAttribute('data-sure')!=='1'){ b.setAttribute('data-sure','1'); b.textContent='Tap again to delete'; return; } var id=b.getAttribute('data-dl'); BK.ongoing=BK.ongoing.filter(function(x){ return x.id!==id; }); saveBK(); vPick(); }; });
  [].forEach.call(root.querySelectorAll('[data-rv]'),function(b){ b.onclick=function(){ reviewDone(b.getAttribute('data-rv')); }; });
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
function persist(){
  var se=ST.sess; if(!se||se.done||!se.bid) return;
  var cnt=Object.keys(se.sub).length+Object.keys(se.skip||{}).length;
  var idx=-1; for(var i=0;i<BK.ongoing.length;i++) if(BK.ongoing[i].id===se.bid){ idx=i; break; }
  if(!cnt&&ST.i===0){ if(idx>-1){ BK.ongoing.splice(idx,1); saveBK(); } return; }
  var b={id:se.bid,created:se.created,updated:Date.now(),title:se.title,qids:ST.list.slice(),sub:se.sub,skip:se.skip||{},i:ST.i,mode:se.mode,review:se.review,left:se.mode==='timed'?Math.max(0,Math.round((se.end-Date.now())/1000)):0,from:ST.from};
  if(idx>-1) BK.ongoing[idx]=b; else BK.ongoing.push(b); saveBK();
}
function blockTitle(list){
  var sy={}; list.forEach(function(id){ var q=byId(id); if(q) sy[q.s]=1; }); var k=Object.keys(sy);
  return 'Medicine \u00B7 '+list.length+'Q \u00B7 '+(k.length===1?k[0]:k.length<=2?k.join(', '):k.length+' systems');
}
function resumeBlock(id){
  var b=null; BK.ongoing.forEach(function(x){ if(x.id===id) b=x; }); if(!b) return;
  var list=b.qids.filter(function(q){ return byId(q); });
  ST.list=list; ST.i=Math.min(b.i||0,Math.max(0,list.length-1)); ST.from=b.from||'build'; ST.pend=null; ST.finishing=false;
  var c=0,a=0; Object.keys(b.sub).forEach(function(k){ a++; var q=byId(k); if(q&&b.sub[k]===q.k) c++; });
  ST.sess={c:c,a:a,ids:Object.assign({},b.sub),sub:Object.assign({},b.sub),skip:Object.assign({},b.skip||{}),done:false,mode:b.mode,review:b.review,end:0,bid:b.id,created:b.created,title:b.title};
  if(b.mode==='timed') ST.sess.end=Date.now()+(b.left||0)*1000;
  ST.view='q'; render(); startTick();
}
function reviewDone(id){
  var d=null; BK.done.forEach(function(x){ if(x.id===id) d=x; }); if(!d) return;
  var list=d.qids.filter(function(q){ return byId(q); });
  ST.list=list; ST.i=0; ST.from='pick'; ST.pend=null;
  var c=0,a=0; Object.keys(d.sub).forEach(function(k){ a++; var q=byId(k); if(q&&d.sub[k]===q.k) c++; });
  ST.sess={c:c,a:a,ids:Object.assign({},d.sub),sub:Object.assign({},d.sub),skip:{},done:true,mode:'untimed',review:'each',end:0,bid:null,title:d.title};
  ST.view='res'; render();
}
function startSession(list,from){
  ST.list=list.map(function(q){ return q.id; }); ST.i=0; ST.from=from; ST.pend=null; ST.finishing=false;
  ST.sess={c:0,a:0,ids:{},sub:{},skip:{},done:false,mode:from==='build'?B.mode:'untimed',review:from==='build'?B.review:'each',end:0,bid:'b'+Date.now(),created:Date.now(),title:blockTitle(ST.list)};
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
var ORIG=null, HLC={y:'#fde047',o:'#fdba74',g:'#86efac',p:'#d8b4fe'}, NO={}, HLON=!!SET.hl, SETON=false;
function applySet(){
  var p=root&&root.querySelector('.pq'); if(p){ p.setAttribute('data-fs',SET.fs); p.setAttribute('data-bold',SET.bold?'1':'0'); }
  if(SET.theme==='dark') document.documentElement.setAttribute('data-theme','dark'); else if(ORIG===null) document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme',ORIG);
}
function hlLoad(id){ return S.h[id]||[]; }
function hlSaveQ(id,arr){ if(arr.length) S.h[id]=arr; else delete S.h[id]; save(); }
function hlConts(){
  var out=[]; if(!root) return out;
  [].forEach.call(root.querySelectorAll('.stem'),function(el,i){ out.push(['s'+i,el]); });
  [].forEach.call(root.querySelectorAll('.qopt .ot'),function(el,i){ var b=el.closest('.qopt'); out.push(['o'+(b?b.getAttribute('data-i'):i),el]); });
  [].forEach.call(root.querySelectorAll('.explain-box p,.explain-box .pearl-box'),function(el,i){ out.push(['e'+i,el]); });
  return out;
}
function hlUnwrap(el){ [].forEach.call(el.querySelectorAll('mark.hl'),function(m){ var p=m.parentNode; while(m.firstChild) p.insertBefore(m.firstChild,m); p.removeChild(m); }); el.normalize(); }
function hlWrap(el,s0,e0,c){
  var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), pos=0, n, todo=[];
  while((n=w.nextNode())){ var len=n.nodeValue.length, a=Math.max(s0,pos), b=Math.min(e0,pos+len); if(a<b) todo.push([n,a-pos,b-pos]); pos+=len; }
  todo.forEach(function(t){ var r=document.createRange(); r.setStart(t[0],t[1]); r.setEnd(t[0],t[2]); var m=document.createElement('mark'); m.className='hl hl-'+c; r.surroundContents(m); });
}
function hlApply(){
  if(ST.view!=='q'||!root) return; var id=ST.list[ST.i]; if(!id) return; var saved=hlLoad(id);
  hlConts().forEach(function(p){ hlUnwrap(p[1]); saved.filter(function(h){ return h.k===p[0]; }).forEach(function(h){ try{ hlWrap(p[1],h.s,h.e,h.c); }catch(e){} }); });
}
function hlInfo(){
  var sel=window.getSelection(); if(!sel||sel.rangeCount===0||sel.isCollapsed) return null;
  var r=sel.getRangeAt(0), cs=hlConts();
  for(var i=0;i<cs.length;i++){ var el=cs[i][1]; if(el.contains(r.startContainer)&&el.contains(r.endContainer)){ var pre=document.createRange(); pre.selectNodeContents(el); pre.setEnd(r.startContainer,r.startOffset); var s0=pre.toString().length, e0=s0+r.toString().length; if(e0>s0) return {k:cs[i][0],s:s0,e:e0,rect:r.getBoundingClientRect()}; }}
  return null;
}
function hlBar(){
  var b=document.getElementById('pqHlBar');
  if(!b){ b=document.createElement('div'); b.id='pqHlBar'; b.className='hl-bar'; b.style.display='none';
    b.innerHTML=Object.keys(HLC).map(function(c){ return '<button class="hl-dot" data-hc="'+c+'" style="background:'+HLC[c]+'" aria-label="highlight"></button>'; }).join('')+'<button class="hl-dot hl-x" data-hc="x" aria-label="remove highlight">&#10005;</button>';
    document.body.appendChild(b);
    b.addEventListener('mousedown',function(e){ e.preventDefault(); });
    b.addEventListener('touchstart',function(e){ e.preventDefault(); },{passive:false});
    b.addEventListener('click',function(e){ var t=e.target.closest('[data-hc]'); if(t) hlChoice(t.getAttribute('data-hc')); });
  } return b;
}
function hlHide(){ var b=document.getElementById('pqHlBar'); if(b) b.style.display='none'; }
function hlChoice(c){
  var info=hlInfo(); if(!info){ hlHide(); return; } var id=ST.list[ST.i], arr=hlLoad(id).slice();
  if(c==='x') arr=arr.filter(function(h){ return !(h.k===info.k&&h.s<info.e&&h.e>info.s); });
  else { arr=arr.filter(function(h){ return !(h.k===info.k&&h.s>=info.s&&h.e<=info.e); }); arr.push({k:info.k,s:info.s,e:info.e,c:c}); }
  hlSaveQ(id,arr); hlApply(); var sel=window.getSelection(); if(sel) sel.removeAllRanges(); hlHide();
}
document.addEventListener('selectionchange',function(){
  clearTimeout(window.__pqHlT);
  window.__pqHlT=setTimeout(function(){
    if(ST.view!=='q'||!root||!root.querySelector('.pq')){ hlHide(); return; }
    var info=hlInfo(); if(!info){ hlHide(); return; }
    if(SET.hl){ hlChoice(SET.hl); return; }
    var b=hlBar(); b.style.display='flex'; var bw=b.offsetWidth||190, x=Math.min(Math.max(8,info.rect.left+info.rect.width/2-bw/2),window.innerWidth-bw-8), y=info.rect.top-52; if(y<8) y=info.rect.bottom+14; b.style.left=x+'px'; b.style.top=y+'px';
  },SET.hl?450:180);
});
document.addEventListener('click',function(e){
  if(ST.view!=='q'||!root) return;
  var sel=window.getSelection();
  if(sel&&!sel.isCollapsed&&e.target.closest&&e.target.closest('.qopt')){ e.stopPropagation(); e.preventDefault(); return; }
  var m=e.target.closest&&e.target.closest('mark.hl'); if(m&&(!sel||sel.isCollapsed)){ var r=document.createRange(); r.selectNodeContents(m); sel.removeAllRanges(); sel.addRange(r); }
},true);
function vQ(){
  var id=ST.list[ST.i], q=byId(id); if(!q){ ST.view='home'; render(); return; }
  var se=ST.sess, sub=se.sub[id], reviewOn=(se.review==='each'&&sub!=null)||(se.done&&sub!=null);
  var pend=(sub==null)?ST.pend:null, shown=reviewOn, sel=sub!=null?sub:pend, nOpen=!!NO[id];
  var pct=Math.round(ST.i/ST.list.length*100), last=ST.i===ST.list.length-1;
  var h='<div class="pq qv"><div class="quiz-topbar"><button class="qexit" id="pqStop" aria-label="Close">'+(se.done?'&#8592;':'&times;')+'</button><div class="progress-wrap"><div class="progress-fill" style="width:'+pct+'%"></div></div><div class="qcount">'+(ST.i+1)+'/'+ST.list.length+'</div>'+(se.mode==='timed'&&!se.done?'<div class="timer" id="pqTm">--:--</div>':'')+
  '<button class="qtb qtn'+(S.n[id]?' has':'')+(nOpen?' on':'')+'" id="pqNtB" aria-label="My note" title="My note"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v10l-6 6H4z"/><path d="M14 20v-6h6"/><path d="M8 9h8M8 13h4"/></svg><i class="qn-dot"></i></button>'+
  '<button class="qtb'+(HLON?' on':'')+'" id="pqHlB" aria-label="Highlighter" title="Highlighter"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg></button>'+
  '<button class="qtb'+(SETON?' on':'')+'" id="pqSetB" aria-label="Settings" title="Settings"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>'+
  '<div class="qs-panel'+(SETON?' open':'')+'" id="pqSetP"><div class="qs-h">&#9728; Appearance</div><div class="qs-seg"><button data-th="" class="'+(SET.theme==='dark'?'':'on')+'">&#9728; Day</button><button data-th="dark" class="'+(SET.theme==='dark'?'on':'')+'">&#9790; Night</button></div><div class="qs-h">T Typography</div><div class="qs-r"><span>Size</span><div class="qs-seg">'+['S','M','L','XL'].map(function(z){ return '<button data-fs="'+z+'" class="'+(SET.fs===z?'on':'')+'">'+z+'</button>'; }).join('')+'</div></div><div class="qs-r"><span>Bold</span><div class="qs-seg"><button data-bd="0" class="'+(SET.bold?'':'on')+'">Aa</button><button data-bd="1" class="'+(SET.bold?'on':'')+'" style="font-weight:800">Aa</button></div></div></div></div>';
  h+='<div class="qbody">';
  if(nOpen) h+='<div class="qn-wrap open"><div class="qn-card"><div class="qn-h"><b>&#128221; My note</b><span id="pqNtSt">'+(S.n[id]?'Saved':'Auto-saves as you type')+'</span></div><textarea id="pqNtTx" rows="4" maxlength="2000" placeholder="Type anything you want to remember about this question...">'+esc(S.n[id]||'')+'</textarea></div></div>';
  h+='<div class="qmeta"><span class="tag subj">Medicine</span><span class="tag sys">'+esc(q.s)+'</span>'+(q.mx?'<span class="tag new">Mixed: '+esc(q.mx)+'</span>':'')+'</div>';
  if(HLON) h+='<div class="hl-wrap open"><div class="hl-strip"><span class="hl-lbl">Highlighter</span>'+['y','o','g','p'].map(function(c){ return '<button class="hl-sd'+(SET.hl===c?' on':'')+'" data-hls="'+c+'" style="background:'+HLC[c]+'" aria-label="highlight colour"></button>'; }).join('')+'<button class="hl-sd hl-se'+(SET.hl==='x'?' on':'')+'" data-hls="x" aria-label="eraser">&#10005;</button><span class="hl-hint">'+(SET.hl==='x'?'Eraser on: select highlighted text to remove it':SET.hl?'Select any text and it turns this colour':'Tap a colour, then select text')+'</span></div></div>';
  if(q.cx){ h+='<div class="case"><b class="t">Case'+(q.ct?': '+esc(q.ct):'')+'</b>'+esc(q.cx)+'</div>'; }
  if(q.ni){ h+='<div class="case new"><b class="t">New information</b>'+esc(q.ni)+'</div>'; }
  h+='<p class="qstem stem">'+esc(q.st)+'</p>';
  h+='<div class="flag-row"><button class="flag-btn'+(S.f[id]?' flagged':'')+'" id="pqFl">&#9873; '+(S.f[id]?'Flagged':'Flag for review')+'</button></div>';
  h+='<div class="qoptions">';
  q.o.forEach(function(t,i){
    var cls='qopt';
    if(sub!=null||se.done){ cls+=' disabled'; if(shown&&i===q.k) cls+=' correct'; else if(shown&&i===sel) cls+=' incorrect'; else if(i===sel) cls+=' picked'; }
    else if(sel===i) cls+=' picked';
    h+='<div class="'+cls+'" data-i="'+i+'"><div class="letter">'+L[i]+'</div><div class="otext ot">'+esc(t)+'</div></div>';
  });
  h+='</div>';
  if(shown){
    var ok=(sel===q.k);
    h+='<div class="explain-box expl-all">';
    h+='<div class="explain-sec" style="margin-top:0"><h4>Topic</h4><p>'+esc(q.t)+'</p></div>';
    h+='<div class="explain-verdict '+(ok?'ok':'no')+'">'+(ok?'&#10003; Correct':'&#10007; Incorrect')+' — Answer: '+L[q.k]+'. '+esc(q.o[q.k])+'</div>';
    h+='<div class="explain-sec ex-good"><h4>Why this is correct</h4><p>'+esc(q.w)+'</p></div>';
    var wr=''; q.o.forEach(function(t,i){ if(i!==q.k&&q.x&&q.x[i]) wr+='<p class="wrong-item"><b>'+L[i]+'.</b> '+esc(q.x[i])+'</p>'; });
    if(wr) h+='<div class="explain-sec ex-bad"><h4>Why the others are wrong</h4>'+wr+'</div>';
    if(q.tb){ h+='<div class="explain-sec"><h4>'+esc(q.tb.title||'Table')+'</h4><table><tr>'+q.tb.headers.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr>'+q.tb.rows.map(function(r){ return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>'; }).join('')+'</table></div>'; }
    (q.bx||[]).forEach(function(b){ var nm={numbers:'Key numbers',trap:'Trap',hook:'Memory hook',takehome:'Take home'}[b.type]||'Note'; h+='<div class="explain-sec"><h4>'+nm+'</h4><p>'+esc(b.text)+'</p></div>'; });
    if(q.h) h+='<div class="explain-sec"><h4>Take-home pearl</h4><div class="pearl-box">'+esc(q.h)+'</div></div>';
    if(q.src) h+='<div class="source-line">'+esc(q.src)+'</div>';
    h+='<div class="acts" style="margin-top:12px"><button id="pqSv" aria-pressed="'+(!!S.s[id])+'">&#9733; '+(S.s[id]?'Saved':'Save this question')+'</button></div></div>';
  }
  h+='</div>';
  h+='<div class="quiz-footer">';
  if(ST.i>0) h+='<button class="nav-prev" id="pqPv">Back</button>';
  if(sub==null&&!se.done){ h+='<button class="nav-skip" id="pqSk">Skip</button><button class="nav-submit" id="pqSb"'+(pend==null?' disabled':'')+'>Submit answer</button>'; }
  else if(se.done){ h+='<button class="nav-skip" id="pqRes">Results</button>'+(!last?'<button class="nav-next" id="pqNx">Next</button>':''); }
  else h+='<button class="nav-next" id="pqNx">'+(last?'Finish block':'Next question')+'</button>';
  h+='</div></div>';
  root.innerHTML=h;
  root.querySelector('#pqStop').onclick=function(){ if(se.done){ ST.view='res'; render(); } else { ST.finishing=false; endSession(false,true); } };
  [].forEach.call(root.querySelectorAll('.qopt'),function(b){ if(sub!=null||se.done) return; b.onclick=function(){ ST.pend=+b.getAttribute('data-i'); var yy=window.scrollY; vQ(); window.scrollTo(0,yy); }; });
  root.querySelector('#pqFl').onclick=function(){ if(S.f[id]) delete S.f[id]; else S.f[id]=1; save(); var yy=window.scrollY; vQ(); window.scrollTo(0,yy); };
  var sb=root.querySelector('#pqSb'); if(sb) sb.onclick=function(){ submit(q); };
  var sk=root.querySelector('#pqSk'); if(sk) sk.onclick=function(){ ST.pend=null; ST.sess.skip[id]=1; persist(); if(!last){ ST.i++; vQ(); window.scrollTo(0,0); } else { ST.finishing=true; endSession(); } };
  var sv=root.querySelector('#pqSv'); if(sv) sv.onclick=function(){ if(S.s[id]) delete S.s[id]; else S.s[id]=1; save(); var yy=window.scrollY; vQ(); window.scrollTo(0,yy); };
  var rs=root.querySelector('#pqRes'); if(rs) rs.onclick=function(){ ST.view='res'; render(); };
  root.querySelector('#pqNtB').onclick=function(){ NO[id]=!NO[id]; var yy=window.scrollY; vQ(); window.scrollTo(0,yy); if(NO[id]){ var t=root.querySelector('#pqNtTx'); if(t) t.focus(); } };
  var nt=root.querySelector('#pqNtTx'); if(nt){ nt.oninput=function(){ if(nt.value.trim()) S.n[id]=nt.value; else delete S.n[id]; save(); var st=root.querySelector('#pqNtSt'); if(st) st.textContent=nt.value.trim()?'Saved':'Empty'; var nb2=root.querySelector('#pqNtB'); if(nb2) nb2.classList.toggle('has',!!nt.value.trim()); }; }
  root.querySelector('#pqHlB').onclick=function(){ HLON=!HLON; if(!HLON) SET.hl=''; saveSet(); SETON=false; vQ(); };
  root.querySelector('#pqSetB').onclick=function(){ SETON=!SETON; vQ(); };
  [].forEach.call(root.querySelectorAll('[data-hls]'),function(b2){ b2.onclick=function(){ var c=b2.getAttribute('data-hls'); SET.hl=(SET.hl===c)?'':c; saveSet(); vQ(); }; });
  [].forEach.call(root.querySelectorAll('#pqSetP [data-th],#pqSetP [data-fs],#pqSetP [data-bd]'),function(b2){ b2.onclick=function(){ if(b2.hasAttribute('data-th')) SET.theme=b2.getAttribute('data-th'); else if(b2.hasAttribute('data-fs')) SET.fs=b2.getAttribute('data-fs'); else SET.bold=+b2.getAttribute('data-bd'); saveSet(); applySet(); var yy=window.scrollY; vQ(); window.scrollTo(0,yy); }; });
  var pv=root.querySelector('#pqPv'); if(pv) pv.onclick=function(){ if(ST.i>0){ ST.i--; ST.pend=null; vQ(); window.scrollTo(0,0); } };
  var nx=root.querySelector('#pqNx'); if(nx) nx.onclick=function(){ ST.pend=null; if(!last){ ST.i++; persist(); vQ(); window.scrollTo(0,0); } else { ST.finishing=true; endSession(); } };
  applySet(); hlApply();
  if(se.mode==='timed'&&!se.done){ var el=root.querySelector('#pqTm'); if(el){ var left=Math.max(0,Math.round((se.end-Date.now())/1000)); el.textContent=Math.floor(left/60)+':'+('0'+(left%60)).slice(-2); } startTick(); }
}
function submit(q){
  var i=ST.pend; if(i==null) return;
  var ok=(i===q.k); S.a[q.id]={c:i,ok:ok,t:Date.now()}; save();
  var se=ST.sess; se.sub[q.id]=i; se.ids[q.id]=i; se.a++; if(ok) se.c++;
  ST.pend=null; if(se.skip) delete se.skip[q.id]; persist();
  if(se.review==='end'){ if(ST.i<ST.list.length-1){ ST.i++; vQ(); window.scrollTo(0,0); } else { ST.finishing=true; endSession(); } }
  else { var y=window.scrollY; vQ(); window.scrollTo(0,y); }
}
function endSession(timeUp,keep){
  stopTick(); var se=ST.sess;
  if(se&&se.done){ ST.view='res'; render(); return; }
  var all=se&&ST.list.every(function(id){ return se.sub[id]!=null; });
  var finished=se&&(timeUp||all||(!keep&&ST.i===ST.list.length-1&&se.a>0&&ST.finishing));
  if(se&&se.a>0&&finished){
    se.done=true; BK.ongoing=BK.ongoing.filter(function(x){ return x.id!==se.bid; });
    BK.done.unshift({id:se.bid,date:Date.now(),title:se.title,total:ST.list.length,correct:se.c,answered:se.a,qids:ST.list.slice(),sub:Object.assign({},se.sub)}); saveBK();
    ST.view='res'; render(); return;
  }
  if(se&&se.a>0){ persist(); }
  else if(se){ persist(); }
  ST.view=(ST.from==='list')?'lists':(ST.from==='build'?'build':'home'); ST.sess=null; render();
}
function clean(t){ return String(t||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim(); }
function cut(t,n){ if(t.length<=n) return t; var c=t.slice(0,n), i=Math.max(c.lastIndexOf('. '),c.lastIndexOf('; ')); if(i>n*.5) return c.slice(0,i+1); var j=c.lastIndexOf(' '); return c.slice(0,j>0?j:n)+'…'; }
function rrData(){
  var g={}, order=[], n=0, ok=0;
  ST.list.forEach(function(id){ var q=byId(id); if(!q||!ST.sess.ids[id]&&ST.sess.ids[id]!==0) return; var right=ST.sess.ids[id]===q.k; n++; if(right) ok++;
    var key=q.s+'||'+q.t; if(!g[key]){ g[key]={label:q.s+' · '+q.t,items:[]}; order.push(key); }
    g[key].items.push({q:cut(clean(q.st),130),a:clean(q.o[q.k]),p:cut(clean(q.h||q.w),220),ok:right}); });
  return {groups:order.map(function(k){ return g[k]; }).sort(function(a,b){ return a.label.localeCompare(b.label); }),n:n,ok:ok};
}
function rrTitle(){
  var sys={}; ST.list.forEach(function(id){ var q=byId(id); if(q) sys[q.s]=1; }); var k=Object.keys(sys);
  return {head:'Rapid revision of this block',where:'Medicine · '+(k.length<=3?k.join(', '):k.length+' systems')};
}
function vRes(){
  var s=ST.sess||{a:0,c:0}, pc=s.a?Math.round(s.c/s.a*100):0, d=rrData();
  var col=pc>=70?'#0F6E56':pc>=50?'#BA7517':'#A32D2D', C=2*Math.PI*52, off=C-(pc/100)*C;
  var h='<div class="pq"><div class="res"><svg width="120" height="120"><circle cx="60" cy="60" r="52" stroke="rgba(120,140,150,.25)" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="52" stroke="'+col+'" stroke-width="10" fill="none" stroke-dasharray="'+C+'" stroke-dashoffset="'+off+'" stroke-linecap="round" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">'+pc+'%</text></svg><div>'+s.c+' of '+s.a+' answered correctly'+(s.a<ST.list.length?' ('+(ST.list.length-s.a)+' skipped)':'')+'</div></div>';
  h+='<div class="lab">Rapid revision</div><p class="note" style="margin:0 0 6px"><b>'+esc(rrTitle().where)+'</b> &middot; '+d.n+' question'+(d.n===1?'':'s')+' answered. One line each: the question, then the answer. Green = right, red = missed.</p>';
  d.groups.forEach(function(gp){ h+='<div class="rr-gh">'+esc(gp.label)+'</div>'+gp.items.map(function(it){ var pe=it.p&&it.p.toLowerCase().indexOf(it.a.toLowerCase())===0?it.p.slice(it.a.length).replace(/^[\s.,;:\-–—]+/,''):(it.p&&it.p.toLowerCase()!==it.a.toLowerCase()?it.p:''); return '<div class="rr-i'+(it.ok?'':' no')+'"><div class="rr-q">'+esc(it.q)+'</div><div class="rr-a">&rarr; <b>'+esc(it.a)+'</b>'+(pe?' <span>&mdash; '+esc(pe)+'</span>':'')+'</div></div>'; }).join(''); });
  h+='<button class="go" id="pqPdf">&#128196; Save as PDF</button>';
  h+='<div class="lab">Review the questions</div>';
  ST.list.forEach(function(id,ix){ var q=byId(id), r=S.a[id], inS=ST.sess&&ST.sess.ids[id]!=null; if(!q||!inS) return; var ok=ST.sess.ids[id]===q.k; h+='<button class="lrow '+(ok?'ok':'bad')+'" data-ix="'+ix+'"><i>'+(ok?'&#10003;':'&#10007;')+'</i><span>'+esc(q.st.length>140?q.st.slice(0,140)+'…':q.st)+'</span></button>'; });
  h+='<div class="row2"><button class="go" id="pqDone">Done</button></div></div>';
  root.innerHTML=h; applySet();
  [].forEach.call(root.querySelectorAll('.lrow'),function(b){ b.onclick=function(){ ST.i=+b.getAttribute('data-ix'); ST.view='q'; render(); }; });
  root.querySelector('#pqDone').onclick=function(){ ST.sess=null; ST.view=(ST.from==='list')?'lists':(ST.from==='build'?'build':(ST.from==='pick'?'pick':'home')); render(); };
  root.querySelector('#pqPdf').onclick=function(){ var b=this; b.disabled=true; b.textContent='Making PDF…'; rrPdf().then(function(){ b.disabled=false; b.innerHTML='&#128196; Save as PDF'; }).catch(function(){ b.disabled=false; b.innerHTML='&#128196; Save as PDF'; }); };
}
function rrBuildPdf(pgs){
  var enc=new TextEncoder(), parts=[], offs=[], off=0;
  function push(b){ var u=typeof b==='string'?enc.encode(b):b; parts.push(u); off+=u.length; }
  function obj(n,x){ offs[n]=off; push(n+' 0 obj\n'+x+'\nendobj\n'); }
  var N=pgs.length, pw=595.28, ph=841.89;
  push('%PDF-1.4\n'); obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids ['+pgs.map(function(_,i){ return (3+3*i)+' 0 R'; }).join(' ')+'] /Count '+N+' >>');
  pgs.forEach(function(p,i){
    obj(3+3*i,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im0 '+(5+3*i)+' 0 R >> >> /Contents '+(4+3*i)+' 0 R >>');
    var cs='q '+pw+' 0 0 '+ph+' 0 0 cm /Im0 Do Q'; obj(4+3*i,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
    offs[5+3*i]=off; push((5+3*i)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+p.w+' /Height '+p.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.bytes.length+' >>\nstream\n'); push(p.bytes); push('\nendstream\nendobj\n');
  });
  var xr=off, total=3+3*N; push('xref\n0 '+total+'\n0000000000 65535 f \n'); for(var n=1;n<total;n++) push(String(offs[n]).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'});
}
function rrPdf(){
  var d=rrData(), t=rrTitle(); if(!d.n) return Promise.resolve();
  return new Promise(function(res){ var i=new Image(); i.onload=function(){ res(i); }; i.onerror=function(){ res(null); }; i.src='icon-192.png'; }).then(function(logo){
    var W=1240,H=1754,M=90,F='Arial, Helvetica, sans-serif', pgs=[], c=null, x=null, y=0, pn=0;
    var dateTxt=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
    function flush(){ if(!c) return; var u=atob(c.toDataURL('image/jpeg',0.86).split(',')[1]), b=new Uint8Array(u.length); for(var i=0;i<u.length;i++) b[i]=u.charCodeAt(i); pgs.push({bytes:b,w:W,h:H}); c=null; }
    function wrap(txt,font,maxW){ x.font=font; var out=[], line=''; (txt||'').split(' ').forEach(function(w){ var tr=line?line+' '+w:w; if(x.measureText(tr).width>maxW&&line){ out.push(line); line=w; } else line=tr; }); if(line) out.push(line); return out; }
    function newPage(){
      flush(); c=document.createElement('canvas'); c.width=W; c.height=H; x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,W,H); pn++; x.textBaseline='alphabetic';
      if(pn===1){
        if(logo){ x.drawImage(logo,M,64,96,96); }
        x.fillStyle='#5a6b78'; x.font='24px '+F; x.textAlign='right'; x.fillText(dateTxt,W-M,120); x.textAlign='left';
        x.fillStyle='#14b8a6'; x.fillRect(M,190,W-2*M,6);
        x.fillStyle='#0F2A3F'; var yy=270; wrap(t.head,'bold 56px '+F,W-2*M).forEach(function(l){ x.font='bold 56px '+F; x.fillText(l,M,yy); yy+=66; });
        x.fillStyle='#0b7a6e'; wrap(t.where,'bold 34px '+F,W-2*M).forEach(function(l){ x.font='bold 34px '+F; x.fillText(l,M,yy); yy+=44; });
        x.fillStyle='#5a6b78'; x.font='26px '+F; x.fillText(d.n+' question'+(d.n===1?'':'s')+' answered  ·  '+Math.round(d.ok/d.n*100)+'% correct  ·  green = right, red = missed',M,yy+6); y=yy+60;
      } else {
        if(logo) x.drawImage(logo,M,50,44,44);
        x.fillStyle='#5a6b78'; x.font='22px '+F; x.textAlign='right'; x.fillText(t.head,W-M,84); x.textAlign='left';
        x.fillStyle='#14b8a6'; x.fillRect(M,112,W-2*M,4); y=160;
      }
      x.fillStyle='#8a99a5'; x.font='20px '+F; x.fillText('Medixella  ·  LUMHS Practice Question Bank',M,H-56); x.textAlign='right'; x.fillText('Page '+pn,W-M,H-56); x.textAlign='left';
    }
    newPage(); var LIM=H-120;
    d.groups.forEach(function(gp){
      if(y+162>LIM) newPage();
      x.fillStyle='#0F6E56'; x.fillRect(M,y,W-2*M,50); x.fillStyle='#fff'; x.font='bold 26px '+F; x.fillText(cut(gp.label,90),M+18,y+34); y+=62;
      gp.items.forEach(function(it){
        var ql=wrap(it.q,'23px '+F,W-2*M-40), al=wrap('→ '+it.a,'bold 27px '+F,W-2*M-40);
        var pe=it.p&&it.p.toLowerCase().indexOf(it.a.toLowerCase())===0?it.p.slice(it.a.length).replace(/^[\s.,;:\-–—]+/,''):(it.p&&it.p.toLowerCase()!==it.a.toLowerCase()?it.p:'');
        var pl=pe?wrap(pe,'24px '+F,W-2*M-40):[], h=ql.length*30+al.length*36+pl.length*32+26;
        if(y+h>LIM) newPage();
        x.fillStyle=it.ok?'#1d9e75':'#c0392b'; x.fillRect(M,y,7,h-10);
        var yy=y+24; x.fillStyle='#6b7c88'; x.font='23px '+F; ql.forEach(function(l){ x.fillText(l,M+28,yy); yy+=30; });
        x.fillStyle='#0F2A3F'; x.font='bold 27px '+F; al.forEach(function(l){ x.fillText(l,M+28,yy+4); yy+=36; });
        x.fillStyle='#33444f'; x.font='24px '+F; pl.forEach(function(l){ x.fillText(l,M+28,yy); yy+=32; });
        y+=h;
      }); y+=14;
    });
    flush();
    var blob=rrBuildPdf(pgs), url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='Medixella_Rapid_Revision_'+new Date().toISOString().slice(0,10)+'.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); },30000);
  });
}
function vLists(){
  var k=ST.lk, title={flag:'Flagged questions',save:'Saved questions',note:'My notes',wrong:'My mistakes'}[k]||'Questions';
  var rows=data().filter(function(q){ return k==='flag'?S.f[q.id]:k==='save'?S.s[q.id]:k==='note'?S.n[q.id]:(S.a[q.id]&&!S.a[q.id].ok); });
  rows.sort(function(a,b){ return (a.p-b.p)||String(a.s).localeCompare(String(b.s))||String(a.t).localeCompare(String(b.t)); });
  var h='<div class="pq">'+backBtn('Question bank',function(){},'pqBack')+'<h2>'+title+'</h2>';
  if(!rows.length) h+='<p class="empty">Nothing here yet.</p>';
  else{
    var grp=[], gi={}; rows.forEach(function(q,ix){ var key=q.p+'|'+q.s; if(!(key in gi)){ gi[key]=grp.length; grp.push({p:q.p,s:q.s,ix:[]}); } grp[gi[key]].ix.push(ix); });
    h+='<p class="gnote">Medicine · '+rows.length+' question'+(rows.length===1?'':'s')+', grouped by paper and system. Tap a system to practise only those.</p><button class="go" id="pqGo">Practise all ('+rows.length+')</button>';
    grp.forEach(function(g,gx){
      h+='<div class="ghd"><div><small>'+esc((GROUPS[g.p]||{n:'Paper '+g.p}).n)+'</small><b>'+esc(g.s)+'</b></div><button class="gbtn" data-g="'+gx+'">Practise '+g.ix.length+'</button></div>';
      g.ix.forEach(function(ix){ var q=rows[ix]; h+='<button class="lrow" data-ix="'+ix+'"><i>'+(ix+1)+'</i><span>'+esc(q.st.length>150?q.st.slice(0,150)+'…':q.st)+(k==='note'?'<br><em>'+esc((S.n[q.id]||'').slice(0,160))+'</em>':'')+'</span></button>'; });
    });
    window.__pqGrp=grp;
  }
  h+='</div>'; root.innerHTML=h;
  root.querySelector('#pqBack').onclick=function(){ ST.view='home'; render(); };
  var go=root.querySelector('#pqGo'); if(go) go.onclick=function(){ startSession(rows,'list'); };
  [].forEach.call(root.querySelectorAll('.gbtn'),function(b){ b.onclick=function(){ var g=window.__pqGrp[+b.getAttribute('data-g')]; startSession(g.ix.map(function(ix){ return rows[ix]; }),'list'); }; });
  [].forEach.call(root.querySelectorAll('.lrow'),function(b){ b.onclick=function(){ startSession(rows.slice(+b.getAttribute('data-ix')).concat(rows.slice(0,+b.getAttribute('data-ix'))),'list'); }; });
}

(function(){ var st=document.createElement('style'); st.textContent='.pq .gnote{color:var(--muted);font-size:14px;margin:0 0 10px}.pq .ghd{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:18px 0 4px;padding:10px 12px;border-radius:12px;background:var(--accent-soft)}.pq .ghd small{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);font-weight:700}.pq .ghd b{font-family:var(--f-head);font-size:16px;color:var(--ink)}.pq .gbtn{border:0;border-radius:10px;padding:8px 12px;background:var(--accent);color:#fff;font:700 13px var(--f-body);cursor:pointer;white-space:nowrap}'; document.head.appendChild(st); })();
window.PQApp={
  open:function(container,exit){ root=container; ORIG=document.documentElement.getAttribute('data-theme'); onExit=function(){ stopTick(); if(ORIG===null) document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme',ORIG); exit(); }; applySet(); ST.view='home'; ST.g=0; stopTick(); render(); },
  rerender:function(){ render(); },
  count:function(){ return data().length; }
};
})();
