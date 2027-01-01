#!/usr/bin/env python3
"""cutdiff.py <dist a> <dist b> [plan..]: the cuts of cocmp.sh where two cores differ (rest, loan, mended, end), and the means"""
import re,sys,os
def rd(f):
    o={}
    for l in open(f,errors='replace'):
        m=re.match(r'K (\d+) rest ([\d.]+) loan ([\d.]+) mended ([\d.]+).*?shed ([\d.]+)',l)
        if m: o[int(m.group(1))]=tuple(map(float,m.groups()[1:]))
        elif re.match(r'K \d+ no plan',l): o[int(l.split()[1])]=None
    return o
a,b=sys.argv[1:3]; D='/tmp/hp28/co/'; P=sys.argv[3:] or sorted(f[:-len(a)-5] for f in os.listdir(D) if f.endswith(f'_{a}.txt'))
n=0; sa=sb=ea=eb=0.0
for p in P:
    try: A=rd(f'{D}{p}_{a}.txt'); B=rd(f'{D}{p}_{b}.txt')
    except FileNotFoundError: continue
    for k in sorted(set(A)|set(B)):
        x,y=A.get(k),B.get(k)
        if x and y and x[0]>0:
            n+=1; sa+=x[2]/x[0]-1; sb+=y[2]/y[0]-1; ea+=x[3]/x[0]-1; eb+=y[3]/y[0]-1
            if abs(x[2]-y[2])>0.02+0.001*x[0] or abs(x[3]-y[3])>0.02+0.001*x[0]: print(f'{p} K {k} rest {x[0]} loan {x[1]} mended {x[2]} > {y[2]} end {x[3]} > {y[3]}')
        elif k in A and k in B and x!=y: print(p,'K',k,'NO PLAN' if y is None else 'has a plan now',y)
print(n,'cuts, mended %+.3f > %+.3f %%, end %+.3f > %+.3f %%'%tuple(100*v/max(1,n) for v in (sa,sb,ea,eb)))
