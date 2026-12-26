# hoursof.py <plan of trace2.js> [lines]: hours by activity and the long blocks at the end
import json,sys
from collections import defaultdict
d=json.load(open(sys.argv[1])); n=int(sys.argv[2]) if len(sys.argv)>2 else 40; h=defaultdict(float)
nm=lambda b: (b.get('act') or b.get('k') or '?').replace('melvorD:','').replace('melvorF:','')
for b in d['blocks']: h[nm(b)]+=(b.get('dt') or 0)/3600
print('%.2f h'%(d['seconds']/3600)); print(' | '.join('%.2f %s'%(v,k[-44:]) for k,v in sorted(h.items(),key=lambda z:-z[1])[:26])); t=0
for i,b in enumerate(d['blocks']):
    dt=(b.get('dt') or 0)/3600
    if dt>0.15 and n>0: print('%3d %6.2f %5.2f %s %s'%(i,t,dt,nm(b)[-44:],json.dumps(b.get('cond'))[:100])); n-=1
    t+=dt
