#!/usr/bin/env python3
"""mkpol.py <firsts> <out folder>: every stored mixture of the table as a plan file {state, goals, plan}: from the file it was made of (polhit.json), or from its list of goals on the running state"""
import json,sys,os
F=json.load(open(sys.argv[1]))['mixes']; O=sys.argv[2]; os.makedirs(O,exist_ok=True); hit=json.load(open('/tmp/hp29/polhit.json')); hit['46']=['/tmp/m17/mxg28/g28slay.json']
X=json.load(open('/tmp/m17/dist_747/tables.json'))['xpt']; fk=json.load(open('/tmp/m17/ev/farmkko.json'))[0]; st=json.load(open(fk[0])); st=st.get('state',st)
def lev(x):
    l=1
    while l<99 and X[l-1]<x-0.5: l+=1
    return l
n={}
for i,e in enumerate(F):
    g=json.loads(e['genes']) if isinstance(e['genes'],str) else e['genes']
    if str(i) in hit:
        d=json.load(open(hit[str(i)][0])); d={'state':d['state'],'goals':d['goals'],'plan':{**d['plan']}}; d['plan'].pop('blocks',None); how='file'
        if len(g)==len(d['plan']['genes']): d['plan']['genes']=g
    else:
        sk=[q for q in e['for'] if q[0].startswith('skill:')]; G=[x for x in fk[1]]; assert len(e['for'])-len(sk)>=26, (i,len(e['for']),len(sk))
        have={x.get('skill') for x in G if x['t']=='level'}
        for q in sk:
            if q[0][6:] not in have: G=G+[{'t':'level','skill':q[0][6:],'level':lev(q[1])}]
        d={'state':st,'goals':G,'plan':{'genes':g,'seconds':e['secs'],'loot':None}}; how='made'; print(i,how,len(G),[x for x in G if x['t']=='level'])
    n[how]=n.get(how,0)+1; json.dump(d,open(f'{O}/{i}.json','w'))
print(n)
