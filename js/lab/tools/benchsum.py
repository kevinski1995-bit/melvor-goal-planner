# benchsum.py <tag> [base method]: the bench results of the shared job on the worker branches
import subprocess,sys,re,math,collections
tag=sys.argv[1]; base=sys.argv[2] if len(sys.argv)>2 else 'mod'; R={}; J=collections.defaultdict(lambda: collections.defaultdict(lambda:[0,0]))
def sh(*a): return subprocess.run(['git','-C','/home/user/gpd',*a],capture_output=True,text=True).stdout
done=0
for b in ['cloud-w0','claude/project-thread-l3877d','claude/project-thread-u9xjep']:
    for f in sh('ls-tree','--name-only','origin/'+b,'runs/status/').split():
        if f'check-{tag}-' not in f: continue
        done+=1
        for l in sh('show',f'origin/{b}:{f}').split('\n'):
            m=re.match(r'^(\w+) (\d+) (\w+) \| ([\d.: ]+) \| (\d+)(?: \| (.*))?',l)
            if not m:
                if 'error' in l or 'none' in l: print(l[:200])
                continue
            R[(m[1],int(m[2]),m[3])]={int(x.split(':')[0]):float(x.split(':')[1]) for x in m[4].split()}
            if m[6]:
                for z in [y for y in m[6].split(' | ')[0].split(', ') if re.match(r'^\w+ [\d.]+s [\d.]+$', y.strip())]:
                    k,s,g=z.split(' '); e=J[m[3]][k]; e[0]+=float(s[:-1]); e[1]+=float(g)
M=sorted({k[2] for k in R}); T=sorted({t for v in R.values() for t in v}); print(done,'parts',len(R),'runs',M)
best={}
for (g,s,m),v in R.items(): best[g]=min(best.get(g,1e9),min(v.values()))
for m in M:
    K=[(g,s) for (g,s,x) in R if x==m]; print(m.ljust(6),len(K),' '.join(f"{t}s:{100*(math.exp(sum(math.log(R[(g,s,m)][t]/best[g]) for g,s in K if t in R[(g,s,m)])/max(1,sum(t in R[(g,s,m)] for g,s in K)))-1):.1f}%" for t in T))
G=sorted({k[0] for k in R}); last=T[-1]
if '-v' in sys.argv:
    for g in G: print(g.ljust(12),f'{best[g]:7.2f}',' | '.join(m+' '+' '.join(f"{100*(R[(g,s,m)][last]/best[g]-1):.0f}" for s in sorted({k[1] for k in R}) if (g,s,m) in R) for m in M))
for m in M:
    if J[m]: print(m,', '.join(f"{k} {v[0]:.0f}s {v[1]/max(v[0],.1):.2f}%/s" for k,v in sorted(J[m].items(),key=lambda z:-z[1][1]/max(z[1][0],.1))))
