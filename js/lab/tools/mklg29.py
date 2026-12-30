#!/usr/bin/env python3
"""mklg29.py: order of the long steps and tablets from all gems (js66a, dist_223) next to the core of 0.5.30 (js61t, dist_224), the 31 cases with Summoning; seeds from 301 on. mklg29.py <parts> <out.q>"""
import re,sys,json
N=int(sys.argv[1]); L=open('/tmp/m17/lg28.q').read().split('\n'); one={}
for l in L:
    m=re.search(r'CASES=(\S+) ONLY=(\d+) .* 0/1 2000 (\d+) (\d+) (\d+) (\d+) .*"s/\^/(own)(\w) s(\d+) ',l)
    if m: one.setdefault((m[1],int(m[2])),(l,int(m[3]),m[6],m[8]))
V=[('own','dist_224','js61t'),('tab','dist_223','js66a')]; out=[]
for (f,k),(l,sec,s0,let) in one.items():
    for sd in (range(301,313) if let in 'rhkf' else range(301,304)):
        for lab,d,j in V:
            q=l.replace('dist_213/',d+'/').replace('js61h/',j+'/'); q=re.sub(r'(0/1 2000 \d+ \d+ \d+) '+s0+' ',r'\g<1> '+str(sd)+' ',q); q=re.sub(r'"s/\^/own'+let+r' s\d+ ',f'"s/^/{lab}{let} s{sd} ',q); assert f'{lab}{let} s{sd} ' in q and d in q and j in q; out.append((sec+45,q))
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s*2.1; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open(sys.argv[2],'w').write('\n'.join(o)+'\n'); print(len(one),'cases',len(out),'runs',len(o),'lines, sum',round(sum(t[0] for t in Q)/12/60,1),'min on 12 cores')
