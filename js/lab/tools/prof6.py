#!/usr/bin/env python3
"""prof2.py <file.cpuprofile> [top]: self time and total time (each function counted once per stack) of a node --cpu-prof file"""
import json,sys
from collections import defaultdict
d=json.load(open(sys.argv[1])); top=int(sys.argv[2]) if len(sys.argv)>2 else 25; N={n['id']:n for n in d['nodes']}; par={}
for n in d['nodes']:
    for c in n.get('children',[]): par[c]=n['id']
t=defaultdict(float)
for s,dt in zip(d['samples'],d['timeDeltas']): t[s]+=dt/1e6
name=lambda i:(N[i]['callFrame']['functionName'] or '(anon)')+':'+str(N[i]['callFrame']['lineNumber']+1)
own=defaultdict(float); al=defaultdict(float)
for i,x in t.items():
    own[name(i)]+=x; seen=set(); j=i
    while j is not None:
        m=name(j)
        if m not in seen: seen.add(m); al[m]+=x
        j=par.get(j)
S=sum(t.values()); print('total %.1f s'%S); print('SELF'); [print('  %6.2f %s'%(v,k)) for k,v in sorted(own.items(),key=lambda z:-z[1])[:top]]; print('ALL'); [print('  %6.2f %s'%(v,k)) for k,v in sorted(al.items(),key=lambda z:-z[1])[:top*2]]
