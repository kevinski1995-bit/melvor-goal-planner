"""Proven lower bounds for stored plans:  python3 bounds_all.py goal,goal.. [seconds per goal for branch and bound]  ->  runs/bounds/<goal>.json"""
import json,os,subprocess,sys,time
import lp_bound as L
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def run(g,secs):
    t=time.time(); f=f'/tmp/lp_{g}.json'; p=json.load(open(f'{R}/runs/plans/{g}.json'))
    try: subprocess.run(['node',f'{R}/js/bound.js',g,f],check=True,capture_output=True,timeout=300)
    except Exception as e: return print(g,'no program',str(getattr(e,'stderr',e))[-300:],flush=True)
    n=len(json.load(open(f))['c']); d,b,r,_=L.solve(f,secs,True); m=None
    if secs>=20 and b: _,m,_,_=L.solve(f,secs)
    os.remove(f); lb=max([x for x in (b,m) if x] or [0]); q=f'{R}/runs/bounds/{g}.json'; old=json.load(open(q)) if os.path.exists(q) else {}
    o=dict(goal=g,bound=lb,lp=b,mip=m,plan=d['ub'],gap=1-lb/d['ub'],columns=n,model=p.get('model'),secs=round(time.time()-t,1)); json.dump(o,open(q,'w'))
    print('%-14s bound %12.1f s  plan %12.1f s  gap %5.1f %%  columns %7d  %.0f s'%(g,lb,d['ub'],100*o['gap'],n,o['secs']),flush=True)
if __name__=='__main__':
    for g in sys.argv[1].split(','): run(g,float(sys.argv[2]) if len(sys.argv)>2 else 20)
