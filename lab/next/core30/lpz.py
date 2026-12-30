#!/usr/bin/env python3
"""lpx.py <lpx json>: the program of x_lpx.js; writes <json>_sol.json: for each step its variants with shares and phase, and the free columns with their hours"""
import json,sys,numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
D=json.load(open(sys.argv[1])); S=D['steps']; F=D['free']; nr=len(D['ring']); K=len(S); GP=K; XA=K+1; XT=K+2; RI=K+3; NI=RI+nr; W=D['want']; m=K+3+nr+len(W)
R=[];C=[];V=[];cost=[];lab=[]
def col(t,l,ent):
    k=len(cost); cost.append(t); lab.append(l)
    for r,q in ent:
        if q: R.append(r);C.append(k);V.append(q)
for s,z in enumerate(S):
    for v in z['l']:
        for ph in 'AB':
            if not v[ph]: continue
            col((v['T']+max(0,v['M']))/3600,('step',s,v,ph),[(s,1),(GP,v['G']/1e6),(XT,v['X']/1e6)]+([(XA,v['X']/1e6)] if ph=='A' else [])+[(RI+i,q) for i,q in enumerate(v['R'])])
import os
NO=[z.split('/') for z in os.environ.get('NO','').split(',') if z]
for v in F:
    if any(a in v['key'] and b in (v['name'] or '') for a,b in NO): continue
    for ph in 'AB':
        if ph=='A' and not v['A']: continue
        col(1+v['M'],('free',v,ph),[(GP,v['G']*3600/1e6),(XT,v['X']*3600/1e6)]+([(XA,v['X']*3600/1e6)] if ph=='A' else [])+[(RI+i,q*3600) for i,q in enumerate(v['R'])]+[(NI+i,q*3600) for i,q in enumerate(v['Q'])])
b=np.zeros(m); b[:K]=1; g0=sum(z['g'] for z in S)+sum(z['g'] for z in D['gone'])+sum(z['g'] for z in D['make'])
b[GP]=-(D['gpE']-g0)/1e6; b[XA]=(D['XL']-D['xfix'])/1e6; b[XT]=(D['top']-D['xfix'])/1e6; b[RI:NI]=1; b[NI:]=[max(0,w) for w in W]
A=coo_matrix((V,(R,C)),shape=(m,len(cost))).tocsr(); r=linprog(np.array(cost),A_ub=-A,b_ub=-b,bounds=(0,None),method='highs')
if r.status: print(r.message); sys.exit()
y=-r.ineqlin.marginals; old=sum(z['d'] for z in S)+sum(z['d'] for z in D['gone'])+sum(z['d'] for z in D['make'])
print('rows %d columns %d | the program %.1f h, in the plan %.1f h (steps %.1f, training %.1f, making %.1f) -> plan of about %.1f h'%(m,len(cost),r.fun,old/3600,sum(z['d'] for z in S)/3600,sum(z['d'] for z in D['gone'])/3600,sum(z['d'] for z in D['make'])/3600,D['T']/3600-old/3600+r.fun))
print('prices: 1M GP %.3f h, 1M XP %.2f h, early %.2f h, rare %s h'%(y[GP],y[XT],y[XA],' '.join('%.1f'%q for q in y[RI:NI]))); print('items that cost: ',', '.join('%s %.2f h (want %.0f)'%(D['gi'][i].split(':')[-1],y[NI+i],W[i]) for i in range(len(W)) if y[NI+i]>1e-4))
sol={'steps':{},'free':[]}
for x,l in zip(r.x,lab):
    if x<1e-6: continue
    if l[0]=='step': sol['steps'].setdefault(str(S[l[1]]['k']),[]).append([l[3],l[2]['c'],float(x),l[2]['name']])
    else: sol['free'].append([l[2],l[1]['key'],l[1]['c'],float(x),l[1]['name'],l[1]['skill'],l[1]['G']*3.6,l[1]['X']*3.6,l[1]['R']])
json.dump(sol,open(sys.argv[1].replace('.json','_sol.json'),'w'))
sh=lambda s:s.split(':')[-1]
for z in sorted(S,key=lambda z:-z['d'])[:int(sys.argv[2]) if len(sys.argv)>2 else 22]:
    print('%6.1f h %-22s %-28s ->'%(z['d']/3600,sh(z['key']),z['name'] or '-'),', '.join('%s %.0f%% %s'%(q[0],100*q[2],q[3] or '-') for q in sol['steps'].get(str(z['k']),[])))
print('free:',', '.join('%s %.1f h %s%s (gp %.0fk/h, xp %.0fk/h)'%(q[0],q[3],sh(q[1]),q[4],q[6],q[7]) for q in sorted(sol['free'],key=lambda q:-q[3]) if q[3]>0.05))
