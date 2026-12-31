#!/usr/bin/env python3
"""mkcmp51.py <dist> <js>: what each piece of work after the first plan brings (stlog.py makes the dist with the log lines)"""
import sys
d,j=sys.argv[1:3]; L=[]
C=[('allfarm',o,41) for o in range(20)]+[('farmkko',o,41) for o in range(4)]+[('few',o,41) for o in range(18)]+[('few2',o,41) for o in range(36)]+[('hb',o,41) for o in range(14)]+[('dark3',o,41) for o in range(0,32,2)]
for c,o,s in C:
    L.append(f'cd /tmp/m17; echo CMP51 {c} {o} {s} {d}; STAGES=1 CASES=/tmp/m17/ev/{c}.json ONLY={o} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{d}/ /tmp/m17/{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep "^CMP51\\|STAGES\\|^ST \\|^GR \\|^games" | cut -c1-400')
open('/tmp/m17/cmp51.q','w').write('\n'.join(L)+'\n'); print(len(L))
