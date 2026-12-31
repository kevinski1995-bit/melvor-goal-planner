#!/usr/bin/env python3
"""mklg41.py <out.q> <parts> <cases like r0,f0> <seed from> <seed to> label=dist=js ... [NOTES]: runs of kko's cases and their parts, shared out evenly over the parts"""
import sys
C={'r':('r29cases',100),'f':('f29cases',100),'k':('k29cases',100),'h':('r30cases',100),'l':('r30cases',250),'n':('k30cases',60),'s':('sumcases',60),'u':('k29sub',60),'w':('wcases',60)}
out,N,cases,a,b=sys.argv[1],int(sys.argv[2]),sys.argv[3].split(','),int(sys.argv[4]),int(sys.argv[5]); V=[x.split('=') for x in sys.argv[6:] if '=' in x]; R=[]
for s in range(a,b):
    for c in cases:
        f,secs=C[c[0]]
        for v,d,j in V: R.append((secs+12,f'''CHECK=4 STAGES=1 SLOG=1 GLOG=1 CASES=/tmp/m17/ev/{f}.json ONLY={c[1:]} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 2000 {secs} 15 0 {s} 2>&1 | grep -v "^LONE\\|FIND\\|KEPT" | grep "NOTE.*tabs\\|NOTE.*anneal\\|NOTE.*bide\\|NOTE.*vend\\|STAGES\\|BAD\\|rror\\|^g[0-9]\\| g[0-9]" | cut -c1-600 | sed "s/^/{v}{c[0]} s{s} | /"'''))
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(R,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open(out,'w').write('\n'.join(o)+'\n'); print(len(R),'runs',len(o),'lines, longest part',round(1.4*max(t[0] for t in Q)/60,1),'min')
