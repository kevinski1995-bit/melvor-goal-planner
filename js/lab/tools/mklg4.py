#!/usr/bin/env python3
"""mklg4.py <dist> <js>: lg4.q: the short tests, random games and long plans going on from the best ones, shared out so that every one of the 72 processes has about the same time to do. A line of the list goes to process (line number mod 72)"""
import sys,re,os,json,glob
D,J=sys.argv[1:3]; NP=72; S=[]; L=[]
for l in (open('/tmp/m17/lg3s.q').read().split('\n') if len(sys.argv)<5 else []):
    if not l: continue
    l=l.replace('dist_115',D).replace('js56d',J); l=re.sub(r'\b(mod8|mod9|typ8|sum8|sum9|sum10|vie8|xca8|roam8)\b',lambda m:{'mod8':'mod11','mod9':'mod12','typ8':'typ11','sum8':'sum11','sum9':'sum12','sum10':'sum13','vie8':'vie11','xca8':'xca11','roam8':'roam11'}[m[0]],l)
    S.append([700 if 'roam' in l else 420,l])
def best(name,n):      # the best plans of a goal so far
    r=[]
    for f in glob.glob('/tmp/m17/ev/LG[234]/*.json'):
        b=os.path.basename(f)[:-5]; k,s=b.rsplit('_',1)
        if re.sub(r'^(all\d\d)[abc]$',r'\1',k)!=name: continue
        r.append((json.load(open(f))['seconds'],'ev/'+f.split('/ev/')[1]))
    return [f for s,f in sorted(r)[:n]]
def long(name,path,seed,harn,grind,mem=3000):
    n=f'{name}_{seed}'; L.append([1.12*(harn+grind)+120,f'cd /tmp/m17; mkdir -p ev/LB; FIXES=3000 SEED={seed} HARN={harn} GRIND={grind} OUT=/tmp/m17/ev/LB/{n}.json XP=/tmp/m17/x_better.js node -r /tmp/m17/cpuclock.js --max-old-space-size={mem} xp2.js /tmp/m17/{D}/ /tmp/m17/{J}/ {path} 2>&1 | cut -c1-900 | sed "s/^/LONG {name} {seed} | /" | tail -n 60; echo PLAN {sys.argv[4] if len(sys.argv)>4 else 'lg4'} {n} $(gzip -9 -c ev/LB/{n}.json | base64 -w0)'])
def many(name,k,seeds,harn,grind,extra=()):
    fs=list(extra)+best(name,k); 
    if not fs: print('no plan for',name); return
    for n,s in enumerate(seeds): long(name,fs[n%len(fs)],s,harn,grind)
if len(sys.argv)>3: exec(open(sys.argv[3]).read())
T=[[0,[]] for _ in range(NP)]
for t,l in sorted(S+L,key=lambda z:-z[0]):
    p=min(T,key=lambda z:(z[0],len(z[1]))); p[0]+=t; p[1].append(l)
m=max(len(p[1]) for p in T); out=[]
for r in range(m):
    for p in T: out.append(p[1][r] if r<len(p[1]) else 'true')
while out and out[-1]=='true': out.pop()
open('/tmp/m17/'+(sys.argv[4] if len(sys.argv)>4 else 'lg4')+'.q','w').write('\n'.join(out)+'\n'); print(len(S),'short',len(L),'long',len(out),'lines, longest',round(max(p[0] for p in T)/60),'min, shortest',round(min(p[0] for p in T)/60),'min')
