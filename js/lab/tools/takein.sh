#!/bin/bash
# takein.sh <js name> <my folder> <secs per 1000 h> <tag>: the plans of the cloud that are shorter than mine are mended in a folder of their own; what is still shorter than mine afterwards is taken over
cd /tmp/m17; N=/tmp/m17/tk_$4; rm -rf $N; mkdir $N; ANY=1 python3 longer.py $2 /home/user/gpn/runs/plans $N.txt > /dev/null
tr ',' '\n' < $N.txt | grep -v '^$' | while read g; do cp /home/user/gpn/runs/plans/$g.json $N/; done
nice -n 8 node --max-old-space-size=2400 mendall.js /tmp/m17/$1/ $N 0/1 $3 > $N.log 2>&1
python3 - $N $2 <<'P'
import json,sys,os
N,D=sys.argv[1:3]; n=0; rest=[]; lost={l.split()[0] for l in open(N+'.log') if ' LOST ' in l}      # what could not be mended keeps its old time, which is too short: never taken
for f in sorted(os.listdir(N)):
    if f[:-5] in lost: rest.append((f[:-5],'does not play')); continue
    a=json.load(open(N+'/'+f)); p=D+'/'+f; b=json.load(open(p)) if os.path.exists(p) else None
    if b is None or a['seconds']<b['seconds']-0.5:
        if b and b.get('model'): a['model']=b['model']      # it was played with this core just now
        json.dump(a,open(p,'w')); n+=1
    else: rest.append((f[:-5],round(a['seconds']/3600,3),round(b['seconds']/3600,3)))
print('taken',n,'mine better',len(rest),rest[:12])
P
echo done
