"""Check fast.solve_fast against bound3.solve on states reached by random play.
usage: t_fast.py goal seed [states]"""
import sys, random, time
import bound3, search
from search import *
from fast import solve_fast, lp, _highs
import copy, psearch
from t_search import G
if __name__=='__main__':
    goal=sys.argv[1]; rnd=random.Random(int(sys.argv[2])); N=int(sys.argv[3]) if len(sys.argv)>3 else 6
    r=G[goal](); o=bound3.solve(r,State()); root=o['LB_h']*3600
    search._MAXR=max_rates(o['cols']); S=Search(r); S.pool=None; S.UB=root*rnd.choice((1.3,2,4))
    n=Node(0.0,S.root_st,[],0.0); bad=0; tr=tf=0; done=0
    def start():
        st=S.root_st.copy()
        if rnd.random()<0.6:                         # advanced account: levels, upgrades, gear, stock
            for k in st.xp:
                if rnd.random()<0.5: st.xp[k]=max(st.xp[k],float(X(rnd.randint(2,60))))
            for pid in rnd.sample(sorted(SHOP_BOOST),rnd.randint(0,8)): st.owned.add(pid)
            for g in rnd.sample(GEAR,10): st.items[g['item']]=1.0
            for i in rnd.sample(sorted(ITEMS),20): st.items[i]=float(rnd.randint(1,500))
            for k in st.pool: st.pool[k]=rnd.random()*0.6*(poolcap(k) if NM.get(k) else 0)
            for a in rnd.sample([a for a in CAT if a.mastery],40): st.mxp[a.id]=float(X(rnd.randint(2,99)))
            st.gp=float(rnd.randint(0,200000))
        return Node(0.0,st,[],0.0)
    n=start()
    while done<N:
        for _ in range(rnd.randint(1,4)):            # walk: random decisions, uninformed order
            P=S.bind(n,{('thr',('xp',s),1e9):1.0 for s in SKILLS}); opts=P.options(); rnd.shuffle(opts); m=None
            for op in opts[:40]:
                v,q,gs=P.eval_opt(op)
                if any(z<0 and P.st.items.get(i,0)<=1e-9 for i,z in q['items'].items()) or q['aps']<=0: continue
                m=S.make_child(n,(0,'do',(op,q,gs),None))
                if m: break
            if m: n=m
        if n.t>=S.UB*0.9 or goal_done(r,n.st): n=start(); continue
        rem=S.UB-n.t; full=dict(search._XPIDX); caps=reach_caps(n.st,rem); psearch.compress_xpidx(); samecaps=reach_caps(n.st,rem)==caps; search._XPIDX.update(full); node=(caps,frozenset(),frozenset())
        ub=rnd.choice((rem,rem,rem/3600))            # search passes seconds; also test the hour-scale cuts
        bound3.RCACHE.clear()                        # bound3 drops bonfire columns on a cache hit
        t=time.perf_counter(); a=bound3.solve(r,n.st,node,ub); t1=time.perf_counter(); b=solve_fast(r,n.st,node,ub); t2=time.perf_counter()
        c=solve_fast(r,n.st,node,ub); t3=time.perf_counter(); tr+=t1-t; tf+=t3-t2; done+=1
        same=a['status']==b['status']==c['status'] and (a['status']!=0 or abs(a['LB_h']-b['LB_h'])<=1e-7*max(1e-6,a['LB_h'])) and a.get('ncol',b['ncol'])==b['ncol']
        if same and b['status']==0:                  # row prices certify the bound: b*y = optimum, no negative reduced cost
            co,A,rh,_,_=lp(r,n.st,caps,ub); _,fu,_,y=_highs(co,A,rh)
            same=samecaps and abs(-(rh@y)-fu)<=1e-6*max(1,abs(fu)) and y.min()>-1e-6 and (co+A.T@y).min()>-1e-6
        bad+=not same
        print('ok ' if same else 'BAD',goal,f't={n.t:.0f}s',a['status'],b['status'],a['LB_h'],b['LB_h'],'cols',a.get('ncol'),b['ncol'],f'{t1-t:.2f}s {t2-t1:.2f}s {t3-t2:.3f}s',flush=True)
        if rnd.random()<0.5: n=start()
    print('SUMMARY',goal,'bad',bad,'of',done,f'ref {tr/done:.2f}s (cold)  fast {tf/done:.3f}s (warm)')
