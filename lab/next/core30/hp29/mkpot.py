#!/usr/bin/env python3
"""mkpot.py: every goal whose stored single plan was made while herbs cost nothing (potions, their masteries, the Herblore pool, Bear tablets), alone on the rebuilt running state with known plots -> ev/pot1.json, names ev/pot1.names.json"""
import json,os
T=json.load(open('/tmp/m17/dist_747/tables.json')); PL='/tmp/m17/pl80'; tail=lambda s:s.split(':',1)[1]
items={}; [items.setdefault(tail(x),x) for x in T['items'] if ':' in x and x.startswith('melvor')]; mids={}; [mids.setdefault(tail(x),(i,x)) for i,x in enumerate(T['mids'])]
J=[];N=[]
for f in sorted(os.listdir(PL)):
    m=f[:-5]; k=m.split('_')[0]; g=None
    if not ('Potion' in m or m.startswith('pool_Herblore') or 'Alchemists_Bag' in m or m in ('item_Summoning_Familiar_Bear','mast_Bear50','mast_Bear99')): continue
    if k=='item': g={'t':'item','item':items[m[5:]],'qty':1} if m[5:] in items else None
    elif k=='mast': b=m[5:]; i,x=mids[b[:-2]]; g={'t':'mastery','skill':T['skills'][T['mskill'][i]],'action':x,'level':int(b[-2:])}
    elif k=='pool': _,s,p=m.split('_'); i=next(j for j,x in enumerate(T['skills']) if tail(x)==s); g={'t':'pool','skill':T['skills'][i],'xp':round(T['nm'][i]*500000*int(p)/100)}
    if not g: print('left out',m); continue
    d=json.load(open(f'{PL}/{f}')); J.append(['ev/real29b_fk.json',[g]]); N.append([m,round(d['seconds']/3600,1)])
json.dump(J,open('/tmp/m17/ev/pot1.json','w')); json.dump(N,open('/tmp/m17/ev/pot1.names.json','w')); print(len(J)); print(N[:3],N[-3:]); print(json.dumps(J[0]))
L=[]
for s,d,j,t in ((951,'747','js91u',600),(952,'741','js91o',600)):
    L.append([])
    for i,(m,h) in enumerate(N):
        q=f'/tmp/bx_pot1_{i}_{s}.json'
        L[-1].append(f'cd /tmp/m17; echo CMP58 pot1 {i} {s} {d}; SAVE1={q} STAGES=1 CASES=/tmp/m17/ev/pot1.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 {t} 1 0 {s} 2>&1 | grep "^CMP58\\|STAGES\\|^games\\|^BAD" | cut -c1-1200; node pl2.js {q} {m}_{s}')
open('/tmp/m17/cmp142.q','w').write('\n'.join(L[0])+'\n'); open('/tmp/m17/cmp142b.q','w').write('\n'.join(L[1])+'\n'); print(len(L[0]),len(L[1])); print(L[0][0][:420])
