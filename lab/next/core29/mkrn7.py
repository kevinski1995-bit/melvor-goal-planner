#!/usr/bin/env python3
"""mkrn7.py <js> <plans> <list of scan_brew.py> <parts> <tag> <seeds, comma>: <tag>.json.gz (goals file for renew6.js) and <tag>.q: the stored plans that sold potions, searched again without them"""
import sys,json,gzip
J,P,L,N,tag,SE=sys.argv[1:7]; N=int(N); G=[(l.split()[0],float(l.split()[1])) for l in open(L) if len(l.split())==5]
A={g:{'base':(d:=json.load(open(f'{P}/{g}.json'))),'alts':[['old',d['genes']]]} for g,_ in G}
import glob,re,base64
B={}
for f in glob.glob('/tmp/lg23/check-lg23-2-*.txt'):
    for l in open(f,errors='replace'):
        x=re.search(r'PLAN rn6 (\S+)_(\d+) (\S+)',l)
        if x:
            d=json.loads(gzip.decompress(base64.b64decode(x[3])))
            if x[1] not in B or d['seconds']<B[x[1]]['seconds']: B[x[1]]=d
for g in A:
    if g in B: A[g]['alts'].append(['rn6',B[g]['genes']])
print(sum(g in B for g in A),'with a plan of rn6')
for g in A: A[g]['base']={k:v for k,v in A[g]['base'].items() if k not in('way','events')}
gzip.open(f'/tmp/m17/{tag}.json.gz','wt').write(json.dumps(A))
def secs(h): return 420 if h>1000 else 300 if h>300 else min(240,max(50,40+1.5*h))
S=[(secs(h),h,g,int(s)) for g,h in G for s in SE.split(',')]; T=[[0,[]] for _ in range(N)]
for s,h,g,z in sorted(S,reverse=True):
    p=min(T,key=lambda t:t[0]); p[0]+=1.3*s+10; p[1].append(f'cd /tmp/m17; node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 renew6.js /tmp/m17/{J}/ /tmp/m17/{tag}.json.gz {g} {int(s)} {tag} {z} 2>&1')
m=max(len(t[1]) for t in T); out=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in T]
while out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(S),'runs',len(out),'lines, longest',round(max(t[0] for t in T)/60,1),'min')
