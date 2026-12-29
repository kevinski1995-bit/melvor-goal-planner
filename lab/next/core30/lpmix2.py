#!/usr/bin/env python3
"""lpmix2.py (like lpmix.py, in two parts: LATE=name:level,... = familiars that need this level of Summoning; what comes before has to bring the experience for it) <mix json> [also: skills whose XP of the plan is needed as well, commas] [no: parts of names that are not allowed]: the least time for the rest of a plan (x_mix.js) as a linear program, and the mix it takes, next to the plan"""
import json,sys,numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
D=json.load(open(sys.argv[1])); I=D['items']; SK=D['skills']; n=len(I); ns=len(SK); also=[x for x in (sys.argv[2] if len(sys.argv)>2 else '').split(',') if x]; no=[x for x in (sys.argv[3] if len(sys.argv)>3 else '').split(',') if x]
sh=lambda s:s.split(':')[-1]
C=[c for c in D['cols'] if not any(z in c['key']+c['name'] for z in no)]
gi={int(i):q for i,q in D['goal']['items']}; gx={int(s):x for s,x in D['goal']['xp']}; gf={int(s):x for s,x in (D['goal'].get('fill') or [])}
R=[];K=[];V=[];cost=[];lab=[]; GP=n; HP=n+1; XP=n+2; PO=n+2+ns; m=n+2+2*ns
def col(t,l,ent):
    k=len(cost); cost.append(t); lab.append(l)
    for r,q in ent:
        if q: R.append(r);K.append(k);V.append(q)
import os
LT=[z.split(':') for z in os.environ.get('LATE','Devil:5346332').split(',') if z]; SM=[k for k,x in enumerate(SK) if 'Summoning' in x][0]; LT=sorted([(float(b),a) for a,b in LT]); STEP=[0]+[b for b,_ in LT]; NP=len(STEP); m0=m; m=m+NP-1
for c0 in C:
  for ph in range(NP):
    if any(a in c0['key']+c0['name'] for b,a in LT[ph:]): continue
    c=dict(c0); c['ph']=ph
    col(1.0,('do',c),[(i,q) for i,q in c['it']]+[(GP,c['gp']),(HP,-c['need'])]+[(XP+s,x) for s,x in c['xp'] if not(c.get('late') and s==c['skill'])]+[(PO+c['skill'],c['pool'])]+[(m0+q,x) for q in range(ph,NP-1) for s,x in c['xp'] if s==SM])      # late: with the level 99 of the skill, whose XP must have come before
seed=[i for i,x in enumerate(I) if x.endswith('_Seed') or x.endswith('_Seeds') or x.endswith(':Bird_Nest') or x.endswith(':Herb_Sack')]
for i in range(n):
    if D['sell'][i]>0 and i not in seed and i not in gi and not I[i].endswith('_Herb') and 'Potion' not in I[i]: col(0,('sell',I[i]),[(i,-1),(GP,D['sell'][i])])
    if D['mat'] and D['mat'][i] and D['mat'][i]>0: col(0,('buy',I[i]),[(i,1),(GP,-D['mat'][i])])
    if I[i].endswith('_Herb'): col(0,('herb',I[i]),[(i,1)])
for z in D['glove']: col(0,('glove',I[z['i']]),[(z['i'],z['q']),(GP,-z['gp'])])
for i,h in D['food']: col(0,('eat',I[i]),[(i,-1),(HP,h)])
b=np.full(m,-1e12); 
for i in range(n): b[i]=gi.get(i,0)-D['it0'][i]
b[GP]=-D['gp0']; b[HP]=0
for f in D['fix']:
    for i,q in f['it']: b[i]-=q
    b[GP]-=f['gp']
    for s,x in f['xp']: b[XP+s]-=0
for i in range(n): b[i]=min(b[i],1e12)
for s,x in gx.items(): b[XP+s]=x-D['xp0'][s]
for a in also:
    a,_,to=a.partition('='); s=[k for k,x in enumerate(SK) if a in x][0]; b[XP+s]=(float(to) if to else D['xpE'][s])-D['xp0'][s]
for s,x in gf.items(): b[PO+s]=x-D['pool0'][s]
for q in range(NP-1): b[m0+q]=STEP[q+1]-D['xp0'][SM]
A=coo_matrix((V,(R,K)),shape=(m,len(cost))).tocsr(); r=linprog(np.array(cost),A_ub=-A,b_ub=-b,bounds=(0,None),method='highs')
if r.status: print(r.message); sys.exit()
free=sum(z['t'] for z in D['free'])/3600; print('columns',len(cost),'| the program %.1f h, the plan %.1f h (without fights, course, purchases)'%(r.fun/3600,free))
L=sorted([(x,l) for x,l in zip(r.x,lab) if l[0]=='do' and x>360],key=lambda z:-z[0])
for x,l in L[:26]:
    c=l[1]; print('%d %7.1f h  %-44s'%(c['ph'],x/3600,('99:' if c.get('late') else '')+sh(c['key'])+c['name']),' '.join('%s +%.0fk/h'%(sh(SK[s]),y*3.6) for s,y in c['xp'] if y),'gp %.0fk/h'%(c['gp']*3.6),'pool %.0fk/h'%(c['pool']*3.6) if c['pool'] else '')
json.dump([dict(ph=l[1]['ph'],late=l[1].get('late',0),key=l[1]['key'],c=l[1]['c'],name=l[1]['name'],skill=l[1]['skill'],t=float(x)) for x,l in zip(r.x,lab) if l[0]=='do' and x>30],open(sys.argv[1].replace('.json','_sol.json'),'w')); json.dump({I[int(k[1])] if False else k[1]:float(x) for x,k in zip(r.x,lab) if k[0]=='sell' and x>1},open(sys.argv[1].replace('.json','_sell.json'),'w'))
y=-r.ineqlin.marginals; print('prices: hours for 1M XP:',' '.join('%s %.2f'%(sh(SK[s]),y[XP+s]*1e6/3600) for s in range(ns) if y[XP+s]>1e-12),'| pool 1M:',' '.join('%s %.2f'%(sh(SK[s]),y[PO+s]*1e6/3600) for s in range(ns) if y[PO+s]>1e-12),'| 1M GP %.3f h'%(y[GP]*1e6/3600),'| early Summoning',' '.join('%.2f'%(y[m0+q]*1e6/3600) for q in range(NP-1)))
q=sorted([(x,l) for x,l in zip(r.x,lab) if l[0] in('sell','buy','glove') and x>1],key=lambda z:-z[0])[:10]; print('trade:',', '.join('%s %s %.0f'%(l[0],sh(l[1]),x) for x,l in q))
by={}
for z in D['free']: by[sh(z['n'])]=by.get(sh(z['n']),0)+z['t']/3600
print('the plan:',', '.join('%s %.1f'%(k,v) for k,v in sorted(by.items(),key=lambda z:-z[1])[:22]))
