#!/usr/bin/env python3
"""ends.py <saved plan> [-b]: when each goal is reached, hours of work per block of aims[0] in order (groups)"""
import json,sys
d=json.load(open(sys.argv[1])); P=d['plan']; B=P['blocks']; G=d.get('goals')
nm=lambda a:('/'.join([str(a[0]),a[1].split(':')[1]]) if isinstance(a,list) else str(a))
print(round(P['seconds']/3600,2),'h',len(B),'blocks'); print('ends',' '.join(f"{nm(a)}:{t/3600:.1f}" for a,t in P.get('ends') or []))
g=[]
for i,b in enumerate(B):
    a=nm(b['aims'][0]) if b.get('aims') else '-'
    if g and g[-1][0]==a: g[-1][1]+=b['dt']; g[-1][2]+=1
    else: g.append([a,b['dt'],1,b['t']])
print(len(g),'groups:',' '.join(f"{a}({n}, {t/3600:.1f}h)" for a,t,n,_ in g))
