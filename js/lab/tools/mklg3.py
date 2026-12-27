#!/usr/bin/env python3
"""lg3.q: the short tests with js56d/dist_115 (same seeds as lg1), then long plans going on from the best ones of lg2"""
S=[l for l in open('/tmp/m17/lg3s.q').read().split('\n') if l]; L=[]
def long(name,path,seed,harn,grind,mem=3000):
    n=f'{name}_{seed}'; L.append(f'cd /tmp/m17; mkdir -p ev/LB; FIXES=3000 SEED={seed} HARN={harn} GRIND={grind} OUT=/tmp/m17/ev/LB/{n}.json XP=/tmp/m17/x_better.js node -r /tmp/m17/cpuclock.js --max-old-space-size={mem} xp2.js /tmp/m17/dist_115/ /tmp/m17/js56d/ {path} 2>&1 | cut -c1-900 | sed "s/^/LONG {name} {seed} | /" | tail -n 60; echo PLAN lg3 {n} $(gzip -9 -c ev/LB/{n}.json | base64 -w0)')
for s in range(31,37): long('all99',"ev/lib/all99.json",s,100,2500)
for s in range(31,36): long('all99m',"ev/lib/all99m.json",s,100,2500); long('all99mo',"ev/lib/all99m_over.json",s,100,2500)
for n,s in (('all90c_21',41),('all90a_23',42),('all90c_22',43),('all90a_22',44)): long('all90',f'ev/LG2/{n}.json',s,150,2200)
for n,s in (('all80a_22',41),('all80a_23',42),('all80b_24',43),('all80b_21',44)): long('all80',f'ev/LG2/{n}.json',s,100,1800)
for n,s in (('L98_22',41),('L98_22',42),('L98_23',43)): long('L98',f'ev/LG2/{n}.json',s,100,1800)
for n,s in (('all70_22',41),('all70_24',42),('all70_21',43)): long('all70',f'ev/LG2/{n}.json',s,100,1500)
for b,l in (('kall70',(21,23)),('kcomb',(22,21)),('kmix',(23,22))):
    for i,s in enumerate(l): long(b,f'ev/LG2/{b}_{s}.json',41+i,100,1500)
for b,s in (('all60',21),('all50',23),('all40',23),('all30',22),('all20',23)): long(b,f'ev/LG2/{b}_{s}.json',41,60,1000)
open('/tmp/m17/lg3.q','w').write('\n'.join(S+L)+'\n'); print(len(S),len(L))
