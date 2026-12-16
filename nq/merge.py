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
t=open('pq-data.js').read()
arr=json.loads(t[t.index('['):t.rindex(']')+1])
arr=[a for a in arr if not a['id'].startswith('PQN-')]
n={1:0,2:0}
for name,pp,kind,sysname in mods:
    m=importlib.import_module(name)
    for q in m.Q:
        if kind=='cgg':
            s,topic,l,mx,st,o,k,w,x,h,src=q
            p=1
        else:
            if kind=='auto':
                p=getattr(m,'P',2); s=None
                topic,l,mx,st,o,k,w,x,h,src=q[-10:]
                s=q[0] if len(q)==11 else getattr(m,'SYS',None)
            else:
                topic,l,mx,st,o,k,w,x,h,src=q; p=1
                s=sysname or gsys(topic)
        n[p]+=1
        d={'id':'PQN-P%d-%04d'%(p,n[p]),'p':p,'s':s,'t':topic,'l':l,'tr':0,'st':st,'o':o,'k':k,'w':w,'x':x,'h':h,'src':src}
        if mx:d['mx']=mx
        assert len(o)==5 and len(x)==5 and x[k]=='' and all(x[j] for j in range(5) if j!=k),(name,st[:50])
        arr.append(d)
open('pq-data.js','w').write('window.PQ_DATA='+json.dumps(arr,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(arr),n)
