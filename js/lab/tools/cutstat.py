#!/usr/bin/env python3
"""cutstat.py <file with lines "name K n rest .. mended .. reseed .. whilst .. [shed ..]"> [n]: how the rest of plans cut at many places compares with the old one, the worst n"""
import sys,re,collections
D=[]; N=int(sys.argv[2]) if len(sys.argv)>2 else 12
for l in open(sys.argv[1],errors='replace'):
    m=re.match(r'(\S+) K (\d+) rest ([\d.]+) mended ([\d.]+)',l)
    if not m: continue
    r=float(m[3]); e=float(m[4]); k='mended'
    for w in ('reseed','whilst','shed'):
        x=re.search(w+r' ([\d.]+)',l)
        if x: e=float(x[1]); k=w
    if r>0: D.append((100*(e-r)/r,e-r,m[1],int(m[2]),r,float(m[4]),e,k))
n=len(D); print(n,'cuts',len({x[2] for x in D}),'plans, mean %.3f %%'%(sum(x[0] for x in D)/n),'| over 1 %% and 15 min: %d, over 5 %% and 15 min: %d, shorter by 1 %%: %d'%(sum(x[0]>1 and x[1]>.25 for x in D),sum(x[0]>5 and x[1]>.25 for x in D),sum(x[0]<-1 for x in D)))
D.sort(key=lambda x:-x[1])
for x in D[:N]: print('%+.1f %% %+.1f h %s K %d rest %.2f mended %.2f end %.2f (%s)'%(x[0],x[1],*x[2:]))
print(collections.Counter(x[2] for x in D if x[0]>1 and x[1]>.25).most_common(14))
