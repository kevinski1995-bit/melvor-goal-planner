"""Check the proven child bounds: random plans to the goal are played and, seen from every state on the way,
no bound may exceed the time the plan really took.  usage: t_bound.py goal seed [plans]"""
import sys, random
import bound3, search
from search import *
from fast import solve_fast
from t_search import G
if __name__=='__main__':
    goal=sys.argv[1]; rnd=random.Random(int(sys.argv[2])); N=int(sys.argv[3]) if len(sys.argv)>3 else 3
    r=G[goal](); search._MAXR=max_rates(bound3.solve(r,State())['cols']); S=Search(r); S.pool=None; bad=n_=0; tight=0.0
    def lp(st,Trem): return solve_fast(r,st,(reach_caps(st,Trem),frozenset(),frozenset()),Trem)
    for k in range(N):
        n=Node(0.0,S.root_st,[],0.0); n.lp={}; steps=[]
        while not goal_done(r,n.st):
            n.lp={'duals':n.lp.get('duals') or lp(n.st,1e7)['duals']} ; kids=S.gen_kids(n)
            pick=rnd.choice(kids) if rnd.random()<0.25 else max(kids,key=lambda z:-z[0])      # mostly sensible, some detours
            c=S.make_child(n,pick)
            if c is None: continue
            steps.append((n,pick,c)); n=c; n.lp={}
        T=n.t; UB=T*1.0001+1                          # the plan itself beats this UB, so every bound must stay <= T
        for a,pick,c in steps:
            m=Node(a.t,a.st,[],0.0); m.lp=lp(a.st,UB-a.t); m.h=m.lp['LB_h']*3600 if m.lp['status']==0 else INF
            act=(pick[2][1] if pick[1]=='buydo' else pick[2][0])[0]; f=kid_bound(m,act,c.t-a.t); n_+=1
            tight=max(tight,f/T); ok=a.t+m.h<=T*(1+1e-6)+1e-3 and f<=T*(1+1e-6)+1e-3; bad+=not ok
            if not ok: print('BAD',goal,'t',a.t,'h',m.h,'child bound',f,'plan',T,c.plan[-2:],flush=True)
    print('SUMMARY',goal,'plans',N,'steps',n_,'violations',bad,f'largest bound/plan {tight:.4f}')
