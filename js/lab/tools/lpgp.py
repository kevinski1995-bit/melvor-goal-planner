import json,sys,numpy as np
from scipy.optimize import linprog
from scipy.sparse import lil_matrix
D=json.load(open(sys.argv[1])); rule=sys.argv[2]=='rule'; skip=[s for s in (sys.argv[3].split(',') if len(sys.argv)>3 else []) if s]
raw={}
for f in ('melvorDemo.json','melvorFull.json'):
    d=json.load(open('/tmp/melvor_game/'+f))
    for it in d['data'].get('items',[]):
        s=it.get('sellsFor'); k=it['id'] if ':' in it['id'] else d['namespace']+':'+it['id']
        raw[k]=s if isinstance(s,(int,float)) else (s or {}).get('quantity',0) if (s or {}).get('currency','melvorD:GP')=='melvorD:GP' else 0
I=D['items']; nI=len(I); sell=[max(0,x) for x in D['sell']] if rule else [raw.get(i,0) for i in I]
herb=[i for i,x in enumerate(I) if x.endswith('_Herb')]
if rule:
    for i in herb: sell[i]=0
cols=[c for c in D['cols'] if c['die']==0 and not any(s in c['key'] or s==c['kind'] for s in skip)]
rows=nI+1; n=len(cols); V=[]; # (time, gp, [(row,q)])
for c in cols: V.append((1.0,c['gp'],[(i,q) for i,q in c['it']]+([(nI,-c['need'])] if c['need'] else []),'do',c))
for z in D['shop']: V.append((0,-z['gp'],[(z['i'],z['q'])]+[(j,-x) for j,x in z['cost']],'buy',I[z['i']]))
for z in D['glove']: V.append((0,-z['gp'],[(z['i'],z['q'])],'buy',I[z['i']]))
for i in range(nI):
    if sell[i]>0: V.append((0,sell[i],[(i,-1)],'sell',I[i]))
for i,h in D['food']: V.append((0,0,[(i,-1),(nI,h)],'eat',I[i]))
if rule:
    for i in herb: V.append((0,0,[(i,1)],'free',I[i]))
m=len(V); A=lil_matrix((rows,m)); 
for k,v in enumerate(V):
    for r,q in v[2]: A[r,k]-=q
if '-v' in sys.argv: print(len(cols),'columns')
c=-np.array([v[1] for v in V]); T=np.array([[v[0] for v in V]])
r=linprog(c,A_ub=A.tocsr(),b_ub=np.zeros(rows),A_eq=T,b_eq=[1.0],bounds=(0,None),method='highs')
print(sys.argv[1].split('_')[-1],'rule' if rule else 'every item may be sold','| without',skip,'| best mix',round(-r.fun*3600/1000,1),'k GP/h',r.message[:40])
for k,v in enumerate(V):
    if v[3]=='do' and r.x[k]>1e-4: print('   %5.1f %% of the time %s %s'%(100*r.x[k],v[4]['key'],v[4]['gear']))
print('   goods per hour:', ', '.join('%s %.4g %s'%(v[3],r.x[k]*3600,v[4].split(':')[-1]) for k,v in enumerate(V) if v[3]!='do' and r.x[k]*3600>0.05)[:900])
y=-r.ineqlin.marginals; g=-r.fun
# value of every column at these prices: what each one brings alone when its inputs are bought at the prices of the mix
L=[]
for k,v in enumerate(V):
    if v[3]!='do': continue
    w=v[1]+sum(q*y[i] for i,q in v[2]); L.append((w*3.6,v[4]['kind'],v[4]['key'],v[4]['gear']))
L.sort(key=lambda z:-z[0]); seen=set(); n=0
for w,kd,key,gear in L:
    b=key.split('+')[0]
    if b in seen: continue
    seen.add(b); n+=1
    if n>int(sys.argv[4] if len(sys.argv)>4 else 14): break
    print('      %7.1fk/h %-10s %s'%(w,kd,key.replace('melvorF:','').replace('melvorD:','')[:70]))
