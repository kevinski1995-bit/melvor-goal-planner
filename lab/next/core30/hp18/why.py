#!/usr/bin/env python3
"""why.py <run.json> [from] [to]: the blocks of a sent plan with the goals they serve, what they need at the start and for which later block they are"""
import json,sys
d=json.load(open(sys.argv[1])); m=d.get('plan') or d; B=m.get('blocks') or []; a=int(sys.argv[2]) if len(sys.argv)>2 else 0; b=int(sys.argv[3]) if len(sys.argv)>3 else len(B)
print(list(d)[:12],list(m)[:30]); print('ends',json.dumps(m.get('ends'))[:400]); n=[0,0,0,0]
for i,x in enumerate(B):
    n[0]+=1; n[1]+='why' in x; n[2]+='aims' in x; n[3]+='hold' in x
    if a<=i<b:
        t=x.get('title') or x.get('name') or x.get('act') or json.dumps(x.get('gene') or '')[:60]
        print(i,str(t)[:60],'|',json.dumps(x.get('end') or x.get('until'))[:50],'| aims',x.get('aims'),'| hold',x.get('hold'),'| why',x.get('why'),x.get('whyby'))
print('blocks, with why, aims, hold',n)
