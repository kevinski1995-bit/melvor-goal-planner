#!/usr/bin/env python3
"""mkmend.py <js> <plans> <out folder with the plans to mend> <tag> <look files, pattern> [seeds, comma] [parts]: the list for the cloud that mends the stored plans which do not play any more under the new rules (mend8.js), each from several seeds"""
import sys,glob,re,json,shutil,os
J,P,O,tag,pat=sys.argv[1:6]; SE=(sys.argv[6] if len(sys.argv)>6 else '41,42,43').split(','); N=int(sys.argv[7]) if len(sys.argv)>7 else 448
G={}
for f in glob.glob(pat):
    for l in open(f):
        m=re.match(r'MEND (\S+) \d+ ([\d.]+) ',l)
        if m: G[m[1]]=float(m[2])
shutil.rmtree(f'/tmp/m17/{O}',ignore_errors=True); os.makedirs(f'/tmp/m17/{O}')
for g in G: shutil.copy(f'/tmp/m17/{P}/{g}.json',f'/tmp/m17/{O}/')
S=[(min(110,50+0.6*h) if h<300 else min(300,110+0.1*(h-300)),g) for g,h in G.items()]; Q=[[0,[]] for _ in range(N)]
for s,g,z in sorted(((s,g,z) for s,g in S for z in SE),reverse=True):
    p=min(Q,key=lambda t:t[0]); p[0]+=1.3*s+10; p[1].append(f'cd /tmp/m17; node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 mend8.js /tmp/m17/{J}/ /tmp/m17/{O} 0/1 {int(s)} {tag} {z} {g} 2>&1')
m=max(len(t[1]) for t in Q); out=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(G),'goals',len(S)*len(SE),'runs',len(out),'lines, longest',round(max(t[0] for t in Q)/60,1),'min')
