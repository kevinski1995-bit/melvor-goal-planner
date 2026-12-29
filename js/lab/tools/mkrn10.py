#!/usr/bin/env python3
"""mkrn10.py <js> <tag> <look files, pattern> [seeds, comma] [parts]: the stored plans that break the rule of p61f (potions for money that nothing needs any more) searched again with renew6.js from several beginnings: the plan of before (pl64), the new one, and the ways by chance of rn9"""
import sys,glob,re,json,gzip
J,tag,pat=sys.argv[1:4]; SE=(sys.argv[4] if len(sys.argv)>4 else '51,52,53,54').split(','); N=int(sys.argv[5]) if len(sys.argv)>5 else 112
G=[]
for f in sorted(glob.glob(pat)):
    for l in open(f):
        m=re.match(r'MEND (\S+) \d+ ([\d.]+) .*brew',l)
        if m and m[1]!='all99m' and m[1] not in G: G.append(m[1])
B={}
for t in ('rn7','rn9'): B[t]=json.loads(gzip.open(f'/tmp/m17/{t}.json.gz','rt').read())
A={}; S=[]
for g in G:
    o=json.load(open(f'/tmp/m17/pl64/{g}.json')); n=json.load(open(f'/tmp/m17/pl65/{g}.json')); b={k:v for k,v in o.items() if k not in('way','events')}; alts=[['old',o['genes']]]; seen={json.dumps(o['genes'])}
    def put(k,l):
        s=json.dumps(l)
        if s not in seen: seen.add(s); alts.append([k,l])
    put('rn-new',n['genes'])
    for t in ('rn7','rn9'):
        for k,l in B[t].get(g,{'alts':[]})['alts']: put('rn-'+t+k if not k.startswith('rn') else k,l)
    A[g]={'base':b,'alts':alts[:6]}; h=o['seconds']/3600; S.append((min(300,60+0.6*h),g))
gzip.open(f'/tmp/m17/{tag}.json.gz','wt').write(json.dumps(A)); Q=[[0,[]] for _ in range(N)]
for s,g,z in sorted(((s,g,z) for s,g in S for z in (SE if s<110 else SE[:3])),reverse=True):
    p=min(Q,key=lambda t:t[0]); p[0]+=1.3*s+10; p[1].append(f'cd /tmp/m17; node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 renew6.js /tmp/m17/{J}/ /tmp/m17/{tag}.json.gz {g} {int(s)} {tag} {z} 2>&1')
m=max(len(t[1]) for t in Q); out=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(A),'goals',len(S)*len(SE),'runs',len(out),'lines, longest',round(max(t[0] for t in Q)/60,1),'min; alts',sum(len(a['alts']) for a in A.values()))
