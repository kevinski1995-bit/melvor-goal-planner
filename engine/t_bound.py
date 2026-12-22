"""Check the proven child bounds: random plans to the goal are played and, seen from every state on the way,
no bound may exceed the time the plan really took, and everything the plan reached must lie in the closure (reach.py).  usage: t_bound.py goal seed [plans]"""
import sys, random
import bound3, search
from search import *
from fast import solve_fast, solve_timed
from reach import Reach, Goal0
from t_search import G
def out_of(R,st,req):
    """what the final state has beyond the closure"""
    e=1+1e-9; own={g for g in st.gown}|{'shop:'+p for p in st.owned}
    return [g for g in own if g not in R.B and g not in R.own]+[('xp',k) for k,x in st.xp.items() if x>max(R.xp.get(k,0),R.st.xp.get(k,0))*e+2]\
      +[('item',i,q) for i,q in st.items.items() if q>max(R.amt.get(i,0),R.st.items.get(i,0))*e+1e-6]\
      +[('mxp',i) for i,x in st.mxp.items() if x>max(R.mxp.get(i,0),R.st.mxp.get(i,0))*e+2]+[('pool',i) for i,x in st.pool.items() if x>max(R.pool.get(i,0),R.st.pool.get(i,0))*e+2]\
      +(['gp'] if funds(st,Goal0)>R.gp*e+1 else [])
if __name__=='__main__':
    G.update(fish30=lambda: g_level('melvorD:Fishing',30),mine30=lambda: g_level('melvorD:Mining',30),gp50k=lambda: g_gp(50000),gp5k=lambda: g_gp(5000))      # short plans
    goal=sys.argv[1]; rnd=random.Random(int(sys.argv[2])); N=int(sys.argv[3]) if len(sys.argv)>3 else 3
    M=int(sys.argv[4]) if len(sys.argv)>4 else 30
    r=G[goal](); search._MAXR=max_rates(bound3.solve(r,State())['cols']); S=Search(r); S.pool=None; bad=n_=0; tight=0.0
    def lp(st,Trem): return solve_fast(r,st,(reach_caps(st,Trem),frozenset(),frozenset()),Trem)
    for k in range(N):
        n=Node(0.0,S.root_st,[],0.0); n.lp={}; steps=[]
        while not goal_done(r,n.st):
            if goal[:2]=='gp': n.R=Reach(r,n.st,1800)          # money goals: without the closure the purchase sets explode
            n.lp={'duals':n.lp.get('duals') or lp(n.st,1e7)['duals']} ; kids=S.gen_kids(n)
            pick=rnd.choice(kids) if rnd.random()<0.25 else max(kids,key=lambda z:-z[0])      # mostly sensible, some detours
            c=S.make_child(n,pick)
            if c is None: continue
            steps.append((n,pick,c)); n=c; n.lp={}
        T=n.t; UB=T*1.0001+1                          # the plan itself beats this UB, so every bound must stay <= T
        for a,pick,c in steps[::max(1,len(steps)//M)]:          # at most ~60  states per plan
            m=Node(a.t,a.st,[],0.0); m.lp,R=solve_timed(r,a.st,UB-a.t,lambda t,w: Reach(r,a.st,t,w)); left=out_of(R,n.st,r)
            if left: bad+=1; print('BAD closure',goal,'t',a.t,left[:5],flush=True)
            m.h=m.lp['LB_h']*3600 if m.lp['status']==0 else INF
            act=(pick[2][1] if pick[1]=='buydo' else pick[2][0])[0]; f=kid_bound(m,act,c.t-a.t); n_+=1
            tight=max(tight,f/T); ok=a.t+m.h<=T*(1+1e-6)+1e-3 and f<=T*(1+1e-6)+1e-3; bad+=not ok
            if not ok: print('BAD',goal,'t',a.t,'h',m.h,'child bound',f,'plan',T,c.plan[-2:],flush=True)
    print('SUMMARY',goal,'plans',N,'steps',n_,'violations',bad,f'largest bound/plan {tight:.4f}')
