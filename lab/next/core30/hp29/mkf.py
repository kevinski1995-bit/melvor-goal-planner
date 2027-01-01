# mkf.py <base firsts> <sel.json> <cand.list> <at folder> <notes folder> <out>: the stored mixtures anew: those for other things than skills as they are in the base, then the chosen ones for skills (mksel.py) with their notes (139) and with `at` (147)
import json,sys,os,re
base,sel,CL,AT,ND,out=sys.argv[1:7]; d=json.load(open(base)); X=json.load(open('/tmp/m17/dist_669/tables.json'))['xpt']; 
def bare(x):
    if not isinstance(x,list): return x
    x=x[:8]
    while len(x)>4 and x[-1] in ('',0,None,[]): x=x[:-1]
    return x
norm=lambda g: json.dumps(g,separators=(',',':'),ensure_ascii=False); core=lambda g: norm([bare(x) for x in g])
skill=lambda z: all(re.match(r'skill:|all:\d+$',x[0]) for x in z['for']); M=d['mixes']; rest=[z for z in M if not skill(z)]; old={core(json.loads(z['genes'])):z for z in M if skill(z)}
L=[]; bad=0
for n,f in json.load(open(sel)):
    j=json.load(open(f)); g=j['plan']['genes']; z=old.get(core(g)); at=json.load(open(f'{AT}/{n}.json'))['at']; T_=json.load(open(f'{AT}/{n}.json'))['T']
    if z: z=dict(z)
    else:
        p=f'{ND}/{n}.json'
        if os.path.exists(p): h=json.load(open(p))['plan']['genes']; assert core(h)==core(g),n; g=h
        else: bad+=1
        z={'for':[['skill:'+y['skill'],X[y['level']-1]] if y['t']=='level' else ['all:'+str(y['level']),1] for y in j['goals']],'genes':norm(g),'secs':max(j['plan']['seconds'],T_),'farm':1}
    z['at']=at; L.append(z)
L.sort(key=lambda z:(-len(z['for']),str(z['for']),z['secs'])); d['mixes']=rest+L; json.dump(d,open(out,'w'),separators=(',',':'),ensure_ascii=False); print(len(rest),'for other things,',len(L),'for skills,',bad,'without notes; order',len(d.get('order') or {}),'bytes',os.path.getsize(base),'->',os.path.getsize(out))
