#!/usr/bin/env python3
"""mkr11.py <old firsts.json> <new firsts.json> <new mixes.json> <folder with plans name.json>: every list of goals gets all the new plans that were made for it (one for each start), and its old ones go (mkr10.py put only the best one in and left an old one beside it). Lists without a new plan keep what they have"""
import json,sys,os,collections
F,G,O,D=sys.argv[1:]; T=json.load(open('/tmp/m17/dist_332/tables.json')); X=T['xpt']
def key(g):
    if g['t']=='item': return [g['item'],g['qty']]
    if g['t']=='level': return ['skill:'+g['skill'],X[g['level']-1]]
    if g['t']=='pool': return ['pool:'+g['skill'],g['xp']]
    if g['t']=='all': return ['all:'+str(g['level'])+('m' if g.get('mastery') else ''),1]
    if g['t']=='dungeon': return ['dungeon:'+g['dungeon'],g['qty']]
    raise SystemExit('no entry for '+str(g))
sk=lambda l: json.dumps(sorted(map(str,l))); q=json.load(open(F)); L=q['mixes']; N=collections.OrderedDict()
for f in sorted(os.listdir(D)):
    d=json.load(open(D+'/'+f)); assert all(isinstance(g,list) for g in d['plan']['genes']),f; z={'for':[key(g) for g in d['goals']],'genes':json.dumps(d['plan']['genes'],separators=(',',':')),'secs':d['plan']['seconds'],'farm':1}
    l=N.setdefault(sk(z['for']),[]); 
    if not any(y['genes']==z['genes'] for y in l): l.append(z)
old=collections.defaultdict(list)
for y in L:
    if y.get('farm'): old[sk(y['for'])].append(y['secs']/3600)
new=[y for y in L if not y.get('farm') or sk(y['for']) not in N]; kept=len(new)
for k,l in N.items():
    l.sort(key=lambda z:z['secs']); new+=l
    if old[k] and l[0]['secs']/3600>min(old[k])+0.05: print('longer than before',k[:100],round(min(old[k]),2),'->',round(l[0]['secs']/3600,2))
q['mixes']=new; json.dump(new,open(O,'w'),separators=(',',':')); json.dump(q,open(G,'w'),separators=(',',':')); print(len(L),'->',len(new),'plans for',len({sk(y['for'])+str(y.get('farm')) for y in new}),'lists, kept',kept,'bytes',os.path.getsize(F),'->',os.path.getsize(G), 'best per list %.1f -> %.1f h'%(sum(min(v) for v in old.values()),sum(l[0]['secs'] for l in N.values())/3600))
