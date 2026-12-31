#!/usr/bin/env python3
"""mkr9.py <old mixes.json> <new mixes.json> <old firsts.json> <new firsts.json> <plan file> ..: the stored plans for several goals and more of them (each with plots), the steps as text (pmc178); a plan for the same goals as an old one takes its place when it is shorter"""
import json,sys,os
T=json.load(open('/tmp/m17/dist_332/tables.json')); A,O,F,G=sys.argv[1:5]; L=json.load(open(A)); X=T['xpt']; n0=len(L)
def key(g):
    if g['t']=='item': return [g['item'],g['qty']]
    if g['t']=='level': return ['skill:'+g['skill'],X[g['level']-1]]
    if g['t']=='pool': return ['pool:'+g['skill'],g['xp']]
    if g['t']=='all': return ['all:'+str(g['level'])+('m' if g.get('mastery') else ''),1]
    if g['t']=='dungeon': return ['dungeon:'+g['dungeon'],g['qty']]
    raise SystemExit('no entry for '+str(g))
for z in L:
    if not isinstance(z['genes'],str): z['genes']=json.dumps(z['genes'],separators=(',',':'))
S=open(A+'.txt').read().split('\n') if os.path.exists(A+'.txt') else []
for f in sys.argv[5:]:
    d=json.load(open(f)); d=d.get('plan',d) if 'goals' not in d else d; assert all(isinstance(g,list) for g in d['genes']),f
    z={'for':[key(g) for g in d['goals']],'genes':json.dumps(d['genes'],separators=(',',':')),'secs':d['seconds'],'farm':1}; same=[i for i,y in enumerate(L) if sorted(map(str,y['for']))==sorted(map(str,z['for'])) and y.get('farm')]
    if same and min(L[i]['secs'] for i in same)<=z['secs']: print('kept the old plan for',os.path.basename(f)); continue
    if same: i=min(same,key=lambda i:L[i]['secs']); print('in place of %.1f h: %s %.1f h'%(L[i]['secs']/3600,os.path.basename(f),z['secs']/3600)); L[i]=z
    else: L.append(z)
    S.append(f)
json.dump(L,open(O,'w'),separators=(',',':')); open(O+'.txt','w').write('\n'.join(S)); q=json.load(open(F)); q['mixes']=L; json.dump(q,open(G,'w'),separators=(',',':')); print(n0,'->',len(L),'plans,',os.path.getsize(O),'bytes; firsts',os.path.getsize(F),'->',os.path.getsize(G))
