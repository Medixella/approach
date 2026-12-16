import sys,json,importlib
sys.path.insert(0,'nq')
LIVER=('hepatitis','alcoholic','autoimmune','cirrhosis','liver','haemochromatosis','biliary cholangitis','wilson','mash','ascites','jaundice','hepatic','budd')
def gsys(topic):
    t=topic.lower()
    return 'Multisystem & liver diseases' if any(k in t for k in LIVER) else 'Gastroenterology'
mods=[('resp','P1','std','Pulmonology'),('git1','P1','std',None),('git2','P1','std',None),('git3','P1','std',None),('pois','P1','std','Poisoning & envenomation'),('cgg','P1','cgg',None)]
import os
for extra in ['p2a','p2b','p2c','p2d','p2e','p2f','resp2','resp3']:
    if os.path.exists('nq/%s.py'%extra): mods.append((extra,None,'auto',None))
import random,glob,re
from taxo import map_q
arr=json.load(open('nq/base_old.json'))
n={1:0,2:0}
for name,pp,kind,sysname in mods:
    m=importlib.import_module(name)
    for q in m.Q:
        if kind=='cgg':
            s,topic,l,mx,st,o,k,w,x,h,src=q
            p=1
        else:
            if kind=='auto':
                p=getattr(m,'P',2)
                topic,l,mx,st,o,k,w,x,h,src=q[-10:]
                s=q[0] if len(q)==11 else getattr(m,'SYS',None)
            else:
                topic,l,mx,st,o,k,w,x,h,src=q; p=1
                s=sysname or gsys(topic)
        n[p]+=1
        d={'id':'PQN-P%d-%04d'%(p,n[p]),'p':p,'s':s,'t':topic,'l':l,'tr':0,'st':st,'o':list(o),'k':k,'w':w,'x':list(x),'h':h,'src':src}
        if mx:d['mx']=mx
        arr.append(d)
# apply option fixes (original order, key position unchanged)
used=0
byid={d['id']:d for d in arr}
def apply(d,o):
    if isinstance(o,str):
        d['o']=list(d['o']); d['o'][d['k']]=o
    elif isinstance(o,tuple):
        cor,ds=o; assert len(ds)==4,d['id']
        ds=list(ds); d['o']=ds[:d['k']]+[cor]+ds[d['k']:]
    elif isinstance(o,dict):
        d['o']=list(d['o'])
        for pre,new in o.items():
            if pre=='*': d['o'][d['k']]=new; continue
            hits=[i for i,x in enumerate(d['o']) if x.startswith(pre)]
            assert len(hits)==1,(d['id'],pre,hits)
            d['o'][hits[0]]=new
    else:
        assert len(o)==5,d['id']; d['o']=list(o)
for f in sorted(glob.glob('nq/fix_*.py')):
    ns={}
    exec(open(f).read(),ns)
    for k,o in ns['FIX'].items():
        apply(byid[k],o); used+=1
# taxonomy
bad=0
for d in arr:
    r=map_q(d['p'],d['s'],d['t'])
    st=d['st'].lower()
    if r is None:
        print('UNMAPPED',d['p'],d['s'],d['t']); bad+=1; continue
    ns,nt=r
    if d['p']==2 and ns=='Rheumatology':
        if 'paget disease' in st: nt='Osteoporosis, osteomalacia & Paget disease'
        elif 'polymyalgia' in st or 'temporal headache' in st: nt='Vasculitis'
        elif 'septic arthritis' in st or 'hot swollen knee' in st: nt='Osteoarthritis & joint disease'
    d['s'],d['t']=ns,nt
import os
if os.environ.get('DUMP'): json.dump(arr,open('/tmp/pre.json','w'),ensure_ascii=False)
# shuffle: balanced key positions per paper
for p in (1,2):
    qs=[d for d in arr if d['p']==p]
    rng=random.Random(1000+p)
    pos=[i%5 for i in range(len(qs))]; rng.shuffle(pos)
    for d,tp in zip(qs,pos):
        r2=random.Random(d['id'])
        idx=[i for i in range(5) if i!=d['k']]; r2.shuffle(idx)
        order=idx[:tp]+[d['k']]+idx[tp:]
        d['o']=[d['o'][i] for i in order]; d['x']=[d['x'][i] for i in order]; d['k']=tp
        assert d['x'][d['k']]=='' and len(d['o'])==5
open('pq-data.js','w').write('window.PQ_DATA='+json.dumps(arr,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(arr),n,'fixed',used,'unmapped',bad)
