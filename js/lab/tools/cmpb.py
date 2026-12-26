# cmpb.py <file with new lines ...> : new local results against bench3/bench4 of the cloud (same goals), at 5/10/15/20/30 s, in % above the best of all
import sys,re,subprocess,glob
R={}
def add(l,tag):
    m=re.match(r'^(\w+) (\d+) (\w+) \| ([\d.: ]+)\|',l)
    if not m: return
    t={int(a.split(':')[0]):float(a.split(':')[1]) for a in m[4].split()}
    R.setdefault(m[1],{}).setdefault(tag+m[3],[]).append(t)
for tag in sys.argv[1].split(','):
    for b in ('cloud-w0','claude/project-thread-l3877d','claude/project-thread-u9xjep'):
        n=subprocess.run(['git','ls-tree','-r','--name-only','origin/'+b,'runs/status'],capture_output=True,text=True,cwd='/home/user/gpd').stdout.split()
        for f in n:
            if f'check-{tag}-' in f:
                for l in subprocess.run(['git','show',f'origin/{b}:{f}'],capture_output=True,text=True,cwd='/home/user/gpd').stdout.split('\n'): add(l,tag+':')
for a in sys.argv[2:]:
    t,p=a.split('=')
    for f in glob.glob(p):
        for l in open(f): add(l,t+':')
new=[a.split('=')[0]+':' for a in sys.argv[2:]]
goals=[g for g in R if any(k.startswith(n) for n in new for k in R[g])]
at=(5,10,15,20,30); ms=sorted({k for g in goals for k in R[g]})
best={g:min(min(t.values()) for l in R[g].values() for t in l) for g in goals}
print(len(goals),'goals'); 
for m in ms:
    o=[]
    for s in at:
        v=[sum((t.get(s,99*best[g])/best[g]-1)*100 for t in R[g][m])/len(R[g][m]) for g in goals if m in R[g]]
        o.append(sum(v)/len(v) if v else 0)
    print(m.ljust(14),len([g for g in goals if m in R[g]]),' '.join(f'{x:6.1f}' for x in o))
if '-v' in sys.argv or True:
    for g in goals: print(g.ljust(14),f'{best[g]:7.2f}',' | '.join(m.split(':')[0][-2:]+m.split(':')[1]+' '+'/'.join(str(round((t.get(5,0)/best[g]-1)*100))+','+str(round((t.get(30,0)/best[g]-1)*100)) for t in R[g][m]) for m in ms if m in R[g] and ('sl6' in m or 'sm6' in m or 'al4' in m)))
