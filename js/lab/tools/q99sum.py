# q99sum.py <folder:tag-cmd,..> <folder:tag-cmd of gap99 (best known)> [dist,..]: several skills to one level, builds side by side: median/mean % over the best known after 10 .. 100 s, by the number of skills
import sys,glob,re,statistics as S
from collections import defaultdict
best={}; R=defaultdict(dict)
f0,c0=sys.argv[2].split(':')
for f in glob.glob(f'{f0}/check-{c0}-*.txt'):
    for l in open(f,errors='replace'):
        if l.startswith('GAP'):
            p=[x.strip() for x in l.split('|')]; g=re.match(r'g(\d+)',p[1])[1]; best[g]=min(float(x.split(' h ')[0]) for x in p[3:6])
for z in sys.argv[1].split(','):
    f0,c0=z.split(':')
    for f in glob.glob(f'{f0}/check-{c0}-*.txt') if c0!='log' else glob.glob(f0):
        for l in open(f,errors='replace'):
            if not l.startswith('Q99'): 
                if 'BAD' in l or 'Error' in l: print('  ',l[:200].strip())
                continue
            p=[x.strip() for x in l.split('|')]; q=p[0].split(); g=q[1][1:]; R[q[2]][(g,q[3])]=([float(x) for x in q[4:11]],float(q[11]),len(p[3].split(' + ')),p[2],p[3]); best[g]=min(best.get(g,1e9),float(q[10]))
D=sys.argv[3].split(',') if len(sys.argv)>3 else sorted(R)
both=set.intersection(*[set(R[d]) for d in D]) if D else set(); print(len(both),'runs that all have:',', '.join(D)); pc=lambda x,b:100*(x/b-1)
for a,b in ((2,99),(2,3),(4,6),(7,9),(10,99)):
    K=[k for k in both if a<=R[D[0]][k][2]<=b]
    if not K: continue
    print(f'{a} to {b} skills, {len(K)} runs')
    for d in D: 
        v=[[pc(R[d][k][0][i],best[k[0]]) for k in K] for i in range(7)]; print('   %-10s'%d,' | '.join('%s %.1f/%.1f'%(t,S.median(x),S.mean(x)) for t,x in zip(('10 s','20 s','40 s','60 s','80 s','100 s','end'),v)),'| over 5 %%: %d | first %.1f s'%(sum(x>5 for x in v[6]),S.median(R[d][k][1] for k in K)))
if len(D)>1:
    d0=D[0]
    for d in D[1:]: v=sorted((pc(R[d][k][0][6],R[d0][k][0][6]),k) for k in both); print(d,'against',d0,'at the end: mean %.2f %%, median %.2f'%(S.mean(x[0] for x in v),S.median(x[0] for x in v)),'best',' '.join('g%s/%s %.1f'%(k[0],k[1],x) for x,k in v[:4]),'worst',' '.join('g%s/%s %.1f'%(k[0],k[1],x) for x,k in v[-4:]))
