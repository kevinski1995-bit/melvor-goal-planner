# evsum.py '<glob>' [variant ..]: the runs of run.js side by side; mean of (hours / best of all runs of this goal) at some seconds, in pairs
import sys,glob,re,math,collections
R=collections.defaultdict(dict)
for f in glob.glob(sys.argv[1]):
    for l in open(f):
        m=re.match(r'(\S+) (\d+) (\S+) \| (.*) \| ([\d.]+) (\d+) (\d+)(?: \+([\d.]+))?\s*$',l)
        if m: R[(m[1],m[2])][m[3]]=([tuple(map(float,x.split(':'))) for x in m[4].split()],float(m[5]),int(m[7]),float(m[8] or 0))
V=sys.argv[2:] or sorted({v for r in R.values() for v in r}); best={}
for (g,s),r in R.items():
    for v,(l,e,t,w) in r.items(): best[g]=min([best.get(g,1e9),e]+[h for _,h in l])
K={k:r for k,r in R.items() if all(v in r for v in V)}; at=[5,10,15,20,30,45,60]
print(len(K),'pairs')
for v in V:
    o=[]
    for t in at:
        x=[]
        for (g,s),r in K.items():
            h=[h for a,h in r[v][0] if a<=t]; x.append(h[-1]/best[g] if h else None)
        y=[math.log(z) for z in x if z]; o.append(f"{t}s:{100*(math.exp(sum(y)/len(y))-1):5.1f}%({len(y)})" if y else f"{t}s: -")
    y=[math.log(r[v][1]/best[g]) for (g,s),r in K.items()]; late=sum(r[v][2]>70 for r in K.values())
    print(f"{v:4}",' '.join(o),f"end:{100*(math.exp(sum(y)/len(y))-1):5.1f}%",'late ends',late,f"end with what is sold: {100*(math.exp(sum(math.log((r[v][1]+r[v][3])/min(x[1]+x[3] for x in r.values())) for r in K.values())/len(K))-1):.1f}% over the best end" if any(r[v][3] for r in K.values()) else '')
for g in sorted({k[0] for k in K}):
    print(f"{g[:22]:22} {best[g]:7.1f}",' '.join(f"{v}:"+' '.join(f"{100*(K[k][v][1]/best[g]-1):4.0f}" for k in sorted(K) if k[0]==g) for v in V))
