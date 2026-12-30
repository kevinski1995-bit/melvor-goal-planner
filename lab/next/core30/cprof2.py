import json,sys,collections
"""cprof2.py <file.cpuprofile> <from s> <to s> <function>: only the samples below that function: own time by function, and the direct callees of it with everything below them"""
p=json.load(open(sys.argv[1])); a,b=float(sys.argv[2])*1e6,float(sys.argv[3])*1e6; root=sys.argv[4]; N={n['id']:n for n in p['nodes']}; par={}
for n in p['nodes']:
    for c in n.get('children',[]): par[c]=n['id']
t=0; tot=0; under=0; selfs=collections.Counter(); kids=collections.Counter(); gc=0; last=False
nm=lambda i:N[i]['callFrame']['functionName']+':'+str(N[i]['callFrame']['lineNumber']+1)
for s,d in zip(p['samples'],p['timeDeltas']):
    t+=d
    if t<a or t>b: continue
    tot+=d
    if N[s]['callFrame']['functionName']=='(garbage collector)':
        if last: gc+=d
        continue
    st=[]; i=s
    while True:
        st.append(i)
        if i not in par: break
        i=par[i]
    names=[N[j]['callFrame']['functionName'] for j in st]; last=root in names
    if not last: continue
    under+=d; k=names.index(root); selfs[nm(s)]+=d; kids[nm(st[k-1]) if k else '(self)']+=d
print('total',round(tot/1e6,2),'s, below',root,round(under/1e6,2),'s, garbage collection right after it',round(gc/1e6,2)); print('SELF'); [print('  ',k[:60].ljust(60),round(v/1e6,2)) for k,v in selfs.most_common(22)]
print('CALLEES'); [print('  ',k[:60].ljust(60),round(v/1e6,2)) for k,v in kids.most_common(16)]
