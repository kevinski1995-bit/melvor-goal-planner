#!/usr/bin/env python3
"""mklg27.py: the last comparison for 0.5.29: kko's real goals (r, k, h) with new seeds, old core js60w next to js61h; the goals with potions (z) and random games with js61h"""
import re
L=open('/tmp/m17/lg26.q').read().split('\n'); out=[]
def sub(l,d,j): return l.replace('dist_210/',d+'/').replace('js61e/',j+'/')
one={}
for l in L:
    m=re.search(r'sed "s/\^/(own[rkh]) s(\d+) ',l)
    if m and m[1] not in one: one[m[1]]=(l,m[2])
for s in range(101,113):
    for n,(l,s0) in one.items():
        l=re.sub(r'(2000 \d+ 15 0) '+s0+' ',r'\g<1> '+str(s)+' ',l).replace(f'{n} s{s0} ',f'{n} s{s} ')
        out.append((100,sub(l,'dist_212','js61h'))); out.append((100,sub(l,'dist_193','js60w').replace(f'{n} s{s} ',f'ups{n[3:]} s{s} ')))
for l in L:
    if 'ownz' in l: out.append((62,sub(l,'dist_212','js61h')))
    if 'roam' in l: out.append((190,re.sub(r' 4 2 47 ',' 4 2 53 ',sub(l,'dist_212','js61h'))))
N=112; Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s+4; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open('/tmp/m17/lg27.q','w').write('\n'.join(o)+'\n'); print(len(out),'runs',len(o),'lines, longest',round(max(t[0] for t in Q)/60,1),'min')
