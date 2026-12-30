import json,sys,collections
p=json.load(open(sys.argv[1])); a,b=float(sys.argv[2])*1e6,float(sys.argv[3])*1e6; N={n['id']:n for n in p['nodes']}; par={}
for n in p['nodes']:
    for c in n.get('children',[]): par[c]=n['id']
t=0; selfs=collections.Counter(); incl=collections.Counter(); tot=0
for s,d in zip(p['samples'],p['timeDeltas']):
    t+=d
    if t<a or t>b: continue
    tot+=d; seen=set(); i=s; f=N[i]['callFrame']; selfs[f['functionName']+':'+str(f['lineNumber']+1)]+=d
    while i in N:
        f=N[i]['callFrame']; k=f['functionName']+':'+str(f['lineNumber']+1)
        if k not in seen: incl[k]+=d; seen.add(k)
        if i not in par: break
        i=par[i]
print('total',round(tot/1e6,2),'s'); print('SELF'); [print('  ',k[:60].ljust(60),round(v/1e6,2)) for k,v in selfs.most_common(16)]
print('INCL'); [print('  ',k[:60].ljust(60),round(v/1e6,2)) for k,v in incl.most_common(int(sys.argv[4]) if len(sys.argv)>4 else 40)]
