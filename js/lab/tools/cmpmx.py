#!/usr/bin/env python3
"""cmpmx.py <folder a> <folder b>: the same long runs with two cores, pair by pair (names <case>_<seed>)"""
import json,os,re,sys,collections
def rd(o):
    r={}
    for f in os.listdir(o):
        m=re.match(r'([a-z]\d+)_(\d+)$',f)
        if m: d=json.load(open(o+'/'+f)); r[(m[1],m[2])]=d.get('plan',d)['seconds']/3600
    return r
A,B=rd(sys.argv[1]),rd(sys.argv[2]); g=collections.defaultdict(list)
for k in A:
    if k in B: g[k[0]].append((A[k],B[k]))
tot=[0,0]; pc=[]
for c in sorted(g,key=lambda x:(x[0],int(x[1:]))):
    l=g[c]; a=sum(x for x,_ in l)/len(l); b=sum(y for _,y in l)/len(l); tot[0]+=a; tot[1]+=b; pc.append(100*(b/a-1)); print(c,len(l),'%.2f -> %.2f h (%+.2f %%) best %.2f -> %.2f'%(a,b,100*(b/a-1),min(x for x,_ in l),min(y for _,y in l)))
print('mean change %+.2f %%, pairs %d, shorter %d'%(sum(pc)/max(1,len(pc)),sum(len(l) for l in g.values()),sum(y<x-1e-6 for l in g.values() for x,y in l)))
