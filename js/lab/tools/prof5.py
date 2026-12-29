# prof5.py <cpuprofile> <function> [n]: below a function: total time of its children and of everything called from it, and self time by function
import json,sys
d=json.load(open(sys.argv[1])); F=sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 25
N={x['id']:x for x in d['nodes']}; own={}; dt=d['timeDeltas']
for i,s in enumerate(d['samples']): own[s]=own.get(s,0)+(dt[i] if i<len(dt) else 0)
P={}
for x in d['nodes']:
    for c in x.get('children',[]): P[c]=x['id']
name=lambda i: N[i]['callFrame']['functionName']+':'+str(N[i]['callFrame']['lineNumber']+1)
tot=sum(own.values()); T=0; child={}; selfs={}; incl={}
for i,t in own.items():
    path=[]; j=i
    while j is not None: path.append(j); j=P.get(j)
    path=[name(p) for p in path]; k=[m for m,p in enumerate(path) if p.split(':')[0]==F]
    if not k: continue
    m=k[-1] if len(sys.argv)>4 else k[0]; T+=t; c=path[m-1] if m else '(self)'; child[c]=child.get(c,0)+t; selfs[path[0]]=selfs.get(path[0],0)+t
    for q in set(path[:m]): incl[q]=incl.get(q,0)+t
print('all %.1f s, %s %.1f s = %.0f %%'%(tot/1e6,F,T/1e6,100*T/tot))
for t,D in (('children',child),('called below',incl),('self below',selfs)):
    print(t+': '+', '.join('%s %.1f %%'%(k,100*v/T) for k,v in sorted(D.items(),key=lambda z:-z[1])[:n]))
