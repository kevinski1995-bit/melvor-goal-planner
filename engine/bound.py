"""Generic certified LOWER BOUND for any compiled Req.
LP relaxation over the full action catalog with optimistic rates (every rate is an upper
bound on what the game can deliver), mastery handled in level bands, pool as a budget,
items via flow balance, GP via selling any item. Valid for every goal type."""
import numpy as np, scipy.sparse as sp, time, copy
from scipy.optimize import linprog
from goals import *
from goals import _purchase
def forced_levels(req):
    """minimal skill levels any plan must reach: goal XP + cheapest producer of each needed item (recursive)"""
    R={s:level(x) for s,x in req.xp.items()}
    def need(i,depth=0):
        if depth>8: return
        prod=[a for a in ACTIONS if i in a.outputs]
        if not prod or sells(i)==0 and False: return
        if not prod: return
        L=min(a.level for a in prod); s0={a.skill for a in prod}
        if len(s0)==1:
            s=s0.pop(); R[s]=max(R.get(s,1),L)
        best=min(prod,key=lambda a:a.level)
        for j in best.inputs:
            if all(j in a.inputs for a in prod): need(j,depth+1)
    for i in req.items: need(i)
    for aid in req.mxp:
        a=next(x for x in ACTIONS if x.id==aid); R[a.skill]=max(R.get(a.skill,1),a.level)
    return R
def solve(req,st=None,caps=None,owned=frozenset(),banned=frozenset(),verbose=False):
    """caps: {skill: L} = B&B node fixing the highest level reached in that skill
    (actions above L forbidden, reaching L enforced)."""
    st=st or State(); t0=time.time(); caps=caps or {}
    if owned or banned:
        st=st.copy(); st.banned=succ_closure(banned)
        new=[p for p in owned if p not in st.owned]
        if new:
            req=copy.deepcopy(req); seen=set(st.owned)
            for p in new: _purchase(req,p,seen)
            st.owned=set(st.owned)|set(owned)   # rates with the boost; its cost is in req
    else: st=st
    var=[]; cost=[]; rows=[]; rhs=[]
    def V(key,c=0.0): var.append(key); cost.append(c); return len(var)-1
    banded={aid:level(x) for aid,x in req.mxp.items()}
    col={}   # var index -> rate dict
    acts_by_skill={}
    for a in ACTIONS:
        if a.skill in caps and a.level>max(caps[a.skill][1],st.lvl(a.skill)): continue
        if a.id in banded:
            Lt=banded[a.id]; L0=st.mlvl(a)
            for k in range(L0,Lt):
                j=V(('t',a,k),1.0); col[j]=rates(a,st,True,mlev=k)
            j=V(('t',a,99),1.0); col[j]=rates(a,st,True,mlev=max(Lt,L0))
        else:
            j=V(('t',a,None),1.0); col[j]=rates(a,st,True)
    pvar={}
    for aid,Lt in banded.items():
        a=next(x for x in ACTIONS if x.id==aid)
        for k in range(st.mlvl(a),Lt): pvar[(aid,k)]=V(('p',aid,k))
    items=set(req.items)
    for j,r in col.items(): items|=set(r['items'])
    svar={i:V(('sell',i)) for i in items if sells(i)>0}
    n=len(var); A=sp.lil_matrix((0,0)); R=[]
    def row(d,b): R.append(d); rhs.append(b)      # sum d*x >= b  -> stored as -d x <= -b
    # skill XP
    for s,x in req.xp.items():
        need=x-st.xp[s]
        if need>0: row({j:r['xp'] for j,r in col.items() if var[j][1].skill==s},need)
    # unlock chains
    FL=forced_levels(req)
    for s,(lo,hi) in caps.items(): FL[s]=max(FL.get(s,1),lo)
    for s,L in FL.items():
        for Lc in sorted({a.level for a in ACTIONS if a.skill==s and 1<a.level<=L}):
            need=X(Lc)-st.xp[s]
            if need>0: row({j:r['xp'] for j,r in col.items() if var[j][1].skill==s and var[j][1].level<Lc},need)
    # items
    for i in items:
        d={j:r['items'][i] for j,r in col.items() if i in r['items']}
        if i in svar: d[svar[i]]=-1
        if not d: continue
        row(d,req.items.get(i,0)-st.items.get(i,0))
    # gp
    d={j:r['gp'] for j,r in col.items() if r['gp']}
    for i,v in svar.items(): d[v]=sells(i)
    if req.gp>st.gp: row(d,req.gp-st.gp)
    # mastery bands
    for aid,Lt in banded.items():
        for k in range(level(st.mxp.get(aid,0)),Lt):
            d={j:r['mxp'] for j,r in col.items() if var[j][1].id==aid and var[j][2]==k}
            d[pvar[(aid,k)]]=1
            row(d,X(k+1)-max(X(k),st.mxp.get(aid,0)))
    # pool budgets per skill
    for s in SKILLS:
        ps=[v for (aid,k),v in pvar.items() if next(x for x in ACTIONS if x.id==aid).skill==s]
        tgt=req.pool.get(s,0)
        if not ps and not tgt: continue
        d={j:r['pool'] for j,r in col.items() if var[j][1].skill==s and r['pool']}
        for v in ps: d[v]=-1
        row(d,tgt-st.pool[s])
    A=sp.lil_matrix((len(R),n))
    for ii,d in enumerate(R):
        for j,v in d.items():
            if v: A[ii,j]=-v
    b=-np.array(rhs,dtype=float)
    res=linprog(np.array(cost),A_ub=A.tocsr(),b_ub=b,bounds=(0,None),method='highs')
    out={'status':res.status,'LB_h':res.fun/3600 if res.status==0 else None,'secs':time.time()-t0,'nvar':n,'nrow':len(R)}
    if res.status==0:
        use={}
        for j,(kind,*rest) in enumerate(var):
            if kind=='t' and res.x[j]>1: use[repr(rest[0])]=use.get(repr(rest[0]),0)+res.x[j]/3600
        out['use']=dict(sorted(use.items(),key=lambda z:-z[1])[:12])
        out['x']=res.x; out['var']=var
        # gating violations: skills where actions above the guaranteed level are used
        viol={}
        for j,(kind,*rest) in enumerate(var):
            if kind=='t' and res.x[j]>1:
                a=rest[0]; L=max(FL.get(a.skill,1),st.lvl(a.skill))
                if a.level>L: viol[a.skill]=max(viol.get(a.skill,0),a.level)
        out['viol']=viol
        # free (optimistic) boosts that the solution actually relies on -> branching candidates
        used_acts=[rest[0] for j,(kind,*rest) in enumerate(var) if kind=='t' and res.x[j]>1]
        fb={}
        for pid,mods in SHOP_BOOST.items():
            if pid in st.owned or pid in getattr(st,'banned',set()): continue
            w=sum(res.x[j] for j,(kind,*rest) in enumerate(var) if kind=='t' and res.x[j]>1 and any(match(sc,rest[0]) and k in('skillInterval','skillXP','masteryXP','skillItemDoublingChance','skillPreservationChance','flatSkillInterval','successfulCookChance') for k,sc,v in mods))
            if w>0: fb[pid]=w
        out['freeboosts']=fb
        out['duals']=res.ineqlin.marginals if hasattr(res,'ineqlin') else None
    return out
def bnb(req,st=None,UB=float('inf'),maxnodes=400,tlimit=120,boosts=True):
    """Branch-and-bound over the discrete decisions of ANY goal:
       (a) unlocks: is level L reached in skill s   (node: per-skill interval [lo,hi])
       (b) investments: is boost b bought (cost paid, rate on) or not (rate off)
    Root relaxation: all boosts free, all levels free. Returns a certified lower bound
    (min LB over open nodes; valid whenever the search stops)."""
    import heapq
    st=st or State(); t0=time.time(); FL=forced_levels(req)
    def node(caps,own,ban):
        o=solve(req,st,caps,own,ban); return o
    root=node({},frozenset(),frozenset()); heap=[(root['LB_h'],0,({},frozenset(),frozenset()),root)]; cnt=1; nodes=0
    while heap and nodes<maxnodes and time.time()-t0<tlimit:
        lb,_,(caps,own,ban),o=heap[0]
        fb=o.get('freeboosts',{}) if boosts else {}
        if lb>=UB or (not o['viol'] and not fb): break
        heapq.heappop(heap); nodes+=1
        kids=[]
        if o['viol']:
            s,Lv=max(o['viol'].items(),key=lambda z:z[1])
            lo,hi=caps.get(s,(max(FL.get(s,1),st.lvl(s)),120))
            for c2 in ((lo,Lv-1),(Lv,hi)):
                c=dict(caps); c[s]=c2; kids.append((c,own,ban))
        else:
            # cheapest boost in its chain first: branch on the root of the chain among free ones
            b=max(fb,key=lambda p:fb[p])
            kids=[(caps,own|{b},ban),(caps,own,ban|{b})]
        for k in kids:
            oo=node(*k)
            if oo['status']==0 and oo['LB_h']<UB: heapq.heappush(heap,(oo['LB_h'],cnt,k,oo)); cnt+=1
    if not heap: return UB,nodes,None,None
    return heap[0][0],nodes,heap[0][2],heap[0][3]
if __name__=='__main__':
    tests=[g_level('melvorD:Woodcutting',99),g_shop('melvorD:Dragon_Axe'),g_item('melvorD:Runite_Bar',1000),
           g_shop('melvorD:Magic_Furnace'),g_bank(12,200),g_mastery('melvorD:Redwood',99),g_pool('melvorD:Firemaking',95),
           g_township_task('Easy0'),g_level('melvorD:Smithing',99)]
    for r in tests:
        o=solve(r); LB,nodes,nd,oo=bnb(r,tlimit=60)
        print(f"{r.label:40s} LP={o['LB_h']:.1f} h  B&B={LB:.1f} h nodes={nodes} node={nd}",flush=True)
