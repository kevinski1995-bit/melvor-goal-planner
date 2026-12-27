#!/usr/bin/env python3
"""mklg10.py <dist> <js>: fourth test before a release: lg10.q, 72 processes, about 10 min. Typical goals with the core of lg6 (dist_128 js56j, tag old) and the new one, three seeds each; random games with the new one; long plans going on with the new core (renew.js, getlg.py lg9)"""
import sys,json,os
D,J=sys.argv[1:3]; S=[]; K=[('m','mcases',25),('t','cases',25),('s','sumcases',40),('v','vcases',60),('x','xcases',40),('p','pcases',40)]
def run(tag,cases,i,seed,d,j,secs): return f'mkdir -p ev/LPR; CHECK=4 SAVEALL=/tmp/m17/ev/LPR/{tag}{seed} CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 400 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-360 | sed "s/^/{tag} s{seed} | /"'
for seed in (19,20):
    for k,f,secs in K:
        for i in range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
            for t,d,j in (('old','dist_128','js56j'),('new',D,J)): S.append([1.3*secs+45,run(t+k,f,i,seed,d,j,secs)])
for n in [998]+list(range(1001,1031)): S.append([420,f'node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 roam_h.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 4 40 20 2 {n} 2>&1 | cut -c1-420 | sed "s/^/roam{n} | /"'])
T=[[0,[]] for _ in range(72)]
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open('/tmp/m17/lg10.q','w').write('\n'.join(out)+'\n'); print(len(S),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min, shortest',round(min(p[0] for p in T)/60),'min')
