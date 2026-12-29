# nsum.py <name>=<glob> ..: local bench logs side by side against the best value known
import re,sys,glob,math,collections
best=dict(seeds100=53.05,wood75=26.91,slay50=14.34,herb75=18.71,fire80=33.62,smith70mine70=24.37,dragon500=19.64,shark4000=6.92,cooked2000=27.40,claw1=62.10,fish85=15.00,thief60=16.11,pray60=26.67,att70=26.54,smith80=54.26,str70def60=29.52,platebody1=15.45,gp1m_rod=6.94,runite300=21.98,bones2000=13.61,gp20m=36.79,mine70=9.27,summon60=10.95,agil60=14.99,magic75=55.74,rune70=22.97)
R=collections.defaultdict(dict); N=[]
for a in sys.argv[1:]:
    n,g=a.split('='); N.append(n)
    for f in glob.glob(g):
        for l in open(f):
            m=re.match(r'^(\w+) (\d+) (\w+) \| ([\d.: ]+) \| (\d+)',l)
            if m: R[(m[1],m[2])][n]={int(x.split(':')[0]):float(x.split(':')[1]) for x in m[4].split()}
for (g,s),v in R.items():
    for n in v: best[g]=min(best.get(g,1e9),min(v[n].values()))
K=[k for k in sorted(R) if all(n in R[k] for n in N)]; tot={n:collections.defaultdict(list) for n in N}
for k in K:
    print((k[0]+' '+k[1]).ljust(16),f'{best[k[0]]:6.2f}',' | '.join(n+' '+' '.join(f'{100*(v[t]/best[k[0]]-1):.0f}' for t in sorted(v)) for n,v in ((n,R[k][n]) for n in N)))
    for n in N:
        for t,x in R[k][n].items(): tot[n][t].append(math.log(x/best[k[0]]))
for n in N: print(n.ljust(6),len(K),' '.join(f'{t}s:{100*(math.exp(sum(l)/len(l))-1):.1f}%' for t,l in sorted(tot[n].items())))
