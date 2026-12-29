#!/usr/bin/env python3
"""mklg28.py: tablets in long plans (p60o, four variants js62a..d) next to the core of 0.5.29 (js61h, dist_213), at the cases that have Summoning in their goals; new seeds"""
import re,json
L=open('/tmp/m17/lg26.q').read().split('\n'); one={}
for l in L:
    m=re.search(r'CASES=(\S+) ONLY=(\d+) .* 0/1 2000 (\d+) (\d+) (\d+) (\d+) .*"s/\^/(own)([a-z]) s(\d+) ',l)
    if m: one.setdefault((m[1],int(m[2])),(l,int(m[3]),m[6],m[8]))
V=[('own','dist_213','js61h'),('bax','dist_214','js62a'),('bay','dist_215','js62b'),('baz','dist_216','js62c'),('tab','dist_217','js62d')]; out=[]; n=0
for (f,k),(l,sec,s0,let) in one.items():
    g=json.load(open(f))[k][1]; s=json.dumps(g)
    if not ('Summoning' in s and '"Summoning' in s.replace('melvorD:','') or any(z.get('t')=='all' for z in g)): continue
    n+=1
    for sd in (range(201,209) if let in 'rhkf' else range(201,204)):
        for lab,d,j in V:
            q=l.replace('dist_210/',d+'/').replace('js61e/',j+'/'); q=re.sub(r'(0/1 2000 \d+ \d+ \d+) '+s0+' ',r'\g<1> '+str(sd)+' ',q); q=re.sub(r'"s/\^/own'+let+r' s\d+ ',f'"s/^/{lab}{let} s{sd} ',q); assert f'{lab}{let} s{sd} ' in q and d in q and j in q
            out.append((sec+45,q))
N=112; Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s*2.1; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open('/tmp/m17/lg28.q','w').write('\n'.join(o)+'\n'); print(n,'cases',len(out),'runs',len(o),'lines, longest',round(max(t[0] for t in Q)/60,1),'min')
