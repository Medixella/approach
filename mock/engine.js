/* Medixella LUMHS Mock Tests: one question screen for every mock, laid out like the Medixella Qbank.
   Each mock page sets MOCK and its questions, then loads this file. Saved work stays on this device. */
'use strict';
const $=id=>document.getElementById(id), app=$('app'), L='ABCDE';
const ALL=Q.map((_,i)=>i), NAME='Medicine I · Mock '+MOCK.no;
const ATT=new URLSearchParams(location.search).get('a')||'';
const K=MOCK.key+(/^[a-z0-9]{1,12}$/.test(ATT)?'.'+ATT:'');
const NK='mxq-qn.'+MOCK.key, HK='mxq-hl.'+MOCK.key, LF='mxq-lf.'+MOCK.key, FVK='mxq-mock-fav', SK='mxq-mock-set';
const HL_COLORS={y:'#fde047',o:'#fdba74',g:'#86efac',p:'#ffbbcf'};
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 2.8 5 6.2 5c2 0 3.4 1.1 4.3 2.4h3.0C14.4 6.1 15.800 5 17.800 5c3.400 0 5.200 3.600 3.800 6.800C19.500 16.400 12 21 12 21z"/></svg>';
const ICO=d=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const I_NOTE=ICO('<path d="M4 4h16v10l-6 6H4z"/><path d="M14 20v-6h6"/><path d="M8 9h8M8 13h4"/>')+'<i class="qn-dot"></i>';
const I_HL=ICO('<path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>');
const I_SET=ICO('<path d="M4 7h16M4 12h16M4 17h16"/>');

function jget(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
let warned=false;
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){if(!warned){warned=true;toast('Storage is full or blocked. Your work may not be saved.')}}}
function toast(t){const d=document.createElement('div');d.className='milestone';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),3200)}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

/* ---------- state ---------- */
let S=null,prior=null,screen='home',list=ALL,at=0,last=Date.now(),pal=false,noteOpen=false,setOpen=false;
let oldNight=false;
{const v=jget(K,null);if(v){S=v.S;prior=v.prior;oldNight=!!v.night}}
const SET=Object.assign({theme:'',fs:'S',bold:0,hl:''},jget(SK,{}));
if(!SET.theme)SET.theme=oldNight?'dark':'light';
let hlOpen=!!SET.hl;
function save(){jset(K,{S,prior,night:SET.theme==='dark'})}
function saveSet(){jset(SK,SET)}
function applySet(){const h=document.documentElement;h.setAttribute('data-theme',SET.theme==='dark'?'dark':'light');h.setAttribute('data-qfs',SET.fs);h.setAttribute('data-qbold',SET.bold?'1':'0')}

/* highlights: same storage as before; marks made with the old highlighter are converted on first read */
const HL=jget(HK,{})||{};
for(const i in HL)for(const seg in HL[i])HL[i][seg]=HL[i][seg].map(([a,b,c])=>typeof c==='number'?(seg[0]==='w'?[Math.max(0,a-3),Math.max(0,b-3),['y','g','p'][c]]:[a,b,['y','g','p'][c]]):[a,b,c]).filter(r=>r[1]>r[0]&&r[2]);
const NOTES=jget(NK,{})||{};
const isFav=i=>!!((jget(FVK,{})||{})[MOCK.key]||{})[i];
function toggleFav(i){const f=jget(FVK,{})||{},m=f[MOCK.key]||(f[MOCK.key]={});if(m[i])delete m[i];else m[i]=1;jset(FVK,f)}

const disp=i=>(S&&S.ord&&S.ord[i])||Q[i].opts.map((_,j)=>j);
const LTR=(i,o)=>L[disp(i).indexOf(o)];
const done=i=>S.a[i]!=null, ok=i=>S.a[i]===Q[i].key, count=()=>S.ids.filter(done).length, good=()=>S.ids.filter(ok).length;
function time(ms){const n=Math.max(0,Math.ceil(ms/1000));return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(a=>String(a).padStart(2,'0')).join(':')}
function shuf(a){a=a.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function mix(ids){const a=shuf(ids);let lf=null;try{lf=localStorage.getItem(LF)}catch(e){}if(a.length>1&&String(a[0])===lf)a.push(a.shift());try{localStorage.setItem(LF,String(a[0]))}catch(e){}return a}
function mkOrd(ids){const o={};ids.forEach(i=>{const m=Q[i].opts.length;let r;do{r=shuf([...Array(m).keys()])}while(m>1&&r.every((v,j)=>v===j));o[i]=r});return o}
let mins=120;try{mins=Math.min(600,Math.max(5,parseInt(localStorage.getItem('mxq-mock-mins'))||120))}catch(e){}
const fmtM=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';
function setMins(m){mins=Math.min(600,Math.max(5,Math.round(+m)||120));try{localStorage.setItem('mxq-mock-mins',mins)}catch(e){}const y=scrollY;home();scrollTo(0,y)}
function log(){const now=Date.now();if(S&&!S.end&&screen==='quiz'&&!document.hidden){const i=S.i;S.spent[i]=(S.spent[i]||0)+Math.max(0,Math.min(now-last,5000))}last=now}
function tick(){if(!S||S.end)return;if(S.deadline&&Date.now()>=S.deadline){closeAsk();finish(true);return}const t=$('quizTimer');if(t&&S.deadline)t.textContent=time(S.deadline-Date.now())}

/* ---------- app frame ---------- */
const inApp=(()=>{try{return window.parent!==window&&!!window.parent.MockApp}catch(e){return false}})();
function leave(){log();if(S)save();if(inApp&&window.parent.MockApp.close)window.parent.MockApp.close();else history.back()}
function closeAsk(){const d=$('askOv');if(d)d.remove()}
function ask(title,detail,cb){closeAsk();const d=document.createElement('div');d.id='askOv';d.className='pal-overlay';
 d.innerHTML='<div class="pal-card" role="dialog" aria-modal="true"><div class="pal-head"><b>'+title+'</b></div><p class="mk-p">'+detail+'</p><div class="mk-row"><button class="mk-ghost" data-x="no">Cancel</button><button class="btn-primary" data-x="yes">Continue</button></div></div>';
 d.addEventListener('click',e=>{const t=e.target.closest('[data-x]');if(!t&&e.target!==d)return;d.remove();if(t&&t.getAttribute('data-x')==='yes')cb()});document.body.appendChild(d)}
function topbar(title,back){return '<div class="topbar"><button class="back" data-x="'+back+'" aria-label="Back">&#8592;</button><div class="brand">'+title+'</div></div>'}
function show(html,y){hlHide();app.innerHTML=html;if(y!=null)scrollTo(0,y)}

/* ---------- start page of one paper ---------- */
function home(){log();screen='home';pal=false;const active=S&&!S.end;
 let h=topbar(NAME,'leave')+'<div class="setup-header"><h2>Medicine Paper I · Mock '+MOCK.no+'</h2><p>21LM &middot; Final MBBS &middot; LUMHS Jamshoro &middot; 11 January 2027<br>100 BCQs &middot; 150 marks &middot; 1.5 marks each &middot; no negative marking</p></div>';
 if(S)h+='<div class="mk-card"><div class="mk-k">'+(S.retry?'Retry':S.exam?'Exam':'Learning')+' &middot; '+(active?'Saved attempt':'Completed')+'</div><h3>'+(active?count()+' of '+S.ids.length+' answered':good()*1.5+' / '+S.ids.length*1.5+' marks')+'</h3>'+meter(100*count()/S.ids.length)+'<div class="mk-row"><button class="btn-primary" data-x="'+(active?'resume':'results')+'">'+(active?'Resume':'View results')+'</button><button class="mk-ghost" data-x="reset">Reset attempt</button></div></div>';
 if(!active){
  h+='<div class="section"><div class="section-title">Exam mode</div></div><div class="mk-card"><p class="mk-p">The complete paper in one sitting. Change answers freely and flag the ones you are not sure of. Answers and explanations come after you finish.</p><div class="mk-k">Choose your time</div><div class="mk-chips">'+[30,60,90,120,150,180].map(m=>'<button class="chip '+(mins===m?'selected':'')+'" data-x="mins" data-v="'+m+'">'+fmtM(m)+'</button>').join('')+'</div><label class="mk-min">Or type minutes <input id="cm" type="number" min="5" max="600" step="5" value="'+mins+'"></label><button class="btn-primary" data-x="exam">Start exam &middot; '+fmtM(mins)+'</button></div>';
  h+='<div class="section"><div class="section-title">Learning mode</div></div><div class="mk-card"><p class="mk-p">Choose an answer, submit it and read the explanation before you move on.</p><button class="btn-primary" data-x="learn">Start learning</button></div>';
 }
 h+=analysisPane(false)+'<p class="mk-foot">Your progress is saved on this device. The exam timer keeps running if you close the app.<br>Educational mock, independently prepared. Follow current local protocols in clinical care.</p>';
 show(h,0)}
function reset(){ask('Clear this attempt?','Answers, flags and results of this attempt will be removed. Your notes, highlights and favourites stay.',()=>{S=prior=null;save();home()})}
function start(exam,ids=ALL,retry=false){ids=mix(ids);const go=()=>{if(retry){if(!S.retry)prior=S}else prior=null;S={exam,retry,ids,ord:mkOrd(ids),a:{},p:{},f:{},spent:{},i:ids[0],beg:Date.now(),deadline:exam?Date.now()+mins*60000:0,end:0};save();resume()};if(S&&!retry)ask('Start a fresh paper?','This will replace your saved attempt. Export the results first if you want to keep them.',go);else go()}
function resume(){list=S.ids;at=Math.max(0,list.indexOf(S.i));screen='quiz';last=Date.now();noteOpen=false;pal=false;draw(0);tick()}
function jump(p){log();noteOpen=false;pal=false;setOpen=false;at=Math.max(0,Math.min(list.length-1,p));if(!S.end)S.i=list[at];save();draw(0)}
function review(ids,from){if(!ids.length)return;list=ids;at=from||0;screen='review';noteOpen=false;pal=false;draw(0)}

/* ---------- question screen ---------- */
/* key-word emphasis, copied from the Qbank */
const MX_ORG = '(?:Staphylococcus|Streptococcus|Escherichia|Klebsiella|Pseudomonas|Mycobacterium|Salmonella|Shigella|Helicobacter|Plasmodium|Candida|Clostridium|Clostridioides|Neisseria|Haemophilus|Vibrio|Treponema|Borrelia|Leptospira|Entamoeba|Giardia|Trichomonas|Chlamydia|Bacillus|Listeria|Legionella|Aspergillus|Cryptococcus|Pneumocystis|Toxoplasma|Schistosoma|Ascaris|Taenia|Brucella|Rickettsia|Corynebacterium|Enterococcus|Proteus|Campylobacter|Bordetella|Yersinia|Cryptosporidium|Leishmania|Trypanosoma|Wuchereria|Strongyloides|Echinococcus)';
const MX_PIECES = [
  ['bold', '\\b(?:defined as|defined by|characteri[sz]ed by|pathognomonic(?: (?:for|of|sign))?|hallmark(?: (?:of|is))?|gold standard|(?:drug|treatment|investigation|test|procedure|management) of choice|first[- ]line|best initial (?:test|step)|most common(?:ly)?|commonest|most important|most sensitive|most specific|diagnostic of|classic(?:al)? triad|triad of|tetrad of|pentad of|diagnosis is|treatment is|investigation of choice)\\b(?:\\s[^\\s,.;:()&<]+){0,4}'],
  ['num', '(?<![\\w#&.\\-])(?<!\\bpp?\\.\\s?)(?:&lt;=?|&gt;=?|\\u2264|\\u2265|~)?\\s?\\d+(?:[.,]\\d+)?(?:\\s?[-\\u2013]\\s?\\d+(?:[.,]\\d+)?)?(?:\\s?(?:%|mg\\/dl|mg\\/kg|mmol\\/l|meq\\/l|mcg|\\u00b5g|mg|g\\/dl|g\\/l|kg|ml|mmhg|cmh2o|cm|mm|kpa|hours?|hrs?|minutes?|mins?|days?|weeks?|months?|years?|yrs?|bpm|iu|fold|times|cells\\/(?:\\u00b5|u)l|\\/min|g|h)(?![A-Za-z]))?(?![A-Za-z]|-[A-Za-z])'],
  ['ital', '\\b(?:' + MX_ORG + '(?:\\s(?:coli|pneumoniae|pyogenes|agalactiae|aureus|epidermidis|saprophyticus|difficile|perfringens|tetani|botulinum|pylori|jejuni|typhi|paratyphi|enteritidis|typhimurium|dysenteriae|flexneri|sonnei|cholerae|aeruginosa|tuberculosis|leprae|avium|kansasii|ulcerans|pallidum|burgdorferi|vivax|falciparum|ovale|malariae|knowlesi|albicans|neoformans|fumigatus|histolytica|lamblia|duodenalis|vaginalis|gondii|trachomatis|gonorrhoeae|meningitidis|influenzae|ducreyi|pertussis|diphtheriae|anthracis|cereus|monocytogenes|pneumophila|abortus|melitensis|mirabilis|vulgaris|marcescens|pestis|enterocolitica|pseudotuberculosis|prowazekii|rickettsii|jirovecii|carinii|mansoni|haematobium|japonicum|lumbricoides|solium|saginata|granulosus|bancrofti|stercoralis|donovani|brucei|cruzi|hominis|parvum|viridans|bovis|faecalis|faecium|baumannii|oxytoca|freundii|cloacae|aerogenes|abscessus|mutans|pneumoniae|intracellulare|bronchiseptica|fragilis|sordellii|novyi|ramosum)\\b)?|[EHSCKPMB]\\.\\s(?:coli|pneumoniae|pyogenes|agalactiae|aureus|epidermidis|saprophyticus|difficile|perfringens|tetani|botulinum|pylori|jejuni|typhi|paratyphi|enteritidis|typhimurium|dysenteriae|flexneri|sonnei|cholerae|aeruginosa|tuberculosis|leprae|avium|kansasii|ulcerans|pallidum|burgdorferi|vivax|falciparum|ovale|malariae|knowlesi|albicans|neoformans|fumigatus|histolytica|lamblia|duodenalis|vaginalis|gondii|trachomatis|gonorrhoeae|meningitidis|influenzae|ducreyi|pertussis|diphtheriae|anthracis|cereus|monocytogenes|pneumophila|abortus|melitensis|mirabilis|vulgaris|marcescens|pestis|enterocolitica|pseudotuberculosis|prowazekii|rickettsii|jirovecii|carinii|mansoni|haematobium|japonicum|lumbricoides|solium|saginata|granulosus|bancrofti|stercoralis|donovani|brucei|cruzi|hominis|parvum|viridans|bovis|faecalis|faecium|baumannii|oxytoca|freundii|cloacae|aerogenes|abscessus|mutans|pneumoniae|intracellulare|bronchiseptica|fragilis|sordellii|novyi|ramosum))\\b'],
  ['ital', '&quot;[^&<]{2,60}&quot;'],
  // named signs, tests, reflexes, laws (italic): Chvostek's sign, Romberg test, Babinski sign ...
  ['ital_cs', '\\b(?!(?:The|This|That|These|Those|Any|Each|Both|Such|Another|Its|Their|No|Not|It|In|Of|On|To|If|Or|And|But|For|With|Only|Same|First|Second|Third|Early|Late|Positive|Negative|Normal|Clinical|Cardiac|Abnormal|Absent|Present|Loss|Some|All|One|Two|Which|When|Where|What|How|Why)\\b)[A-Z][A-Za-z\\-]+(?:&#39;s|s&#39;)?\\s(?:sign|test|reflex|law|phenomenon|triad|rule|manoeuvre|maneuver|effect|cycle|point)\\b'],
  // named diseases and syndromes (bold): Cushing's syndrome, Down syndrome, Hirschsprung disease
  ['bold_cs', '\\b[A-Z][A-Za-z\\-]+(?:&#39;s|s&#39;)\\s(?:[a-z]+\\s)?(?:disease|syndrome|lymphoma|anaemia|anemia|palsy|paralysis)\\b'],
  ['bold_cs', '(?<=[a-z,;(] )(?!(?:The|This|That|These|Those|Any|Each|Both|Such|Another|Its|Their|No|Not|It|In|Of|On|To|If|Or|And|But|For|With|Only|Same|First|Second|Third|Early|Late|Positive|Negative|Normal|Clinical|Cardiac|Abnormal|Absent|Present|Loss|Some|All|One|Two|Which|When|Where|What|How|Why)\\b)[A-Z][a-z]+\\s(?:disease|syndrome)\\b'],
  // disease and condition words
  ['bold', '\\b(?!(?:diagnosis|prognosis|mitosis|meiosis|apoptosis|osmosis|anastomosis|symbiosis|metamorphosis|hypnosis|kinesis|synthesis|analysis|glycolysis|hydrolysis|lipolysis|proteolysis|electrolysis|dialysis|catalysis|paralysis)\\b)[a-z]{3,}(?:itis|osis|aemia|emia|uria|pathy|plegia|paresis|malacia|megaly|penia|cytosis|plasia|trophy|algia|ectasis|stenosis|sclerosis)\\b'],
  ['bold', '\\b(?:hyper|hypo)[a-z]*(?:ism|aemia|emia|tension|plasia|trophy|glycaemia|glycemia|natraemia|kalaemia|calcaemia|reflexia|thermia|volaemia|volemia|ventilation|tonia|esthesia|algesia)\\b'],
  ['bold', '\\b(?:[a-z]+ )?(?:carcinoma|lymphoma|adenoma|glioma|blastoma|sarcoma|melanoma|meningioma|schwannoma|myeloma|hepatoma|papilloma|teratoma|neuroma|glaucoma|trachoma|haematoma|hematoma)\\b'],
  ['bold', '\\b(?:diabetes (?:mellitus|insipidus)|myocardial infarction|heart failure|peptic ulcer|duodenal ulcer|gastric ulcer|inguinal hernia|cleft (?:lip|palate)|spina bifida|malaria|cholera|typhoid|leprosy|asthma|epilepsy|migraine|gout|angina|stroke|pneumonia|jaundice|sepsis|rickets|scurvy|beriberi|pellagra|kwashiorkor|marasmus|xerophthalmia|night blindness|goit(?:re|er)|cretinism|acromegaly|gigantism|dwarfism|thyrotoxicosis|steatorrh(?:o)?ea|achalasia|volvulus|intussusception|hydrocephalus|anencephaly|meningocele|myelomeningocele|coloboma|cataract|presbyopia|myopia|hypermetropia|astigmatism|strabismus|ptosis|diplopia|nystagmus|ataxia|aphasia|dysarthria|dysphagia|hemiplegia|paraplegia|tetany|tetanus|haemophilia|hemophilia|thalassaemia|thalassemia|cirrhosis|shock|atresia|aganglionosis|megacolon|cholestasis|ascites|oedema|edema|hypertension|hypotension)\\b'],
  // drug names (bold)
  ['bold', '\\b[a-z]{3,}(?:olol|pril|sartan|statin|azole|mycin|micin|cillin|cycline|floxacin|prazole|tidine|dipine|thiazide|semide|setron|triptan|mab|tinib|zepam|zolam|caine|formin|glitazone|gliptin|gliflozin|parin|xaban|oxetine|triptyline|lukast|platin|rubicin|trexate|fibrate|dronate|steride|azosin|thyroxine|olone|sone|buterol|meterol|moterol|barbital|curonium|tropium|vudine|navir|tegravir|buvir|ciclovir|cyclovir|epoxide|zepine|apine|peridol|azine|phylline|pamil|quine|tadine|lamide|penem|bactam)\\b'],
  ['bold', '\\bcef[a-z]{3,}\\b'],
  ['bold', '\\b[a-z]{4,}vir\\b'],
  ['bold', '\\b(?:insulin|glucagon|heparin|warfarin|aspirin|paracetamol|acetaminophen|morphine|codeine|tramadol|pethidine|fentanyl|atropine|adrenaline|epinephrine|noradrenaline|norepinephrine|dopamine|digoxin|amiodarone|spironolactone|rifampicin|rifampin|isoniazid|pyrazinamide|ethambutol|chloroquine|primaquine|artesunate|quinine|naltrexone|naloxone|disulfiram|acamprosate|lithium|phenytoin|carbamazepine|valproate|levodopa|flumazenil|acetazolamide|pilocarpine|neostigmine|physostigmine|oxytocin|vasopressin|desmopressin|propylthiouracil|methimazole|cortisol|aldosterone|melatonin|ghrelin|leptin|somatostatin|gastrin|secretin|cholecystokinin|calcitonin|parathyroid hormone|growth hormone|ADH|ACTH|TSH|FSH|LH|PTH|CCK|IGF-1|GnRH|TRH|CRH|T3|T4)\\b'],
  // enzymes (italic)
  ['ital', '\\b(?!(?:base|case|phase|release|increase|decrease|disease|ease|database|purchase|phrase|erase|please|cease|crease|lease|metaphase|prophase|anaphase|telophase|interphase|diphase|biphase|polyphase|chase|abase|appease|vase)\\b)[A-Za-z]{3,}ase\\b'],
  // emphasis words in capitals
  ['caps', '\\b(?:NOT|EXCEPT|ONLY|LEAST|NEVER|ALWAYS)\\b']
];
const MX_OPT_STOP = /^(?:all|none|both|neither|any|true|false|yes|no|normal|increased|decreased)\b/i;
function mxTerm(t) {   // the key word(s) of an option: text before a bracket or colon
  t = String(t || '').split(/\s*[(:]/)[0].replace(/[.\s]+$/, '').trim();
  return (t.length >= 4 && t.length <= 70 && !MX_OPT_STOP.test(t)) ? t : '';
}
const _mxCache = {};
function mxRegex(extra) {   // extra: [[kind, escaped-term], ...] placed first so they win
  const key = extra.map(e => e[0] + e[1]).join('~');
  if (_mxCache[key]) return _mxCache[key];
  const all = extra.map(e => [e[0], '(?<![A-Za-z0-9])' + e[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9])']).concat(MX_PIECES);
  const rx = { re: new RegExp(all.map(p => '(' + p[1] + ')').join('|'), 'gi'), kinds: all.map(p => p[0]) };
  if (Object.keys(_mxCache).length > 400) for (const k in _mxCache) delete _mxCache[k];
  return (_mxCache[key] = rx);
}
function mxRich(str, bold, ital) {
  if (typeof str === 'string' && str.indexOf('**') >= 0) { const p = str.split('**'); return p.map((x, i) => i % 2 ? (x ? '<b class="xk">' + escapeHtml(x) + '</b>' : '') : mxRich(x, bold, ital)).join(''); }   // bold: option text to bold (the answer); ital: option text to italicise (a wrong option)
  const s = escapeHtml(str);
  if (!s) return '';
  const extra = [];
  const b = mxTerm(bold), i = mxTerm(ital);
  if (b) extra.push(['bold', escapeHtml(b)]);
  if (i) extra.push(['ital', escapeHtml(i)]);
  const R = mxRegex(extra);
  return s.replace(R.re, function (m) {
    let g = -1;
    for (let k = 1; k < arguments.length - 2; k++) if (arguments[k] !== undefined) { g = k - 1; break; }
    let kind = R.kinds[g];
    if (kind === 'caps') { if (m !== m.toUpperCase()) return m; kind = 'bold'; }
    else if (kind === 'ital_cs' || kind === 'bold_cs') { if (!/^[A-Z]/.test(m)) return m; kind = kind.slice(0, 4); }
    if (kind === 'ital') return '<i class="xi">' + m + '</i>';
    if (kind === 'num') {
      const core = m.replace(/^(&lt;|&gt;)=?|^[≤≥~]/, '').trim();
      if (!/\d/.test(core)) return m;
      if (/^\d$/.test(core)) return m;
      const lead = m.match(/^\s*/)[0];
      return lead + '<b class="xk xn">' + m.slice(lead.length) + '</b>';
    }
    return '<b class="xk">' + m + '</b>';
  });
}

const escapeHtml=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const rich=(s,b,i)=>/<|&[a-z#0-9]+;/i.test(s)?s:mxRich(s,b,i);
function explain(q,i){
 const mine=done(i), right=ok(i), key=q.opts[q.key][0], R=s=>rich(s,key);
 let h='<div class="explain-box" id="feedback"><div class="explain-sec" style="margin-top:0"><h4>Topic</h4><p>'+q.topic+' &middot; '+cats[q.c]+'</p></div>';
 h+='<div class="explain-verdict '+(right?'ok':'no')+'">'+(right?'&#10003; Correct':mine?'&#10007; Incorrect':'&#8212; Unanswered')+' — Answer: '+LTR(i,q.key)+'. '+q.opts[q.key][0]+'</div>';
 h+='<div class="explain-sec ex-good"><h4>Why this is correct</h4><p data-seg="ans">'+R(q.opts[q.key][1])+'</p></div>';
 h+='<div class="explain-sec ex-bad"><h4>Why the others are wrong</h4>'+disp(i).filter(o=>o!==q.key).map(o=>'<p class="wrong-item wr"><span class="ltr">'+LTR(i,o)+'</span><span class="wrb"><b class="wo">'+q.opts[o][0]+'</b><span class="wy" data-seg="w'+o+'">'+rich(q.opts[o][1],'',q.opts[o][0])+'</span></span></p>').join('')+'</div>';
 const ex=MOCK.ex||[];
 if(ex.includes('teach')&&q.teach)h+='<div class="explain-sec"><h4>Learn the concept</h4><p data-seg="learn">'+R(q.teach)+'</p></div>';
 if(ex.includes('clue')&&q.clue)h+='<div class="explain-sec"><h4>Decisive clue</h4><p data-seg="learn">'+R(q.clue)+'</p></div>';
 if(ex.includes('change')&&q.change)h+='<div class="explain-sec"><h4>Change the case</h4><p data-seg="chg">'+R(q.change)+'</p></div>';
 if(q.trap)h+='<div class="explain-sec"><h4>Take-home pearl &middot; trap and memory cue</h4><div class="pearl-box" data-seg="trap">'+R(q.trap)+'</div></div>';
 h+='<table class="src-table"><tbody><tr><th>Related source</th><td>'+(q.src.length?q.src.join('<br>'):'New application')+'</td></tr><tr><th>Evidence</th><td>'+evidence(q)+'</td></tr></tbody></table>';
 h+='<div class="mk-time">&#9201; Time on question &middot; <b>'+time(S.spent[i]||0)+'</b></div></div>';
 return h}
function evidence(q){const a=q.src;if(!a.length)return 'New application within '+sys[q.s]+'. It tests '+q.topic.toLowerCase()+' through '+cats[q.c].toLowerCase()+' and broadens coverage beyond the selected repeats.';
 const c=a.some(x=>x.includes('annual'))?'The annual paper tested this topic':a.some(x=>x.includes('22LM'))?'The recent fourth-year recall tested this topic':a.some(x=>x.includes('ward'))?'A ward test covered this topic':'The wider Medicine bank covers this topic';
 return c+(a.length>1?' and related items reinforce its revision value.':'.')+' This version tests '+cats[q.c].toLowerCase()+' in '+q.topic.toLowerCase()+'.'}
let undoInk=null;   /* one step back, for the question it was made on */
const hasInk=()=>Object.values(HL[list[at]]||{}).some(a=>a.length);
const canUndo=()=>!!undoInk&&undoInk.i===list[at];
const keepInk=()=>{undoInk={i:list[at],s:JSON.stringify(HL[list[at]]||{})}};
function syncInk(){const u=app.querySelector('[data-x=undo]'),c=app.querySelector('[data-x=clearink]');if(u)u.disabled=!canUndo();if(c)c.disabled=!hasInk()}
function undoPaint(){if(!canUndo())return;HL[undoInk.i]=JSON.parse(undoInk.s);undoInk=null;jset(HK,HL);paint();syncInk()}
function clearInk(){if(!hasInk())return;keepInk();delete HL[list[at]];jset(HK,HL);paint();syncInk()}
function hlStrip(){return '<div class="hl-wrap '+(hlOpen?'open':'')+'"><div class="hl-strip"><span class="hl-lbl">Highlighter</span>'+Object.keys(HL_COLORS).map(c=>'<button class="hl-sd '+(SET.hl===c?'on':'')+'" data-x="hlc" data-v="'+c+'" style="background:'+HL_COLORS[c]+'" aria-label="highlight colour"></button>').join('')+'<button class="hl-sd hl-se '+(SET.hl==='x'?'on':'')+'" data-x="hlc" data-v="x" aria-label="eraser">&#10005;</button><span class="mk-inks"><button class="mk-ink" data-x="undo" '+(canUndo()?'':'disabled')+'>Undo</button><button class="mk-ink" data-x="clearink" '+(hasInk()?'':'disabled')+'>Clear</button></span><span class="hl-hint">'+(SET.hl==='x'?'Eraser on: select highlighted text to remove it':SET.hl?'Select any text and it turns this colour':'Tap a colour, then select text')+'</span></div></div>'}
function seg(a,v,on,label,st){return '<button class="'+(on?'on':'')+'" data-x="'+a+'" data-v="'+v+'"'+(st?' style="'+st+'"':'')+'>'+label+'</button>'}
function panel(){return '<div class="qs-panel '+(setOpen?'open':'')+'" id="qsPanel"><div class="qs-h">&#9728; Appearance</div><div class="qs-seg">'+seg('th','light',SET.theme!=='dark','&#9728; Day')+seg('th','dark',SET.theme==='dark','&#9790; Night')+'</div><div class="qs-h">T Typography</div><div class="qs-r"><span>Size</span><div class="qs-seg">'+['S','M','L','XL'].map(z=>seg('fs',z,SET.fs===z,z)).join('')+'</div></div><div class="qs-r"><span>Bold</span><div class="qs-seg">'+seg('bd',0,!SET.bold,'Aa')+seg('bd',1,SET.bold,'Aa','font-weight:800')+'</div></div></div>'}
const shown=i=>!!S.end||(!S.exam&&done(i));
const picked=i=>done(i)?S.a[i]:(!S.exam&&!S.end&&S.p&&S.p[i]!=null?S.p[i]:null);
function draw(y){
 const i=list[at], q=Q[i], rev=shown(i), pick=picked(i), end=!!S.end, lastQ=at>=list.length-1;
 let h='<div class="quiz-topbar"><button class="qexit" data-x="'+(end?'results':'home')+'" aria-label="Close">'+(end?'&#8592;':'&times;')+'</button><div class="progress-wrap"><div class="progress-fill" style="width:'+Math.round(at/list.length*100)+'%"></div></div><div class="qcount">'+(at+1)+'/'+list.length+'</div>'+(!end&&S.exam?'<div class="timer" id="quizTimer">'+time(S.deadline-Date.now())+'</div>':'')+
  '<button class="qpal" data-x="pal" title="Question list" aria-label="Question list">&#9638;</button>'+
  '<button class="qtb qtn '+(NOTES[i]?'has ':'')+(noteOpen?'on':'')+'" data-x="note" aria-label="My note" title="My note">'+I_NOTE+'</button>'+
  '<button class="qtb '+(hlOpen?'on':'')+'" data-x="hl" aria-label="Highlighter" title="Highlighter">'+I_HL+'</button>'+
  '<button class="qtb '+(setOpen?'on':'')+'" data-x="set" aria-label="Settings" title="Settings">'+I_SET+'</button>'+panel()+'</div>';
 if(pal){h+='<div class="pal-overlay" data-x="palbg"><div class="pal-card"><div class="pal-head"><b>Questions</b><span>'+count()+' of '+S.ids.length+' answered</span><button class="link-btn" data-x="pal">Close</button></div><div class="pal-grid">'+
   list.map((k,p)=>{const r=shown(k);return '<button class="pal-q '+(r?(done(k)?(ok(k)?'ok':'bad'):''):done(k)?'ans':'')+(S.f[k]?' flg':'')+(p===at?' cur':'')+'" data-x="go" data-v="'+p+'">'+(p+1)+'</button>'}).join('')+
   '</div><div class="pal-legend">'+(end||!S.exam?'<span class="mk-ok">correct</span><span class="mk-bad">wrong</span>':'<span class="ans">answered</span>')+'<span class="flg">flagged</span><span>unanswered</span></div><button class="btn-primary" data-x="'+(end?'results':'submit')+'" style="width:100%;margin-top:12px">'+(end?'Results':'Finish test')+'</button></div></div>'}
 h+='<div class="qbody"><div class="qn-wrap '+(noteOpen?'open':'')+'"><div class="qn-card"><div class="qn-h"><b>&#128221; My note</b><span id="ntSt">'+(NOTES[i]?'Saved':'Auto-saves as you type')+'</span></div><textarea id="ntTa" rows="4" maxlength="2000" placeholder="Type anything you want to remember about this question...">'+esc(NOTES[i]||'')+'</textarea></div></div>';
 h+='<div class="qmeta"><span class="tag subj">Medicine</span><span class="tag sys">'+sys[q.s]+'</span></div>'+hlStrip();
 h+='<p class="qstem"><span data-seg="s">'+q.stem+'</span></p>';
 h+='<div class="flag-row"><button class="flag-btn '+(S.f[i]?'flagged':'')+'" data-x="flag">&#9873; '+(S.f[i]?'Flagged':'Flag for review')+'</button><button class="flag-btn fav-btn '+(isFav(i)?'on':'')+'" data-x="fav" aria-pressed="'+isFav(i)+'" aria-label="Add to my favourites" title="Add to my favourites">'+HEART+'</button></div>';
 h+='<div class="qoptions">'+disp(i).map((o,j)=>{let c='qopt';if(rev){c+=' disabled';if(o===q.key)c+=' correct';else if(o===pick)c+=' incorrect'}else if(o===pick)c+=' picked';
   return '<div class="'+c+'" data-x="opt" data-v="'+o+'" role="button" tabindex="0" aria-pressed="'+(o===pick)+'"><div class="letter">'+L[j]+'</div><div class="otext"><span data-seg="o'+o+'">'+q.opts[o][0]+'</span></div></div>'}).join('')+'</div>';
 if(!end&&S.exam&&done(i))h+='<div class="mk-clear"><button class="mk-ink" data-x="unanswer">Clear answer</button></div>';
 if(rev)h+=explain(q,i);
 h+='</div><div class="quiz-footer">'+(at>0?'<button class="nav-prev" data-x="prev">Back</button>':'');
 if(end){h+='<button class="nav-skip" data-x="results">Results</button>'+(lastQ?'':'<button class="nav-next" data-x="next">Next</button>')}
 else if(S.exam){h+=lastQ?'<button class="nav-submit" data-x="submit">Review &amp; finish</button>':'<button class="nav-next" data-x="next">Next question</button>'}
 else if(!done(i)){h+=(lastQ?'':'<button class="nav-skip" data-x="next">Skip</button>')+'<button class="nav-submit" data-x="answer" '+(pick==null?'disabled':'')+'>Submit answer</button>'+(lastQ?'<button class="nav-skip" data-x="submit">Finish test</button>':'')}
 else{h+=lastQ?'<button class="nav-next" data-x="submit">Finish test</button>':'<button class="nav-next" data-x="next">Next question</button>'}
 h+='</div>';
 const keep=y==null?scrollY:y; show(h); paint(); scrollTo(0,keep)}
function choose(o){tick();if(screen!=='quiz'||S.end)return;const i=S.i;if(S.exam)S.a[i]=o;else{if(done(i))return;(S.p||(S.p={}))[i]=o}log();save();draw()}
function answer(){const i=S.i;if(S.end||S.exam||done(i)||!S.p||S.p[i]==null)return;log();S.a[i]=S.p[i];delete S.p[i];save();draw();const f=$('feedback');if(f)f.scrollIntoView({block:'nearest',behavior:'smooth'})}
function submit(){ask('Finish the test?',count()+' answered &middot; '+(S.ids.length-count())+' unanswered &middot; '+S.ids.filter(i=>S.f[i]).length+' flagged. This locks the attempt.',()=>finish(false))}
function finish(auto){log();S.end=auto?S.deadline:Date.now();S.auto=auto;save();results()}

/* ---------- highlighting ---------- */
function paint(){if(screen!=='quiz'&&screen!=='review')return;const ink=HL[list[at]]||{};
 app.querySelectorAll('[data-seg]').forEach(el=>{
  el.querySelectorAll('mark.hl').forEach(x=>x.replaceWith(...x.childNodes));el.normalize();
  const m=ink[el.dataset.seg];if(!m||!m.length)return;
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  let pos=0;for(const n of nodes){const len=n.length,start=pos;pos+=len;let cur=n,done_=0;
   for(const [a,b,c] of m){const s=Math.max(a-start,done_),t=Math.min(b-start,len);if(s>=t)continue;
    const mid=s>done_?cur.splitText(s-done_):cur;const rest=t<len?mid.splitText(t-s):null;
    const x=document.createElement('mark');x.className='hl hl-'+c;mid.replaceWith(x);x.append(mid);done_=t;if(!rest)break;cur=rest}}})}
function selInfo(){const s=getSelection();if(!s||!s.rangeCount||s.isCollapsed)return null;const r=s.getRangeAt(0),parts=[];
 for(const el of app.querySelectorAll('[data-seg]')){if(!r.intersectsNode(el))continue;const off=(n,i,f)=>{if(!el.contains(n))return f;const a=document.createRange();a.selectNodeContents(el);a.setEnd(n,i);return a.toString().length};const a=off(r.startContainer,r.startOffset,0),b=off(r.endContainer,r.endOffset,el.textContent.length);if(a<b)parts.push([el.dataset.seg,a,b])}
 return parts.length?{parts,rect:r.getBoundingClientRect()}:null}
function hlBar(){let b=$('hlBar');if(!b){b=document.createElement('div');b.id='hlBar';b.className='hl-bar';b.style.display='none';b.innerHTML=Object.keys(HL_COLORS).map(c=>'<button class="hl-dot" data-hlc="'+c+'" style="background:'+HL_COLORS[c]+'" aria-label="highlight"></button>').join('')+'<button class="hl-dot hl-x" data-hlc="x" aria-label="remove highlight">&#10005;</button>';document.body.appendChild(b);b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});const pickC=e=>{const t=e.target.closest('[data-hlc]');if(t){e.preventDefault();hlApply(t.getAttribute('data-hlc'))}};b.addEventListener('click',pickC);b.addEventListener('touchend',pickC)}return b}
function hlHide(){const b=$('hlBar');if(b)b.style.display='none'}
function hlApply(c){const info=selInfo();if(!info){hlHide();return}keepInk();const i=list[at],ink=HL[i]||(HL[i]={});
 for(const [id,a,b] of info.parts){const z=[];for(const [l,r,col] of ink[id]||[]){if(r<=a||l>=b)z.push([l,r,col]);else{if(l<a)z.push([l,a,col]);if(r>b)z.push([b,r,col])}}if(c!=='x')z.push([a,b,c]);ink[id]=z.sort((x,y)=>x[0]-y[0])}
 getSelection().removeAllRanges();jset(HK,HL);hlHide();paint();syncInk()}
let hlT=null;
document.addEventListener('selectionchange',()=>{clearTimeout(hlT);hlT=setTimeout(()=>{if(screen!=='quiz'&&screen!=='review'){hlHide();return}const info=selInfo();if(!info){hlHide();return}if(SET.hl){hlApply(SET.hl);return}const b=hlBar();b.style.display='flex';const w=b.offsetWidth||190,x=Math.min(Math.max(8,info.rect.left+info.rect.width/2-w/2),innerWidth-w-8);let y=info.rect.top-52;if(y<8)y=info.rect.bottom+14;b.style.left=x+'px';b.style.top=Math.min(y,innerHeight-60)+'px'},SET.hl?450:180)});

/* ---------- results ---------- */
const meter=(p,col)=>'<div class="mk-meter"><i style="width:'+p+'%'+(col?';background:'+col:'')+'"></i></div>';
const tone=p=>p>=70?'#0F6E56':p>=50?'#BA7517':'#A32D2D';
const group=s=>S.ids.filter(i=>Q[i].s===s);
function weak(){return S.ids.filter(i=>!ok(i)||S.f[i]).sort((a,b)=>Number(ok(a))-Number(ok(b))||Q[a].p-Q[b].p||Number(done(b))-Number(done(a)))}
const qbtn=i=>'<button class="mk-q" data-x="rv" data-v="'+i+'">Q'+(i+1)+'</button>';
function section(t){return '<div class="section"><div class="section-title">'+t+'</div></div>'}
function results(){screen='results';pal=false;closeAsk();
 const n=S.ids.length,g=good(),w=count()-g,u=n-count(),f=S.ids.filter(i=>S.f[i]).length,rev=weak(),pct=Math.round(100*g/n),C=2*Math.PI*52,used=S.exam?S.end-S.beg:Object.values(S.spent).reduce((a,b)=>a+b,0);
 let h=topbar(NAME,'leave')+'<div class="results-hero"><div class="score-ring"><svg width="120" height="120"><circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,.2)" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="52" stroke="'+tone(pct)+'" stroke-width="10" fill="none" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C-pct/100*C)+'" stroke-linecap="round"/></svg><div class="pct">'+pct+'%</div></div><h2>'+(S.auto?'Time is up &middot; submitted':S.retry?'Retry complete':'Mock test complete')+'</h2><p>'+g*1.5+' / '+n*1.5+' marks &middot; '+g+' of '+n+' correct &middot; time '+time(used)+'</p></div>';
 h+='<div class="result-grid"><div class="result-stat correct"><div class="n">'+g+'</div><div class="l">Correct</div></div><div class="result-stat incorrect"><div class="n">'+w+'</div><div class="l">Incorrect</div></div><div class="result-stat"><div class="n">'+u+'</div><div class="l">Unanswered</div></div></div>';
 h+='<div class="mk-chips mk-pad"><button class="chip" data-x="rvall">Review all</button><button class="chip" data-x="rvwrong" '+(w?'':'disabled')+'>Incorrect &middot; '+w+'</button><button class="chip" data-x="rvskip" '+(u?'':'disabled')+'>Skipped &middot; '+u+'</button><button class="chip" data-x="rvflag" '+(f?'':'disabled')+'>Flagged &middot; '+f+'</button><button class="chip" data-x="retry" '+(w||u?'':'disabled')+'>Retry missed</button><button class="chip" data-x="report">Export report</button>'+(prior?'<button class="chip" data-x="orig">Original result</button>':'')+'</div>';
 h+=section('Performance by system')+'<div class="mk-card">'+sys.map((nm,s)=>{const ids=group(s),k=ids.filter(ok).length;return ids.length?'<div class="mk-line"><b>'+nm+'</b><span>'+k+' / '+ids.length+'</span></div>'+meter(k/ids.length*100,tone(k/ids.length*100)):''}).join('')+'</div>';
 h+=weakCard();
 h+=section('Revise next')+'<div class="mk-card">'+(rev.length?'<p class="mk-p">Missed answers first, then flagged correct answers.</p>'+rev.slice(0,8).map(i=>'<div class="mk-topic">'+qbtn(i)+'<span>'+Q[i].topic+'</span></div>').join('')+'<button class="btn-primary" data-x="rvqueue">Review queue &middot; '+rev.length+'</button>':'<p class="mk-p">All answers correct and no flags.</p>')+'</div>';
 h+=section('Review this test')+'<div class="review-list">'+S.ids.map((i,p)=>'<div class="review-row" data-x="row" data-v="'+p+'"><div class="ri '+(done(i)?(ok(i)?'c':'x'):'')+'"'+(done(i)?'':' style="background:#ccc"')+'>'+(done(i)?(ok(i)?'&#10003;':'&#10007;'):'–')+'</div><div class="rtext">'+esc(plain(Q[i].stem)).slice(0,80)+(plain(Q[i].stem).length>80?'…':'')+'</div>'+(S.f[i]?'<div class="rflag">&#9873;</div>':'')+'</div>').join('')+'</div>';
 h+=analysisPane(true)+'<div class="mk-row mk-pad"><button class="mk-ghost" data-x="home">Paper page</button><button class="mk-ghost" data-x="reset">Clear attempt</button></div><div class="cta-bar"><button class="btn-primary" data-x="leave">Back to mock tests</button></div>';
 show(h,0)}
function plain(s){const d=document.createElement('div');d.innerHTML=s;return d.textContent}
function weakCard(){
 const n=S.ids.length,miss=S.ids.filter(i=>!ok(i));
 const sk=cats.map((nm,c)=>{const ids=S.ids.filter(i=>Q[i].c===c);return {nm,ids,k:ids.filter(ok).length}}).filter(x=>x.ids.length);
 const sy=sys.map((nm,s)=>{const ids=group(s);return {nm,ids,k:ids.filter(ok).length}}).filter(x=>x.ids.length);
 const pc=x=>x.k/x.ids.length*100,lab=x=>pc(x)<50?'<span class="mk-tag bad">Focus first</span>':pc(x)<75?'<span class="mk-tag mid">Revise</span>':'<span class="mk-tag good">Strong</span>';
 const row=x=>'<div class="mk-line"><b>'+x.nm+'</b><span>'+x.k+' / '+x.ids.length+' '+lab(x)+'</span></div>'+meter(pc(x),tone(pc(x)));
 if(!miss.length)return section('Your weaknesses')+'<div class="mk-card"><p class="mk-p">You answered every question correctly. Use the flagged list and the past-paper patterns below to keep your recall sharp.</p></div>';
 const ws=sy.slice().sort((a,b)=>pc(a)-pc(b)),wk=sk.slice().sort((a,b)=>pc(a)-pc(b)),topics={};
 miss.forEach(i=>{const k=sys[Q[i].s];(topics[k]=topics[k]||[]).push(i)});
 const order=Object.keys(topics).sort((a,b)=>pc(sy.find(x=>x.nm===a))-pc(sy.find(x=>x.nm===b)));
 return section('Your weaknesses and what to focus on')+'<div class="mk-card"><p class="mk-p">Your weakest system is <b>'+ws[0].nm+'</b> ('+ws[0].k+' of '+ws[0].ids.length+' correct). Your weakest question type is <b>'+wk[0].nm.toLowerCase()+'</b> ('+wk[0].k+' of '+wk[0].ids.length+' correct). You missed or skipped '+miss.length+' of '+n+' questions.</p><h3>1. Systems, weakest first</h3>'+ws.map(row).join('')+
 '<h3>2. Question types, weakest first</h3>'+wk.map(row).join('')+
 '<h3>3. Topics to revise</h3><p class="mk-p">Every topic you missed or skipped, grouped by system. Tap a question number to see its explanation.</p>'+
 order.map(k=>'<div class="mk-line"><b>'+k+'</b><span>'+topics[k].length+' missed</span></div>'+topics[k].slice().sort((a,b)=>Q[a].p-Q[b].p||a-b).map(i=>'<div class="mk-topic">'+qbtn(i)+'<span>'+Q[i].topic+(done(i)?'':' <em>(skipped)</em>')+'</span></div>').join('')).join('')+
 '<button class="btn-primary" data-x="rvmiss">Review all missed &middot; '+miss.length+'</button></div>'}
function report(){const rows=[['Medixella '+NAME.replace(' · ',' '),S.retry?'Retry':S.exam?'Exam':'Learning','Score',good()*1.5,'Maximum',S.ids.length*1.5,'Submitted',new Date(S.end).toISOString()],['Question','System','Topic','Skill','Choice','Correct','Outcome','Marks','Flag','Seconds','Revision cue','Related source','My note'],...S.ids.map(i=>{const q=Q[i];return [i+1,sys[q.s],q.topic,cats[q.c],done(i)?LTR(i,S.a[i]):'-',LTR(i,q.key),ok(i)?'Correct':done(i)?'Incorrect':'Omitted',ok(i)?1.5:0,S.f[i]?'Yes':'No',Math.round((S.spent[i]||0)/1000),q.trap,q.src.join(' / ')||'New application',NOTES[i]||'']})];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(v=>{v=String(v);if(/^[=+\-@]/.test(v)&&v.length>1)v="'"+v;return '"'+v.replaceAll('"','""')+'"'}).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Medixella_Medicine_I_'+MOCK.no+'_results.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function analysisPane(after){const totals=cats.map((_,c)=>matrix.reduce((n,r)=>n+r[c],0));
 const table=(hd,rows)=>'<div class="mk-scroll"><table><thead><tr>'+hd.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 return section('About this paper')+
 '<details class="mk-card"><summary>Official blueprint &middot; 100 questions</summary><p>Diagnosis and management account for 48 questions. Each full attempt uses the same mixed order and balanced A–E key.</p>'+table(['System','Total','Epi','Cause','Clinical','Assess','Dx','Mgmt','Comp'],[...matrix.map((r,i)=>[sys[i],r.reduce((a,b)=>a+b),...r]),['Total',100,...totals]])+'<p class="mk-p">Columns follow the supplied 21LM screenshot. Each question is assigned one primary skill. Prognosis, rehabilitation and recent advances each have zero dedicated slots.</p></details>'+
 '<details class="mk-card"><summary>Past-paper patterns &amp; selection method</summary><p>Of 1,793 Medicine records in the all-subject bank, 373 also appear by ID and topic in the batch file. Of these, 239 are labelled Paper I. The columns below separate 58 annual-only, 121 ward-only and 59 current-batch ward entries. One dual-tag record is excluded from these three columns but included in the full bank.</p>'+table(['Stem mentions','All Med','20LM annual','20LM ward','21LM ward'],studies)+'<p class="mk-p">Indicative keyword counts in stems, including variants such as TB, Mantoux, ascites, varices, SBP and portal hypertension. Rows may overlap. The full Medicine column includes both papers. IDs are counted once, but similar phrasings with different IDs can remain. A zero means no matching wording. These figures are neither exam quotas nor independent annual repeats.</p><h3>Which signals matter?</h3><p>Ascites recurs across annual and ward material. Compare MED-1962 with 22LM Q61 for SAAG and MED-1965 with MED-2362 and Q56 for peritonitis. MED-1941 and Q52 both explore reversible airway obstruction. MED-1932 and MED-2350 make cooling a useful critical-care priority.</p><p>The 28 December 2026 fourth-year recall includes 96 entries. Its respiratory and GI sections informed the mix of short recall, investigations and management. Q49 was unreadable. The batch file has no 19LM annual Medicine I series to establish a three-year trend. Annual evidence carries more weight than ward labels. The TOS determines the counts.</p><p><b>70 linked questions &middot; 30 new applications.</b> A link identifies a related concept, not identical wording or an endorsed answer key. New applications include adjacent topics such as emphysema genetics, malabsorption, bowel emergencies and ventilation. They may still have analogues elsewhere. The 30% is a practice target, not a measured prediction. No future question is guaranteed.</p></details>'+
 '<details class="mk-card"><summary>30 must-revise topics &middot; '+(after?'open a question':'contains study clues')+'</summary><p class="mk-p">Start with the high-weight systems. Review all six areas before the exam.</p><ol>'+MOCK.focus.map(id=>{const i=Q.findIndex(q=>q.id===id),q=Q[i];return '<li><b>'+q.topic+'</b> &middot; '+q.trap+(after&&S.ids.includes(i)?' '+qbtn(i):'')+'</li>'}).join('')+'</ol><p><b>Genetics quick check</b> &middot; Contrast the cardiac, renal, ocular and gonadal clues for Down, Turner, Marfan and Klinefelter syndromes.</p></details>'+
 '<details class="mk-card"><summary>Clinical reading &amp; sources</summary><p>Exam sources are the supplied 21LM blueprint, both Medicine question banks and the 22LM student recall. MED numbers refer to the bank and Q numbers marked 22LM IV to the recall. The following selected clinical references support revision. Opening external references needs internet access.</p><div class="mk-links">'+refs.map(([a,b])=>'<a href="'+b+'" target="_blank" rel="noopener">'+a+' &#8599;</a>').join('')+'</div></details>'}

/* ---------- taps ---------- */
const ACT={leave,home,results,resume,reset,submit,answer,report,
 exam:()=>start(true),learn:()=>start(false),retry:()=>start(false,S.ids.filter(i=>!ok(i)),true),mins:v=>setMins(+v),
 orig:()=>{S=prior;prior=null;save();results()},
 rvall:()=>review(S.ids),rvwrong:()=>review(S.ids.filter(i=>done(i)&&!ok(i))),rvskip:()=>review(S.ids.filter(i=>!done(i))),rvflag:()=>review(S.ids.filter(i=>S.f[i])),rvqueue:()=>review(weak()),rvmiss:()=>review(S.ids.filter(i=>!ok(i))),
 rv:v=>review([+v]),row:v=>review(S.ids,+v),
 prev:()=>jump(at-1),next:()=>jump(at+1),go:v=>jump(+v),
 opt:v=>{if(getSelection().isCollapsed)choose(+v)},
 pal:()=>{pal=!pal;setOpen=false;draw()},palbg:(v,e)=>{if(e.target.classList.contains('pal-overlay')){pal=false;draw()}},
 note:()=>{noteOpen=!noteOpen;setOpen=false;draw();if(noteOpen){scrollTo(0,0);const t=$('ntTa');if(t)t.focus()}},
 hl:()=>{hlOpen=!hlOpen;if(!hlOpen&&SET.hl){SET.hl='';saveSet()}setOpen=false;draw()},
 hlc:v=>{SET.hl=SET.hl===v?'':v;saveSet();draw()},
 set:()=>{setOpen=!setOpen;draw()},
 th:v=>{SET.theme=v;saveSet();applySet();save();draw()},fs:v=>{SET.fs=v;saveSet();applySet();draw()},bd:v=>{SET.bold=+v;saveSet();applySet();draw()},
 undo:undoPaint,clearink:clearInk,
 unanswer:()=>{tick();if(screen!=='quiz'||S.end||!S.exam)return;delete S.a[S.i];log();save();draw()},
 flag:()=>{const i=list[at];S.f[i]=!S.f[i];save();draw()},
 fav:()=>{toggleFav(list[at]);draw()}};
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-x]');
 if(setOpen&&!e.target.closest('#qsPanel')&&!(t&&t.getAttribute('data-x')==='set')){setOpen=false;const p=$('qsPanel');if(p)p.classList.remove('open');if(!t)return}
 if(!t||!app.contains(t)||t.disabled)return;
 const f=ACT[t.getAttribute('data-x')];if(f)f(t.getAttribute('data-v'),e)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.qopt,.review-row')){e.preventDefault();e.target.click()}});
document.addEventListener('input',e=>{if(e.target.id!=='ntTa')return;const i=list[at],v=e.target.value;if(v.trim())NOTES[i]=v;else delete NOTES[i];jset(NK,NOTES);const s=$('ntSt');if(s)s.textContent='Saved';const b=app.querySelector('.qtn');if(b)b.classList.toggle('has',!!NOTES[i])});
document.addEventListener('change',e=>{if(e.target.id==='cm')setMins(e.target.value)});
document.addEventListener('visibilitychange',()=>{last=Date.now();tick();if(S)save()});
addEventListener('pagehide',()=>{log();if(S)save()});
setInterval(()=>{log();tick();if(S&&!S.end)save()},1000);
applySet();
if(S&&!S.end)resume();else if(S)results();else home();
if(inApp&&window.parent.MockApp.ready)window.parent.MockApp.ready();
