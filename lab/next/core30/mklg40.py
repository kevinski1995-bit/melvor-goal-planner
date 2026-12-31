#!/usr/bin/env python3
"""mklg40.py <first line of cases> ...: comparison of the start of kko's own cases (100 s), 16 seeds each: how often does a run get stuck"""
import sys
V={'tem':('dist_280','js74p'),'crb':('dist_285','js77a'),'non':('dist_286','js77b')}
labs=sys.argv[2].split(','); seeds=range(int(sys.argv[3]),int(sys.argv[4])); C={'r':'r29cases','f':'f29cases','k':'k29cases','h':'r30cases'}
for a in sys.argv[5:]:
    n,d,j=a.split('='); V[n]=(d,j)
L=[]
for s in seeds:
    for c in 'rfkh':
        for v in labs:
            d,j=V[v]; L.append(f'''CHECK=4 STAGES=1 SLOG=1 GLOG=1 CASES=/tmp/m17/ev/{C[c]}.json ONLY=0 node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 2000 100 15 0 {s} 2>&1 | grep -v "^LONE\\|FIND\\|KEPT" | grep "NOTE.*tabs\\|NOTE.*anneal\\|NOTE.*bide\\|NOTE.*vend\\|STAGES\\|BAD\\|rror\\|^g[0-9]\\| g[0-9]" | cut -c1-600 | sed "s/^/{v}{c} s{s} | /"''')
open(sys.argv[1],'w').write('\n'.join(L)+'\n'); print(len(L),'runs')
