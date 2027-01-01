"""mk144.py: cmp144.q: the candidate (749 = 166 + 167) against the same core without 166 (750) on the random lists, the dungeon goals alone, then the 68 lists of the mod with the search in the background"""
import json
N=json.load(open('/tmp/m17/ev/rnd1.names.json')); S={}
for a,b in N:
    for x,y in zip(a,b):
        if x.startswith('dung_'): S[y]=x
o=[]; E='cd /tmp/m17; EVD=dist_663 EVJ=js90t bash ordrun.sh %s %s %d 50 %d %s'
for s in (401,402):
    for i in range(90):
        for d in ('749','750'): o.append(E%('dist_'+d,'rnd1J',i,s,'rndJ'+d))
for s in (401,402):
    for i in sorted(S):
        for d in ('749','750'): o.append(E%('dist_'+d,'rnd1S',i,s,'rndS'+d))
k=len(o)
for i in range(68): o.append('cd /tmp/m17; bash onrun.sh dist_749 %d 900 711 ol749'%i)
open('/tmp/m17/cmp144.q','w').write('\n'.join(o)+'\n'); print(k,len(o))
