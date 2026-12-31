#!/usr/bin/env python3
"""ordsum.py <folder>,<part of the file name> [-v]: ORDER lines of ordrun.sh, tags new* against old* by case and seed: duration at the end, first plan, jumps, long jumps, mean goal, hours early"""
import sys,re,glob,collections
f,p=sys.argv[1].split(','); R={}
for x in glob.glob(f'{f}/*{p}*'):
    for l in open(x,errors='replace'):
        m=re.search(r'ORDER (new|old)\d* (\S+) (\d+) (\d+) (\d+) \|',l)
        if not m: continue
        o=re.search(r'ORD ([\d.]+) h (\d+) steps (\d+) goals jumps (\d+) long (\d+) mean ([\d.]+) h early ([\d.]+) h',l)
        t=[tuple(map(float,z.split(':'))) for z in re.findall(r'(?<=[ |])[\d.]+:[\d.]+(?= |$)',l.split('early')[-1])] if o else []
        R[(m[2],int(m[3]),int(m[4]),m[1])]=(list(map(float,o.groups()))+[t]) if o else None
K=sorted({k[:3] for k in R}); G=collections.defaultdict(list); bad=0
for k in K:
    a,b=R.get(k+('old',)),R.get(k+('new',))
    if k+('old',) in R and k+('new',) in R:
        if a is None or b is None: bad+=1; print('no plan',k,'old' if a is None else '','new' if b is None else ''); continue
        G[k[:2]].append((a,b))
P=[x for l in G.values() for x in l]; s=lambda i,j:sum(x[j][i] for x in P)
def line(n,P):
    c=len(P); d=sum(100*(b[0]/a[0]-1) for a,b in P)/c; av=lambda i,j:sum(x[j][i] for x in P)/c
    ft=[(a[7][0][0],b[7][0][0],a[7][-1][0],b[7][-1][0]) for a,b in P if a[7] and b[7]]
    se=(sum((100*(b[0]/a[0]-1)-d)**2 for a,b in P)/max(1,c-1)/c)**.5
    print(f'{n:14s} n {c:3d} time {av(0,0):8.2f} -> {av(0,1):8.2f} h {d:+6.2f} % ±{se:.2f} | jumps {av(3,0):5.1f} -> {av(3,1):5.1f} long {av(4,0):4.1f} -> {av(4,1):4.1f} | mean goal {av(5,0):7.2f} -> {av(5,1):7.2f} | early {av(6,0):6.1f} -> {av(6,1):6.1f}'+(f' | first {sum(z[0] for z in ft)/len(ft):.1f} -> {sum(z[1] for z in ft)/len(ft):.1f} s, end {sum(z[2] for z in ft)/len(ft):.1f} -> {sum(z[3] for z in ft)/len(ft):.1f} s' if ft else ''))
print(len(P),'pairs,',len(G),'lists,',bad,'without a plan')
if P: line('all',P)
if '-v' in sys.argv:
    for k,l in sorted(G.items()): line(f'{k[0]} {k[1]}',l)
if '-w' in sys.argv:
    for d,k,s in sorted(((b[0]/a[0]-1)*100,k,(a[0],b[0])) for k,l in G.items() for a,b in l)[-12:]: print(f'{d:+.2f} %',k,s)
