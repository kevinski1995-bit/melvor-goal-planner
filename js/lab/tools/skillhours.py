# skillhours.py <plan of trace2.js> ..: hours by skill / kind of block, side by side
import json,sys
from collections import defaultdict
R=[]
for f in sys.argv[1:]:
    d=json.load(open(f)); h=defaultdict(float)
    for b in d['blocks']:
        a=b.get('act') or b.get('k') or '?'; k=b.get('skill') or ''
        s=(b.get('sk') or b.get('for') or '')
        if a.startswith('combat:') or a.startswith('dungeon:') or a.startswith('tasks:'): n='fight '+a.split(':')[0]
        else: n=k or a.split(':')[0]
        h[n]+=(b.get('dt') or 0)/3600
    R.append(h)
for k in sorted(set(k for h in R for k in h),key=lambda k:-max(h[k] for h in R)): print('%-34s'%k[-34:],' '.join('%8.2f'%h[k] for h in R))
