"""cpuprof.py <file.cpuprofile> [n] [from s] [to s]: self time and total time of the functions"""
import json,sys
d=json.load(open(sys.argv[1])); N=int(sys.argv[2]) if len(sys.argv)>2 else 25; fr=float(sys.argv[3]) if len(sys.argv)>3 else 0; to=float(sys.argv[4]) if len(sys.argv)>4 else 1e9
nodes={n['id']:n for n in d['nodes']}; par={}
for n in d['nodes']:
    for c in n.get('children',[]): par[c]=n['id']
t=d['startTime']; selfs={}; 
for s,dt in zip(d['samples'],d['timeDeltas']):
    t+=dt; x=(t-d['startTime'])/1e6
    if fr<=x<=to: selfs[s]=selfs.get(s,0)+dt
S={}; T={}
for i,v in selfs.items():
    n=nodes[i]; f=n['callFrame']['functionName'] or '(anon:%d)'%n['callFrame']['lineNumber']; S[f]=S.get(f,0)+v; seen=set(); j=i
    while j is not None:
        g=nodes[j]['callFrame']['functionName'] or '(anon:%d)'%nodes[j]['callFrame']['lineNumber']
        if g not in seen: seen.add(g); T[g]=T.get(g,0)+v
        j=par.get(j)
tot=sum(selfs.values()); print('total s',round(tot/1e6,2)); print('SELF', ', '.join('%s %.2f'%(f,v/1e6) for f,v in sorted(S.items(),key=lambda z:-z[1])[:N])); print('TOTAL', ', '.join('%s %.2f'%(f,v/1e6) for f,v in sorted(T.items(),key=lambda z:-z[1])[:2*N]))
