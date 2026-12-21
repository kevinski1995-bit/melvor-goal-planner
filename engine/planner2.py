"""Planner v2 (upper bound): forward simulation in the mean model with real rates at the
current state.  Choice of the next action is guided by LP duals (shadow prices in seconds)
of the bound3 relaxation at the current state / B&B node, re-solved at milestones.
Every step of the produced plan is executable in the game (requirements met, inputs in
stock, purchases paid), so the total time is a valid upper bound for the goal."""
from bound3 import *
import math, time

POT={}   # potion item -> potion def (from combos)
def gmods_owned(a,st):
    return [m for g in GREL[a] if g in st.gown and not g.startswith('shop:') for m in GLOBAL[g]['mods']]

def goal_done(req,st):
    if st.gp+1e-6<req.gp and funds(st,req)+1e-6<req.gp: return False       # stock is sold at the end
    if any(st.items.get(i,0)+1e-6<q for i,q in req.items.items()): return False
    if any(st.xp.get(s,0)+1e-6<x for s,x in req.xp.items()): return False
    if any(st.mxp.get(a,0)+1e-6<x for a,x in req.mxp.items()): return False
    if any(st.pool.get(s,0)+1e-6<x for s,x in req.pool.items()): return False
    return True

def reqs_met(reqs,st):
    return all(amt<=cur(st,k) for k,amt in reqs)

def slot_of(g): return GLOBAL[g].get('group')

# ---------- milestones: the only skill / mastery levels where any rate or option can change ----------
def _milestones():
    lv={}
    def add(reqs):
        for k,a in reqs:
            if k[0]=='xp' and a>0: lv.setdefault(k[1],set()).add(level(a))
    for a in CAT:
        add(base_reqs(a))
        try:
            for cb in combos(a): add(cb[4])
        except Exception: pass
    for g in GLOBAL.values(): add(g.get('reqs',[]))
    for g in GEAR: add(g['reqs'])
    for si in SHOPITEM: add(si.get('req',[]))
    for pid,p in SHOP.items():
        for u in p.get('unlockRequirements',[])+p.get('purchaseRequirements',[]):
            if u.get('type')=='SkillLevel': lv.setdefault(u['skillID'],set()).add(u['level'])
    for sk in list(lv)+list(SKILLS): lv.setdefault(sk,set()).add(99)
    UNLOCKS.update({k:sorted(v) for k,v in lv.items()})
    for sk,l in fights.EQ_LEVELS.items(): UNLOCKS[sk]=sorted(set(UNLOCKS.get(sk,()))|l)     # equipment
    for sk in CB.CS: lv[sk]=set(range(2,100))      # combat: hit chance / max hit change with every level
    lv['melvorD:Thieving']=set(range(2,100))       # thieving: success chance (until it hits 100 %) and sleight-of-hand doubling grow with every level
    return {k:sorted(v) for k,v in lv.items()}
UNLOCKS={}                # levels that unlock something; MILESTONES also has those that only change rates
MILESTONES=_milestones()
def _mastery_milestones(skill):
    out={99}
    for b in MLB.get(skill,[]):
        L0=b['level']; sl=b.get('levelScalingSlope'); mx=b.get('levelScalingMax',L0)
        out.add(L0)
        if sl:
            L=L0
            while L<=min(mx,99): out.add(L); L+=sl
    return sorted(out)
MMILE={}
def big_mastery(skill):
    """mastery levels with a bonus of their own, not one that grows a little every few levels"""
    if skill not in _BIG: _BIG[skill]=sorted({99}|(set(CB_TIER) if skill=='melvorD:Herblore' else set())|{b['level'] for b in MLB.get(skill,[]) if not b.get('levelScalingSlope')})
    return _BIG[skill]
_BIG={}
POOL_TH=(0.10,0.25,0.50,0.95)
def gprice(g):
    """GP price of a global boost (incl. predecessors not yet relevant), None if it needs non-GP currency"""
    if g[:5]=='item:': return CB_GLOVES[g[5:]]['gp']
    b=GLOBAL[g]
    if b['kind']=='shop':
        p=SHOP[b['pid']]; cur_=p['cost'].get('currencies',[])
        if any(c['type']!='Fixed' or c['currency']!='melvorD:GP' for c in cur_): return None
        return sum(c['cost'] for c in cur_)
    return b.get('gp',0) or None
GEAR_ITEMS={g['item'] for g in GEAR}
from combos import GLOVES as CB_GLOVES, gloves_for, TIER_ML as CB_TIER
GPRICES=sorted({x for x in (gprice(g) for g in GLOBAL if GLOBAL[g]['kind']!='pet') if x})
def _rare_finds():
    """rare finds that may serve a later goal although they carry no bonus themselves (area access, parts of an
    upgrade, set pieces). Not: gems, ore, stardust, chests and Bobby's Pocket, which is only worth its price."""
    out=set()
    for a in ACTIONS:
        if a.skill not in ('melvorD:Fishing','melvorD:Thieving') and not a.extra.get('side'): continue
        l=set(a.extra.get('special') or ())|set(a.extra.get('side') or ())
        if 'npc_unique' in a.extra: l.add(a.extra['npc_unique'][0])
        for i in l:
            it=ITEMS.get(i,{})
            if it.get('type') not in ('Gem','General','Ore','Miscellaneous') and it.get('itemType')!='Openable' and i!='melvorF:Bobbys_Pocket': out.add(i)
    return out
KEEP=GEAR_ITEMS|_rare_finds()|set(fights.EQ)
def keepq(i,req):
    """pieces never sold: what the goal needs, and always one of every equippable item with a bonus and of every
    rare find (they stay in the bank for later goals -- user rule)"""
    if i in CB_GLOVES: return 1e18           # charges of gloves
    return max(req.items.get(i,0),1.0 if i in KEEP else 0.0)
def funds(st,req):
    """GP on hand plus the sale value of stock that may be sold"""
    return st.gp+sum(max(0.0,q-keepq(i,req))*sells(i) for i,q in st.items.items() if q>0)
# ---------- materials bought just in time ----------
# Exchange argument: the price is fixed and a purchase takes no time, so buying a unit in the very second it is used up is
# never worse than earlier. Own stock is used first: it sells for less than the shop asks.
MATPRICE={}
for _si in SHOPITEM:
    if len(_si['items'])==1 and not _si['req']:
        (_i,_q),=_si['items'].items()
        if _i not in GEAR_ITEMS and _i not in CB_GLOVES and _si['gp']/_q>=sells(_i): MATPRICE[_i]=min(MATPRICE.get(_i,1e18),_si['gp']/_q)
def buymat(st,r):
    """rates with the inputs that are out of stock paid in GP instead"""
    l=[i for i,q in r['items'].items() if q<0 and i in MATPRICE and st.items.get(i,0)<=1e-9]
    if not l: return r
    r=dict(r); it=dict(r['items']); r['gp']=(r.get('gp',0) or 0)+sum(it[i]*MATPRICE[i] for i in l)
    for i in l: it[i]=0.0
    r['items']=it; return r
# ---------- purchases in canonical form: buy only directly before an action that uses the boost ----------
# Exchange argument: a purchase takes no time, its price is fixed, and unspent GP / stock stays available.
# If the bought boost does not change the rates of the next action, buying after that action is just as
# possible and leaves the same state. So "buy g, then do a" is only needed when g influences a, or g is a
# prerequisite of another purchase made at the same moment that does.
import inspect
_SRC=''.join(inspect.getsource(f) for f in (rates,finish_rates,pet_rate,Action))
RATE_KEYS={k for b in GLOBAL.values() for k,_,_ in b['mods'] if f"'{k}'" in _SRC}|{'masteryPoolCap'}
def influences(g,a):
    """can owning g change anything the simulator computes for action a?"""
    b=GLOBAL[g]
    if b['kind']=='shop': return any(k in RATE_KEYS and match(sc,a) for k,sc,_ in b['mods'])
    return g in GREL[a]                  # gmods_owned reads the other boosts through GREL
def _prereq(g):
    b=GLOBAL[g]
    if b['kind']=='shop': return ['shop:'+u['purchaseID'] for u in SHOP[b['pid']].get('unlockRequirements',[])+SHOP[b['pid']].get('purchaseRequirements',[]) if u['type']=='ShopPurchase']
    return [b['prev']] if b.get('prev') else []
ANC={}
def ancestors(g):
    if g not in ANC:
        out=set()
        for p in _prereq(g): out|={p}|(ancestors(p) if p in GLOBAL else set())
        ANC[g]=frozenset(out)
    return ANC[g]
SIMACT=[a for a in CAT if a.kind!='agility' and not (a.kind=='altmagic' and 'ANY_ITEM' in a.inputs)]     # what options() offers
INFL={a:frozenset(g for g in GLOBAL if GLOBAL[g]['kind']!='pet' and influences(g,a)) for a in SIMACT}
WANT={a:frozenset(x for g in INFL[a] for x in ancestors(g)|{g}) for a in SIMACT}
BUYORDER={g:i for i,g in enumerate(sorted(GLOBAL,key=lambda g:len(ancestors(g))))}      # prerequisites first
def justified(S,a):
    I=INFL[a]; return all(g in I or any(h in I and g in ancestors(h) for h in S) for g in S)
def _reach_now(g,st):
    """requirements other than prerequisites and GP are met"""
    b=GLOBAL[g]
    if b['kind']=='shop':
        p=SHOP[b['pid']]
        for u in p.get('unlockRequirements',[])+p.get('purchaseRequirements',[]):
            if u['type']=='SkillLevel':
                if st.lvl(u['skillID'])<u['level']: return False
            elif u['type']!='ShopPurchase': return False
        return gprice(g) is not None and all(st.items.get(c['id'],0)>=c['quantity'] for c in p['cost'].get('items',[]))
    return reqs_met(b.get('reqs',[]),st) and all(st.items.get(i,0)>=q for i,q in b.get('cost',{}).items())
def buy_classes(st,skip=(),only=None,boosts=None):
    """available actions grouped by the purchases that could matter for them now: {purchases: [actions]}"""
    ok={}; out={}
    def good_(g):
        if boosts is not None and g not in boosts: return False
        if g not in ok: ok[g]=g not in st.gown and g not in skip and not (GLOBAL[g]['kind']=='shop' and GLOBAL[g]['pid'] in st.owned) and _reach_now(g,st)
        return ok[g]
    for a in (SIMACT if only is None else only):
        if not reqs_met(base_reqs(a),st): continue
        c=tuple(sorted((g for g in WANT[a] if good_(g)),key=BUYORDER.get))
        if c: out.setdefault(c,[]).append(a)
    return out
MAXSETS=256
def _subsets(c,st,step):
    """depth-first purchase sets of c, prerequisites first; step(state,g) -> next state or None. None = too many"""
    out=[]; have=lambda g,S: g in S or g in st.gown or (g.startswith('shop:') and g[5:] in st.owned)
    def go(i,S,x):
        for j in range(i,len(c)):
            g=c[j]
            if any(not have(p,S) for p in _prereq(g)): continue
            grp=GLOBAL[g].get('group')
            if grp and any(GLOBAL[h].get('group')==grp for h in S): continue
            y=step(x,g)
            if y is None: continue
            out.append((S+(g,),y))
            if len(out)>MAXSETS or not go(j+1,S+(g,),y): return False
        return True
    return out if go(0,(),st) else None
_STOPS={}; GLOVE_OF={a:gloves_for(a) for a in SIMACT}
def money_stops(st,skip=(),only=None,boosts=None):
    """amounts of money at which another useful purchase (or joint purchase) becomes affordable"""
    out=set()
    for c,acts in buy_classes(st,skip,only,boosts).items():
        c=tuple(g for g in c if gprice(g))
        k=(c,frozenset(INFL[a] for a in acts))
        if k not in _STOPS:
            sub=_subsets(c,_Bare(st),lambda x,g:x)
            if sub is None: v=set(GPRICES)
            else: v={sum(gprice(g) for g in S) for S,_ in sub if any(justified(S,a) for a in acts)}
            if len(_STOPS)>5000: _STOPS.clear()
            _STOPS[k]=v
        out|=_STOPS[k]
    for a in (SIMACT if only is None else only):
        if GLOVE_OF.get(a) and reqs_met(base_reqs(a),st): out|={g['gp'] for g in GLOVE_OF[a]}
    return sorted(out)
class _Bare:
    """only what _subsets reads; c lists every missing prerequisite, so the cached sums do not depend on it"""
    def __init__(s,st): s.gown=st.gown; s.owned=st.owned
class Planner:
    wish=()                       # equipment a play-out works for
    useful=None                   # items (and '$') whose amount matters for a later step; None: all of them
    bigstops=True                 # proof: mastery levels with a bonus of their own are decisions; False: play on through them too
    acts=None; boosts=None        # search: only these actions / purchases can matter (reach.relevant)
    def __init__(s,req,st=None,node=None,chunk=900,resolve_every=3*3600,log=False):
        s.req=req; s.st=(st or State()).copy(); s.node=node or ({},frozenset(),frozenset())
        st=s.st
        for k,v in (('gown',set()),('marks',{}),('pets',set()),('owned_items',set())):
            if not hasattr(st,k): setattr(st,k,v)
        st.gown=set(st.gown); st.noshop=False
        s.chunk=chunk; s.resolve_every=resolve_every; s.log=log
        s.synth=0; s.plan=[]; s.t=0.0; s.duals={}; s.lastsolve=-1e18; s.lp=None
        # owned global boosts of the node must be bought; their costs are added to the goal
        s.goalbuy={'shop:'+p for p in req.purchases}
        s.want=set(s.node[1])-s.goalbuy; s.maxwant=len(s.want)+12; s.rejected=set(s.node[2])|s.goalbuy; s.commit_t={}
        s.aug=copy.deepcopy(req)
    # ---------- value of a rate vector under current duals ----------
    def value(s,a,r):
        D=s.duals; st=s.st; v=0.0
        def thr(key):
            return sum(d for l,d in D.items() if l[0]=='thr' and l[1]==key and l[2]>cur(st,key)+1e-9)
        if r['xp']: v+=r['xp']*thr(('xp',a.skill))
        for sk,x in r['xp2'].items(): v+=x*thr(('xp',sk))
        if r.get('mxp'):
            v+=r['mxp']*(thr(('mxp',a.id))+sum(d for l,d in D.items() if l[0]=='band' and l[1]==a.id and l[2]==st.mlvl(a)))
        for aid,x in r.get('mxp2',{}).items():
            b=ACT1.get(aid)
            if b: v+=x*(thr(('mxp',aid))+sum(d for l,d in D.items() if l[0]=='band' and l[1]==aid and l[2]==st.mlvl(b)))
        if r.get('pool'): v+=r['pool']*D.get(('pool',a.skill),0)
        for f,x in r['marks'].items():
            if st.marks.get(f,0)<61: v+=x*thr(('marks',f))
        for i,q in r['items'].items():
            if i=='ANY_ITEM': continue
            d=D.get(('item',i),0)
            if q<0 and d==0 and sells(i)>0: d=sells(i)*D.get(('gp',),0)
            v+=q*d
        v+=r.get('gp',0)*D.get(('gp',),0)
        return v
    # ---------- LP at current state ----------
    def resolve(s):
        st=s.st
        # give up a commitment that the real economy cannot pay for in reasonable time
        for g,(t0,l2) in list(s.commit_t.items()):
            if g not in st.gown and s.t-t0>max(3600,2*l2*3600):
                s.want.discard(g); s.rejected.add(g); del s.commit_t[g]
                if s.log: print(f"  abandon {g}",flush=True)
        node=(s.node[0],frozenset(g for g in s.want if g not in st.gown),frozenset(s.node[2])|frozenset(s.rejected))
        stl=st.copy()
        o=solve(s.aug,stl,node)
        if o['status']!=0:
            o=solve(s.aug,stl,None)
        s.lp=o; s.duals=o.get('duals',{}); s.lastsolve=s.t
        # commit to buying the boost the relaxation leans on most (its cost then gets priced)
        if o.get('status')==0 and o.get('LB_h'):
            use={}
            x=o['x']
            for j,c in enumerate(o['cols']):
                if x[j]>1 and c.kind=='act':
                    for k,amt in c.reqs:
                        if k[0]=='own' and k[1] not in st.gown: use[k[1]]=use.get(k[1],0)+x[j]
            for g,t in o.get('freeboosts',{}).items():
                if g not in st.gown and GLOBAL[g]['kind']!='pet': use[g]=use.get(g,0)+t
            cand=[(t,g) for g,t in use.items() if g not in s.want and t>0.2*o['LB_h']*3600]
            cand=[c for c in cand if c[1] not in s.rejected]
            if cand and len(s.want)<s.maxwant:
                t,g=max(cand)
                own=frozenset(h for h in s.want|{g} if h not in st.gown)
                o2=solve(s.aug,st.copy(),(s.node[0],own,s.node[2]))
                o3=solve(s.aug,st.copy(),(s.node[0],own-{g},s.node[2]|{g}))
                l2=o2['LB_h'] if o2['status']==0 else INF; l3=o3['LB_h'] if o3['status']==0 else INF
                if l2<=l3:
                    s.want.add(g); s.lp=o2; s.duals=o2.get('duals',{}); s.commit_t[g]=(s.t,l2)
                    if s.log: print(f"  commit {g}: LB own {l2:.2f}h vs without {l3:.2f}h",flush=True)
                else:
                    s.rejected.add(g)
                    if l3<INF: s.lp=o3; s.duals=o3.get('duals',{})
                    if s.log: print(f"  reject {g}: LB own {l2:.2f}h vs without {l3:.2f}h",flush=True)
        if s.log: print(f"  [t={s.t/3600:.2f}h] LP rest={o.get('LB_h')} use={list(o.get('use',{}).items())[:3]}",flush=True)
    # ---------- candidate options at the current state ----------
    def options(s,only=None,every=False):
        """every=True keeps actions without LP value (the search bounds them instead of dropping them)"""
        st=s.st; out=[]
        s.extra_val=any(l[0]=='thr' and (l[1][0]=='marks' or l[1]==('xp','melvorD:Summoning')) for l in s.duals)
        gear_owned=[g for g in GEAR if st.items.get(g['item'],0)>=1]
        for a in (CAT if only is None else only):
            if a.kind=='altmagic' and 'ANY_ITEM' in a.inputs: continue
            if a.kind=='agility': continue
            if not reqs_met(base_reqs(a),st): continue
            if a.skill not in NONCOMBAT: continue
            gm=gmods_owned(a,st)
            if not s.extra_val and not every:
                r0=finish_rates(a,rates(a,st,False,None,extra=gm,tablets=()),gm,None)
                if s.value(a,r0)<=1e-12: continue
            rel_gear=[g for g in gear_owned if g in GEAR_REL[a] and reqs_met(g['reqs'],st)]
            for name,mods,fl,p,creqs in combos(a):
                if p and st.items.get(p['item'],0)<=0: continue
                gl=any(k[0]=='item' and k[1] in CB_GLOVES for k,_ in creqs)
                if any(st.items.get(f['item'],0)<=0 for f in fl): continue
                if not reqs_met(creqs,st): continue
                out.append((a,name,gm+mods,fl,p,[g for g in rel_gear if g['slot']!='Gloves'] if gl else rel_gear))
        return out
    def eval_opt(s,opt):
        a,name,ext,fl,p,rel_gear=opt; st=s.st
        def rr(gs):
            e=ext+[m for g in gs for m in g['mods']]
            r=rates(a,st,False,None,extra=e,tablets=fl)
            return finish_rates(a,r,e,p)
        best=[]; r=rr(best); v=s.value(a,r)
        # greedy gear per slot
        slots={}
        for g in rel_gear: slots.setdefault(g['slot'],[]).append(g)
        for sl,gs in slots.items():
            bv,bg,br=v,None,r
            for g in gs:
                r2=rr(best+[g]); v2=s.value(a,r2)
                if v2>bv+1e-12: bv,bg,br=v2,g,r2
            if bg: best.append(bg); v,r=bv,br
        return v,r,best
    def agility_option(s):
        """the course: built obstacles in slots 0..m run in order each lap"""
        st=s.st
        built={}
        for g in st.gown:
            if g.startswith('agi:') and GLOBAL[g]['group'][0]=='agi': built[GLOBAL[g]['group'][1]]=g
        m=0; obs=[]
        while m in built: obs.append(built[m]); m+=1
        if not obs: return None
        lap=0.0; tot={'xp':0,'xp2':{},'items':{},'gp':0,'marks':{},'mxp':0,'pool':0,'aps':0,'pet':0}
        per=[]
        for g in obs:
            a=ACT1[g[4:]]
            r=rates(a,st,False,None,extra=gmods_owned(a,st),tablets=())
            r=finish_rates(a,r,[],None); per.append((a,r)); lap+=1/r['aps']
        for a,r in per:
            f=1/r['aps']/lap   # share of lap time
            tot['xp']+=r['xp']*f; tot['gp']+=r['gp']*f; tot['pool']+=r['pool']*f
            for i,q in r['items'].items(): tot['items'][i]=tot['items'].get(i,0)+q*f
            for k,q in r['marks'].items(): tot['marks'][k]=tot['marks'].get(k,0)+q*f
        tot['per']=[(a,r,1/r['aps']/lap) for a,r in per]
        return tot
    # ---------- zero-time decisions: purchases, conversions, sales ----------
    def zero_time(s):
        st=s.st; D=s.duals; gpv=D.get(('gp',),0)
        # buy node boosts and boosts the LP leans on, when affordable
        fb=(s.lp or {}).get('freeboosts',{})
        cand=[g for g in s.want if g not in st.gown]+[g for g,t in sorted(fb.items(),key=lambda z:-z[1]) if t>600 and g not in st.gown]
        if gpv<=0 and s.req.xp:               # and every GP boost that speeds up an available action of a goal skill, cheapest first
            c2={g for a in s.acts or SIMACT if s.req.xp.get(a.skill,0)>st.xp.get(a.skill,0) and level(st.xp.get(a.skill,0))>=a.level for g in INFL[a]}
            cand+=sorted((g for g in c2 if g not in st.gown and gprice(g) and g not in cand),key=gprice)
        for g in cand:
            if gpv<=0:                        # GP has no other use for this goal: sell stock for the boosts that help
                for h in sorted(ancestors(g)|{g},key=BUYORDER.get):
                    if h in GLOBAL and h not in st.gown and h not in s.goalbuy: s.sell_for(gprice(h) or 0); s.try_buy(h)
            s.try_buy(g)
        # shop items (GP -> items) that the LP values above their cost
        for si in SHOPITEM:
            if not reqs_met(si['req'],st): continue
            val=sum(q*D.get(('item',i),0) for i,q in si['items'].items())
            if val>si['gp']*gpv+1e-9 and val>0:
                need=max((s.aug.items.get(i,0)+s.need_buffer(i)-st.items.get(i,0))/q for i,q in si['items'].items())
                n=max(0,min(math.floor(need)+1,math.floor((st.gp-s.gp_reserved())/max(si['gp'],1e-9))))
                if n>0:
                    st.gp-=n*si['gp']
                    for i,q in si['items'].items(): st.items[i]=st.items.get(i,0)+n*q
                    s.plan.append((s.t,'buy',si['id'],n))
        # sell items with no remaining use when GP is valued
        if gpv>0:
            for i,q in list(st.items.items()):
                if q<=0 or sells(i)<=0: continue
                keep=s.aug.items.get(i,0)+s.need_buffer(i)
                if D.get(('item',i),0)>sells(i)*gpv: continue
                if any(g['item']==i for g in GEAR): continue
                x=q-keep
                if x>1e-9:
                    st.items[i]-=x; st.gp+=x*sells(i); s.plan.append((s.t,'sell',i,x))
    def sell_for(s,price):
        """sell stock the goal and the LP have no use for until price is covered, cheapest items first; nothing if it is not enough"""
        st=s.st
        if st.gp>=price: return
        free=[(sells(i),i,q-max(keepq(i,s.req),s.aug.items.get(i,0))) for i,q in st.items.items() if sells(i)>0 and s.duals.get(('item',i),0)<=0]
        free=sorted(z for z in free if z[2]>1e-9)
        if st.gp+sum(v*x for v,_,x in free)<price: return
        for v,i,x in free:
            if st.gp>=price: break
            x=min(x,(price-st.gp)/v+1e-9); st.items[i]-=x; st.gp+=x*v; s.plan.append((s.t,'sell',i,x))
    def need_buffer(s,i):
        return 0.0 if s.duals.get(('item',i),0)==0 else 1e18 if False else 0.0
    def gp_reserved(s): return 0.0
    def liquidate(s):
        # stuck with LP rest ~0: the LP counts sellable stock as GP -> sell everything the goal does not need
        st=s.st; done=False
        for i,q in list(st.items.items()):
            keep=keepq(i,s.req)
            if q-keep>1e-9 and sells(i)>0:
                x=q-keep; st.items[i]-=x; st.gp+=x*sells(i); s.plan.append((s.t,'sell',i,x)); done=True
        return done
    def print_missing(s):
        st=s.st; r=s.req
        print('  missing gp',max(0,r.gp-st.gp),{i:q-st.items.get(i,0) for i,q in r.items.items() if st.items.get(i,0)<q},
              {k:x-st.xp.get(k,0) for k,x in r.xp.items() if st.xp.get(k,0)<x},flush=True)
    def try_buy(s,g):
        st=s.st
        if g[:5]=='item:':                # a pair of gloves with charges
            z=CB_GLOVES[g[5:]]
            if st.gp<z['gp']: return False
            st.gp-=z['gp']; st.items[g[5:]]=st.items.get(g[5:],0)+z['n']; s.plan.append((s.t,'buy',g)); return True
        b=GLOBAL[g]
        if g in s.goalbuy: return False   # goal purchases: their cost is part of the goal (bought at the end)
        if b['kind']=='shop':
            pid=b['pid']
            if pid in st.owned: return False
            p=SHOP[pid]
            for u in p.get('unlockRequirements',[])+p.get('purchaseRequirements',[]):
                if u['type']=='ShopPurchase' and u['purchaseID'] not in st.owned: return s.try_buy('shop:'+u['purchaseID']) and False
                if u['type']=='SkillLevel' and st.lvl(u['skillID'])<u['level']: return False
                if u['type'] not in ('ShopPurchase','SkillLevel'): return False
            gp=sum(c['cost'] for c in p['cost'].get('currencies',[]) if c['currency']=='melvorD:GP' and c['type']=='Fixed')
            if any(c['type']!='Fixed' or c['currency']!='melvorD:GP' for c in p['cost'].get('currencies',[])): return False
            if st.gp<gp or any(st.items.get(c['id'],0)<c['quantity'] for c in p['cost'].get('items',[])): return False
            st.gp-=gp
            for c in p['cost'].get('items',[]): st.items[c['id']]-=c['quantity']
            st.owned.add(pid); st.gown.add(g); s.plan.append((s.t,'shop',pid)); return True
        if b.get('prev') and b['prev'] not in st.gown:
            if not s.try_buy(b['prev']): return False
        if not reqs_met(b.get('reqs',[]),st): return False
        if b['kind']=='pet': return False
        if st.gp<b.get('gp',0) or any(st.items.get(i,0)<q for i,q in b.get('cost',{}).items()): return False
        st.gp-=b.get('gp',0)
        for i,q in b.get('cost',{}).items(): st.items[i]-=q
        if b['kind']=='agility':   # one obstacle per slot
            for h in list(st.gown):
                if h.startswith('agi:') and h!=g and GLOBAL[h]['group']==b['group']: st.gown.discard(h)
        st.gown.add(g); s.plan.append((s.t,'build',g)); return True
    # ---------- apply a rate vector for dt seconds ----------
    def apply(s,a,r,dt):
        st=s.st; r=buymat(st,r)
        st.xp[a.skill]=st.xp.get(a.skill,0)+r['xp']*dt
        for sk,x in r['xp2'].items(): st.xp[sk]=st.xp.get(sk,0)+x*dt
        if r.get('per'):
            for b,rb,f in r['per']:
                if b.mastery:
                    st.mxp[b.id]=min(X(99),st.mxp.get(b.id,0)+rb['mxp']*f*dt)
            sk=a.skill
        elif a.mastery and r.get('mxp'):
            st.mxp[a.id]=min(X(99),st.mxp.get(a.id,0)+r['mxp']*dt)
        for aid,x in r.get('mxp2',{}).items(): st.mxp[aid]=min(X(99),st.mxp.get(aid,0)+x*dt)
        if r.get('pool'):
            cap=poolcap(a.skill)*(1+modsum(gmods_owned(a,st)+active_mods(st,a,False)[0],a,'masteryPoolCap')/100)
            st.pool[a.skill]=min(cap,st.pool.get(a.skill,0)+r['pool']*dt)
        for i,q in r['items'].items():
            if i=='ANY_ITEM': continue
            st.items[i]=st.items.get(i,0)+q*dt
        for i,q in INFLOW.items(): st.items[i]=st.items.get(i,0)+q*dt        # farming / township in the background
        st.gp+=(r.get('gp',0)+INFLOW_GP)*dt
        for f,x in r['marks'].items(): st.marks[f]=min(61,st.marks.get(f,0)+x*dt)
        s.t+=dt
    def step_len(s,a,r):
        st=s.st; dt=INF; soft=s.chunk; r=net(buymat(st,r))
        if r.get('gp',0)<0: dt=min(dt,max(0.0,st.gp)/-r['gp'])            # money for materials runs out
        for i,q in r['items'].items():
            if q<0 and i!='ANY_ITEM': dt=min(dt,max(0,st.items.get(i,0))/-q)
        # stop only at milestones: the next skill level that unlocks anything (actions, boosts, gear,
        # potions, tablets, shop) -- between milestones all rates are constant, so switching between
        # actions inside a segment can be reordered without changing the end state (exchange argument)
        for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
            if x>0:
                L=level(st.xp.get(sk,0))
                nxt=next((m for m in MILESTONES.get(sk,[99]) if m>L),None)
                if nxt:
                    q=max(1.0,(X(nxt)-st.xp.get(sk,0))/x+1e-6)
                    if nxt in UNLOCKS.get(sk,()): dt=min(dt,q)
                    else: soft=min(soft,q)
        # mastery bonus levels of this action and pool thresholds (10/25/50/95 %)
        if a.mastery and r.get('mxp',0)>0:
            mm=MMILE.setdefault(a.skill,_mastery_milestones(a.skill)); ML=st.mlvl(a)
            nxt=next((m for m in mm if m>ML),None)
            if nxt:
                q=max(1.0,(X(nxt)-st.mxp.get(a.id,0))/r['mxp']+1e-6)
                if s.bigstops and nxt in big_mastery(a.skill): dt=min(dt,q)
                else: soft=min(soft,q)
        if a.mastery and r.get('pool',0)>0 and NM.get(a.skill,0)>0:
            pc=poolcap(a.skill); f=st.pool.get(a.skill,0)/pc
            nxt=next((t for t in POOL_TH if t>f+1e-9),None)
            if nxt: dt=min(dt,max(1.0,(nxt*pc-st.pool.get(a.skill,0))/r['pool']+1e-6))
        # item milestone: stop when a gear/requirement item (e.g. Ancient Ring of Skills from Fishing) reaches 1 piece
        for i,q in r['items'].items():
            if q>0 and (i in GEAR_ITEMS or i in s.wish) and st.items.get(i,0)<1-1e-9:
                dt=min(dt,max(1.0,(1-st.items.get(i,0))/q+1e-6))
        # money milestone: stop when GP + sellable stock first covers the price of another purchase
        fr=r.get('gp',0)+sum(q*sells(i) for i,q in r['items'].items() if q>0 and i!='ANY_ITEM' and st.items.get(i,0)>=keepq(i,s.req)-1e-9)
        if fr>0:
            f0=funds(st,s.req); nxt=next((p for p in money_stops(st,s.goalbuy,s.acts,s.boosts) if p>f0+1e-6),None)
            if nxt: dt=min(dt,max(1.0,(nxt-f0)/fr+1e-6))
        for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
            if x>0:
                tgt=s.aug.xp.get(sk)
                if tgt and st.xp.get(sk,0)<tgt: dt=min(dt,max(1.0,(tgt-st.xp.get(sk,0))/x+1e-6))
        for i,q in r['items'].items():
            tgt=s.aug.items.get(i)
            if q>0 and tgt and st.items.get(i,0)<tgt: dt=min(dt,max(1.0,(tgt-st.items.get(i,0))/q+1e-6))
        if fr>0 and st.gp<s.aug.gp:
            f0=funds(st,s.req)
            if f0<s.aug.gp: dt=min(dt,max(1.0,(s.aug.gp-f0)/fr+1e-6))
        if a.id in s.aug.mxp and r.get('mxp'):
            dt=min(dt,max(1.0,(X(min(99,st.mlvl(a)+1))-st.mxp.get(a.id,0))/r['mxp']+1e-6))
        # how much of something to gather is a decision of its own: there the chunk stays a stop
        u=s.useful
        if soft<dt and (u is None or any(q>0 and i in u for i,q in r['items'].items()) or '$' in u and fr>0): dt=min(dt,s.chunk)
        # soft stop: only the rates of this very action change (its own mastery level), or nothing at all (chunk). Nothing
        # else becomes better or possible there, so it is no point to decide anew; the search plays on (search.make_child)
        s.soft=soft<dt; return min(dt,soft)
    def spend_pool(s):
        """spend pool XP on goal masteries (pool targets are kept)"""
        st=s.st
        for aid,tgt in s.aug.mxp.items():
            a=ACT1.get(aid)
            if not a: continue
            keep=s.aug.pool.get(a.skill,0)
            need=tgt-st.mxp.get(aid,0)
            if need<=0: continue
            x=min(need,st.pool[a.skill]-keep)
            if x>0:
                st.pool[a.skill]-=x; st.mxp[aid]=st.mxp.get(aid,0)+x; s.plan.append((s.t,'pool',aid,x))
    def run(s,maxh=5000,tlimit=1800):
        t0=time.time(); last=None; nsteps=0
        while not goal_done(s.req,s.st):
            if s.t>maxh*3600 or time.time()-t0>tlimit: return None
            if s.t-s.lastsolve>=s.resolve_every or last is None: s.resolve()
            s.farm_zero_time(); s.conversions(); s.zero_time(); s.spend_pool(); s.farm_zero_time()
            if goal_done(s.req,s.st): break
            best=(0,None,None,None); wcs={}; blocked=(0,None,None)
            for opt in s.options():
                v,r,gs=s.eval_opt(opt)
                lack=[i for i,q in net(r)['items'].items() if q<0 and i!='ANY_ITEM' and s.st.items.get(i,0)<=1e-9]
                if lack:
                    if v>blocked[0]: blocked=(v,r,lack)
                    continue
                if v>best[0]+1e-12: best=(v,opt,r,gs)
                if opt[0].skill=='melvorD:Woodcutting' and MULTI_TREE in s.st.gown: wcs.setdefault(opt[1],[]).append((opt,r,gs))
            for name,lst in wcs.items():
                for x in range(len(lst)):
                    for y in range(x+1,len(lst)):
                        (oa,ra,ga),(ob,rb,gb)=lst[x],lst[y]
                        if oa[0].id==ob[0].id: continue
                        gs=ga if len(ga)>=len(gb) else gb
                        if {g['item'] for g in ga}!={g['item'] for g in gb}: continue
                        b,r=combine_pair(oa[0],ra,ob[0],rb)
                        v=s.value(b,r)
                        if v>best[0]+1e-12: best=(v,(b,name+'+multi:'+(oa[0].name if b is ob[0] else ob[0].name))+oa[2:],r,gs)
            if any(l[0]=='thr' and l[1][0]=='xp' and l[1][1] in CB.CS for l in s.duals) or any(l[0]=='item' for l in s.duals):
                for fake,name,r,chosen in s.combat_options():
                    v=s.value(fake,r)
                    if v>best[0]+1e-12: best=(v,(fake,name,[],(),None,[]),r,[])
            ag=s.agility_option()
            if ag is not None:
                aa=ACT1[ag['per'][0][0].id]; v=s.value(aa,ag)
                if v>best[0]: best=(v,('AGI',aa),ag,[])
            if blocked[1] is not None and blocked[0]>2*best[0] and s.synth<6:
                # backward pricing: the missing inputs of a valuable blocked option get an implied price
                v,r,lack=blocked; s.synth+=1
                for i in lack:
                    q=-r['items'][i]
                    s.duals[('item',i)]=s.duals.get(('item',i),0)+v/q/len(lack)
                continue
            s.synth=0
            if getattr(s,'food_block',0)>0 and best[0]<=1e-9+0*best[0] and s.aug.items.get('FOOD_HP',0)<=s.st.items.get('FOOD_HP',0):
                s.aug.items['FOOD_HP']=s.st.items.get('FOOD_HP',0)+s.food_block*3600
                if s.log: print(f"  provision food {s.food_block*3600:.0f} HP",flush=True)
                s.resolve(); continue
            nr=s.next_ready()
            if best[1] is None and nr is not None and nr>s.t:
                s.plan.append((s.t,'wait',nr-s.t)); s.t=nr; last='wait'; continue
            if best[1] is None:
                if last=='stuck':
                    if s.liquidate(): last=None; continue
                    if s.log: s.print_missing()
                    return None
                last='stuck'; s.resolve(); continue
            v,opt,r,gs=best
            a=opt[1] if opt[0]=='AGI' else opt[0]
            dt=s.step_len(a,r)
            if nr is not None and nr>s.t: dt=min(dt,nr-s.t)
            if dt<=1e-9:
                s.resolve(); last=None; continue
            prev_levels={k:level(x) for k,x in s.st.xp.items()}
            s.apply(a,r,dt); nsteps+=1
            name='course' if opt[0]=='AGI' else f"{a} {opt[1]}"+('+'+','.join(g['item'].split(':')[1] for g in gs) if gs else '')
            if s.plan and s.plan[-1][1]=='do' and s.plan[-1][2]==name: s.plan[-1]=(s.plan[-1][0],'do',name,s.plan[-1][3]+dt)
            else: s.plan.append((s.t-dt,'do',name,dt))
            # re-solve when a level of a goal-relevant skill changes or a goal component completes
            if any(level(s.st.xp[k])!=L for k,L in prev_levels.items()):
                last='lvl'
                if s.t-s.lastsolve>max(1800,0.05*s.t): s.lastsolve=-1e18
            else: last='ok'
        return s.t/3600

def plan(req,st=None,node=None,log=False,**kw):
    p=Planner(req,st,node,log=log,**kw); h=p.run()
    return h,p
if __name__=='__main__':
    import sys
    r=g_level('melvorD:Woodcutting',int(sys.argv[1]) if len(sys.argv)>1 else 60)
    h,p=plan(r,log=True); print('UB h',h)
    for x in p.plan[:40]: print(x)

# ------------------------------------------------------------------ farming (parallel plots)
FARM_RC=[]
for rc in SK['melvorD:Farming']['recipes']:
    FARM_RC.append(rc)
def _fake(rc):
    return Action(id=fid(rc['id'],rc['_ns']),skill='melvorD:Farming',name=rc['id'],level=rc['level'],base_ms=rc['baseInterval'],mint='actual',xp=rc['baseExperience'],kind='farming',extra={'cat':rc['categoryID']})
FAKE={id(rc):_fake(rc) for rc in FARM_RC}
def _plotcat(p): return p['categoryID'] if ':' in p['categoryID'] else 'melvorD:'+p['categoryID']
ALLPLOTS=[p for v in PLOTS.values() for p in v]

def farm_yield(st,rc,comp,hb):
    """expected harvest (items, xp, growth seconds) for one planting, owned modifiers only"""
    fake=FAKE[id(rc)]; cat=FARM_CAT[rc['categoryID'].split(':')[1]]
    mods,_=active_mods(st,fake,False)
    gm=[m for g in st.gown if not g.startswith('shop:') and rel(GLOBAL[g]['mods'],fake) for m in GLOBAL[g]['mods']]
    S=lambda k: modsum(mods+gm,fake,k)
    G=rc['baseInterval']*(1+S('skillInterval')/100)/1000
    ch=1.0 if comp else 0.5
    qty=(5+S('flatBasePrimaryProductQuantity'))*(1+(S('basePrimaryProductQuantity')+hb)/100)*(1+min(100,S('skillItemDoublingChance'))/100)*cat['harvestMultiplier']
    items={rc['productId']:ch*qty}
    if cat.get('returnSeeds'): items[rc['seedCost']['id']]=ch*S('farmingSeedReturn')/2
    xpm=1+(S('skillXP')+S('nonCombatSkillXP'))/100
    xp_plant=rc['baseExperience']*(1 if cat.get('giveXPOnPlant') else 0)*xpm
    xp_h=ch*rc['baseExperience']*(qty if cat.get('scaleXPWithQuantity') else 1)*xpm
    return items,xp_plant,xp_h,G

def _farm_init(s):
    if hasattr(s,'plots'): return
    s.plots={p['id']:None for p in ALLPLOTS if not p.get('currencyCosts') and p['level']<=1}
Planner._farm_init=_farm_init

def farm_zero_time(s):
    if not FARMING: return
    s._farm_init(); st=s.st; D=s.duals
    # harvest
    for pid,v in list(s.plots.items()):
        if v and v[2]<=s.t+1e-6:
            rc,comp,ready,items,xph=v
            for i,q in items.items(): st.items[i]=st.items.get(i,0)+q
            st.xp['melvorD:Farming']=st.xp.get('melvorD:Farming',0)+xph
            s.plots[pid]=None; s.plan.append((s.t,'harvest',rc['id']))
    fv=lambda items,xp: sum(q*D.get(('item',i),0) for i,q in items.items())+xp*sum(d for l,d in D.items() if l[0]=='thr' and l[1]==('xp','melvorD:Farming') and l[2]>st.xp.get('melvorD:Farming',0))
    # plant
    for pid in [p for p,v in s.plots.items() if v is None]:
        p=next(x for x in ALLPLOTS if x['id']==pid); cat=_plotcat(p)
        best=None
        for rc in FARM_RC:
            if rc['categoryID']!=cat or st.lvl('melvorD:Farming')<rc['level']: continue
            sd=rc['seedCost']
            if st.items.get(sd['id'],0)<sd['quantity']: continue
            for comp,cq,hb in COMPOSTS:
                if comp and st.items.get(comp,0)<cq: continue
                items,xpp,xph,G=farm_yield(st,rc,comp,hb)
                cost=sd['quantity']*D.get(('item',sd['id']),0)+(cq*D.get(('item',comp),0) if comp else 0)
                v=fv(items,xpp+xph)-cost
                if v>1e-9 and (best is None or v/G>best[0]): best=(v/G,rc,comp,cq,items,xpp,xph,G)
        if best:
            _,rc,comp,cq,items,xpp,xph,G=best; sd=rc['seedCost']
            st.items[sd['id']]-=sd['quantity']
            if comp: st.items[comp]-=cq
            st.xp['melvorD:Farming']=st.xp.get('melvorD:Farming',0)+xpp
            s.plots[pid]=(rc,comp,s.t+G,items,xph); s.plan.append((s.t,'plant',rc['id'],comp))
    # buy plots when farming has value
    if any(v for v in s.plots.values()):
        for p in ALLPLOTS:
            if p['id'] in s.plots or st.lvl('melvorD:Farming')<p['level']: continue
            c=sum(x['quantity'] for x in p.get('currencyCosts',[]) if x['id']=='melvorD:GP')
            if st.gp>=c and c<=0.25*st.gp+1:
                st.gp-=c; s.plots[p['id']]=None; s.plan.append((s.t,'plot',p['id'],c))
Planner.farm_zero_time=farm_zero_time
def next_ready(s):
    s._farm_init()
    ts=[v[2] for v in s.plots.values() if v]
    return min(ts) if ts else None
Planner.next_ready=next_ready

def certify(req,st=None,maxnodes=60,tlimit=1500,log=True,plan_tlimit=300):
    """plan (upper bound) + proven lower bound for one goal; returns dict with gap"""
    t0=time.time(); best={'UB':INF,'plan':None}
    def ubfn(node):
        p=Planner(req,st,node); h=p.run(tlimit=plan_tlimit)
        if h is not None and h<best['UB']: best['UB']=h; best['plan']=p.plan
        return h
    ubfn(None)
    if log: print(f"  UB0 {best['UB']}",flush=True)
    lb,n,node,o=bnb(req,st,UB=best['UB'],maxnodes=maxnodes,tlimit=tlimit,log=log,ubfn=ubfn,ubevery=8)
    UB=min(best['UB'],getattr(bnb,'last_UB',INF))
    lb=min(lb,UB) if lb is not None else None
    return {'goal':req.label,'UB':UB,'LB':lb,'gap':(UB-lb)/UB if lb and UB<INF else None,'nodes':n,'secs':time.time()-t0,'plan':best['plan']}

# ------------------------------------------------------------------ combat in the planner (real levels / owned gear / food)
import combat as CB
def combat_options(s):
    st=s.st; out=[]
    L={sk:level(st.xp.get(sk,0)) for sk in CB.CS}
    owned=[e for e in CB.EQUIP if st.items.get(e['item'],0)>=1 and all(v<=cur(st,k) for k,v in e['reqs'])]
    s.food_block=0.0
    maxhp=L['melvorD:Hitpoints']*CB.NUM; regen=maxhp/100/10
    pr=CB.prayer_ratio(L['melvorD:Prayer']) if st.items.get('PRAYER_POINTS',0)>0 else (0,0)
    for sid in CB.STYLE_IDS:
        at=CB.STYLES[sid]['attackType']
        stats,chosen=CB.best_stats(owned,sid,at)
        spell=None
        if at=='magic':
            ok=[sp for sp in CB.STD_SPELLS if sp['level']<=L['melvorD:Magic'] and all(st.items.get(r,0)>0 for r in sp['runes'])]
            if not ok: continue
            spell=max(ok,key=lambda z:z['maxHit'])
        if at=='ranged':
            q=[e for e in owned if e['slot']=='Quiver']
            if not q: continue
        for mid,m in CB.MON.items():
            areas=[(k,a) for k,a in CB.MAREA.get(mid,[]) if reqs_met(a,st) and not any(x[0][0]=='unsupported' for x in a)]
            if not areas: continue
            f=CB.fight(m,L,stats,sid,spell)
            if not f: continue
            kind=areas[0][0] if any(k=='slayer' for k,_ in areas)==False else 'slayer'
            for pv in ([None,pr] if pr[1]>0 else [None]):
                r=CB.to_rates(m,f,kind=='slayer',pv)
                if f['dpsin']>regen:
                    need=f['dpsin']-regen
                    if st.items.get('FOOD_HP',0)<=need*60:
                        s.food_block=max(s.food_block,need); continue
                    r['items']['FOOD_HP']=r['items'].get('FOOD_HP',0)-need
                if spell:
                    for ru,q in spell['runes'].items(): r['items'][ru]=r['items'].get(ru,0)-q*f['attacks']
                if at=='ranged':
                    qi=[e for e in owned if e['slot']=='Quiver'][0]['item']
                    r['items'][qi]=r['items'].get(qi,0)-f['attacks']*0.8
                fake=COMBAT_ACT.setdefault((mid,sid),Action(id='combat:'+mid+':'+sid,skill=CB.STYLES[sid]['experienceGain'][0]['skillID'],name=mid.split(':')[1]+'/'+sid,level=1,base_ms=1000,mint='actual',xp=0,kind='combat',extra={}))
                out.append((fake,sid+('+prayer' if pv else ''),r,chosen))
    return out
Planner.combat_options=combat_options
def conversions(s):
    st=s.st; D=s.duals
    for c in CONV:
        if not c['in'] or any(st.items.get(i,0)<q for i,q in c['in'].items()): continue
        vin=sum(q*D.get(('item',i),0) for i,q in c['in'].items())
        vout=sum(q*D.get(('item',i),0) for i,q in c['out'].items())+c.get('gp',0)*D.get(('gp',),0)
        if c['id'].startswith('eat:'):
            tgt=s.aug.items.get('FOOD_HP',0)
            if st.items.get('FOOD_HP',0)>=tgt or D.get(('item','FOOD_HP'),0)<=0: continue
            vout=vin+1
        if vout>vin+1e-12:
            n=min(st.items.get(i,0)//q for i,q in c['in'].items())
            if n<=0: continue
            for i,q in c['in'].items(): st.items[i]-=n*q
            for i,q in c['out'].items(): st.items[i]=st.items.get(i,0)+n*q
            st.gp+=n*c.get('gp',0); s.plan.append((s.t,'convert',c['id'],n))
Planner.conversions=conversions
