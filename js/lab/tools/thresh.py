#!/usr/bin/env python3
# thresh.py <folder> <tag-cmd> <name of build 0> <name of build 1> [seconds: 10, 20, 40 or end]: build 1 against build 0 by the number of steps of the plan (means over the seeds)
import sys,glob,re,math,collections
d,tag,a,b=sys.argv[1:5]; col=dict(zip(('10','20','40','end'),range(4)))[sys.argv[5] if len(sys.argv)>5 else 'end']
R=collections.defaultdict(dict); txt={}
for f in glob.glob(f'/tmp/m17/{d}/check-{tag}-*.txt'):
    p=int(re.search(r'-(\d+)\.txt$',f).group(1)); k=p//360 if p>=360 else 0
    for l in open(f,errors='replace'):
        m=re.match(r'QUICK (g\d+) (\d+) (\S+) (\S+) (\S+) (\S+) (\S+) (\S+) \| (.*)',l)
        if not m: continue
        R[(m[1],m[2])].setdefault('l',[]).append((f,m.groups()))
# the order of the builds inside a part's file is the order of the lines of the queue
for (g,s),v in R.items():
    rows=v['l']; 
    if len(rows)<2: continue
    R[(g,s)]['v']=[r[1][2+col] for r in rows]; txt[g]=rows[0][1][8]
G=collections.defaultdict(list)
for (g,s),v in R.items():
    if 'v' not in v: continue
    x=v['v']; 
    if x[0]=='-' or x[1]=='-': continue
    G[g].append(math.log(float(x[1])/float(x[0])))
rows=[]
for g,l in G.items():
    n=re.search(r'(\d+) steps',txt[g]); rows.append((int(n[1]) if n else 0,sum(l)/len(l),len(l),g,txt[g]))
rows.sort()
edges=[0,50,100,150,200,250,300,400,600,5000]
for lo,hi in zip(edges,edges[1:]):
    r=[x for x in rows if lo<=x[0]<hi]
    if r: v=sorted(x[1] for x in r); print(f'{lo:4d}-{hi:4d} steps: {len(r):3d} games, mean {100*sum(v)/len(v):+.2f} %, median {100*v[len(v)//2]:+.2f} %, better>1% {sum(x<-0.01 for x in v)}, worse>1% {sum(x>0.01 for x in v)}')
if len(sys.argv)>6:
    for x in rows:
        if abs(x[1])>0.01*float(sys.argv[6]): print(f'{x[0]:4d} {100*x[1]:+.1f} % {x[4][:130]}')
