#!/usr/bin/env python3
"""mklg12.py <dist> <js>: the last test before 0.5.25: lg12.q, 72 processes, about 12 min. Typical goals (seed 21) with the release 0.5.22 (dist_90 js55k, tag old) and the new core; long goals from the player's rebuilt game and a new one (seeds 41, 42), 100 s; then random games with the new core"""
import sys,json
D,J=sys.argv[1:3]; S=[]; K=[('m','mcases',25),('t','cases',25),('s','sumcases',40),('v','vcases',60),('x','xcases',40),('p','pcases',40)]
def run(tag,cases,i,seed,d,j,secs): return f'mkdir -p ev/LPR; CHECK=4 SAVEALL=/tmp/m17/ev/LPR/{tag}{seed} CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 400 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-360 | sed "s/^/{tag} s{seed} | /"'
two=(('old','dist_90','js55k'),('new',D,J))
for k,f,secs in K:
    for i in range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
        for t,d,j in two: S.append([1.3*secs+45,run(t+k,f,i,21,d,j,secs)])
n=len(json.load(open('/tmp/m17/ev/bcases.json')))
for seed in (41,42):
    for i in range(n):
        for t,d,j in two: S.append([1.3*100+60,run(t+'b','bcases',i,seed,d,j,100)])
R=[[420,f'node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 roam_h.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 4 40 20 2 {n} 2>&1 | cut -c1-420 | sed "s/^/roam{n} | /"'] for n in range(1070,1070)]
T=[[0,[]] for _ in range(72)]
for part in (S,R):
    for t,l in sorted(part,key=lambda z:-z[0]):
        p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open('/tmp/m17/lg12.q','w').write('\n'.join(out)+'\n'); print(len(S),'+',len(R),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min, shortest',round(min(p[0] for p in T)/60),'min of CPU')
