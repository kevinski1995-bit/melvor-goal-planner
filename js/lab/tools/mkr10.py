#!/usr/bin/env python3
"""mkr10.py <old firsts.json> <new firsts.json> <new mixes.json> <mended log,log..> <folder with plans name_seed.json>..: like mkr9.py, but an old plan counts with what it takes once it is mended for the new rules (lines MIX of mixrep.sh), not with what it was stored with"""
import json,sys,os,collections
F,G,O,logs,*DD=sys.argv[1:]; T=json.load(open('/tmp/m17/dist_332/tables.json')); X=T['xpt']
def key(g):
    if g['t']=='item': return [g['item'],g['qty']]
    if g['t']=='level': return ['skill:'+g['skill'],X[g['level']-1]]
    if g['t']=='pool': return ['pool:'+g['skill'],g['xp']]
    if g['t']=='all': return ['all:'+str(g['level'])+('m' if g.get('mastery') else ''),1]
    if g['t']=='dungeon': return ['dungeon:'+g['dungeon'],g['qty']]
    raise SystemExit('no entry for '+str(g))
M={}
for f in logs.split(','):
    for l in open(f):
        x=l.split()
        if l.startswith('MIX ') and 'mended' in x:
            try: M[x[1]]=float(x[x.index('mended')+1])
            except ValueError: M[x[1]]=1e9
q=json.load(open(F)); L=q['mixes']; n0=len(L); C=collections.defaultdict(list); sk=lambda l: sorted(map(str,l))
for D in DD:
    for f in os.listdir(D):
        d=json.load(open(D+'/'+f)); C[f[:-5].rsplit('_',1)[0]].append((d['plan']['seconds'],D+'/'+f))
put=kept=0; t0=t1=0
for n,l in sorted(C.items()):
    l.sort(); d=json.load(open(l[0][1])); assert all(isinstance(g,list) for g in d['plan']['genes']); z={'for':[key(g) for g in d['goals']],'genes':json.dumps(d['plan']['genes'],separators=(',',':')),'secs':d['plan']['seconds'],'farm':1}
    same=[i for i,y in enumerate(L) if sk(y['for'])==sk(z['for']) and y.get('farm')]
    if not same: L.append(z); put+=1; print('new',n); continue
    i=min(same,key=lambda i:L[i]['secs']); old=M.get(n,L[i]['secs']/3600)*3600; t0+=old
    if z['secs']<old: L[i]=z; put+=1; t1+=z['secs']
    else: kept+=1; t1+=old; print('kept the old plan for',n,round(old/3600,2),round(z['secs']/3600,2))
q['mixes']=L; json.dump(L,open(O,'w'),separators=(',',':')); json.dump(q,open(G,'w'),separators=(',',':')); print(n0,'->',len(L),'plans, put',put,'kept',kept,'hours %.1f -> %.1f'%(t0/3600,t1/3600),'bytes',os.path.getsize(F),'->',os.path.getsize(G))
