#!/usr/bin/env python3
"""mkrn9.py <js> <plans> <parts> <tag> <seeds, comma>: <tag>.json.gz (goals file for renew6.js) and <tag>.q: every goal that is a potion, from its stored plan and from the plan of Herblore Potion I with the potion brewed under it (a random tier now and then: rule of p61e)"""
import sys,json,gzip,glob,os
J,P,N,tag,SE=sys.argv[1:6]; N=int(N); load=lambda g: json.load(open(f'{P}/{g}.json')); T=json.load(open(f'/tmp/m17/{J}/tables.json')); I=T['items']; H=load('item_Herblore_Potion_I'); A={}; S=[]
by={}
for a in T['acts']:
    if a.get('tiers') and a['skill']==T['skills'].index('melvorD:Herblore'):
        for i in a['tiers']: by[i]=a
for f in sorted(glob.glob(f'{P}/item_*_Potion_*.json')):
    g=os.path.basename(f)[:-5]; d=load(g); i=T['goals'][d['goal']]['items'][0][0]; a=by.get(i)
    if not a: print('no recipe',g); continue
    n=a['tiers'].index(i); alts=[['old',d['genes']]]; b={k:v for k,v in d.items() if k not in('way','events')}
    if n>0:
        x=['do',a['id'],'Herblore_Potion_I',['have',I[i],1],1]; alts.append(['rn-luck',H['genes']+[x]]); one=f'{P}/{g.rsplit("_",1)[0]}_I.json'
        if os.path.exists(one) and 'Herblore_Potion' not in g: alts.append(['rn-both',load(g.rsplit('_',1)[0]+'_I')['genes']+H['genes']+[x]])
    A[g]={'base':b,'alts':alts}; h=d['seconds']/3600; S.append((min(110,50+0.6*h),g))
gzip.open(f'/tmp/m17/{tag}.json.gz','wt').write(json.dumps(A)); Q=[[0,[]] for _ in range(N)]
for s,g,z in sorted(((s,g,z) for s,g in S for z in SE.split(',')),reverse=True):
    p=min(Q,key=lambda t:t[0]); p[0]+=1.3*s+10; p[1].append(f'cd /tmp/m17; node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 renew6.js /tmp/m17/{J}/ /tmp/m17/{tag}.json.gz {g} {int(s)} {tag} {z} 2>&1')
m=max(len(t[1]) for t in Q); out=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while out[-1]=='true': out.pop()
open(f'/tmp/m17/{tag}.q','w').write('\n'.join(out)+'\n'); print(len(A),'goals',len(S)*len(SE.split(',')),'runs',len(out),'lines, longest',round(max(t[0] for t in Q)/60,1),'min')
