#!/usr/bin/env python3
"""mklg39.py <parts of the old list> <first part not run yet> <parts> <out.q>: what was not run yet of js74p (tem) and js74l (gem) in lg38d.q, and js77a (label crb) for everything that js75c (bid) had there"""
import sys,re
N0,F0,N=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); L=[l for l in open('/tmp/lab/lg38d.q').read().split('\n')]; out=[]
def secs(l):
    m=re.search(r' 0/1 2000 (\d+) 15',l); return 112 if 'gild9' in l else int(m.group(1))+(20 if int(m.group(1))>100 else 12)
for i,l in enumerate(L):
    if not l.strip() or l.strip()=='true': continue
    if i%N0>=F0 and ('js74p' in l or 'js74l' in l): out.append((secs(l),l))
    if 'js75c' in l: out.append((secs(l),l.replace('dist_283','DIST').replace('js75c','JS').replace(' bid ',' crb ').replace('GILD bid','GILD crb').replace('s/^/bid','s/^/crb')))
D,J=sys.argv[5],sys.argv[6]; out=[(s,l.replace('DIST',D).replace('JS',J)) for s,l in out]
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open(sys.argv[4],'w').write('\n'.join(o)+'\n'); print(len(out),'runs',len(o),'lines, sum',round(sum(t[0] for t in Q)/12/60,1),'min on 12 cores, longest part',round(max(t[0] for t in Q)/60,1))
