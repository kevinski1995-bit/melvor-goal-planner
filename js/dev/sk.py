import sys,json,re; sys.path.insert(0,'/home/user/gpd/engine'); import window as W, numpy as np
g=sys.argv[1]; K=dict(json.load(open('/tmp/kinds.json'))); d=W.load('/tmp/p0_%s.json'%g); s,f,x=W.solve(d,len(d['edges'])-1); t=np.array(d['col']['t'])[x.use]; N=d['col']['n']; m={}
for v,j,q in zip(x.values(),x.use,t):
    if q*v>1:
        n=N[j].split(' ')[0]; k=K.get(N[j]) or K.get(n) or N[j][:50]; m[k]=m.get(k,0)+q*v
for n,v in sorted(m.items(),key=lambda z:-z[1])[:30]: print('%.2f'%(v/3600),n)
