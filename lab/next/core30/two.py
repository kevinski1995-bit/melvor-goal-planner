#!/usr/bin/env python3
"""two.py <folder> <pattern> <TAG> <a> <b>: STAGES of two dists on the same cases and seeds, pair by pair: mean change of b against a at the first plan, 30, 60, 90 s and the end, with the standard error"""
import sys,re,glob,collections,math
D,pat,tag,a,b=sys.argv[1:6]; R={}
for f in sorted(glob.glob(f'{D}/{pat}*.txt')):
    cur=None
    for l in open(f,errors='replace'):
        if l.startswith(tag+' '): cur=l.split()[1:5]; continue
        if l.startswith('STAGES') and cur:
            z=[(float(t),float(h)) for t,h in re.findall(r'([\d.]+) s \w+ ([\d.]+)',l)]
            if z: R[tuple(cur)]=(z[0][1],*[next((h for t,h in reversed(z) if t<=s),None) for s in (30,60,90)],z[-1][1])
            cur=None
C=sorted({k[:2] for k in R},key=lambda k:(k[0],int(k[1]))); tot=[[] for _ in range(5)]; rows=[]
for c in C:
    l=[(R[c+(s,a)],R[c+(s,b)]) for s in sorted({k[2] for k in R if k[:2]==c}) if c+(s,a) in R and c+(s,b) in R]
    if not l: continue
    d=[ (lambda v: sum(v)/len(v) if v else None)([math.log(y[j]/x[j]) for x,y in l if x[j] and y[j]]) for j in range(5)]
    for j in range(5):
        if d[j] is not None: tot[j].append(d[j])
    rows.append((d[4] or 0,c,len(l),sum(x[4] for x,_ in l)/len(l),sum(y[4] for _,y in l)/len(l)))
for j,n in enumerate(('first','30 s','60 s','90 s','end')):
    v=tot[j]; m=sum(v)/len(v); s=math.sqrt(sum((x-m)**2 for x in v)/max(1,len(v)-1)/len(v)); print(f'{n}: {len(v)} cases, {100*m:+.2f} ± {100*s:.2f} %, better {sum(x<-0.002 for x in v)}, worse {sum(x>0.002 for x in v)}')
rows.sort(); print('best',', '.join(f'{" ".join(c)} {x:.0f}->{y:.0f}' for _,c,n,x,y in rows[:6])); print('worst',', '.join(f'{" ".join(c)} {x:.0f}->{y:.0f}' for _,c,n,x,y in rows[::-1][:6]))
