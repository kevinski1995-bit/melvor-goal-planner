#!/usr/bin/env python3
"""cutstat2.py <file with lines "name K n rest .. loan .. mended .. shed ..."> [n]: how the mended rest of plans cut at many places compares with the old rest or with the plan on loan, whichever is longer (rare finds are floored by a cut), the worst n"""
import sys,re,collections
D=[]; N=int(sys.argv[2]) if len(sys.argv)>2 else 12; none=[]
for l in open(sys.argv[1],errors='replace'):
    m=re.match(r'(\S+) K (\d+) rest ([\d.]+)(?: loan ([\d.]+))? mended ([\d.]+)',l)
    if not m:
        if re.match(r'\S+ K \d+ no plan',l): none.append(l.strip()[:80])
        continue
    r=float(m[3]); b=float(m[4] or 0); e=float(m[5])
    for w in ('reseed','whilst','shed'):
        x=re.search(w+r' ([\d.]+)',l)
        if x: e=float(x[1])
    q=max(r,b) if b<1.12*r+1 else r      # (a loan plan far longer than the rest is a finding of its own)
    if r>0: D.append((100*(e-q)/q,e-q,m[1],int(m[2]),r,b,float(m[5]),e))
n=len(D); print(n,'cuts',len({x[2] for x in D}),'plans, mean %.3f %%'%(sum(x[0] for x in D)/max(1,n)),'| over 1 %% and 15 min: %d, over 5 %% and 15 min: %d, shorter by 1 %%: %d, no plan: %d'%(sum(x[0]>1 and x[1]>.25 for x in D),sum(x[0]>5 and x[1]>.25 for x in D),sum(x[0]<-1 for x in D),len(none)),none[:3])
D.sort(key=lambda x:-x[1])
for x in D[:N]: print('%+.1f %% %+.1f h %s K %d rest %.2f loan %.2f mended %.2f end %.2f'%x)
print(collections.Counter(x[2] for x in D if x[0]>1 and x[1]>.25).most_common(14))
