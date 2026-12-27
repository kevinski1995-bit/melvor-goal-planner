#!/usr/bin/env python3
"""mklg13.py <old dist> <old js> <new dist> <new js>: lg13.q, 72 processes: levels for better weapons first (p57x, armour). Long goals from the player's rebuilt game and a new one (4 seeds, 100 s), typical goals with fights (2 seeds, 40 s), old and new; then the 24 kinds of seeds with the new core for 300 s and 60 s (3 seeds, whole lines)"""
import sys,json
D0,J0,D,J=sys.argv[1:5]; S=[]; R=[]
def run(tag,cases,i,seed,d,j,secs,cut=360): return f'CHECK=4 CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 2000 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-{cut} | sed "s/^/{tag} s{seed} | /"'
two=(('old',D0,J0),('new',D,J)); name=lambda f,i: json.dumps(json.load(open(f'/tmp/m17/ev/{f}.json'))[i])
for seed in (51,52,53,54):
    for i in range(7):
        for t,d,j in two: S.append([1.3*100+60,run(t+'b','bcases',i,seed,d,j,100)])
import re
for k,f in (('t','cases'),('m','mcases'),('s','sumcases'),('x','xcases')):
    for i in range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
        if not re.search(r'Attack|Strength|Defence|Ranged|Magic"|Slayer|Hitpoints|Prayer|dungeon|kills|"all"',name(f,i)): continue
        for seed in (51,52):
            for t,d,j in two: S.append([1.3*40+45,run(t+k,f,i,seed,d,j,40)])
for seed in (61,62,63):
    for i in range(4): R.append([1.2*300+60,run('longv','vcases',i,seed,D,J,300,1500)]); R.append([1.2*60+50,run('newv','vcases',i,seed,D,J,60,1500)])
T=[[0,[]] for _ in range(72)]
for part in (S,R):
    for t,l in sorted(part,key=lambda z:-z[0]):
        p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open('/tmp/m17/lg13.q','w').write('\n'.join(out)+'\n'); print(len(S),'+',len(R),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min, shortest',round(min(p[0] for p in T)/60),'min of CPU')
