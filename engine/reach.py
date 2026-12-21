"""What can any plan of the search reach at all within T seconds?  (forward closure, optimistic)

Search space: the actions SIMACT (no combat, farming, agility course, passive cooking), purchases of global
boosts, selling. Mean model, so a pet is never obtained and gear needs an expected amount of one piece.

Least fixpoint: start with nothing but the current state. Every action whose requirements and inputs are
reachable runs at its best rate with all boosts / gear / potions reached so far, for the whole time T, for every
resource separately; what this pays for or unlocks is added, until nothing changes.  Proof by induction over
time: take the first moment a plan owns / unlocks something outside the closure. Until then all its rates were
at most the closure's, so its GP, items, XP and mastery were too, and the closure would contain the new thing.
Everything outside the closure can therefore be banned from bounds and decisions for plans shorter than T."""
import bisect, copy, math
from planner2 import *
from planner2 import _mastery_milestones
import planner2, bound3, model, fights
SHOP_EQ={i:si['gp'] for si in SHOPITEM for i in si['items'] if i in fights.EQ}

_LV={}
def lvl99(k,x):
    """level(min(X(99),x)), remembered per quantity k: most values do not change from round to round"""
    v=_LV.get(k)
    if v is None or v[0]!=x: v=_LV[k]=(x,level(min(X99,x)))
    return v[1]
X99=X(99); BASE={}; COMB={}
for _a in SIMACT:
    BASE[_a]=base_reqs(_a); COMB[_a]=planner2.combos(_a)
IN_={a:[i for i in a.inputs if i!='ANY_ITEM'] for a in SIMACT}
def _item_use():
    """items with a use of their own beside being the input of an action (its inputs are added per closure)"""
    u=set(CB.FOOD)|set(bound3.OPEN)|GEAR_ITEMS|set(CB_GLOVES)
    for b in GLOBAL.values(): u.update(b.get('cost') or {})
    for p in SHOP.values(): u.update(x['id'] for x in p['cost'].get('items',[]))
    for a in SIMACT:
        for _,_,fl,p,rq in COMB[a]:
            u.update(f['item'] for f in fl)
            if p: u.add(p['item'])
            u.update(k[1] for k,_ in rq if k[0]=='item')
        u.update(k[1] for k,_ in BASE[a] if k[0]=='item')
    return frozenset(u)
ITEM_USE=_item_use()
NOFIGHT=[a for a in SIMACT if a.kind!='combat']; FIGHTS_=[a for a in SIMACT if a.kind=='combat']; FREQ=sorted({x for a in FIGHTS_ for x in BASE[a]})
FEAT=sorted({f['item'] for a in FIGHTS_ for c in COMB[a] for f in c[2]}|{c[3]['item'] for a in FIGHTS_ for c in COMB[a] if c[3]}|{i for a in FIGHTS_ for i in IN_[a]})
class Reach:
    def __init__(s,req,st,T,warm=None):
        s.T=T; s.req=req; s.own=set(getattr(st,'gown',()))|{'shop:'+p for p in st.owned}; s.B=set(); s.owns=tuple(sorted(st.owned))
        s.xp=dict(st.xp); s.amt={i:q for i,q in st.items.items() if q>0}; s.mxp={}; s.pool={}; s.marks=dict(getattr(st,'marks',{}))
        s.gp=funds(st,Goal0); s.st=st
        # With warm = the closure of a shorter time, only the time since then is played on top of what was reachable by
        # then: the rates of this closure cannot have been available earlier than its own interval.
        s.dT=T-(warm.T if warm is not None else 0.0); w=warm
        s.b0={'xp':dict(w.xp),'amt':dict(w.amt),'mxp':dict(w.mxp),'pool':dict(w.pool),'marks':dict(w.marks)} if w is not None else \
             {'xp':dict(st.xp),'amt':dict(st.items),'mxp':dict(st.mxp),'pool':dict(st.pool),'marks':dict(getattr(st,'marks',{}))}
        for f,d in (('xp',st.xp),('amt',st.items),('mxp',st.mxp),('pool',st.pool),('marks',getattr(st,'marks',{}))):
            for k,x in d.items(): s.b0[f][k]=max(s.b0[f].get(k,0),x)
        s.g0=max(w.gp,s.gp) if w is not None else s.gp
        s.fin=(INFLOW_GP+sum(q*sells(i) for i,q in INFLOW.items()))*s.dT       # background inflow: any plan has it as well
        s.goal_skip={'shop:'+p for p in req.purchases}
        only=len(req.xp)==1 and not (req.gp or req.items or req.mxp or req.pool or req.purchases)
        s.stop=next(iter(req.xp.items())) if only else None      # single XP goal: nothing gated at / above it helps
        if warm is not None:                 # closure of a shorter time: a subset, so the least fixpoint stays the same
            s.B=set(warm.B)
            for f in ('xp','amt','mxp','pool','marks'): setattr(s,f,dict(getattr(warm,f)))
        for i,q in INFLOW.items(): s.amt[i]=max(s.amt.get(i,0),s.b0['amt'].get(i,0)+q*s.dT)
        s.gp=max(s.gp,s.g0+s.fin); key=None; s.rounds=0
        while True:
            s.step(st); s.rounds+=1
            k=(frozenset(s.B),frozenset(i for i,q in s.amt.items() if q>=1),frozenset(s.amt),tuple(sorted((k,level(x)) for k,x in s.xp.items())),
               tuple(sorted((k,level(min(x,X(99)))) for k,x in s.mxp.items())),tuple(sorted((k,s.pstep(k,x)) for k,x in s.pool.items())),tuple(sorted((k,sum(x>=m for m in model.MARK_LEVELS)) for k,x in s.marks.items())))
            if k==key: break
            key=k
        s.acts={a for a in SIMACT if s.runs(a)}
    def pstep(s,sk,x): return 0 if NM.get(sk,0)<=0 else sum(x>=t*poolcap(sk) for t in POOL_TH)
    def get(s,k):
        t,i=k
        if t=='xp': return min(s.xp.get(i,0),s.stop[1]-1e-3) if s.stop and s.stop[0]==i else s.xp.get(i,0)
        if t=='mxp': return s.mxp.get(i,0)
        if t=='marks': return s.marks.get(i,0)
        if t=='item': return 1 if s.amt.get(i,0)>=1-1e-9 else 0
        if t=='own': return 1 if i in s.B or i in s.own else 0
        if t=='pool': return s.pool.get(i,0)
        return 0
    def caps(s):
        """the closure as LP caps {quantity: (0, most)}"""
        st=s.st; c={('xp',k):(0,max(st.xp.get(k,0),s.get(('xp',k)))) for k in SKILLS}
        for a in SIMACT:
            if a.mastery: c[('mxp',a.id)]=(0,max(st.mxp.get(a.id,0),min(X(99),s.mxp.get(a.id,0))))
        for k in SKILLS:
            if NM.get(k,0)>0:
                pc=poolcap(k); f=max(st.pool.get(k,0),s.pool.get(k,0))/pc; up=next((t for t in POOL_TH if f<t),None)
                c[('pool',k)]=(0,up*pc-1e-6) if up else (0,INF)
        for g in GEAR: c[('item',g['item'])]=(0,s.get(('item',g['item'])))
        for f in model.FAMILIARS: c[('marks',f['id'])]=(0,s.marks.get(f['id'],0))
        return c
    def met(s,reqs):
        for k,a in reqs:
            if a>s.get(k): return False
        return True
    def gear(s,a): return [g for g in GEAR_REL[a] if s.met(g['reqs'])]
    def usable(s,c): return all(s.amt.get(f['item'],0)>0 for f in c[2]) and (not c[3] or s.amt.get(c[3]['item'],0)>0) and s.met(c[4])
    def runs(s,a,stx=None):
        for k,q in BASE[a]:
            if q>s.get(k): return False
        for i in IN_[a]:
            if s.amt.get(i,0)<=0: return False
        return a.kind!='combat' or fights.survives(a,stx or s.stx,True)
    def allfights(s,stx):
        """best rate of every resource over all reachable fights"""
        ok=tuple(q<=s.get(k) for k,q in FREQ); fd=any(s.amt.get(i,0)>0 for i in FEAT); key=(stx.flv,stx.cgear,ok,fd); m=s.F.get(key)
        if m is None:
            m={}
            for a in FIGHTS_:
                if not s.runs(a,stx): continue
                for k,x in s.rates_of(a,stx).items():
                    if x>m.get(k,0): m[k]=x
            if len(s.F)>50000: s.F.clear()
            s.F[key]=m
        return m
    F={}
    def rates_of(s,a,stx):
        """best rate of every resource over all reachable variants of a"""
        gear=s.gear(a); mk=lvl99(('r',a.id),s.mxp.get(a.id,0)) if a.mastery else None
        cb=[c for c in COMB[a] if s.usable(c)]
        sig=(frozenset(g for g in GREL[a] if g in s.B or g in s.own),tuple(g['item'] for g in gear),tuple(c[0] for c in cb),(stx.flv,stx.cgear) if a.kind=='combat' else mk,s.pstep(a.skill,stx.pool_.get(a.skill,0)),stx.lcap.get(a.skill) if a.kind=='thieving' else 0,stx.mcap.get(a.skill),s.owns)
        if (a,sig) in s.M: return s.M[a,sig]
        m={}; gm=[m_ for g in GREL[a] if g in s.B or (g in s.own and g[:5]!='shop:') for m_ in GLOBAL[g]['mods'] if good(m_)]
        for name,mods,fl,p,_ in cb:
            for go in ([],gear) if gear else ([],):
                ext=gm+mods+slot_merge(go); r=finish_rates(a,rates(a,stx,True,mk,extra=ext,tablets=fl),ext,p)
                v={('xp',a.skill):r['xp'],('pool',a.skill):r.get('pool',0),('mxp',a.id):r.get('mxp',0),'funds':r.get('gp',0)}
                for k,x in r['xp2'].items(): v[('xp',k)]=v.get(('xp',k),0)+x
                for k,x in r['marks'].items(): v[('marks',k)]=x
                for i,q in r['items'].items():
                    if i!='ANY_ITEM' and q>0: v[('item',i)]=q; v['funds']+=q*sells(i)
                for k,x in v.items(): m[k]=max(m.get(k,0),x)
        if len(s.M)>200000: s.M.clear()
        s.M[a,sig]=m; return m
    def fights(s,acts):
        """the reachable fights without those another one dominates (for bounds only, a plan may want any)"""
        rel=set(s.req.items)|ITEM_USE
        for a in acts:
            if a.kind!='combat': rel.update(a.inputs)
        return fights.front([a for a in SIMACT if a.kind=='combat' and a in acts],s.stx,s.st,rel)
    M={}
    def step(s,st):
        stx=st.copy(); stx.noshop=True; stx.gown=set(); stx.pool_=dict(s.pool); stx.lcap={k:level(x) for k,x in s.xp.items()}
        stx.pcap={k:100*min(1,x/poolcap(k)) for k,x in s.pool.items() if NM.get(k,0)>0}
        for k in SKILLS: stx.pcap.setdefault(k,0); stx.lcap.setdefault(k,1)
        stx.mcap={}
        for k in SKILLS:
            if NM.get(k,0)>0:
                ma=mastery_actions(k); stx.mcap[k]=(sum(a.level<=stx.lcap[k] for a in ma),sum(lvl99(('c',a.id),max(s.mxp.get(a.id,0),st.mxp.get(a.id,0))) for a in ma)/(99*NM[k]))
        # equipment: owned, found, made, or for sale at a price that can be earned
        s.gearall=fights.pieces(i for i in fights.EQ if s.amt.get(i,0)>=1-1e-9 or SHOP_EQ.get(i,1e18)<=s.gp); s.stx=stx
        T=s.dT; b0=s.b0; top={}; xr={}
        stx.flv=fights.levels(stx,True); stx.cgear=fights.canon(s.gearall,stx.flv)
        up=copy.copy(stx); up.flv=tuple(fights.UP[l] for l in stx.flv); up.cgear=fights.canon(s.gearall,up.flv)     # levels rounded up: fewer different cases
        for k,x in s.allfights(up).items():
            top[k]=x
            if x>0 and k[0]=='xp': xr[k[1]]=[(0,x)]
        for a in NOFIGHT:
            if not s.runs(a): continue
            need=X(a.level) if a.level>1 else 0
            for k,x in s.rates_of(a,stx).items():
                if x>top.get(k,0): top[k]=x
                if x>0 and k[0]=='xp': xr.setdefault(k[1],[]).append((need if k[1]==a.skill else 0,x))
        for sk,l in xr.items():                         # XP: level by level, best action unlocked so far
            l.sort(); x=b0['xp'].get(sk,0); t=0.0; r=0; j=0
            while t<T:
                while j<len(l) and l[j][0]<=x+1e-9: r=max(r,l[j][1]); j+=1
                if r<=0: break
                nx=l[j][0] if j<len(l) else 1e18
                if t+(nx-x)/r>=T: x+=r*(T-t); break
                t+=(nx-x)/r; x=nx
            s.xp[sk]=max(s.xp.get(sk,0),x)
        for k,x in top.items():
            if k=='funds': s.gp=max(s.gp,s.g0+s.fin+x*T)
            elif k[0]=='item': s.amt[k[1]]=max(s.amt.get(k[1],0),b0['amt'].get(k[1],0)+(x+INFLOW.get(k[1],0))*T)
            elif k[0]=='pool': s.pool[k[1]]=max(s.pool.get(k[1],0),b0['pool'].get(k[1],0)+x*T)
            elif k[0]=='marks': s.marks[k[1]]=max(s.marks.get(k[1],0),b0['marks'].get(k[1],0)+x*T)
        for i,p in MATPRICE.items():                    # materials from the shop
            if s.gp>=p: s.amt[i]=max(s.amt.get(i,0),b0['amt'].get(i,0)+top.get(('item',i),0)*T+s.gp/p)
        for i,z in CB_GLOVES.items():                   # whole pairs only
            if s.gp>=z['gp'] and z['gp']<getattr(st,'maxglove',INF): s.amt[i]=max(s.amt.get(i,0),b0['amt'].get(i,0)+math.floor(s.gp/z['gp'])*z['n'])
        for a in SIMACT:                                # goal masteries can be fed from the pool
            x=top.get(('mxp',a.id),0)*T+b0['mxp'].get(a.id,0)+(s.pool.get(a.skill,0) if a.id in s.req.mxp else 0)
            if a.mastery and x>s.mxp.get(a.id,0): s.mxp[a.id]=x
        for g in sorted(GLOBAL,key=BUYORDER.get):
            if g not in s.B and g not in s.own and g not in s.goal_skip and s.buyable(g): s.B.add(g)
    def buyable(s,g):
        b=GLOBAL[g]
        if b['kind']=='pet': return False
        chain=[h for h in ancestors(g)|{g} if h not in s.own]
        if not all(h==g or h in s.B for h in chain): return False
        if sum(gprice(h) or 0 for h in chain if h in GLOBAL)>s.gp: return False
        if b['kind']=='shop':
            p=SHOP[b['pid']]
            if gprice(g) is None and p['cost'].get('currencies'): return False
            for u in p.get('unlockRequirements',[])+p.get('purchaseRequirements',[]):
                if u['type']=='SkillLevel':
                    if s.get(('xp',u['skillID']))<X(u['level']): return False
                elif u['type']!='ShopPurchase': return False
            return all(s.amt.get(c['id'],0)>=c['quantity'] for c in p['cost'].get('items',[]))
        cost={}
        for h in chain:
            for i,q in GLOBAL[h].get('cost',{}).items(): cost[i]=cost.get(i,0)+q
        return s.met(b.get('reqs',[])) and all(s.amt.get(i,0)>=q for i,q in cost.items())
class Goal0: items={}

def relevant(R,P):
    """actions (of the closure R) that a fastest plan may need, by two exchange arguments.
    Relevance: U = resources that can still help: open goal parts; for every kept action its inputs, unmet
      requirements, reachable boosts, gear, potions and tablets that change it (with their costs and requirements)
      and, while a mastery or pool bonus is in reach, XP / mastery / pool of its skill. An action that makes nothing
      in U can be cut out of any plan.
    Dominance: drop a if an action b that is available now and needs no inputs makes at least as much of everything
      in U per second as a could at best (closure rates). Running b instead of a leaves a state that is at least as
      good in U. b's rates never fall later (checked: no reachable obstacle with a malus for b).
    Least fixpoint: kept actions only grow U, a larger U only keeps more actions.  Returns (kept actions, U)."""
    st=P.st; req=P.req; U=set(); keep={}; amt=lambda i: st.items.get(i,0)
    for k,x in req.xp.items():
        if st.xp.get(k,0)<x: U.add(('xp',k))
    for i,q in req.items.items():
        if amt(i)<q: U.add(('item',i))
    for i,x in req.mxp.items():
        if st.mxp.get(i,0)<x: U|={('mxp',i),('pool',ACT1[i].skill)}
    for k,x in req.pool.items():
        if st.pool.get(k,0)<x: U.add(('pool',k))
    if req.purchases or st.gp<req.gp: U.add('funds')
    buy={}; cost={}; seenreq=set()
    def need(k,a):
        """requirement k >= a of something useful"""
        if k[0]=='item' and k[1] in CB_GLOVES: U.add('funds')
        if a<=cur(st,k) or k[0]=='own': return
        U.add(k)
    acts=[a for a in SIMACT if a in R.acts]; best={a:R.rates_of(a,R.stx) for a in acts}
    now=[]
    for i,b in enumerate(acts):
        if b.inputs or not reqs_met(base_reqs(b),st): continue
        if any(not good(m) for g in INFL[b]&R.B for m in GLOBAL[g]['mods'] if match(m[1],b)): continue
        if any(not good(m) for g in INFL[b]&R.B if GLOBAL[g].get('group') for m in GLOBAL[g]['mods']): continue
        gm=gmods_owned(b,st); r=finish_rates(b,rates(b,st,False,None,extra=gm),gm,None)
        v={('xp',b.skill):r['xp'],('pool',b.skill):r.get('pool',0),('mxp',b.id):r.get('mxp',0),'funds':r.get('gp',0)}
        for k,x in r['xp2'].items(): v[('xp',k)]=v.get(('xp',k),0)+x
        for k,x in r['marks'].items(): v[('marks',k)]=x
        for it,q in r['items'].items():
            if q>0 and it!='ANY_ITEM':
                v[('item',it)]=q
                if amt(it)>=keepq(it,req)-1e-9: v['funds']+=q*sells(it)      # kept pieces bring no money
        now.append((i,b,v))
    nowv={b:v for _,b,v in now}
    def geq(v,m): return all(v.get(k,0)>=m[k]*(1-1e-12) for k in m if k in U and m[k]>0)
    def dominated(i,a):
        m=best[a]
        for j,b,v in now:
            if b is a or not geq(v,m): continue
            if a in nowv and geq(nowv[a],best[b]) and j>i: continue        # exact tie: keep the first one
            return True
        return False
    def add(a):
        keep[a]=True
        for k,q in base_reqs(a): need(k,q)
        for it in a.inputs:
            if it!='ANY_ITEM': U.add(('item',it))
            if it in MATPRICE: U.add('funds')
        for g in INFL[a]:
            for h in ancestors(g)|{g}:
                if g in R.B and h in R.B and h not in buy and h not in R.own:
                    b=GLOBAL[h]; buy[h]=gprice(h) or 0
                    rq=list(b.get('reqs',[])); c=dict(b.get('cost') or {})
                    if b['kind']=='shop':
                        p=SHOP[b['pid']]; c={x['id']:x['quantity'] for x in p['cost'].get('items',[])}
                        rq=[(('xp',u['skillID']),X(u['level'])) for u in p.get('unlockRequirements',[])+p.get('purchaseRequirements',[]) if u['type']=='SkillLevel']
                    for k,q in rq: need(k,q)
                    for it,q in c.items(): cost[it]=cost.get(it,0)+q
        for g in R.gear(a):
            for k,q in g['reqs']: need(k,q)
        for name,mods,fl,p,rq in planner2.combos(a):
            if not (all(R.amt.get(f['item'],0)>0 for f in fl) and (not p or R.amt.get(p['item'],0)>0) and R.met(rq)): continue
            for f in fl: U.add(('item',f['item']))
            if p: U.add(('item',p['item']))
            for k,q in rq: need(k,q)
        sk=a.skill
        if a.kind=='combat':                                               # levels, equipment and food all make fights faster
            U.update(('xp',k) for k in fights.CS); U.update(('item',i) for i in R.gearall); U.update(('item',i) for i in CB.FOOD if R.amt.get(i,0)>0)
        if a.kind=='thieving': U.add(('xp',sk))                             # success chance rises with the level
        if a.mastery and NM.get(sk,0)>0:
            up=R.pstep(sk,R.pool.get(sk,0))>R.pstep(sk,st.pool.get(sk,0))
            if not up:
                hi=level(min(X(99),R.mxp.get(a.id,0))); up=any(st.mlvl(a)<m<=hi for m in MMILE.setdefault(sk,_mastery_milestones(sk)))
            if up:
                U.add(('xp',sk)); U.add(('pool',sk)); U.update(('mxp',b.id) for b in mastery_actions(sk))
        if sum(buy.values())>funds(st,req)+1e-9: U.add('funds')
        for it,q in cost.items():
            if amt(it)<q: U.add(('item',it))
    grow=True
    while grow:
        grow=False
        for i,a in enumerate(acts):
            if a in keep or not any(x>0 and k in U for k,x in best[a].items()) or dominated(i,a): continue
            add(a); grow=True
    return keep,U
