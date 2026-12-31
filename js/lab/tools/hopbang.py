#!/usr/bin/env python3
"""hopbang.py <folder,prefix> <build a> <build b>: the hops with other things done (!) of both builds side by side, the greatest changes first"""
import sys,os,re,collections
d,p=sys.argv[1].split(','); A,B=sys.argv[2:4]; R=collections.defaultdict(dict)
for f in sorted(os.listdir(d)):
    if not f.startswith(p): continue
    key=None
    for l in open(d+'/'+f,errors='replace'):
        m=re.match(r'HOP\d+ (\S+) (\d+) (\d+) (\S+)',l)
        if m: key=(m[1]+' '+m[2]+' s'+m[3],m[4]); continue
        if key and re.match(r'g\d+ ',l):
            H=[(h[1],float(h[2]),float(h[3])) for h in re.finditer(r'\| ((?:in )?\d+[*!]*)(?: slots \S+)?: ([\d.]+) -> ([\d.]+)',l)]; x=re.search(r'(\d+) plans?, ([\d.]+) h',l); R[key[0]][key[1]]=(float(x[2]) if x else 0,H); key=None
L=[]
for c,v in R.items():
    if A in v and B in v:
        f=lambda b:[(n,a,z) for n,a,z in v[b][1] if '!' in n]; g=lambda l:' '.join(f"{n} {a:.0f}>{z:.0f}" for n,a,z in l); s=lambda l:sum(z-a for _,a,z in l)/max(1,v[A][0]); L.append((s(f(B))-s(f(A)),c,v[A][0],v[B][0],g(f(A)),g(f(B))))
for x in sorted(L,reverse=True)[:14]+sorted(L,reverse=True)[-6:]: print(f"{100*x[0]:+.1f} % {x[1]:16} first {x[2]:.0f} {x[3]:.0f} | {x[4]} | {x[5]}")
print('mean difference',100*sum(x[0] for x in L)/max(1,len(L)),'n',len(L))
