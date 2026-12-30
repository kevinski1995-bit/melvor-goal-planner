#!/usr/bin/env python3
"""mktk1.py <out.q> <seeds> <secs> <label:dist:jobs> ..: the 28 goals with the open Township Tasks in the real worker of the mod (k30/run3.js, kko.json), one line for every variant and seed. jobs: all | none"""
import sys
o=[]; out,n,secs=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
for s in range(5,5+n):
    for v in sys.argv[4:]:
        l,d,j=v.split(':')
        o.append(f'cd /tmp/m17/k30; JOBS={"none" if j=="none" else "jobs_all.json"} DIR=/tmp/m17/{d} SEED={s} node -r /tmp/m17/cpuclock.js --max-old-space-size=3500 run3.js kko.json {secs} /tmp/m17/k30/o_{l}_{s}.json 2>&1 | grep "better\\|done\\|FAIL\\|rror\\|REACH" | cut -c1-260 | tail -40 | sed "s/^/{l} s{s} | /"')
open(out,'w').write('\n'.join(o)+'\n'); print(len(o),'lines')
