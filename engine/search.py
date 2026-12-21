"""State-space search for the fastest plan (mean model).

Literature: StarCraft build-order search (Churchill & Buro 2011: DFS branch-and-bound over
action sequences, fast-forward to the next event, admissible makespan bounds) and optimal
numeric planning (operator-counting LP heuristics inside A*).

  node      = real game state after a sequence of decisions, plus elapsed time t
  decision  = "do action variant X until the next event" (level-up of a gaining skill,
              an input runs out, a goal amount is reached) or "buy boost Z now"
  h(node)   = LP lower bound on the remaining time from that state (bound3.solve,
              operator counting); valid because every continuation is an LP solution
  f(node)   = t + h(node)

Search: A* with lazy heuristic evaluation and partial expansion.
  * a new child gets f = f(parent) (valid: OPT(child) >= OPT(parent) - dt)
  * when a child is popped the first time its LP is solved and it is pushed back with
    max(f_inherited, t + h)
  * a parent hands out its children one at a time (best LP value first) and stays in the
    open list with its own f until all children are out -> nothing is ever dropped
  * proven lower bound at any time = min f over the open list; a node is pruned only if
    f >= best plan found (UB)
  * duplicate states (same rounded state reached later or at the same time) are skipped
Result: plan (UB), proven LB, gap; gap 0 = optimum within the mean model.
"""
import heapq, time, math, copy, itertools, multiprocessing as mp
from planner2 import *
from planner2 import _subsets
from reach import Reach, relevant
import bound3
from bound3 import solve

def skey(st):
    r=lambda d,q: tuple(sorted((k,round(v/q)) for k,v in d.items() if abs(v)>=q/2))
    return (r(st.xp,1),r(st.mxp,1),r(st.pool,10),r(st.items,1e-3),round(st.gp),tuple(sorted(st.owned)),tuple(sorted(getattr(st,'gown',()))))

_REQ=None; _MAXR=None; _UBREM=None
def reach_caps(st,Trem):
    """valid caps for any plan that finishes within Trem more seconds: no XP / mastery / pool
    total can grow faster than the largest rate any LP column offers for it"""
    caps={}
    if Trem>=INF or _MAXR is None: return caps
    for key,rate in _MAXR.items():
        if key[0]=='xp': continue
        c=cur(st,key); caps[key]=(0,c+rate*Trem)
    caps.update({k:v for k,v in reach_xp(st,Trem).items() if v[1]<INF})
    for key in list(caps):            # pool bonuses only change at 10/25/50/95 %: round the cap up (valid, better caching)
        if key[0]=='pool' and NM.get(key[1],0)>0:
            pc=poolcap(key[1]); f=caps[key][1]/pc
            up=next((t for t in (0.10,0.25,0.50,0.95) if f<t),None)
            caps[key]=(0,up*pc-1e-6) if up else (0,INF)
    for key in list(caps):            # mastery can also be bought with pool XP of its skill
        if key[0]=='mxp' and key[1] in ACT1:
            pk=('pool',ACT1[key[1]].skill)
            if pk in caps: caps[key]=(0,caps[key][1]+caps[pk][1])
            else: caps.pop(key)
    return caps
def reach_xp(st,Trem):
    """highest XP each skill can reach within Trem: integrate level by level with the best rate of
    any column whose own requirement on that skill is already met (valid: tau-style bound)"""
    out={}
    for sk,(lv,pm) in _XPIDX.items():
        import bisect
        x=st.xp.get(sk,0); t=0.0
        while t<Trem and x<X(99):
            i=bisect.bisect_right(lv,x)-1; r=pm[i] if i>=0 else 0
            if r<=0: break
            L=level(x); nxt=min(X(min(99,L+1)),X(99))
            nxt=min([v for v in lv if v>x]+[nxt])
            dt=(nxt-x)/r
            if t+dt>=Trem: x+=r*(Trem-t); t=Trem; break
            t+=dt; x=nxt
        out[('xp',sk)]=(0,x if x<X(99) else INF)
    return out
_XPIDX={}
def build_xpidx(cols):
    d={}
    for c in cols:
        if c.kind!='act' or c.a is None: continue
        req={}
        for k,a in c.reqs: req[k]=max(req.get(k,0),a)
        for sk,v in [(c.a.skill,c.r.get('xp',0))]+list(c.r.get('xp2',{}).items()):
            if v>0: d.setdefault(sk,[]).append((req.get(('xp',sk),0),v))
    for sk,lst in d.items():
        lst.sort(); lv=[a for a,_ in lst]; pm=[]; m=0
        for _,v in lst: m=max(m,v); pm.append(m)
        _XPIDX[sk]=(lv,pm)
def max_rates(cols):
    build_xpidx(cols)
    m={}
    def up(k,v):
        if v>m.get(k,0): m[k]=v
    for c in cols:
        r=c.r
        if c.a is not None:
            up(('xp',c.a.skill),r.get('xp',0))
            if c.a.mastery: up(('mxp',c.a.id),r.get('mxp',0)); up(('pool',c.a.skill),r.get('pool',0))
        for k,v in r.get('xp2',{}).items(): up(('xp',k),v)
        for k,v in r.get('mxp2',{}).items(): up(('mxp',k),v)
    return m
CATI={id(a):i for i,a in enumerate(CAT)}
def kid_bound(node,a,dt):
    """proven lower bound on the total time of any plan that beats UB and continues node by dt seconds of a.
    LP duality: such a plan is a feasible point of the node's LP with dt on a column of a (every real rate is
    covered by one of a's optimistic columns), so its duration is at least h + dt * (smallest reduced cost
    among those columns). No column left means: no plan below UB runs a from here at all."""
    o=node.lp or {}
    if 'redc' not in o or node.h is None or node.h>=INF: return node.f
    d=o['redc'].get(CATI[id(a)])
    if d is None and a.kind=='combat': return node.f         # maybe only left out because another fight dominates it (fights.front)
    return INF if d is None else max(node.f,node.t+node.h+max(0.0,d)*dt*(1-1e-7)-1e-6)
def _init(req,maxr,xpidx):
    global _REQ,_MAXR
    _REQ=req; _MAXR=maxr; _XPIDX.update(xpidx)
def _eval(args):
    st,Trem=args
    caps=reach_caps(st,Trem)
    o=solve(_REQ,st,(caps,frozenset(),frozenset()),Trem if Trem<INF else None)
    return {'LB_h':o['LB_h'],'status':o['status'],'duals':o.get('duals',{}),'freeboosts':o.get('freeboosts',{}),**({'redc':o['redc']} if 'redc' in o else {})}

def _orphan():
    """a worker ends itself when the program that started it is gone (stopped from outside), otherwise it would go on using the CPU"""
    import multiprocessing as mp, threading, os
    p=mp.parent_process()
    if p is not None: threading.Thread(target=lambda: (p.join(),os._exit(1)),daemon=True).start()
_orphan()

class Node:
    __slots__=('t','st','plan','h','lp','kids','f','id','done','R','keep')
    def __init__(s,t,st,plan,f):
        s.t=t; s.st=st; s.plan=plan; s.h=None; s.lp=None; s.kids=None; s.f=f; s.done=False

class Search:
    UBcut=float('inf')   # no use in playing a step on beyond this time
    every=True        # False: skip actions without LP value (finds plans fast, but its lower bound proves nothing)
    def __init__(s,req,st=None,log=True):
        s.req=req; s.root_st=(st or State()).copy(); s.log=log
        s.P=Planner(req,s.root_st)            # reused as engine: options/eval/apply/step_len/try_buy
        s.UB=INF; s.best=None; s.cnt=itertools.count(); s.seen={}
        s.nlp=0; s.nexp=0
    # ---- engine helpers working on a given state ----
    def bind(s,node,duals):
        P=s.P; P.st=node.st.copy(); P.t=node.t; P.plan=[]; P.duals=duals
        for k,v in (('gown',set()),('marks',{}),('pets',set()),('owned_items',set())):
            if not hasattr(P.st,k): setattr(P.st,k,v)
        P.st.noshop=False
        return P
    def evaluate(s,node):
        return s.evaluate_many([node])[0]
    def evaluate_many(s,nodes):
        global _REQ
        _REQ=s.req
        args=[(n.st,s.UB-n.t) for n in nodes]
        if len(nodes)>1 and s.pool is not None: res=s.pool.map(_eval,args)
        else: res=[_eval(a) for a in args]
        for n,o in zip(nodes,res):
            s.nlp+=1; n.lp=o; n.h=o['LB_h']*3600 if o['status']==0 else INF
        return [n.h for n in nodes]
    def gen_kids(s,node):
        """ordered list of child generators (decisions), best LP value first; nothing omitted"""
        P=s.bind(node,node.lp.get('duals',{}) if node.lp else {})
        P.spend_pool(); s.focus(node,P)
        kids=[]
        # purchases: "buy S, then immediately do a" for every purchase set S that a makes use of (see planner2:
        # canonical form); sets are tried cheapest prerequisite first, each action once per set
        base=P.st; bought={}
        def step(st,g):
            key=(id(st),g)
            if key not in bought: bought[key]=(st,s.buy(P,st,g))      # keeps st alive: ids stay unique
            return bought[key][1]
        for c,acts in buy_classes(base,P.goalbuy,P.acts,P.boosts).items():
            sets=_subsets(c,base,step)
            if sets is None: return s.gen_kids_plain(node)            # too many combinations: one purchase at a time
            for S,st2 in sets:
                use=[a for a in acts if justified(S,a)]
                if not use: continue
                P.st=st2
                # order only: the price is spread over the time left, and a purchase that gains nothing comes after not buying
                left=min(s.UBcut,1e7)-node.t; pay=P.duals.get(('gp',),0)*max(0.0,funds(base,s.req)-funds(st2,s.req))/max(left,1.0)
                for opt in P.options(use,every=s.every):
                    for v,r,gs in s.variants(P,opt):
                        if s.runs(P,r,opt[0]): kids.append((-(v-pay-1e-6*abs(v)),'buydo',(S,opt,r,gs),st2))
        P.st=base
        s.add_actions(P,kids); s.add_gloves(P,kids)
        if not kids and not s.every and not s.loose:        # money short of a whole block, but nothing else is worth doing
            s.loose=True
            try: return s.gen_kids(node)
            finally: s.loose=False
        kids.sort(key=lambda z:z[0])
        return kids
    def focus(s,node,P):
        """restrict P to the actions and purchases a plan faster than UB may need (reach.py; proof mode only)"""
        P.acts=P.boosts=None; R=getattr(node,'R',None)
        if not s.every or R is None: return
        keep,U=relevant(R,P); P.acts=list(keep); P.boosts=R.B
        u={k[1] for k in U if k[0]=='item' and k[1] not in GEAR_ITEMS}        # pieces to wear have a stop of their own
        if 'funds' in U and any(i in MATPRICE for a in keep for i in a.inputs): u.add('$')
        node.keep=(P.acts,P.boosts,u)
    def variants(s,P,opt):
        """rate variants of an option by worn gear: a single harmless piece per slot is worn, else every choice"""
        if not s.every: return [P.eval_opt(opt)]
        a,name,ext,fl,p,rel=opt; slots={}
        for g in rel: slots.setdefault(g['slot'],[]).append(g)
        ch=[l if len(l)==1 and all(good(m) for m in l[0]['mods']) else [None]+l for l in slots.values()]
        out=[]
        for gs in itertools.product(*ch):
            gs=[g for g in gs if g]; e=ext+[m for g in gs for m in g['mods']]
            r=finish_rates(a,rates(a,P.st,False,None,extra=e,tablets=fl),e,p); out.append((P.value(a,r),r,gs))
        return out
    loose=False; tmax=INF           # tmax: play-outs look at the prices again after this time
    def runs(s,P,r,a=None):
        r=net(buymat(P.st,r))
        if a is not None and not s.every and not s.loose and r.get('gp',0)<0 and r['aps']>0:
            # play-outs: materials are bought for a whole block (up to the next unlock or goal level), not for every coin earned
            need=P.chunk; x=r['xp']
            if x>0:
                xp=P.st.xp.get(a.skill,0); L=level(xp); nxt=next((m for m in MILESTONES.get(a.skill,[99]) if m>L and m in UNLOCKS.get(a.skill,())),None)
                need=min([need]+[(y-xp)/x for y in ([X(nxt)] if nxt else [])+[P.aug.xp.get(a.skill,0)] if y>xp])
            if P.st.gp<-r['gp']*need*(1-1e-6): return False
        if r['aps']<=0 or r.get('gp',0)<0 and P.st.gp<=max(1e-6,-r['gp']): return False
        return not any(q<0 and i!='ANY_ITEM' and P.st.items.get(i,0)<=1e-9 for i,q in r['items'].items())
    def add_gloves(s,P,kids):
        """buy a pair of gloves when the last one is used up, directly before an action that wears it (same argument as boosts)"""
        use={}
        for a in (SIMACT if P.acts is None else P.acts):
            if reqs_met(base_reqs(a),P.st):
                for g in GLOVE_OF[a]: use.setdefault(g['item'],[]).append(a)
        st0=P.st; gpv=P.duals.get(('gp',),0)
        for i,acts in use.items():
            if st0.items.get(i,0)>=1 or funds(st0,s.req)<CB_GLOVES[i]['gp']: continue
            st2=s.buy(P,st0,'item:'+i)
            if st2 is None: continue
            P.st=st2; tag=i.split(':')[1]; price=gpv*CB_GLOVES[i]['gp']/CB_GLOVES[i]['n']
            for opt in P.options(acts,every=s.every):
                if tag not in opt[1].split('+'): continue
                for v,r,gs in s.variants(P,opt):
                    if s.runs(P,r): kids.append((-(v-price*r['aps']),'buydo',(('item:'+i,),opt,r,gs),st2))
        P.st=st0
    def add_actions(s,P,kids):
        """every available action variant, run until the next event"""
        for opt in P.options(P.acts,every=s.every):
            for v,r,gs in s.variants(P,opt):
                if s.runs(P,r,opt[0]): kids.append((-v,'do',(opt,r,gs),None)); continue
                out=-net(buymat(P.st,r)).get('gp',0)          # no money left for its materials: sell stock for 15 minutes of them
                if out>0 and funds(P.st,s.req)>P.st.gp+out:
                    st2=s.raise_gp(P,P.st,min(funds(P.st,s.req)*(1-1e-9),out*900)); st0=P.st; P.st=st2
                    if s.runs(P,r,opt[0]): kids.append((-v,'buydo',((),opt,r,gs),st2))
                    P.st=st0
    def raise_gp(s,P,st,pr):
        """state after selling what the LP values least until pr GP are there"""
        st=st.copy(); log=getattr(st,'log',()); D=P.duals; gpv=D.get(('gp',),0)
        for i,q in sorted(st.items.items(),key=lambda z:D.get(('item',z[0]),0)/max(sells(z[0]),1e-9)):
            if st.gp>=pr: break
            x=q-keepq(i,s.req)
            if x>1e-9 and sells(i)>0:
                x=min(x,(pr-st.gp)/sells(i)+1e-9) if gpv==0 else x
                st.items[i]-=x; st.gp+=x*sells(i); log+=(('sell',i,x),)
        st.log=log; return st
    def buy(s,P,st,g):
        """state after buying g now, if necessary by selling stock the goal does not need; None if impossible"""
        st0=P.st; P.st=st.copy(); log=getattr(st,'log',())            # log: sales and purchases since the last step, in order
        ok=P.try_buy(g)
        if not ok:         # sell first what the LP values least relative to its price
            pr=gprice(g)
            if pr and funds(P.st,s.req)>=pr:
                D=P.duals; gpv=D.get(('gp',),0)
                for i,q in sorted(P.st.items.items(),key=lambda z:D.get(('item',z[0]),0)/max(sells(z[0]),1e-9)):
                    if P.st.gp>=pr: break
                    x=q-keepq(i,s.req)
                    if x>1e-9 and sells(i)>0:
                        x=min(x,(pr-P.st.gp)/sells(i)+1e-9) if gpv==0 else x
                        P.st.items[i]-=x; P.st.gp+=x*sells(i); log+=(('sell',i,x),)
                ok=P.try_buy(g)
        P.st.log=log+(('buy',g),)
        out=P.st if ok else None; P.st=st0
        return out
    def gen_kids_plain(s,node):
        """fallback without the canonical form: each affordable purchase is a zero-time child of its own"""
        P=s.bind(node,node.lp.get('duals',{}) if node.lp else {}); P.spend_pool(); s.focus(node,P); kids=[]
        for g in GLOBAL:
            if g in P.st.gown or g in P.goalbuy or GLOBAL[g]['kind']=='pet' or (P.boosts is not None and g not in P.boosts): continue
            st2=s.buy(P,P.st,g)
            if st2 is not None: kids.append((-1e18 if (node.lp or {}).get('freeboosts',{}).get(g,0)>0 else 0,'buy',g,st2))
        s.add_actions(P,kids); s.add_gloves(P,kids)
        kids.sort(key=lambda z:z[0])
        return kids
    def make_child(s,node,kid):
        _,kind,what,st2=kid; parent=node
        if kind=='buy':
            c=Node(node.t,st2,node.plan+[(node.t,*e) for e in st2.log],node.f); st2.log=(); return c
        buys=[]
        if kind=='buydo': S,opt,r,gs=what; buys=[(node.t,*e) for e in st2.log]; st2=st2.copy(); st2.log=(); node=Node(node.t,st2,node.plan,node.f)
        else: opt,r,gs=what
        a=opt[0]; P=s.bind(node,{}); P.acts=P.boosts=None; P.bigstops=s.every
        P.useful=None
        if s.every and getattr(parent,'R',None) is not None: P.acts,P.boosts,P.useful=parent.keep
        elif not s.every and parent.lp and parent.lp.get('duals'):
            D=parent.lp['duals']; gpv=D.get(('gp',),0)
            P.useful={k[1] for k,v in D.items() if k[0]=='item' and k[1] not in GEAR_ITEMS and v>sells(k[1])*gpv*(1+1e-6)+1e-9}
            if gpv>0 and any(b.skill in s.req.xp and any(i in MATPRICE for i in b.inputs) for b in SIMACT): P.useful.add('$')
        steps=[]; T=0.0; plain=not opt[3] and not opt[4]      # a potion or tablet may stop paying off at a mastery level
        while True:
            dt=P.step_len(a,r)
            if dt<=1e-9 or dt>=INF: break
            P.apply(a,r,dt); steps.append(dt); T+=dt
            if a.mastery: P.spend_pool()
            if not (P.soft and plain) or goal_done(s.req,P.st) or node.t+T>=s.UBcut or T>=s.tmax: break
            r=finish_rates(a,rates(a,P.st,False,None,extra=opt[2]+[m for g in gs for m in g['mods']],tablets=()),opt[2]+[m for g in gs for m in g['mods']],None)
            if not s.runs(P,r): break
        if not steps: return None
        name=f"{a.id} {opt[1]}"+(' +'+','.join(g['item'] for g in gs) if gs else '')
        out=[]; t=node.t
        for dt in steps: out.append((t,'do',name,dt)); t+=dt
        return Node(node.t+T,P.st,node.plan+buys+out,kid_bound(parent,a,T))
    # ---- main loop ----
    def run(s,UB=INF,plan=None,maxnodes=10**6,tlimit=3600,report=60,workers=4):
        global _REQ
        s.UB=UB; s.best=plan; t0=time.time(); lastrep=t0
        global _MAXR
        _REQ=s.req; o=solve(s.req,s.root_st)      # warm caches before forking
        _MAXR=max_rates(o['cols'])
        s.pool=mp.get_context('spawn').Pool(workers,initializer=_init,initargs=(s.req,_MAXR,dict(_XPIDX))) if workers>1 else None
        root=Node(0.0,s.root_st,[],0.0)
        open_=[(0.0,next(s.cnt),root)]
        LB=0.0
        while open_ and time.time()-t0<tlimit and s.nexp<maxnodes:
            f,_,n=heapq.heappop(open_)
            LB=max(LB,f)
            if f>=s.UB-1e-6: LB=s.UB; open_=[]; break
            if goal_done(s.req,n.st):
                if n.t<s.UB: s.UB=n.t; s.best=n.plan; s.log and print(f"  plan {n.t/3600:.4f} h  LB {LB/3600:.4f} h",flush=True)
                continue
            if n.h is None:                       # lazy heuristic, evaluated in parallel batches
                batch=[]
                for m in [n]+[heapq.heappop(open_)[2] for _ in range(min(len(open_),4*workers)) ]:
                    if m.h is None and len(batch)<workers:
                        k=skey(m.st)
                        if s.seen.get(k,INF)<=m.t: continue   # same state reached no later before
                        s.seen[k]=m.t; batch.append(m)
                    else: heapq.heappush(open_,(m.f,next(s.cnt),m))
                if batch: s.evaluate_many(batch)
                for m in batch:
                    m.f=max(m.f,m.t+m.h)
                    if m.f<s.UB: heapq.heappush(open_,(m.f,next(s.cnt),m))
                continue
            if n.kids is None: n.kids=s.gen_kids(n); s.nexp+=1
            made=0
            while n.kids and made<workers:      # hand out a few children at once (parallel LP batch)
                c=s.make_child(n,n.kids.pop(0))
                if c is not None and c.f<s.UB: heapq.heappush(open_,(c.f,next(s.cnt),c)); made+=1
            if n.kids: heapq.heappush(open_,(n.f,next(s.cnt),n))   # parent stays until all children are out
            if s.log and time.time()-lastrep>report:
                lastrep=time.time()
                print(f"  [{time.time()-t0:.0f}s] LB {LB/3600:.4f} h  UB {s.UB/3600:.4f} h  open {len(open_)}  expanded {s.nexp}  LPs {s.nlp}",flush=True)
        if not open_: LB=max(LB,s.UB) if s.best is not None else LB
        if s.pool: s.pool.terminate()
        return {'UB_h':s.UB/3600,'LB_h':LB/3600,'gap':(s.UB-LB)/s.UB if s.UB<INF else None,'plan':s.best,'expanded':s.nexp,'lps':s.nlp,'secs':time.time()-t0}
