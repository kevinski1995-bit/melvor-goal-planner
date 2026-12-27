#!/usr/bin/env python3
"""mklg5.py <js> <plans> <in folder>: lg5.q: plans of the collection that got longer with the new rules (ev/px_i_*.txt) searched again (renew.js), and the best long plans going on with the final core; shared out over 72 processes"""
import re,glob,sys,json,os
J,P,I=sys.argv[1:4]; R=[]; H=3600
for f in glob.glob('/tmp/m17/ev/px_i_*.txt'):
    for l in open(f):
        m=re.match(r'(\S+) plays ([\d.]+) -> ([\d.]+)',l)
        if m and m[1]!='plays': R.append((m[1],float(m[2])/H,float(m[3])/H)); continue
        m=re.match(r'(\S+) ([\d.]+) does not play: (.*?)\s+-> (\S+)',l)
        if m: R.append((m[1],float(m[2]),float(m[4]) if m[4]!='fails' else 1.2*float(m[2])))
S=[]; n=[0,0,0]
def job(goals,secs,seed,d,anew=True,mem=2600): S.append([1.25*secs*len(goals)+15*len(goals)+20,f'cd /tmp/m17; {"" if anew else "NOANEW=1 "}node -r /tmp/m17/cpuclock.js --max-old-space-size={mem} renew.js /tmp/m17/{J}/ {d} {",".join(goals)} {secs} lg5 {seed} 2>&1'])
mid=[]; low=[]
for g,a,b in sorted(R,key=lambda z:-(z[2]/z[1]-1)):
    if re.match(r'all\d\d',g): continue
    r=b/a-1
    if r>0.03: job([g],220,1,P); job([g],220,2,P); n[0]+=1
    elif r>0.005: mid.append(g); n[1]+=1
    elif r>0.0015 or b-a>0.15: low.append(g); n[2]+=1
for k in range(0,len(mid),2): job(mid[k:k+2],130,1,P)
for k in range(0,len(low),4): job(low[k:k+4],60,1,P)
L={'all99m':(1150,2),'all99m_over':(1150,2),'all99':(1100,2),'all90':(1100,2),'all80':(1000,2),'all70':(900,2),'all60':(800,2),'all50':(700,2),'all40':(600,2),'all30':(500,2),'all20':(300,1)}
for g,(s,k) in L.items():
    for z in range(k): job([g+(f'~{z+1}' if z else '')],s,61+z,I,False,3200)
for g in ('all20','all30'): job([g],300,64,P,False)
T=[[0,[]] for _ in range(72)]
for t,l in sorted(S,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[p[1][r] if r<len(p[1]) else 'true' for r in range(m) for p in T]
while out and out[-1]=='true': out.pop()
open('/tmp/m17/lg5.q','w').write('\n'.join(out)+'\n'); print('over 3 %:',n[0],', 0.5-3 %:',n[1],', small:',n[2],'|',len(S),'jobs',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min, shortest',round(min(p[0] for p in T)/60),'min')
