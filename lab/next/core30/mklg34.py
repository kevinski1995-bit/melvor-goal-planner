#!/usr/bin/env python3
"""mklg34.py <parts> <out.q> <dist> <js>: p70a + p70b + p70c (tablets have their next turn as soon as they gained more than the rest since; bonuses as soon as their level is there): h l 12 seeds, r 6, w0 9, k f 4, others 2 or 3, label qik. From mklg32: last check before the release (label rel): the lines of lg31 for the new core (ups) with the same seeds, fewer of them: h k r f 4 seeds, w0 b1 6, all others 2 (3 where there were 3). mklg33.py 36 lg33.q dist_245 js70c"""
import re,sys
N=int(sys.argv[1]); D,J=sys.argv[3:5]; L=[l for l in open('/tmp/m17/lg31.q').read().split('\n') if '/ups' in l]; out=[]
for l in L:
    m=re.search(r'0/1 2000 (\d+) .*"s/\^/ups(\w) s(\d+) ',l); f=re.search(r'ONLY=(\d+)',l); sec,let,sd,k=int(m[1]),m[2],int(m[3]),let_k if False else m[2]+f[1]
    if let=='l':      # 250 s: all twelve seeds, and the plan itself comes back (SAVE1, base64), to see what the slow ones have in common
        q=l.replace('dist_237/',D+'/').replace('js69f/',J+'/').replace('/upsl','/qikl'); q='SAVE1=/tmp/m17/ev/l_%d.json '%sd+q+f"; echo -n 'KEPT {sd} '; gzip -9c /tmp/m17/ev/l_{sd}.json | base64 -w0; echo"; out.append((sec+45,q)); continue
    n=12 if let=='h' else 6 if let=='r' else 4 if let in 'kf' else 9 if k=='w0' else 3 if k in ('b1','n14','u1','u4') else 2
    if sd-300>n: continue
    q=l.replace('dist_237/',D+'/').replace('js69f/',J+'/').replace('/ups'+let,'/qik'+let); assert D in q and J in q and '/qik'+let in q; out.append((sec+45,q))
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open(sys.argv[2],'w').write('\n'.join(o)+'\n'); print(len(out),'runs',len(o),'lines, sum',round(sum(t[0] for t in Q)/12/60,1),'min on 12 cores, longest part',round(max(t[0] for t in Q)/60,1))
