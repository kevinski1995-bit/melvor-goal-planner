#!/usr/bin/env python3
"""mklg39c.py <list> <old parts> <first part not run> <new parts> <out>: the lines of the parts not run yet, dealt out anew"""
import sys,re
src,N0,F0,N,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; L=open(src).read().split('\n'); out=[]
def secs(l):
    m=re.search(r' 0/1 2000 (\d+) 15',l); return 112 if 'gild9' in l else int(m.group(1))+(20 if int(m.group(1))>100 else 12)
for i,l in enumerate(L):
    if l.strip() and l.strip()!='true' and i%N0>=F0: out.append((secs(l),l))
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s; p[1].append(l)
m=max(len(t[1]) for t in Q); R=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while R[-1]=='true': R.pop()
open(o,'w').write('\n'.join(R)+'\n'); print(len(out),'runs',len(R),'lines, longest part',round(max(t[0] for t in Q)/60,1),'min, sum/72',round(sum(t[0] for t in Q)/72/60,1))
