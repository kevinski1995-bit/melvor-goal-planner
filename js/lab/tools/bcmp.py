# bcmp.py <tag> <a> <b>: how often method b is worse or better than a at the last time, and how many have a plan at each time
import subprocess,sys,re,math
tag,a,b=sys.argv[1:4]; R={}; top={}
def sh(*x): return subprocess.run(['git','-C','/home/user/gpd',*x],capture_output=True,text=True).stdout
for br in ['cloud-w0','claude/project-thread-l3877d','claude/project-thread-u9xjep']:
    for f in sh('ls-tree','--name-only','origin/'+br,'runs/status/').split():
        if f'check-{tag}-' not in f: continue
        for l in sh('show',f'origin/{br}:{f}').split('\n'):
            m=re.match(r'^(\w+) (\d+) (\w+) \| ([\d.: ]+) \| (\d+)(?: \| (.*))?',l)
            if m: R[(m[1],int(m[2]),m[3])]={int(x.split(':')[0]):float(x.split(':')[1]) for x in m[4].split()}; top[(m[1],int(m[2]),m[3])]=l
            elif l.strip() and ('REPLAY' in l or 'rror' in l or 'none' in l): print('!!',l[:220])
T=sorted({t for v in R.values() for t in v}); K=[(g,s) for (g,s,m) in R if m==a and (g,s,b) in R]
for m in (a,b): print(m,'with a plan at',' '.join(f'{t}s:{sum(t in R[(g,s,m)] for g,s in K)}' for t in T),'of',len(K))
for t in T:
    L=[(math.log(R[(g,s,b)][t]/R[(g,s,a)][t]),g,s) for g,s in K if t in R[(g,s,a)] and t in R[(g,s,b)]]
    if L: print(t,'s',len(L),'pairs: b against a',f'{100*(math.exp(sum(x[0] for x in L)/len(L))-1):.1f}%','better',sum(x[0]<-0.005 for x in L),'worse',sum(x[0]>0.005 for x in L))
L=sorted((math.log(min(R[(g,s,b)].values())/min(R[(g,s,a)].values())),g,s,min(R[(g,s,a)].values()),min(R[(g,s,b)].values())) for g,s in K if R[(g,s,a)] and R[(g,s,b)])
print('worst for b:',' '.join(f'{g} {x:.2f}->{y:.2f}' for d,g,s,x,y in L[::-1][:12] if d>0.003)); print('best for b:',' '.join(f'{g} {x:.2f}->{y:.2f}' for d,g,s,x,y in L[:12]))
