#!/usr/bin/env python3
"""mkrn11.py <js> <plans> <folder with those to search> <tag> <rn8 files, pattern> <gem files, pattern> [seeds] [parts]: stored plans that a short search (gild8.js, 25 s) made at least 1.5 % shorter, or that spend hours to find gems without Gem Gloves: they are searched again for longer, from several seeds"""
import sys,glob,re,json,shutil,os
J,P,O,tag,p8,pg=sys.argv[1:7]; SE=(sys.argv[7] if len(sys.argv)>7 else '61,62,63,64').split(','); N=int(sys.argv[8]) if len(sys.argv)>8 else 112; G={}
for f in glob.glob(p8):
    for l in open(f,errors='replace'):
        m=re.match(r'GILD (\S+) \d+ ([\d.]+) .*plays ([\d.]+)',l)
        if m and float(m[3])<0.985*float(m[2]): G[m[1]]=float(m[3])
for f in glob.glob(pg):
    for l in open(f):
        w=l.split()
        if w[0]=='GEM' and float(w[3])-float(w[4])>1: G[w[1]]=float(w[2])
shutil.rmtree(f'/tmp/m17/{O}',ignore_errors=True); os.makedirs(f'/tmp/m17/{O}')
for g in G: shutil.copy(f'{P}/{g}.json',f'/tmp/m17/{O}/')
S=[(min(300,60+0.6*h),g) for g,h in G.items()]; Q=[[0,[]] for _ in range(N)]
for s,g,z in sorted(((s,g,z) for s,g in S for z in SE),reverse=True):
    p=min(Q,key=lambda t:t[0]); p[0]+=1.3*s+10; p[1].append(f'cd /tmp/m17; ONLY={g} node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 gild8.js /tmp/m17/{J}/ /tmp/m17/{O} 0/1 {int(s)} {tag} {z} 2>&1')
m=max(len(t[1]) for t in Q); out=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(G),'goals',len(S)*len(SE),'runs',len(out),'lines, longest',round(max(t[0] for t in Q)/60,1),'min')
