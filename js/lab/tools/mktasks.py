# mktasks.py: the tasks of the town (js/lab/tools/tasks.json) as goals of the library: lib.json `many` (one item, so many pieces), `times` (a dungeon so many times), `tasks` (several things at once)
import json,sys
T=json.load(open('/home/user/gpd/js/tables.json')); L=json.load(open('/home/user/gpd/js/lib.json')); Z=json.load(open('/tmp/m17/tasks.json')); I={x:i for i,x in enumerate(T['items'])}
open_=set(a['mon'] for a in T['acts'] if a.get('kind')=='combat' and a.get('dung') is None); lair={}
for d in T['dung']:
    n={}
    for m,q in d['mons']: n[m]=n.get(m,0)+q
    for m,q in n.items():
        if m not in open_ and '/' not in d['id'] and 'dung_'+d['id'].split(':')[1] in T['goals']: lair.setdefault(m,(d['id'],q))
many={}; times={}; tasks=[]; left=[]
for z in Z:
    p=[]
    for g in z['goals']:
        if g['t']=='item': p.append([g['item'],g['qty']] if g['item'] in I else None)
        elif g['t']=='xp': p.append(['skill:'+g['skill'],g['xp']])
        else: m=lair.get(g['monster']); p.append(['cleared:'+m[0],-(-g['qty']//m[1])] if m else None)
    if any(x is None for x in p): left.append(z['id']+' '+', '.join((g.get('item') or g.get('monster') or '?').split(':')[-1] for g,x in zip(z['goals'],p) if x is None)); continue
    u=dict()      # (the same thing twice counts once, the larger amount)
    for i,q in p: u[i]=max(q,u.get(i,0))
    p=[[i,q] for i,q in u.items()]
    if len(p)==1 and p[0][0].startswith('cleared:'): times.setdefault(p[0][0].split(':',1)[1],set()).add(p[0][1])
    elif len(p)==1 and p[0][1]==1: pass
    elif len(p)==1: many.setdefault(p[0][0],set()).add(p[0][1])
    else: tasks.append([z['id'].replace('CasualTask','Casual')+'t',p])
T5={k.split('_')[-1] for k in []}
print('many',len(many),'items',sum(map(len,many.values())),'goals; times',{k.split(':')[1]:sorted(v) for k,v in times.items()}); print('tasks',len(tasks)); print('left out',len(left)); print(' | '.join(left)[:2500])
L['many']=[[k,sorted(v)] for k,v in many.items()]; L['times']=[[k,sorted(x for x in v if x>=200)] for k,v in times.items() if any(x>=200 for x in v)]; L['tasks']=tasks
if len(sys.argv)>1: json.dump(L,open(sys.argv[1],'w')); print('written')
