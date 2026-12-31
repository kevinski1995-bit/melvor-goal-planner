#!/usr/bin/env python3
"""mklg37.py <parts> <out.q> <dist> <js> <label> [<dist> <js> <label> ..]: the runs of lg36 (js74a, label avo, without the stored plans) with another core and label"""
import re,sys
N=int(sys.argv[1]); C=[sys.argv[3+3*k:6+3*k] for k in range((len(sys.argv)-3)//3)]; out=[]
for l in open('/tmp/m17/lg36.q').read().split('\n'):
    if '/avo' not in l: continue
    sec=int(re.search(r'0/1 2000 (\d+) ',l)[1]); 
    for D,J,LB in C: q=l.replace('dist_262/',D+'/').replace('js74a/',J+'/').replace('/avo','/'+LB); assert D in q and J in q and '/'+LB in q; out.append((sec+45,q))
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open(sys.argv[2],'w').write('\n'.join(o)+'\n'); print(len(out),'runs',len(o),'lines, sum',round(sum(t[0] for t in Q)/12/60,1),'min on 12 cores, longest part',round(max(t[0] for t in Q)/60,1))
