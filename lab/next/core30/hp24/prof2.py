import json,sys,collections
def load(f):
    p=json.load(open(f)); nodes={n['id']:n for n in p['nodes']}; par={}
    for n in p['nodes']:
        for c in n.get('children',[]): par[c]=n['id']
    tot=collections.Counter(); T=0
    for s,d in zip(p['samples'],p['timeDeltas']):
        T+=d; seen=set(); x=s
        while x is not None:
            k=nodes[x]['callFrame']['functionName'] or '(anon):'+str(nodes[x]['callFrame']['lineNumber'])
            if k not in seen: tot[k]+=d; seen.add(k)
            x=par.get(x)
    return tot,T
a,Ta=load(sys.argv[1]); b,Tb=load(sys.argv[2]); n=int(sys.argv[3]) if len(sys.argv)>3 else 70
K=sorted(set(a)|set(b),key=lambda k:-max(a[k]/Ta,b[k]/Tb))[:n]
print('seconds in all',round(Ta/1e6,1),round(Tb/1e6,1))
for i in range(0,len(K),3): print('   '.join(f'{k[:26]:26s} {a[k]/1e6:6.1f} {b[k]/1e6:6.1f}' for k in K[i:i+3]))
