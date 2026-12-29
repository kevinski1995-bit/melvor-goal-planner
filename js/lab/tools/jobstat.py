# python3 jobstat.py <logs ..>: gain per second of each kind of work, slice by slice (sum over the games)
import sys,json
R=[]
for f in sys.argv[1:]:
    for l in open(f,errors='replace'):
        if l.startswith('JS '): a,b=l.split(' | ',1); R.append((a.split()[1],[float(x) for x in a.split()[3:]],json.loads(b)))
n=len(R); S=max(len(r[2]) for r in R) if R else 0; print(n,'games'); import math
for s in range(S): print('slice',s+1,'mean change %.2f %%'%(100*sum(math.log(r[1][s+1]/r[1][s]) for r in R)/n))
jobs=sorted({m for r in R for c in r[2] for m in c})
rows=[]
for m in jobs:
    row=[m]; T=G=0
    for s in range(S):
        t=sum(r[2][s].get(m,[0,0,0])[1] for r in R); g=sum(r[2][s].get(m,[0,0,0])[2] for r in R); T+=t; G+=g; row.append('%5.1f s %6.2f%% %5.3f'%(t/n,g/n,g/t if t else 0))
    rows.append((G/T if T else 0,T,row))
for r in sorted(rows,reverse=True): print('%-10s'%r[2][0],' | '.join(r[2][1:]),' | all %.3f %%/s'%r[0])
