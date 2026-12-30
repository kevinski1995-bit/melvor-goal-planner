#!/usr/bin/env python3
"""mklg36.py <parts> <out.q> <dist> <js> <label> <plans folder in the lab> <file with stored plans>: p73 (steps that only run for a time get an aim): the runs of lg35 (js72c, label tid) with the new core, and stored plans with many such steps: js72c against the new core, 100 s each, two seeds (gild9.js, lines GILD, tag old/new)"""
import re,sys
N=int(sys.argv[1]); D,J,LB,PL,F=sys.argv[3:8]; out=[]
for l in open('/tmp/m17/lg35.q').read().split('\n'):
    if '/tid' not in l: continue
    sec=int(re.search(r'0/1 2000 (\d+) ',l)[1]); q=l.replace('dist_253/',D+'/').replace('js72c/',J+'/').replace('/tid','/'+LB); assert D in q and J in q and '/'+LB in q; out.append((sec+45,q))
n0=len(out)
for g in open(F).read().split():
    for js,t in (('js72c','old'),(J,'new')):
        for s in (1,2): out.append((125,f"ONLY={g} node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 gild9.js /tmp/m17/{js}/ /tmp/m17/{PL} 0/1 100 {t} {s} 2>&1 | grep -E '^(GILD|PLAN)' | sed 's/^GILD/GILD {t}/'"))
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open(sys.argv[2],'w').write('\n'.join(o)+'\n'); print(n0,'+',len(out)-n0,'runs',len(o),'lines, sum',round(sum(t[0] for t in Q)/12/60,1),'min on 12 cores, longest part',round(max(t[0] for t in Q)/60,1))
