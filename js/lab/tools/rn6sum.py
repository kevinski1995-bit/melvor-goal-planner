#!/usr/bin/env python3
"""rn6sum.py <folder with check files, commas> <tag> [-v]: what the search for stored plans without potions found: per goal the old length, the best new one of all seeds, and what did not play"""
import sys,re,glob,json,gzip,base64
F=[f for d in sys.argv[1].split(',') for f in glob.glob(d)]; tag=sys.argv[2]; v='-v' in sys.argv; R={}; P={}
for f in F:
    for l in open(f,errors='replace'):
        m=re.search(r'RENEW (\S+) (\d+) ([\d.]+) (.*)',l)
        if m: R.setdefault(m[1],[float(m[3]),[]])[1].append((int(m[2]),m[4].strip()))
        m=re.search(r'PLAN '+tag+r' (\S+)_(\d+) (\S+)',l)
        if m:
            d=json.loads(gzip.decompress(base64.b64decode(m[3]))); g=m[1]
            if g not in P or d['seconds']<P[g][0]: P[g]=(d['seconds'],int(m[2]),d)
bad=[g for g in R if g not in P]; L=sorted(((P[g][0]/3600/R[g][0]-1)*100,g) for g in P if g in R)
print(len(R),'goals,',sum(len(r[1]) for r in R.values()),'runs,',len(P),'with a plan,',len(bad),'without'); print('mean %+.2f %%'%(sum(x[0] for x in L)/max(1,len(L))),'sum old',round(sum(R[g][0] for g in P if g in R),1),'new',round(sum(P[g][0]/3600 for g in P if g in R),1),'shorter',sum(x[0]<-0.01 for x in L),'longer',sum(x[0]>0.01 for x in L))
print('without:'); [print('  ',g,R[g][0],'|',' || '.join(str(s)+' '+t[-95:] for s,t in R[g][1])) for g in bad]
if v: print('longest gains and losses:'); [print('  %+7.2f %%  %s  %.2f -> %.2f'%(x,g,R[g][0],P[g][0]/3600)) for x,g in L[:12]+L[-45:]]
