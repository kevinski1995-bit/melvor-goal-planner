"""Solve a window program of js/window.js:  python3 window.py goal,goal..|all [ratio] [show]  ->  runs/bounds/<goal>.json (field window)
The plan ends in some window. For every window it is asked whether the goal can be reached by its end at all; the first one where it can gives the bound."""
import json,os,re,subprocess,sys,time
import numpy as np
from scipy.sparse import csr_matrix
from scipy.optimize import linprog,milp,LinearConstraint,Bounds
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
BV=int(re.search(r'const BV = (\d+)',open(f'{R}/js/bound.js').read()).group(1))
WV=2      # raise it when a new version gives better bounds: then everything is done again
def stored(q,g):      # bounds with an old number may be wrong
    d=json.load(open(q)) if os.path.exists(q) else {}
    return d if d.get('v')==BV else dict(goal=g,v=BV)
def cut(d,k):      # rows and columns of the windows 0..k, goal due at the end of k; least time spent in window k
    w=np.array(d['col']['w']); n=len(w); I=[];J=[];V=[];lo=[];hi=[]
    def row(l,a,b):
        r=len(lo); I.extend([r]*len(l)); J.extend(z[0] for z in l); V.extend(z[1] for z in l); lo.append(-np.inf if a is None else a); hi.append(np.inf if b is None else b)
    for r in d['rows']:
        if r['w']<=k: row(r['l'],r['lo'],r['hi'])
    e=d['ends'][k]
    for j,q in e['items']+e['xp']+([e['gp']] if e['gp'] else []):
        if j<0: return None
        row([[j,1]],q*(1-1e-9),None)
    for m in d['M']: row([z for z in m['l'] if w[z[0]]<=k],m['lo'],None)
    A=csr_matrix((V,(I,J)),shape=(len(lo),n)); use=np.flatnonzero(w<=k); return A[:,use],np.array(lo),np.array(hi),np.where(w[use]==k,np.array(d['col']['t'])[use],0.0),use
def solve(d,k,secs=900):
    z=cut(d,k)
    if z is None: return None,None,None
    A,lo,hi,c,use=z; eq=lo==hi; up=~eq&np.isfinite(hi); dn=~eq&np.isfinite(lo); from scipy.sparse import vstack
    r=linprog(c,A_ub=vstack([A[up],-A[dn]]),b_ub=np.concatenate([hi[up],-lo[dn]]),A_eq=A[eq],b_eq=lo[eq],bounds=(0,None),method='highs-ipm' if len(c)>15000 else 'highs',options=dict(time_limit=secs))
    return r.status,(r.fun if r.status==0 else None),(r.x,use) if r.status==0 else None
def bound(d,show=0):
    E=d['edges']; a,b=0,len(E)-1; best=None; note=[]
    while a<b or best is None:      # first window at whose end the goal can be reached
        k=(a+b)//2; s,f,x=solve(d,k); note.append((k,s))
        if s==0: best=(k,f,x); b=k
        elif s in (2,None): a=k+1
        else: b_=note; print('  undecided',k,s,flush=True); best=best or (k,0,None); b=k; best=(k,0,None)      # not solved: counts as possible
        if a>=len(E): return E[-1],note
        if a==b and best and best[0]==a: break
    k,f,x=best
    if show and x:
        t=np.array(d['col']['t'])[x[1]]; N=d['col']['n']; w=d['col']['w']; g={}
        for v,j,q in zip(x[0],x[1],t):
            if q*v>1: g[N[j]]=g.get(N[j],0)+q*v
        for n,v in sorted(g.items(),key=lambda z:-z[1])[:show]: print('   %-60s %12.0f s'%(n,v))
    return (E[k-1] if k else 0)+f,note
def whole(d,b,secs=40,total=240):      # things sold in lots (gloves) are bought whole: from the window of the relaxed bound on, solved with whole numbers for them
    E=d['edges']; k=next(n for n,e in enumerate(E) if b<=e*(1+1e-9)); N=d['col']['n']; Z=d['col'].get('z'); t=time.time()
    if not Z or not any(z and n.endswith('_Gloves') and n.startswith('has:') for z,n in zip(Z,N)): return b
    while k<len(E) and time.time()-t<total:
        z=cut(d,k)
        if z is None: k+=1; continue
        A,lo,hi,c,use=z; I=np.array([1 if Z[j] and N[j].startswith('has:') and N[j].endswith('_Gloves') else 0 for j in use])
        r=milp(c,integrality=I,bounds=Bounds(0,np.inf),constraints=LinearConstraint(A,lo,hi),options=dict(time_limit=secs,mip_rel_gap=0.005))
        a=E[k-1] if k else 0
        if r.status==2: k+=1; b=max(b,E[k-1]); continue
        q=getattr(r,'mip_dual_bound',None)
        return max(b,a+q) if q is not None and np.isfinite(q) and q>0 else max(b,a)
    return b
def hash_(g): return sum(map(ord,g))
def run(g,ratio=1.3,show=0):
    t=time.time(); f='/tmp/win_%d.json'%os.getpid(); p=json.load(open(f'{R}/runs/plans/{g}.json')); q=f'{R}/runs/bounds/{g}.json'
    o=subprocess.run(['node','--max-old-space-size=3500',f'{R}/js/window.js',g,f,str(ratio)],capture_output=True,text=True)
    if o.returncode: return print(g,'no program',o.stderr[-400:],flush=True)
    t1=time.time()-t; d=json.load(open(f)); os.remove(f); b,note=bound(d,show); b=whole(d,b); old=stored(q,g); u=p['seconds']; old['wv']=WV; old['window']=max(b,old.get('window') or 0); old['bound']=max(b,old.get('bound') or 0); old['plan']=u; old['gap']=1-old['bound']/u if u else 0
    json.dump(old,open(q,'w')); print('%-22s window %12.0f best %12.0f plan %12.0f gap %5.1f %%  %d columns  %.0f + %.0f s%s'%(g,b,old['bound'],u,100*old['gap'],len(d['col']['n']),t1,time.time()-t-t1,'  ABOVE THE PLAN' if b>u else ''),flush=True)
if __name__=='__main__':
    P=[z[:-5] for z in os.listdir(f'{R}/runs/plans') if z.endswith('.json')]; G=json.load(open(f'{R}/js/tables.json'))['goals']; P=[g for g in P if g in G and json.load(open(f'{R}/runs/plans/{g}.json'))['seconds']>0]
    for g in (sorted(P,key=lambda g:json.load(open(f'{R}/runs/plans/{g}.json'))['seconds']) if sys.argv[1]=='all' else sys.argv[1].split(',')):
        if sys.argv[1]=='all' and stored(f'{R}/runs/bounds/{g}.json',g).get('wv')==WV or len(sys.argv)>4 and hash_(g)%int(sys.argv[4].split('/')[1])!=int(sys.argv[4].split('/')[0]): continue
        r=float(sys.argv[2]) if len(sys.argv)>2 else 1.3      # goals with many skills have far more columns: wider windows
        run(g,max(r,1.6) if len(G[g]['xp'])>3 else r,int(sys.argv[3]) if len(sys.argv)>3 else 0)
