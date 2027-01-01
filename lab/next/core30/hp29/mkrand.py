#!/usr/bin/env python3
"""mkrand.py <dist> <number of lists> <seed> <out prefix in ev/>: random lists of 2-4 goals of every kind the mod offers (items, dungeons, masteries, pools, skills, GP), and every goal of them alone on the same state. Writes ev/<out>J.json (joint), ev/<out>S.json (single) and ev/<out>.names.json (joint -> which singles)"""
import sys,json,random,os
dist,n,seed,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; R=random.Random(seed); T=json.load(open(f'/tmp/m17/{dist}/tables.json')); PL='/tmp/m17/pl80'
tail=lambda s:s.split(':',1)[1]; items={}; [items.setdefault(tail(x),x) for x in T['items'] if ':' in x and x.startswith('melvor')]; mids={}; [mids.setdefault(tail(x),(i,x)) for i,x in enumerate(T['mids'])]
dg={tail(x['id'] if isinstance(x,dict) and 'id' in x else str(x[0] if isinstance(x,list) else x)) : (x['id'] if isinstance(x,dict) and 'id' in x else (x[0] if isinstance(x,list) else x)) for x in (T['dung'] if isinstance(T['dung'],list) else []) if True} if isinstance(T['dung'],list) else {tail(k):k for k in T['dung']}
pool=[]
for f in sorted(os.listdir(PL)):
    m=f[:-5]; d=json.load(open(f'{PL}/{f}')); h=d['seconds']/3600; k=m.split('_')[0]; g=None
    if not 3<=h<=500: continue
    if k=='item' and m[5:] in items: g={'t':'item','item':items[m[5:]],'qty':1}
    elif k=='mast':
        b=m[5:]; lv=int(b[-2:]); a=b[:-2]
        if a in mids: i,x=mids[a]; g={'t':'mastery','skill':T['skills'][T['mskill'][i]],'action':x,'level':lv}
    elif k=='dung':
        b=m[5:]; q=1
        if b.rsplit('_',1)[-1].isdigit(): b,q=b.rsplit('_',1)
        if b in dg: g={'t':'dungeon','dungeon':dg[b],'qty':int(q)}
    elif k=='pool':
        _,s,p=m.split('_'); i=next(j for j,x in enumerate(T['skills']) if tail(x)==s); g={'t':'pool','skill':T['skills'][i],'xp':round(T['nm'][i]*500000*int(p)/100)}
    if g: pool.append((k,m,g,h))
for s in T['skills']:
    if tail(s) in ('Farming','Township'): continue
    for l in (60,75,90): pool.append(('skill',tail(s)+str(l),{'t':'level','skill':s,'level':l},0))
for q in (5e6,2e7,6e7): pool.append(('gp','gp%d'%(q/1e6),{'t':'gp','qty':q},0))
by={}; [by.setdefault(x[0],[]).append(x) for x in pool]; print({k:len(v) for k,v in by.items()})
W=[('item',45),('mast',16),('dung',13),('pool',6),('skill',14),('gp',6)]; ST=['ev/real29b_fk.json','ev/st29_fk.json','ev/full29_fk.json']; J=[]; S=[]; ix={}; N=[]
while len(J)<n:
    l=[]; 
    for _ in range(R.choice([2,2,3,3,4])):
        k=R.choices([w[0] for w in W],[w[1] for w in W])[0]; x=R.choice(by[k])
        if all(x[1]!=y[1] and not(x[0]=='skill'==y[0] and x[2]['skill']==y[2]['skill']) and not(x[0]=='gp'==y[0]) for y in l): l.append(x)
    if len(l)<2: continue
    st=ST[len(J)%len(ST)]; r=[]
    for x in l:
        key=(st,x[1])
        if key not in ix: ix[key]=len(S); S.append([st,[x[2]]])
        r.append(ix[key])
    J.append([st,[x[2] for x in l]]); N.append([[x[1] for x in l],r])
json.dump(J,open(f'/tmp/m17/ev/{out}J.json','w')); json.dump(S,open(f'/tmp/m17/ev/{out}S.json','w')); json.dump(N,open(f'/tmp/m17/ev/{out}.names.json','w')); print(len(J),len(S)); [print(a,b) for a,b in N[:8]]
