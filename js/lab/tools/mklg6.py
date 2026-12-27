#!/usr/bin/env python3
"""mklg6.py <dist> <js> <in folder with long plans>: the last test before a release and the long plans once more, shared out over 72 processes: lg6.q. Typical goals with the released core (dist_90 js55k = 0.5.22) and the new one (two seeds), random games with the new one (sum up: lg4csum.py), long plans going on with the new core (renew.js, getlg.py lg6)"""
import sys,json,os
D,J,I=sys.argv[1:4]; S=[]; K=[('m','mcases',25),('t','cases',25),('s','sumcases',40),('v','vcases',60),('x','xcases',40),('p','pcases',40)]
def run(tag,cases,i,seed,d,j,secs): return f'mkdir -p ev/LPR; CHECK=4 SAVEALL=/tmp/m17/ev/LPR/{tag}{seed} CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 400 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-360 | sed "s/^/{tag} s{seed} | /"'
for seed in (11,12):
    for k,f,secs in K:
        if k=='p' and seed==12: continue
        for i in range(len(json.load(open(f'/tmp/m17/ev/{f}.json')))):
            for t,d,j in (('old','dist_90','js55k'),('new',D,J)): S.append([1.3*secs+45,run(t+k,f,i,seed,d,j,secs)])
for n in range(960,974): S.append([420,f'node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 roam_h.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 4 40 20 2 {n} 2>&1 | cut -c1-420 | sed "s/^/roam{n} | /"'])
L={'all99m':1100,'all99m_over':1100,'all99':1000,'all90':1000,'all80':900,'all70':800,'all60':700,'all50':500,'all40':400,'all30':300}
for g,s in L.items():
    for z in range(2):
        f=g+(f'~{z+1}' if z else '')
        if not os.path.exists(f'/tmp/m17/{I}/{f}.json'): f=g
        S.append([1.25*s+60,f'cd /tmp/m17; NOANEW=1 node -r /tmp/m17/cpuclock.js --max-old-space-size=3200 renew.js /tmp/m17/{J}/ {I} {f} {s} lg6 {71+z} 2>&1'])
T=[[0,[]] for _ in range(72)]
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open('/tmp/m17/lg6.q','w').write('\n'.join(out)+'\n'); print(len(S),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min, shortest',round(min(p[0] for p in T)/60),'min')
