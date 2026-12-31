#!/usr/bin/env python3
"""mkcmp68.py: CMP68: 12 lists with 10M GP among the goals (few2, s99), dist_455 (js85c: p84l the money of a goal comes last, p84m; pmc185) and dist_456 (js85c, pmc186: the GP stay among the goals of the rest) against dist_449 (js84x, pmc183); HOP68: three steps played on with dist_455 from many lists (looks for errors: p84m)"""
L=[]
for s in (93,94,95):
    for f,l in (('few2',(5,11,17,23,29,35)),('s99',(3,4,5,10,14,15))):
        for i in l:
            for t,j in (('449','84x'),('455','85c'),('456','85c')): L.append(f"cd /tmp/m17; echo CMP68 {f} {i} {s} {t}; STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{t}/ /tmp/m17/js{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep \"^CMP68\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200")
H=[(f,i,s) for f,r,s in (('few2',range(36),81),('s99',range(16),82),('hard7',range(7),83),('few',range(18),84),('near2',range(18),85),('farmkko',range(4),86),('pairs',range(0,18,2),87),('kk1',range(0,18,3),88)) for i in r]
for f,i,s in H: L.append(f"cd /tmp/m17; echo HOP68 {f} {i} {s} 455; CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_455/ /tmp/m17/js85c/ 0/1 2000 30 12 4 {s} 2>&1 | grep -v \"^LONE\\|FIND\\|KEPT\\|NOTE\" | cut -c1-9000")
open('/tmp/m17/cmp68.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
