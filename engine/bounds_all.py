"""Proven lower bounds for the stored plans:  python3 bounds_all.py goal,goal..|plain [seconds per goal for branch and bound] [oldest age in h]  ->  runs/bounds/<goal>.json
plain = every goal without fighting. A bound stays valid when a better plan is found, so the best one is kept."""
import json,os,re,resource,subprocess,sys,time
import lp_bound as L
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
BV=int(re.search(r'const BV = (\d+)',open(f'{R}/js/bound.js').read()).group(1))
def stored(q,g):      # bounds with an old number may be wrong
    d=json.load(open(q)) if os.path.exists(q) else {}
    return d if d.get('v')==BV else dict(goal=g,v=BV)
FIGHT=('att','str','def','hp','rng','ran','mag','pray','slay','dung','all','mon','kill')
def run(g,secs):
    t=time.time(); f=f'/tmp/lpb_{os.getpid()}.json'; p=json.load(open(f'{R}/runs/plans/{g}.json')); q=f'{R}/runs/bounds/{g}.json'; old=stored(q,g)
    try: subprocess.run(['node','--max-old-space-size=3000',f'{R}/js/bound.js',g,f],check=True,capture_output=True,timeout=300)
    except Exception as e: return print(g,'no program',str(getattr(e,'stderr',e))[-300:],flush=True)
    data=L.load(f); os.remove(f); d=data[0]; n=len(d['c']); _,b,_,_=L.solve(f,4*secs,True,data=data); m=[]
    if b: m=[L.solve(f,secs,only=o,data=data)[1] for o in (None,('z','buy:shop'))]      # all whole numbers, or only levels and shop upgrades (weaker, but solved faster)
    new=max([x for x in [b,*m] if x and x>0] or [0]); lb=max(new,old.get('bound') or 0); u=p['seconds']; os.makedirs(os.path.dirname(q),exist_ok=True)
    json.dump({**old,**dict(goal=g,bound=lb,lp=b,mip=m,plan=u,gap=1-lb/u if u else 0,columns=n,model=p.get('model'),secs=round(time.time()-t,1),time=time.time())},open(q,'w'))
    print('%-14s bound %12.1f s (new %.1f)  plan %12.1f s  gap %5.1f %%  columns %7d  %.0f s'%(g,lb,new,u,100*(1-lb/u if u else 0),n,time.time()-t),flush=True)
if __name__=='__main__':
    secs=float(sys.argv[2]) if len(sys.argv)>2 else 60; G=json.load(open(f'{R}/js/tables.json'))['goals']
    P={g:json.load(open(f'{R}/runs/plans/{g}.json'))['seconds'] for g in G if os.path.exists(f'{R}/runs/plans/{g}.json')}
    for g in sorted((g for g in P if not g.startswith(FIGHT)),key=P.get) if sys.argv[1]=='plain' else sys.argv[1].split(','):
        if sys.argv[1]!='plain' or 'mip' not in stored(f'{R}/runs/bounds/{g}.json',g): run(g,secs)
