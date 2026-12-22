"""Solve a lower-bound program written by js/bound.js:  python3 lp_bound.py file.json [seconds for branch and bound]"""
import json,sys,time
import numpy as np
from scipy.sparse import csr_matrix
from scipy.optimize import milp,LinearConstraint,Bounds
def load(f):
    d=json.load(open(f)); n=len(d['c']); I=[];J=[];V=[];lo=[];hi=[]
    for r,(j,v,a,b,*_) in enumerate(d['rows']):
        I+=[r]*len(j); J+=j; V+=v; lo.append(-np.inf if a is None else a); hi.append(np.inf if b is None else b)
    return d,csr_matrix((V,(I,J)),shape=(len(lo),n)),np.array(lo),np.array(hi),np.array([np.inf if u is None else u for u in d['vub']])
def solve(f,secs=60,relax=False,show=0,only=None,data=None):
    d,A,lo,hi,ub=data or load(f); t=time.time()
    r=milp(np.array(d['c']),integrality=np.zeros(len(ub)) if relax else np.array([1 if x and (not only or n.startswith(only)) else 0 for x,n in zip(d['int'],d['name'])]),bounds=Bounds(0,ub),constraints=LinearConstraint(A,lo,hi),options=dict(time_limit=secs,mip_rel_gap=0.01))
    if show and r.x is not None:
        for j in sorted(range(len(ub)),key=lambda j:-abs(r.x[j]*(d['c'][j] or 1e-9)))[:show]: print('   %12.4g x %-60s %8.3g'%(r.x[j],d['name'][j],d['c'][j]))
    b=r.fun if relax else getattr(r,'mip_dual_bound',None); return d,b,r,time.time()-t
if __name__=='__main__':
    f=sys.argv[1]; secs=float(sys.argv[2]) if len(sys.argv)>2 else 30
    for relax in (True,False):
        d,b,r,t=solve(f,secs,relax,25 if not relax else 0); print(d['goal'],'LP ' if relax else 'MIP','bound',None if b is None else round(b,1),'plan',round(d['ub'],1),'gap',None if not b else '%.1f %%'%(100*(1-b/d['ub'])),r.message[:60],'%.1f s'%t)
