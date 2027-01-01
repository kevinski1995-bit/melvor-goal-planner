#!/usr/bin/env python3
"""mkfrs.py <dist> <out prefix in ev/>: every stored single plan of 3 to 500 h (items, masteries, dungeons, pools; without those that need herbs) as a list of one goal for a NEW character without plots: ev/<out>.json, ev/<out>.names.json [[name, stored hours], ..]"""
import sys,json,random,os
dist,out=sys.argv[1],sys.argv[2]; T=json.load(open(f'/tmp/m17/{dist}/tables.json')); PL='/tmp/m17/pl80'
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
H=('Potion','Herblore','Alchemists_Bag'); pool=[x for x in pool if not any(w in x[1] for w in H)]
json.dump([['ev/new0.json',[x[2]]] for x in pool],open(f'/tmp/m17/ev/{out}.json','w')); json.dump([[x[1],round(x[3],2)] for x in pool],open(f'/tmp/m17/ev/{out}.names.json','w'))
by={}; [by.setdefault(x[0],[]).append(x[3]) for x in pool]; print(len(pool),{k:(len(v),round(sum(v)/len(v),1)) for k,v in by.items()})
