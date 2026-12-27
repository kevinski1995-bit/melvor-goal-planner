#!/bin/bash
# cmpsk.sh <SAVE1 a> <SAVE1 b> [dist] [js]: hours by skill and purpose of two plans side by side (each as it plays from its own state)
cd /tmp/m17; D=${3:-dist_143}; J=${4:-js57p}; for n in 1 2; do f=${!n}; b=$(basename $f .json); node sv1.js $f ev/cs_$n.json $b; done
for n in 1 2; do (JSON_=/tmp/m17/ev/cs_$n.out XP=/tmp/m17/x_bysk2.js FIXES=3000 node -r /tmp/m17/cpuclock.js --max-old-space-size=2500 xp2.js /tmp/m17/$D/ /tmp/m17/$J/ /tmp/m17/ev/cs_$n.json 2>&1 | tail -1 | cut -c1-200) & done; wait
python3 - <<'P'
import json
a,b=[json.load(open('/tmp/m17/ev/cs_%d.out'%n)) for n in (1,2)]
print('T',round(a['T'],1),round(b['T'],1))
for s in sorted(set(a['o'])|set(b['o']),key=lambda s:-(a['o'].get(s,{}).get('all',0)-b['o'].get(s,{}).get('all',0))):
    x,y=a['o'].get(s,{}),b['o'].get(s,{}); ks=sorted(set(x)|set(y)-{'all'}); print('%-13s %7.1f %7.1f %+6.1f | '%(s,x.get('all',0),y.get('all',0),x.get('all',0)-y.get('all',0))+'  '.join('%s %.0f>%.0f'%(k,y.get(k,0),x.get(k,0)) for k in ks if k!='all' and abs(x.get(k,0)-y.get(k,0))>0.5))
d=sorted(((a['act'].get(k,0)-b['act'].get(k,0),k) for k in set(a['act'])|set(b['act'])),key=lambda z:-abs(z[0]))
for v,k in d[:40]: print('   %+6.1f %-60s %.1f > %.1f'%(v,k,b['act'].get(k,0),a['act'].get(k,0)))
P
