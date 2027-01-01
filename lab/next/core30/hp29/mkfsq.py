"""mkfsq.py <out .q> <dist> <js> <secs> <seed> <count or all> [stored hours from, to]: lines for far.js: stored single plans of a NEW character (ev/frs.json) searched on by the worker, plans come back as <goal>_fs<seed>"""
import json,sys,random
out,dist,js,secs,seed,cnt=sys.argv[1:7]; lo=float(sys.argv[7]) if len(sys.argv)>7 else 0; hi=float(sys.argv[8]) if len(sys.argv)>8 else 1e9
N=json.load(open('/tmp/m17/ev/frs.names.json')); I=[i for i,x in enumerate(N) if lo<=x[1]<hi]; R=random.Random(7)
if cnt!='all': I=R.sample(I,int(cnt))
else: R.shuffle(I)
L=[]
for i in I:
    f='/tmp/bx_frs_%d_%s.json'%(i,seed); L.append(f'cd /tmp/m17; echo CMP58 frs {i} {seed} fs; SAVE1={f} STAGES=1 CASES=/tmp/m17/ev/frs.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/{dist}/ /tmp/m17/{js}/ 0/1 2000 {secs} 1 0 {seed} 2>&1 | grep "^CMP58\\|STAGES\\|^games\\|^BAD" | cut -c1-1200; node pl2.js {f} {N[i][0]}_fs{seed}')
open(out,'w').write('\n'.join(L)+'\n'); print(len(L), 'mean stored h', round(sum(N[i][1] for i in I)/len(I),1))
