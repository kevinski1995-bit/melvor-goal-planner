#!/usr/bin/env python3
"""mkrn14.py <js> <plans> <tag> <plans that were just searched, pattern of check files> [seeds] [parts]: every other stored plan is searched again for longer (gild9.js), from two seeds, long plans first"""
import sys,glob,re,json
J,P,tag,pd=sys.argv[1:5]; SE=(sys.argv[5] if len(sys.argv)>5 else '71,72').split(','); N=int(sys.argv[6]) if len(sys.argv)>6 else 112; done=set()
for f in glob.glob(pd):
    for l in open(f,errors='replace'):
        m=re.match(r'PLAN \S+ (\S+)_\d+ ',l)
        if m: done.add(m[1])
G={}
for f in glob.glob(f'/tmp/m17/{P}/*.json'):
    g=f.split('/')[-1][:-5]
    if g in done: continue
    G[g]=json.load(open(f))['seconds']/3600
S=[(min(240,40+0.6*h),g) for g,h in G.items() if h>0.2 and h<3000]; Q=[[0,[]] for _ in range(N)]
FIRST=set(open('/tmp/m17/hides.txt').read().split()); print(len(FIRST),'first')
for f0,s,g,z in sorted(((g in FIRST,s,g,z) for s,g in S for z in SE),reverse=True):
    p=min(Q,key=lambda t:t[0]); p[0]+=1.3*s+8; p[1].append(f'cd /tmp/m17; ONLY={g} node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 gild9.js /tmp/m17/{J}/ /tmp/m17/{P} 0/1 {int(s)} {tag} {z} 2>&1')
m=max(len(t[1]) for t in Q); out=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(done),'done before,',len(G),'goals',len(S)*len(SE),'runs',len(out),'lines, longest',round(max(t[0] for t in Q)/60,1),'min')
