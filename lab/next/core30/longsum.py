#!/usr/bin/env python3
"""longsum.py <folder> <cmd> <TAG> [names.json]: long runs: per case the length after 30, 100, 300, 600 s and at the end (mean of the seeds, best at the end), so what a stored plan would win"""
import sys,glob,re
D,c,TAG=sys.argv[1:4]; P=[30,100,300,600]; R={}
for f in glob.glob(f'{D}/check-*-{c}-*.txt'):
    k=None
    for l in open(f,errors='replace'):
        if l.startswith(TAG+' '): x=l.split(); k=(x[1],int(x[2])); sd=x[3]
        elif l.startswith('STAGES') and k:
            v=[(float(m[1]),float(m[2])) for m in re.finditer(r'([\d.]+) s \w+ ([\d.]+)',l)]
            if v:
                w=[min([y for t,y in v if t<=p*1.05] or [float('nan')]) for p in P]+[min(y for t,y in v)]; R.setdefault(k,[]).append((sd,w,v[0]))
            k=None
print('case      n   first plan      '+''.join(f'{p:>4d} s  ' for p in P)+'  end    best   seed   gain to best from 100 s')
for k in sorted(R):
    l=R[k]; n=len(l); m=[sum(x[1][i] for x in l)/n for i in range(5)]; b=min(l,key=lambda x:x[1][4]); print(f'{k[0]:7s} {k[1]:3d} {n:2d}  {sum(x[2][0] for x in l)/n:5.1f} s {sum(x[2][1] for x in l)/n:8.1f} '+''.join(f'{x:8.1f}' for x in m)+f' {b[1][4]:8.1f}   {b[0]}  {100*(b[1][4]/m[1]-1):6.1f} %')
