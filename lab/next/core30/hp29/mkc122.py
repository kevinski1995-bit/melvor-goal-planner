# cmp122.q: the candidate (D) on the same lists and seeds as 84 (cmp116.q) and 85 (cmp117.q)
import re,sys
D=sys.argv[1]; q=[]; seen=set()
for f,a in (('cmp117.q','dist_681'),('cmp116.q','dist_67[89]')):
    for l in open('/tmp/m17/'+f):
        m=re.search(r'ordrun\.sh ('+a+r') (\S+) (\d+) (\d+) (\d+) (\S+)',l)
        if not m: continue
        d,case,i,secs,seed,tag=m.groups()
        if tag=='nf678': continue
        t=re.sub(r'6(81|78|79)$','685',tag); k=(case,i,secs,seed)
        if k in seen: continue
        seen.add(k); q.append(f"cd /tmp/m17; EVD=dist_663 EVJ=js90t bash ordrun.sh {D} {case} {i} {secs} {seed} {t}")
open('/tmp/m17/cmp122.q','w').write('\n'.join(q)+'\n'); from collections import Counter
print(len(q),Counter(l.split()[-1]+' '+l.split()[-3]+'s '+l.split()[-2] for l in q))
# and all pairs (list 84: dist_678) in the form of logic.js
import os
J=sys.argv[2] if len(sys.argv)>2 else 'js90z'; out=sys.argv[3] if len(sys.argv)>3 else '/tmp/m17/cmp122.q'
P=[l.rstrip('\n') for l in open('/tmp/m17/cmp116.q') if 'CMP58 pair99' in l]
js=re.search(r'logic\.js /tmp/m17/dist_678/ /tmp/m17/(js\w+)/',P[0]).group(1)
P=[l.replace('/dist_678/','/%s/'%D).replace('/tmp/m17/%s/'%js,'/tmp/m17/%s/'%J).replace('/tmp/pr8_','/tmp/pr22_') for l in P]
open(out,'w').write('\n'.join(q+P)+'\n'); print(len(q)+len(P),js,P[0][:330])
