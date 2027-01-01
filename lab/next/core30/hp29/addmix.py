# addmix.py <firsts in> <firsts out> <folder> [folder ...]: stored plans for several goals (or one skill) from files {state, goals, plan}; where plans for the same goals are there already the new one comes before them, at most KEEP=2 stay; the same plan is not put in twice
import json,sys,os,glob
a,o,D=sys.argv[1],sys.argv[2],sys.argv[3:]; K=int(os.environ.get('KEEP','2')); d=json.load(open(a)); X=json.load(open('/tmp/m17/dist_669/tables.json'))['xpt']; M=d['mixes']; b0=os.path.getsize(a); n=0; rep=0
def key(g):
    t=g['t']
    return [g['item'],g['qty']] if t=='item' else ['skill:'+g['skill'],X[g['level']-1]] if t=='level' else ['pool:'+g['skill'],g['xp']] if t=='pool' else ['all:'+str(g['level'])+('m' if g.get('mastery') else ''),1] if t=='all' else ['dungeon:'+g['dungeon'],g['qty']]
sk=lambda l: json.dumps(sorted(map(str,l)))
for D_ in D:
    for f in sorted(glob.glob(D_+'/*.json')):
        x=json.load(open(f)); g=x['plan']['genes']; assert all(isinstance(y,list) for y in g),f
        z={'for':[key(y) for y in x['goals']],'genes':json.dumps(g,separators=(',',':'),ensure_ascii=False),'secs':x['plan']['seconds'],'farm':1}; k=sk(z['for']); old=[i for i,m in enumerate(M) if m.get('farm') and sk(m['for'])==k]
        if any(M[i]['genes']==z['genes'] for i in old): print('there already',f); continue
        if old:
            rep+=1; print(os.path.basename(f),'before',[round(M[i]['secs']/3600,1) for i in old],'now',round(z['secs']/3600,1)); i=old[0]; M.insert(i,z); old=[j+1 for j in old]
            for j in reversed(old[K-1:]): del M[j]
        else: M.append(z)
        n+=1
json.dump(d,open(o,'w'),separators=(',',':'),ensure_ascii=False); print(n,'added,',rep,'of them for goals that had a plan; mixes',len(M),'bytes',b0,'->',os.path.getsize(o))
