#!/usr/bin/env python3
"""mk143.py: night list: every stored mixture polished with the newest moves (161, 163 to 166), Agility with the combat skills anew, X 99 with Herblore 90 or 80, the 28 goals anew"""
import json,os
D='747'; J='js91u'; L=[]; P=0
for i in range(249):
    if i==6: continue
    n=len(json.load(open(f'/tmp/m17/mxq/{i}.json'))['plan']['genes']); s=150 if n<150 else 300 if n<=450 else 600; P+=s+40
    m=f'P.strive(p, {s})' if n<=450 else f'P.grind(p, {s})'; r=1.4 if n<300 else 1
    L.append(f'cd /tmp/m17; echo POL {i}; RES={r} MOVE="P.reforge(p, 15, new WeakMap()) ;; P.ascend(p, 8) ;; P.excess(p, 4) ;; P.vend(p, 10) ;; P.forgo(p, 10) ;; {m} ;; P.reforge(p, 10, new WeakMap()) ;; P.ascend(p, 5) ;; P.excess(p, 4)" SECS=5 SAVE=/tmp/pq_{i}.json PLAYX=/tmp/m17/playx256.js PLAYB=/tmp/m17/mxq/{i}.json timeout 1500 node -r ./cpuclock.js --max-old-space-size=2400 logic_pb.js /tmp/m17/dist_{D}/ /tmp/m17/{J}/ 0/1 2000 5 5 1 1 2>&1 | grep "^PLAN\\|^MOVE" | cut -c1-120; node pl2.js /tmp/pq_{i}.json q{i}')
k=len(L)
B=json.load(open('/tmp/m17/ev/one99.json')); Q=json.load(open('/tmp/m17/ev/pair99.json')); X=[]
for i,(st,g) in enumerate(B):
    s=g[0]['skill'].split(':')[1]
    if s in ('Herblore',): continue
    for l in (90,80): X.append((f'xh_{s}_{l}',[st,g+[{'t':'level','skill':'melvorD:Herblore','level':l}]]))
json.dump([x[1] for x in X],open('/tmp/m17/ev/xh.json','w'))
def add(case,i,seed,secs,name):
    global P; q=f'/tmp/bx_{case}_{i}_{seed}.json'; P+=secs
    L.append(f'cd /tmp/m17; echo CMP58 {case} {i} {seed} {D}; SAVE1={q} STAGES=1 CASES=/tmp/m17/ev/{case}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_{D}/ /tmp/m17/{J}/ 0/1 2000 {secs} 1 0 {seed} 2>&1 | grep "^CMP58\\|STAGES\\|^games\\|^BAD" | cut -c1-1200; node pl2.js {q} {name}_{seed}')
for i in [6]+list(range(12,19))+[216]:
    for s in (951,952): add('pair99',i,s,700,f'ag{i}')
for i,(n,_) in enumerate(X): add('xh',i,951,700,n)
for i in range(4):
    for s in (951,952,953,954): add('farmkko',i,s,900,f'kko{i}')
open('/tmp/m17/cmp143.q','w').write('\n'.join(L)+'\n'); print(k,len(L),P,'s',round(P/68/60,1),'min per core'); print(L[1][:700]); print(L[k][:200])
