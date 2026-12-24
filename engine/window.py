"""Solve a window program of js/window.js:  python3 window.py goal,goal..|all [ratio] [show]  ->  runs/bounds/<goal>.json (field window)
The plan ends in some window. For every window it is asked whether the goal can be reached by its end at all; the first one where it can gives the bound."""
import json,os,re,subprocess,sys,time
import numpy as np
from scipy.sparse import csc_matrix,csr_matrix,diags,vstack
from scipy.optimize import linprog,milp,LinearConstraint,Bounds
try: import highspy
except ImportError:      # the cloud machines install it by themselves
    subprocess.run([sys.executable,'-m','pip','install','-q','highspy'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); import highspy
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
BV=int(re.search(r'const BV = (\d+)',open(f'{R}/js/bound.js').read()).group(1))
WV=4      # raise it when a new version gives better bounds: then everything is done again
def stored(q,g):      # bounds with an old number may be wrong
    d=json.load(open(q)) if os.path.exists(q) else {}
    return d if d.get('v')==BV else dict(goal=g,v=BV)
def load(f):      # a program written by js/window.js
    d=json.load(open(f)); n,m=d['nz'],d['nr']; o=open(f+'.bin','rb'); g=lambda t,c: np.fromfile(o,t,c)
    d['A']=dict(V=g('<f8',n),lo=g('<f8',m),hi=g('<f8',m),J=g('<i4',n),at=g('<i4',m+1),w=g('<i4',m)); o.close(); d['w_']=np.array(d['col']['w'],dtype=np.int32); d['t_']=np.array(d['col']['t'],dtype=float); d['fight']=np.array([n.startswith(('combat','dungeon')) for n in d['col']['n']]); return d
def cut(d,k):      # rows and columns of the windows 0..k, goal due at the end of k; least time spent in window k
    a=d['A']; w=d['w_']; e=d['ends'][k]; E=[]
    for j,q in e['items']+e['xp']+([e['gp']] if e['gp'] else []):
        if j<0: return None
        E.append((j,q*(1-1e-9)))
    M=csr_matrix((a['V'],a['J'],a['at']),shape=(len(a['w']),len(w))); R1=M[np.flatnonzero((a['w']>=0)&(a['w']<=k))]; use=np.flatnonzero(w<=k); i1=np.flatnonzero((a['w']>=0)&(a['w']<=k)); i2=np.flatnonzero(a['w']==-1)
    X=csr_matrix((np.ones(len(E)),(np.arange(len(E)),[j for j,_ in E])),shape=(len(E),len(w))); A=vstack([R1,X,M[i2]]).tocsc()[:,use].tocsr(); A.sum_duplicates()
    return A,np.concatenate([a['lo'][i1],[q for _,q in E],a['lo'][i2]]),np.concatenate([a['hi'][i1],np.full(len(E)+len(i2),np.inf)]),np.where(w[use]==k,d['t_'][use],0.0),use
class CG:
    """The program of window k, solved with few columns at first; the others come in when their reduced cost is negative"""
    def __init__(s,d,k,first,log=0):
        s.z=z=cut(d,k); s.ok=z is not None
        if not s.ok: return
        A,s.lo,s.hi,s.c,s.use=z; s.A=A=csc_matrix(A); n=A.shape[1]; m=A.shape[0]; s.log=log
        # rows and columns scaled so that the largest number of each is 1
        a=abs(A).tocsr(); s.r=1/np.maximum(1e-12,np.asarray(a.max(axis=1).todense()).ravel())
        A=csc_matrix(diags(s.r)@A); s.q=1/np.maximum(1e-12,np.asarray(abs(A).max(axis=0).todense()).ravel()); s.S=csc_matrix(A@diags(s.q)); s.lo=s.lo*s.r; s.hi=s.hi*s.r; s.c=s.c*s.q
        s.inn=np.zeros(n,bool); h=s.h=highspy.Highs(); h.setOptionValue('output_flag',False); h.setOptionValue('threads',1); h.setOptionValue('simplex_strategy',4); inf=highspy.kHighsInf
        for i in range(m): h.addRow(max(-inf,s.lo[i]),min(inf,s.hi[i]),0,[],[])
        s.art=[]
        for i in range(m):      # what is missing in a row
            if s.lo[i]>1e-12: h.addCol(1.0,0,inf,1,[i],[1.0]); s.art.append(1)
            if s.hi[i]<-1e-12: h.addCol(1.0,0,inf,1,[i],[-1.0]); s.art.append(1)
        s.na=len(s.art); s.ids=[]; s.ph=1; s.add(np.flatnonzero(first[s.use]))
    def add(s,J):
        B=s.S[:,J]; c=np.zeros(len(J)) if s.ph==1 else s.c[J]; s.h.addCols(len(J),c,np.zeros(len(J)),np.full(len(J),highspy.kHighsInf),B.nnz,B.indptr[:-1].astype(np.int32),B.indices.astype(np.int32),B.data); s.inn[J]=True; s.ids.extend(J)
    def loop(s,c,end,stop=None):
        n=0
        while True:
            for how in ('simplex','ipm','choose'):      # the simplex goes on from the last solution but can get stuck, then the interior point method takes over
                s.h.setOptionValue('solver',how); s.h.setOptionValue('time_limit',s.h.getRunTime()+(8 if how=='simplex' else max(20,end-time.time())))
                if how!='simplex': s.h.clearSolver()
                s.h.run(); st=s.h.getModelStatus()
                if st==highspy.HighsModelStatus.kOptimal: break
            else: return None
            f=s.h.getInfo().objective_function_value; y=np.array(s.h.getSolution().row_dual); rc=c-s.S.T@y; rc[s.inn]=0; J=np.flatnonzero(rc<-1e-7); n+=1
            if s.log: print('   ph',s.ph,n,'f %.5f'%f,'columns',int(s.inn.sum()),'of',len(c),'open',len(J),'%.0f s'%(time.time()-s.t),flush=True)
            if not len(J) or stop is not None and f<stop: return f
            if time.time()>end: return None
            J=J[np.argsort(rc[J])[:3000]]; s.add(J)
    def solve(s,secs=900):
        s.t=time.time(); end=s.t+secs; f=s.loop(np.zeros(len(s.c)),end,1e-7)
        if f is None: return 1,None
        if f>1e-6: return 2,None
        s.ph=2; k=s.na; s.h.changeColsCost(k,np.arange(k,dtype=np.int32),np.zeros(k)); s.h.changeColsBounds(k,np.arange(k,dtype=np.int32),np.zeros(k),np.zeros(k)); J=np.array(s.ids,dtype=np.int32); s.h.changeColsCost(len(J),(np.arange(len(J))+k).astype(np.int32),s.c[J]); f=s.loop(s.c,end); return (0,f) if f is not None else (1,None)
    def values(s):      # what is used how often, in the numbers of the program itself
        v=np.array(s.h.getSolution().col_value)[s.na:]; x=np.zeros(len(s.c)); x[np.array(s.ids)]=v; return x*s.q
    def near(s,f,top):      # columns that can be part of a solution not longer than top
        rc=s.c-s.S.T@np.array(s.h.getSolution().row_dual); return np.flatnonzero(rc<=max(0,top-f)+1e-6)
class Full:
    """The program of window k solved at once: much faster than column by column as long as it is small enough for the memory"""
    def __init__(s,z): s.A,s.lo,s.hi,s.c,s.use=z; s.ok=True
    def solve(s,secs=900):
        eq=s.lo==s.hi; up=~eq&np.isfinite(s.hi); dn=~eq&np.isfinite(s.lo); A=s.A
        r=linprog(s.c,A_ub=vstack([A[up],-A[dn]]),b_ub=np.concatenate([s.hi[up],-s.lo[dn]]),A_eq=A[eq],b_eq=s.lo[eq],bounds=(0,None),method='highs-ipm' if len(s.c)>15000 else 'highs',options=dict(time_limit=secs)); s.r=r
        return r.status,(r.fun if r.status==0 else None)
    def values(s): return s.r.x
    def near(s,f,top): return np.flatnonzero(s.r.lower.marginals<=max(0,top-f)+1e-6)
class Curved(Full):
    """The same with the time of the fighters (js/fight.js), a convex function: its tangents are added where a solution lies below the curve"""
    def __init__(s,z,C,n):
        super().__init__(z); at=np.full(n,-1); at[s.use]=np.arange(len(s.use)); s.C=[]
        for c in C: s.C.append(dict(x=at[c['x']],t=at[c['t']],wait=c['wait'],n1=c['n1'],terms=c['terms'],F=[(at[[j for j,_ in l]],np.array([a for _,a in l])) for l in c['F']],lin=(at[[j for j,_ in c['lin']]],np.array([b for _,b in c['lin']])) if c['lin'] else None))
        h=s.h=highspy.Highs(); h.setOptionValue('output_flag',False); h.setOptionValue('threads',1); A=s.A.tocsc(); m=highspy.HighsLp(); m.num_col_=A.shape[1]; m.num_row_=A.shape[0]; m.col_cost_=s.c; m.col_lower_=np.zeros(A.shape[1]); m.col_upper_=np.full(A.shape[1],highspy.kHighsInf); m.row_lower_=s.lo; m.row_upper_=s.hi; m.a_matrix_.format_=highspy.MatrixFormat.kColwise; m.a_matrix_.start_=A.indptr; m.a_matrix_.index_=A.indices; m.a_matrix_.value_=A.data; h.passModel(m)
        s.add([s.tangent(c,y) for c in s.C for y in s.first(c)])
    def first(s,c):      # places to start with: nothing, everything at once, and halfway
        J=np.unique(np.concatenate([j for j,_ in c['F']]+([c['lin'][0]] if c['lin'] else []))); return [{},{j:1. for j in J},{j:.3 for j in J},{j:.1 for j in J},{j:.03 for j in J}]
    def tangent(s,c,y):      # row at the shares y
        f=c['wait']; gr={}
        for q0,hit in c['terms']:
            e=0.; g1={}
            for J,b in c['F'] if hit else c['F'][:c['n1']]:
                q=1+sum(z*y.get(j,0.) for j,z in zip(J,b)); e-=np.log(q)
                for j,z in zip(J,b): g1[j]=g1.get(j,0)-z/q
            if c['lin']:
                for j,b in zip(*c['lin']): e+=b*y.get(j,0.); g1[j]=g1.get(j,0)+b
            e=q0*np.exp(e); f+=e
            for j,b in g1.items(): gr[j]=gr.get(j,0)+e*b
        s.f=f; return {c['t']:1.,c['x']:-(f-sum(b*y.get(j,0.) for j,b in gr.items())),**{j:-b for j,b in gr.items()}}
    def add(s,R):
        for r in R: s.h.addRow(0.,highspy.kHighsInf,len(r),np.fromiter(r,np.int32,len(r)),np.fromiter(r.values(),float,len(r)))
    def solve(s,secs=900):
        t=time.time(); old=0
        for n in range(200):
            s.h.setOptionValue('solver','ipm' if n==0 else 'simplex'); s.h.setOptionValue('time_limit',s.h.getRunTime()+max(20,secs-time.time()+t)); s.h.run(); st=s.h.getModelStatus(); M=highspy.HighsModelStatus
            if n==0 and st not in (M.kOptimal,M.kInfeasible,M.kTimeLimit): s.h.clearSolver(); s.h.setOptionValue('solver','simplex'); s.h.setOptionValue('time_limit',s.h.getRunTime()+secs); s.h.run(); st=s.h.getModelStatus()      # the interior point method gave up
            if st==M.kInfeasible: return 2,None
            if st!=M.kOptimal: return (0,old) if n else (1,None)      # with fewer tangents it is a bound too
            f=s.h.getInfo().objective_function_value; v=s.v=np.array(s.h.getSolution().col_value); R=[]
            for c in s.C:
                x=v[c['x']]
                if x<1e-3: continue
                J=[j for l,_ in c['F'] for j in l]+(list(c['lin'][0]) if c['lin'] else []); r=s.tangent(c,{j:v[j]/x for j in J if v[j]>0})
                if x*s.f>v[c['t']]*(1+1e-3)+1e-2: R.append(r)
            if os.environ.get('LOG'): print('   tangents',n,len(R),'f %.1f'%f,'%.0f s'%(time.time()-t),flush=True)
            if not R or time.time()-t>secs or n>12 and f<old*(1+1e-5): return 0,f
            old=f; s.add(R)
    def values(s): return s.v
    def near(s,f,top): return np.arange(len(s.c))
def solve(d,k,secs=900):
    z=cut(d,k)
    if z is None: return None,None,None
    C=[c for c in d.get('conv') or [] if c['w']<=k]
    if C: g=Curved(z,C,len(d['w_'])); return g.solve(secs)+(g,)
    if z[0].nnz<6e6:
        g=Full(z); s,f=g.solve(300)
        if s in (0,2): return s,f,g if s==0 else None
    del z; g=CG(d,k,~d['fight'])
    if not g.ok: return None,None,None
    s,f=g.solve(secs); return s,f,g if s==0 else None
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
        t=np.array(d['col']['t'])[x.use]; N=d['col']['n']; w=d['col']['w']; g={}
        for v,j,q in zip(x.values(),x.use,t):
            if q*v>1: g[N[j]]=g.get(N[j],0)+q*v
        for n,v in sorted(g.items(),key=lambda z:-z[1])[:show]: print('   %-60s %12.0f s'%(n,v))
    return (E[k-1] if k else 0)+f,note
def whole(d,b,secs=40,total=240):      # things sold in lots (gloves) are bought whole: from the window of the relaxed bound on, solved with whole numbers for them
    E=d['edges']; k=next(n for n,e in enumerate(E) if b<=e*(1+1e-9)); N=d['col']['n']; Z=d['col'].get('z'); t=time.time()
    if d.get('conv') or not Z or not any(z and n.endswith('_Gloves') and n.startswith('has:') for z,n in zip(Z,N)): return b
    while k<len(E) and time.time()-t<total:
        st,f,g=solve(d,k)
        if st in (2,None): k+=1; b=max(b,E[k-1]); continue
        if st: return b
        A,lo,hi,c,use=cut(d,k); a=E[k-1] if k else 0; J=g.near(f,min(E[k],max(d['ub'],a))-a); A=A[:,J]; c=c[J]; use=use[J]; left=len(J)<len(g.c)      # the others only lead to longer ends than the plan or the window has
        I=np.array([1 if Z[j] and N[j].startswith('has:') and N[j].endswith('_Gloves') else 0 for j in use])
        r=milp(c,integrality=I,bounds=Bounds(0,np.inf),constraints=LinearConstraint(A,lo,hi),options=dict(time_limit=secs,mip_rel_gap=0.005))
        a=E[k-1] if k else 0
        top=min(E[k],max(d['ub'],a))
        if r.status==2:
            if left and top<E[k]*(1-1e-9): return max(b,top)
            k+=1; b=max(b,E[k-1]); continue
        q=getattr(r,'mip_dual_bound',None)
        if left and q is not None: q=min(q,top-a)
        return max(b,a+q) if q is not None and np.isfinite(q) and q>0 else max(b,a)
    return b
def hash_(g): return sum(map(ord,g))
def run(g,ratio=1.3,show=0):
    t=time.time(); f='/tmp/win_%d.json'%os.getpid(); p=json.load(open(f'{R}/runs/plans/{g}.json')); q=f'{R}/runs/bounds/{g}.json'
    for rough in ('0','1','2'):      # out of memory: again with fewer kinds of fights
        o=subprocess.run(['node','--max-old-space-size=3500',f'{R}/js/window.js',g,f,str(ratio)],capture_output=True,text=True,env={**os.environ,'ROUGH':rough,**({'PAID':'0'} if ratio>1e6 else {})})
        if not o.returncode: break
    if o.returncode: return print(g,'no program',o.stderr[-400:],flush=True)
    t1=time.time()-t; d=load(f); os.remove(f); os.remove(f+'.bin'); b,note=bound(d,show); b=whole(d,b); old=stored(q,g); u=p['seconds']; old['wv']=WV; old['window']=max(b,old.get('window') or 0); old['bound']=max(b,old.get('bound') or 0); old['plan']=u; old['gap']=1-old['bound']/u if u else 0
    json.dump(old,open(q,'w')); print('%-22s window %12.0f best %12.0f plan %12.0f gap %5.1f %%  %d columns  %.0f + %.0f s%s'%(g,b,old['bound'],u,100*old['gap'],len(d['col']['n']),t1,time.time()-t-t1,'  ABOVE THE PLAN' if b>u else ''),flush=True)
if __name__=='__main__':
    P=[z[:-5] for z in os.listdir(f'{R}/runs/plans') if z.endswith('.json')]; G=json.load(open(f'{R}/js/tables.json'))['goals']; P=[g for g in P if g in G and json.load(open(f'{R}/runs/plans/{g}.json'))['seconds']>0]
    ver=subprocess.run(['git','-C',R,'log','-1','--format=%h','--','js','engine'],capture_output=True,text=True).stdout.strip()
    for g in (sorted(P,key=lambda g:json.load(open(f'{R}/runs/plans/{g}.json'))['seconds']) if sys.argv[1]=='all' else sys.argv[1].split(',')):
        if sys.argv[1]=='all' and stored(f'{R}/runs/bounds/{g}.json',g).get('wv')==WV or len(sys.argv)>4 and hash_(g)%int(sys.argv[4].split('/')[1])!=int(sys.argv[4].split('/')[0]): continue
        tr=f'/tmp/wtry_{WV}_{ver}_{g}'; n=int(open(tr).read()) if os.path.exists(tr) else 0      # a goal that ended the whole program twice (memory) is left out. Counted for each version: new code restarts the program, too, and that is no failure
        if sys.argv[1]=='all' and n>=2: continue
        open(tr,'w').write(str(n+1))
        r=float(sys.argv[2]) if len(sys.argv)>2 else 1.3      # goals with many skills: one window for the whole plan, its time is the sum over the skills, bonuses free. With several windows the program gets too big
        run(g,1e9 if len(G[g]['xp'])>3 else r,int(sys.argv[3]) if len(sys.argv)>3 else 0)
