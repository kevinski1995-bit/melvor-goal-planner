import json,sys,numpy as np
from scipy.optimize import linprog
def load(f,at): 
    d=json.load(open(f)); return d['items'],[(r['key'],r['v'],r['gp']) for r in d['res'][at] if 'v' in r]
def lp(items,R,need=100.0,show=True,tag=''):
    A=np.array([r[1] for r in R]).T
    s=linprog(np.ones(len(R)),A_ub=-A,b_ub=-need*np.ones(len(items)),bounds=(0,None),method='highs')
    if s.status!=0: print(tag,'no',s.message[:60]); return
    print(tag,'total %.1f h'%s.fun,[(R[i][0].split(':',1)[1].replace('melvorD:','').replace('melvorF:',''),round(x,1)) for i,x in enumerate(s.x) if x>0.05])
    y=-s.ineqlin.marginals; print('   tight:',[(items[i].split(':')[1],round(need*v,1)) for i,v in enumerate(y) if v>1e-6])
for fa,aa in (('matA.json','20.6'),('matA.json','60')):
    it,RA=load(fa,aa); lp(it,[r for r in RA if not r[0].startswith('combat')],tag='thieving only '+aa)
for fb,bb in (('matB.json','20'),('matB.json','34')):
    it,RB=load(fb,bb); lp(it,[r for r in RB if r[0].startswith('combat')],tag='combat only '+bb)
    for aa in ('20.6','60'):
        it,RA=load('matA.json',aa); lp(it,[r for r in RA if not r[0].startswith('combat')]+[r for r in RB if r[0].startswith('combat')],tag='both %s/%s'%(aa,bb))
