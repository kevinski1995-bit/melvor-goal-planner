# prof2.py <cpuprofile> [n]: self time by function
import json,sys
d=json.load(open(sys.argv[1])); n=int(sys.argv[2]) if len(sys.argv)>2 else 25
nodes={x['id']:x for x in d['nodes']}; t={}; dt=d['timeDeltas']
for i,s in enumerate(d['samples']): t[s]=t.get(s,0)+(dt[i] if i<len(dt) else 0)
f={}
for i,x in t.items():
    c=nodes[i]['callFrame']; k=c['functionName']+' '+c['url'].split('/')[-1]+':'+str(c['lineNumber']+1); f[k]=f.get(k,0)+x
tot=sum(f.values())
for k,x in sorted(f.items(),key=lambda z:-z[1])[:n]: print(f"{100*x/tot:5.1f} % {x/1e6:6.2f} s {k}")
