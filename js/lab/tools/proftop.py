import json,sys,collections
p=json.load(open(sys.argv[1])); nodes={n['id']:n for n in p['nodes']}; par={}
for n in p['nodes']:
    for c in n.get('children',[]): par[c]=n['id']
dt=p['timeDeltas']; selft=collections.Counter(); tot=collections.Counter()
for s,d in zip(p['samples'],dt):
    f=nodes[s]['callFrame']; selft[f['functionName']+':'+str(f['lineNumber']+1)]+=d; seen=set(); x=s
    while x is not None:
        f=nodes[x]['callFrame']; k=f['functionName']+':'+str(f['lineNumber']+1)
        if k not in seen: tot[k]+=d; seen.add(k)
        x=par.get(x)
T=sum(dt); print('total %.1f s'%(T/1e6)); n=int(sys.argv[2]) if len(sys.argv)>2 else 14
print('SELF',', '.join('%s %.0f%%'%(k,100*v/T) for k,v in selft.most_common(n))); print('TOTAL',', '.join('%s %.0f%%'%(k,100*v/T) for k,v in tot.most_common(2*n+6)))
