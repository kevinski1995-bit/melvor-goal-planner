"""Block planner: backward chaining plus local search on whole plans.

A plan is a short list of blocks, the same thing the player (or later the mod) carries out:
  ('do', action, variant, until)     until = ('xp',skill,x) | ('have',item,q) | ('gp',x) | ('mxp',action,x) | ('sec',s) | ('empty',) | ('goal',)
  ('buy', boost or item)
simulate() plays the list with the real rates of the engine (levels, mastery, pool, owned upgrades, worn gear, food, ammunition).
If something is missing (level, material, money, food, weapon) repair() puts the block that provides it in front of the one that
needs it, or lengthens an earlier one, until the list runs through to the goal. improve() changes lists at random (drop, move,
replace, split, other tool, other source ...), repairs them and keeps what is faster (simulated annealing).
Every accepted plan is executable, so its time is a valid upper bound. The search leaves nothing out on principle: every action
and every purchase of the engine can be drawn. It proves nothing; the proof is the business of psearch / fast."""
import sys, os, time, math, random, json
if sys.implementation.name=='pypy': sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'pypy_stubs'))
import multiprocessing as mp
from search import *
from planner2 import _mastery_milestones
import search as search_
TIERS={}; KEY_={}                         # one id can stand for several entries: other recipes for the same thing get a key of their own
for _a in SIMACT:                         # (id, id#1, id#2 ...), potion tiers share one and the mastery level decides
    _t=any(q[0]=='mxp' for q,_ in base_reqs(_a)); _k=_a.id; _n=0
    if not _t:
        while _k in TIERS: _n+=1; _k=f'{_a.id}#{_n}'
    TIERS.setdefault(_k,[]).append(_a); KEY_[id(_a)]=_k
for _l in TIERS.values(): _l.sort(key=lambda a:max([x for q,x in base_reqs(a) if q[0]=='mxp'] or [0]))
ACT={i:l[0] for i,l in TIERS.items()}
AGI='AGI'; AG='melvorD:Agility'
OBST={}                                   # slot -> obstacles
for _g,_b in GLOBAL.items():
    if _b['kind']=='agility' and _b['group'][0]=='agi': OBST.setdefault(_b['group'][1],[]).append(_g)
PNAME={k:k if '#' in k or len(l)==1 and k+'#1' not in TIERS else k+'#0' for k,l in TIERS.items()}      # '#' tells the replay (blocks.py) that the id alone is ambiguous
def tier(st,i):
    if i==AGI: return COURSE
    l=TIERS[i]
    if len(l)==1: return l[0]
    return next((a for a in reversed(l) if all(cur(st,q)>=x for q,x in base_reqs(a) if q[0]=='mxp')),l[0])
XPS=lambda L: X(L)+1e-6
BLOCK_S=3.0                               # a change of the action costs the player something: tie break against tiny blocks
SHOPI={}
for _s in SHOPITEM:
    if len(_s['items'])==1: (_i,_q),=_s['items'].items(); SHOPI.setdefault(_i,(_s,_q))
MAXSTEP=900.0

class _Course:                            # all built obstacles in turn, one lap after the other
    id=AGI; name='Course'; skill=AG; kind='agility'; mastery=False; inputs={}; outputs={}; level=1; extra={}
COURSE=_Course(); TIERS[AGI]=[COURSE]; KEY_[id(COURSE)]=AGI; ACT[AGI]=COURSE; PNAME[AGI]='course'
CB_={k:{c[0]:c for c in combos(l[0])} for k,l in TIERS.items() if k!=AGI}; CB_[AGI]={'':('',[],[],None,[])}

class Short(Exception):
    """something is missing: kind 'xp' (skill, xp) | 'item' (item, more needed) | 'gp' (funds) | 'mxp' | 'no' (cannot be repaired)"""
    def __init__(s,k,kind,what=None,amt=0.0): s.k=k; s.kind=kind; s.what=what; s.amt=amt

def fresh(st):
    st=st.copy()
    for k,v in (('gown',set()),('marks',{}),('pets',set()),('owned_items',set())):
        if not hasattr(st,k): setattr(st,k,v)
    st.gown=set(st.gown); st.noshop=False; st.log=(); return st

class Env:
    def __init__(s,req,root=None):
        s.req=req; s.root=fresh(root or Search(req).root_st); s.P=Planner(req,s.root); s.nsim=0; s.ngene=0; s.est=None
    # ---- rates of a block at a state
    def rate(s,st,a,combo,until,k):
        if a is COURSE:
            P=s.P; P.st=st; r=P.agility_option()
            if r is None: raise Short(k,'course')
            r['aps']=1.0; return r,[]
        for q,amt in base_reqs(a):
            if amt>cur(st,q):
                if q[0]=='xp': raise Short(k,'xp',q[1],amt)
                if q[0]=='item': raise Short(k,'item',q[1],amt-cur(st,q))
                if q[0]=='mxp': raise Short(k,'mxp',q[1],amt)
                if q[0]=='marks': raise Short(k,'marks',q[1],amt)
                raise Short(k,'no')
        c=CB_[KEY_[id(a)]].get(combo)
        if c is None: raise Short(k,'no')
        if a.kind=='combat': return s.fight(st,a,combo,k,until),[]
        name,mods,fl,p,creqs=c
        for i in ([p['item']] if p else [])+[f['item'] for f in fl]:
            if st.items.get(i,0)<=1e-9: raise Short(k,'item',i,20.0)
        for q,amt in creqs:
            if amt>cur(st,q):
                if q[0]=='xp': raise Short(k,'xp',q[1],amt)
                if q[0]=='item' and q[1] in CB_GLOVES: raise Short(k,'glove',q[1])
                if q[0]=='item': raise Short(k,'item',q[1],amt-cur(st,q))
                if q[0]=='mxp': raise Short(k,'mxp',q[1],amt)
                if q[0]=='marks': raise Short(k,'marks',q[1],amt)
                raise Short(k,'no')
        ext=gmods_owned(a,st)+mods; gl=any(q[0]=='item' and q[1] in CB_GLOVES for q,_ in creqs)
        def rr(gs):
            e=ext+[m for g in gs for m in g['mods']]; return finish_rates(a,rates(a,st,False,None,extra=e,tablets=fl),e,p)
        r=rr([]); best=[]; slots={}
        for g in GEAR_REL[a]:
            if st.items.get(g['item'],0)>=1-1e-9 and not (gl and g['slot']=='Gloves') and reqs_met(g['reqs'],st): slots.setdefault(g['slot'],[]).append(g)
        if slots:
            v=s.worth(a,r,until)
            for gs in slots.values():
                b=None
                for g in gs:
                    r2=rr(best+[g]); v2=s.worth(a,r2,until)
                    if v2>v*(1+1e-9): v,b,r=v2,g,r2
                if b: best.append(b)
        return r,best
    def worth(s,a,r,until):
        u=until[0]
        if u=='xp': v=r['xp'] if a.skill==until[1] else r['xp2'].get(until[1],0)
        elif u=='have': v=r['items'].get(until[1],0)
        elif u=='gp' or u=='goal' and s.req.gp: v=r.get('gp',0)+sum(q*sells(i) for i,q in r['items'].items() if i!='ANY_ITEM')
        elif u=='mxp': v=r.get('mxp',0)
        elif u=='marks': v=r['marks'].get(until[1],0)
        else: v=r['xp']
        return v+1e-6*r['xp']+1e-6*r['aps']
    def fight(s,st,a,combo,k,until):
        for combo in ('rest','eat'):                      # food only where regeneration does not cover the damage
            r=finish_rates(a,rates(a,st,False,None,extra=CB_[KEY_[id(a)]][combo][1]),[],None)
            if r['aps']>0: s.cname=combo; return r
        # why not? ammunition / runes / weapon, or food, or too strong
        at=CB.STYLES[a.extra['style']]['attackType']; lv=dict(zip(fights.CS,fights.levels(st,False)))
        if at=='magic':
            ok=[z for z in CB.STD_SPELLS if z['level']<=lv['melvorD:Magic']]; ok=[(sum(s.unit(i)*q for i,q in z['runes'].items()),n) for n,z in enumerate(ok)]
            sp=[z for z in CB.STD_SPELLS if z['level']<=lv['melvorD:Magic']]
            if not any(all(st.items.get(i,0)>1e-9 for i in z['runes']) for z in sp):
                z=sp[min(ok)[1]]
                for i,q in z['runes'].items():
                    if st.items.get(i,0)<=1e-9: raise Short(k,'item',i,50.0*q)
        if at=='ranged':
            own=[fights.EQ[i] for i in fights.equipment(st,False)]
            w=[e for e in own if (e['slot']=='Weapon' or e['thrown']) and e['atype']=='ranged' and all(level(q)<=lv.get(x[1],1) for x,q in e['reqs'])]
            if not w:
                l=[(s.unit(i),i) for i,e in fights.EQ.items() if (e['slot']=='Weapon' and e['atype']=='ranged' and e['needs'] or e['thrown']) and all(level(q)<=lv.get(x[1],1) for x,q in e['reqs'])]
                if not l: raise Short(k,'no')
                raise Short(k,'item',pick_(l)[1],1.0)
            if not any(e['thrown'] or not e['needs'] for e in w):
                need={e['needs'] for e in w}
                am=[(s.unit(i),i) for i,e in fights.EQ.items() if e['slot']=='Quiver' and not e['thrown'] and e['ammo'] in need and all(level(q)<=lv.get(x[1],1) for x,q in e['reqs'])]
                if not any(st.items.get(i,0)>=1 for _,i in am):
                    if not am: raise Short(k,'no')
                    raise Short(k,'item',pick_(am)[1],100.0)
        if combo=='eat' and fights.best_food(st) is None:
            s2=st.copy(); s2.items['melvorD:Shark']=1e6; r2=rates(a,s2,False,None,extra=CB_[KEY_[id(a)]][combo][1])
            if r2['aps']>0:
                need=-r2['items'].get('melvorD:Shark',0)*CB.FOOD['melvorD:Shark']
                l=[(s.unit(i)/h,i) for i,h in CB.FOOD.items() if s.unit(i)<1e17]
                if not l: raise Short(k,'no')
                i=pick_(l)[1]; T=s.left(s2,a,r2,until,until[1] if until[0]=='sec' else 0); raise Short(k,'item',i,max(1.0,need*max(60.0,T if T<1e17 else 600.0)/CB.FOOD[i]*1.02))
        raise Short(k,'no')
    # ---- one block
    def reached(s,st,until):
        u=until[0]
        if u=='xp': return st.xp.get(until[1],0)>=until[2]-1e-6
        if u=='have': return st.items.get(until[1],0)>=until[2]*(1-1e-9)
        if u=='gp': return funds(st,s.req)>=until[1]-1e-6
        if u=='mxp': return st.mxp.get(until[1],0)>=until[2]-1e-6
        if u=='marks': return st.marks.get(until[1],0)>=until[2]-1e-9
        if u=='goal': return goal_done(s.req,st)
        return False
    def play(s,st,t,gene,k,limit,uses):
        """play block k on st (changed in place); returns (t, steps [(name, dt)])"""
        s.ngene+=1; P=s.P; P.st=st; P.t=t; steps=[]
        if gene[0]=='buy': return s.buy(st,t,gene[1],k,uses)
        _,aid,combo,until=gene; a=tier(st,aid); T=until[1] if until[0]=='sec' else 0.0; sec=0.0; n=0; goal=s.req
        while True:
            if s.reached(st,until) or goal_done(goal,st): break
            if len(TIERS[aid])>1:
                a=tier(st,aid)
                if until[0]=='have' and until[1] not in a.outputs:             # a higher tier of the potion is wanted
                    b=next((b for b in TIERS[aid] if until[1] in b.outputs),None); rq=[x for q,x in base_reqs(b) if q[0]=='mxp' and x>cur(st,q)] if b else []
                    if rq: raise Short(k,'mxp',aid,max(rq))
            r,gs=s.rate(st,a,combo,until,k); rb=net(buymat(st,r)); items=rb['items']; end=None
            if r['aps']<=0: raise Short(k,'no')
            dt=max(MAXSTEP,.02*t)
            if until[0]=='sec':
                dt=min(dt,T-sec)
                if dt<=1e-6: break
            empty=None
            for i,q in items.items():
                if q<0 and i!='ANY_ITEM':
                    x=st.items.get(i,0)/-q
                    if x<=1e-6: empty=i; break
                    dt=min(dt,x)
            if rb.get('gp',0)<0:
                x=st.gp/-rb['gp']
                if x<=1.0:                              # money for materials: sell what no later block needs
                    if not s.sell(st,-rb['gp']*600,k,uses,part=True): empty='$'
                    else: continue
                else: dt=min(dt,x)
            if empty:
                if until[0]=='empty' or until[0]=='sec' and steps: break
                need=s.left(st,a,r,until,T-sec)
                if need>=1e17: raise Short(k,'no')
                if empty=='$': raise Short(k,'gp',None,max(1.0,-rb['gp']*need))
                raise Short(k,'item',empty,-items[empty]*need*1.01+1e-6)
            prog=False
            for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
                if x>0:
                    X0=st.xp.get(sk,0); L=level(X0)
                    nx=next((m for m in MILESTONES.get(sk,(99,)) if m>L),None)
                    if nx: dt=min(dt,max(.05,(X(nx)-X0)/x+1e-6))
                    if until[0]=='xp' and until[1]==sk: dt=min(dt,(until[2]-X0)/x+1e-6); prog=True
                    g=s.req.xp.get(sk)
                    if g and X0<g: dt=min(dt,(g-X0)/x+1e-6); prog=prog or until[0]=='goal'
            if a.mastery and r.get('mxp',0)>0:
                mm=MMILE.get(a.skill) or MMILE.setdefault(a.skill,_mastery_milestones(a.skill)); ML=st.mlvl(a); nx=next((m for m in mm if m>ML),None)
                if nx: dt=min(dt,max(.5,(X(nx)-st.mxp.get(a.id,0))/r['mxp']+1e-6))
                if until[0]=='mxp' and until[1]==a.id: dt=min(dt,(until[2]-st.mxp.get(a.id,0))/r['mxp']+1e-6); prog=True
                if r.get('pool',0)>0 and NM.get(a.skill,0)>0:
                    pc=poolcap(a.skill); f=st.pool.get(a.skill,0)/pc; nx=next((z for z in POOL_TH if z>f+1e-9),None)
                    if nx: dt=min(dt,max(.5,(nx*pc-st.pool.get(a.skill,0))/r['pool']+1e-6))
            if until[0]=='marks':
                x=r['marks'].get(until[1],0)
                if x>0: dt=min(dt,(until[2]-st.marks.get(until[1],0))/x+1e-6); prog=True
            for i,q in items.items():
                if q>0 and i!='ANY_ITEM':
                    h=st.items.get(i,0)
                    if until[0]=='have' and until[1]==i: dt=min(dt,(until[2]-h)/q+1e-9); prog=True
                    if i in GEAR_ITEMS and h<1-1e-9 or i in fights.EQ and a.kind=='combat' and h<1-1e-9: dt=min(dt,max(.05,(1-h)/q+1e-6))
                    g=s.req.items.get(i)
                    if g and h<g: dt=min(dt,(g-h)/q+1e-6); prog=prog or until[0]=='goal'
            G=until[1] if until[0]=='gp' else s.req.gp
            if G:
                fr=rb.get('gp',0)+sum(q*sells(i) for i,q in items.items() if i!='ANY_ITEM' and (q<0 or st.items.get(i,0)>=keepq(i,s.req)-1e-9))
                f0=funds(st,s.req)
                if fr>0 and f0<G: dt=min(dt,max(1e-3,(G-f0)/fr+1e-6)); prog=prog or until[0] in ('gp','goal')
            if not prog and until[0] not in ('sec','empty'): raise Short(k,'no')
            if dt!=dt or dt<0: raise Short(k,'no')
            dt=max(dt,1e-4)
            name=f"{PNAME[aid]} {s.cname if a.kind=='combat' else combo}"+(' +'+','.join(g['item'] for g in gs) if gs else '')
            P.st=st; P.t=t; P.apply(ACT1[r['per'][0][0].id] if a is COURSE else a,r,dt)
            if a.mastery and s.req.mxp: P.plan=[]; P.spend_pool()
            if steps and steps[-1][0]==name: steps[-1][1]+=dt; steps[-1][2].append(dt)
            else: steps.append([name,dt,[dt]])
            sec+=dt; t+=dt; n+=1
            for i,q in items.items():
                if -1e-6<st.items.get(i,0)<0: st.items[i]=0.0
            if t>limit: raise Short(k,'late')
            if n>8000: raise Short(k,'no')
        return t,[(nm,d) for nm,_,ds in steps for d in ds]
    def left(s,st,a,r,until,sec):
        """about how long the block still has to run"""
        u=until[0]
        if u=='sec': return sec
        if u=='xp': x=r['xp'] if a.skill==until[1] else r['xp2'].get(until[1],0); return (until[2]-st.xp.get(until[1],0))/x if x>0 else 1e18
        if u=='have': x=r['items'].get(until[1],0); return (until[2]-st.items.get(until[1],0))/x if x>0 else 1e18
        if u=='marks': x=r['marks'].get(until[1],0); return (until[2]-st.marks.get(until[1],0))/x if x>0 else 1e18
        if u=='mxp': return (until[2]-st.mxp.get(until[1],0))/r['mxp'] if r.get('mxp') else 1e18
        G=until[1] if u=='gp' else s.req.gp; z=[]
        fr=r.get('gp',0)+sum(q*sells(i) for i,q in r['items'].items() if i!='ANY_ITEM')
        if G and fr>0: z.append((G-funds(st,s.req))/fr)
        if u=='goal':
            for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
                if x>0 and s.req.xp.get(sk,0)>st.xp.get(sk,0): z.append((s.req.xp[sk]-st.xp[sk])/x)
            for i,q in s.req.items.items():
                if r['items'].get(i,0)>0 and st.items.get(i,0)<q: z.append((q-st.items.get(i,0))/r['items'][i])
        return max(z) if z else 1e18
    def sell(s,st,gp,k,uses,part=False):
        """sell stock no later block uses until GP on hand reach gp; part: as much as there is"""
        if st.gp>=gp: return True
        keep=uses[k+1] if k+1<len(uses) else frozenset(); keep=keep|uses[k]
        l=sorted((sells(i),i,q-keepq(i,s.req)) for i,q in st.items.items() if q>0 and sells(i)>0 and i not in keep)
        l=[z for z in l if z[2]>1e-9]; h=st.gp+sum(v*q for v,_,q in l)
        if h<gp-1e-9 and not part or h<=st.gp+1.0: return False
        for v,i,q in l:
            if st.gp>=gp: break
            x=min(q,(gp-st.gp)/v+1e-9); st.items[i]-=x; st.gp+=x*v; st.log+=(('sell',i,x),)
        return True
    def buy(s,st,t,g,k,uses):
        P=s.P
        if g in SHOPI and g not in GLOBAL and g[:5]!='item:':                                     # equipment from the shop
            si,q=SHOPI[g]
            for z,amt in si['req']:
                if amt>cur(st,z):
                    if z[0]=='xp': raise Short(k,'xp',z[1],amt)
                    raise Short(k,'no')
            if st.items.get(g,0)>=1: return t,[]
            if not s.sell(st,si['gp'],k,uses): raise Short(k,'gp',None,si['gp'])
            st.gp-=si['gp']; st.items[g]=st.items.get(g,0)+q; st.log+=(('buyitem',g),); return t,[]
        if g[:5]=='item:': price=CB_GLOVES[g[5:]]['gp']; chain=[g]
        else:
            if g in st.gown or GLOBAL[g]['kind']=='shop' and GLOBAL[g]['pid'] in st.owned: return t,[]
            chain=sorted((h for h in ancestors(g)|{g} if h in GLOBAL and h not in st.gown and not (GLOBAL[h]['kind']=='shop' and GLOBAL[h]['pid'] in st.owned)),key=BUYORDER.get); price=0
        for h in chain:
            if h[:5]!='item:':
                b=GLOBAL[h]
                if b['kind']=='shop':
                    p=SHOP[b['pid']]
                    for u in p.get('unlockRequirements',[])+p.get('purchaseRequirements',[]):
                        if u['type']=='SkillLevel' and st.lvl(u['skillID'])<u['level']: raise Short(k,'xp',u['skillID'],X(u['level']))
                    cost={c['id']:c['quantity'] for c in p['cost'].get('items',[])}
                else:
                    for z,amt in b.get('reqs',[]):
                        if amt>cur(st,z):
                            if z[0] in ('xp','mxp'): raise Short(k,z[0],z[1],amt)
                            raise Short(k,'no')
                    cost=b.get('cost') or {}
                for i,q in cost.items():
                    if st.items.get(i,0)<q-1e-9: raise Short(k,'item',i,q-st.items.get(i,0))
                price=gprice(h) or 0
            if not s.sell(st,price,k,uses): raise Short(k,'gp',None,price)
            P.st=st; P.plan=[]
            if not P.try_buy(h): raise Short(k,'no')
            st.log+=(('buy',h),)
        return t,[]
    # ---- a whole plan
    def uses(s,genes):
        """items each block and all later ones need"""
        out=[frozenset()]*(len(genes)+1); z=frozenset()
        for k in range(len(genes)-1,-1,-1):
            g=genes[k]
            if g[0]=='do':
                a=ACT[g[1]]; u=set(i for i in a.inputs if i!='ANY_ITEM')
                if a.kind=='combat':
                    if g[2]=='eat': u|=set(CB.FOOD)
                    at=CB.STYLES[a.extra['style']]['attackType']
                    if at=='magic': u|=RUNES
                    if at=='ranged': u|=AMMO
                else:
                    c=CB_[KEY_[id(a)]].get(g[2])
                    if c: u.update(f['item'] for f in c[2]); u.update([c[3]['item']] if c[3] else [])
                if g[3][0]=='have': u.add(g[3][1])
            else:
                u=set()
                if g[1] in GLOBAL:
                    for h in ancestors(g[1])|{g[1]}:
                        if h in GLOBAL:
                            b=GLOBAL[h]; u.update(b.get('cost') or {})
                            if b['kind']=='shop': u.update(c['id'] for c in SHOP[b['pid']]['cost'].get('items',[]))
            if not u<=z: z=z|u
            out[k]=z
        return out
    def simulate(s,pl,start=0,limit=INF):
        """pl: Plan; replays from block `start`, fills pl.snap / pl.steps; raises Short"""
        s.nsim+=1; genes=pl.genes; uses=s.uses(genes); del pl.snap[start+1:]; del pl.steps[start:]
        for k in range(start,len(genes)):
            t,st=pl.snap[k]
            if goal_done(s.req,st): del genes[k:]; break
            st=st.copy(); st.log=()
            t,steps=s.play(st,t,genes[k],k,limit,uses); pl.snap.append((t,st)); pl.steps.append((st.log,steps))
        t,st=pl.snap[-1]
        if not goal_done(s.req,st): raise Short(len(genes),'goal')
        pl.T=t; return t
    # ---- estimates: seconds per unit of anything, from the start state (only to choose sources)
    def unit(s,i): return s.est['item'].get(i,1e18) if s.est else 1.0
    def estimate(s,st=None,own=None):
        """cheapest seconds per item / XP / GP by fixpoint; every action counted as if its level was just reached"""
        st=(st or s.root).copy(); st.items={**st.items,'melvorD:Shark':1e6}; R=[]
        for i in RUNES|AMMO: st.items[i]=max(1e6,st.items.get(i,0))
        if own: st.owned|=own
        for a in SIMACT:
            s2=st; d={}
            rq=[(q,x) for q,x in base_reqs(a) if x>cur(st,q)]
            if any(q[0] not in ('xp','item','mxp','marks') for q,_ in rq): continue
            if a.kind=='combat':
                if rq: continue
                r=finish_rates(a,rates(a,st,False,None,extra=[(fights.EAT,{},1)]),[],None)
                if r['aps']<=0: r=finish_rates(a,rates(a,st,False,None,extra=[]),[],None)
                if r['aps']<=0: continue
            else:
                xps=[(q[1],x) for q,x in rq if q[0]=='xp']
                if xps:
                    s2=st.copy()
                    for k,x in xps: s2.xp[k]=x
                g=gmods_owned(a,s2); r=finish_rates(a,rates(a,s2,False,None,extra=g),g,None)
            r=net(r)
            for f,x in r['marks'].items():
                if x>0: r['items']={**r['items'],'marks:'+f:x}
            fd=r['items'].pop('melvorD:Shark',0) if a.kind=='combat' else 0
            if fd<0: r['items']['FOOD']=fd*CB.FOOD['melvorD:Shark']
            R.append((a,rq,r))
        ci={}; cg=1e18; cx={}; T={}          # T[skill] = [(xp, seconds to reach it from now)]
        for i,p in MATPRICE.items(): ci[i]=1e18
        paths={}
        for rnd in range(12):
            old=(dict(ci),cg); ci['FOOD']=min([ci.get(i,1e18)/h for i,h in CB.FOOD.items()])
            tr={}
            for a,rq,r in R:
                inp=0.0
                for i,q in r['items'].items():
                    if q<0 and i!='ANY_ITEM':
                        c=ci.get(i,1e18)
                        if i in MATPRICE: c=min(c,MATPRICE[i]*cg)
                        inp+=-q*c
                ma=sum(x*ci.get('marks:'+q[1],1e18) for q,x in rq if q[0]=='marks')
                if inp>1e17 or ma>1e15: continue
                sec=1.0+inp; f=max(0.0,r.get('gp',0))+sum(q*sells(i) for i,q in r['items'].items() if q>0 and i!='ANY_ITEM')
                ul=ma+sum(s.lt(T,q[1],x) for q,x in rq if q[0]=='xp')
                if ul<1e17:
                    # unlocking counts as if a tenth of an hour of use pays for it
                    w=sec*(1+ul/3600.0)
                    for i,q in r['items'].items():
                        if q>0 and i!='ANY_ITEM' and w/q<ci.get(i,1e18): ci[i]=w/q
                    if f>0 and w/f<cg: cg=w/f
                for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
                    if x>0:
                        o=[q for q,_ in rq if not (q[0]=='xp' and q[1]==sk)]
                        ou=sum(s.lt(T,q[1],x_) for q,x_ in rq if q[0]=='xp' and q[1]!=sk)
                        if any(q[0] not in ('xp','marks') for q in o): continue
                        ou+=ma
                        tr.setdefault(sk,[]).append((next((x_ for q,x_ in rq if q==('xp',sk)),0.0),sec*(1+ou/3600.0)/x,a))
            for sk,l in tr.items():
                l.sort(key=lambda z:(z[0],z[1])); x0=st.xp.get(sk,0); t=0.0; b=None; out=[(x0,0.0,None)]
                for n,(x,c,a) in enumerate(l):
                    if x>x0 and b: t+=(x-x0)*b[0]; x0=x; out.append((x0,t,b[1]))
                    if b is None or c<b[0]:
                        if x>x0 and b is None: break
                        b=(c,a)
                if b: out.append((X(99),t+(X(99)-x0)*b[0],b[1])) if x0<X(99) else None
                T[sk]=out
            if rnd>3 and cg>=old[1]*(1-1e-3) and all(ci[i]>=old[0].get(i,1e18)*(1-1e-3) for i in ci): break
        for i,p in MATPRICE.items(): ci[i]=min(ci.get(i,1e18),p*cg)
        s.est={'item':ci,'gp':cg,'T':T}; s.LV={}
        s.prod={}; s.money=[]; s.train={}
        for a,rq,r in R:
            inp=sum(-q*min(ci.get(i,1e18),MATPRICE.get(i,1e18)*cg) for i,q in r['items'].items() if q<0 and i!='ANY_ITEM')
            if inp>1e16: continue
            for i,q in r['items'].items():
                if q>0 and i!='ANY_ITEM' and a.kind!='combat': s.prod.setdefault(i,[]).append((a,(1+inp)/q,rq))
            f=max(0.0,r.get('gp',0))+sum(q*sells(i) for i,q in r['items'].items() if q>0 and i!='ANY_ITEM')
            if a.kind=='combat': continue                      # depends on levels and equipment: live()
            if f>0: s.money.append((a,(1+inp)/f,rq))
            for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
                if x>0: s.train.setdefault(sk,[]).append((a,(1+inp)/x,rq))
    def live(s,st):
        """fights at the levels and with the equipment of st: {what: [(action, seconds per unit, open requirements)]}"""
        k=(fights.levels(st,False),fights.equipment(st,False)); z=s.LV.get(k)
        if z is None:
            s2=st.copy(); s2.items['melvorD:Shark']=1e6; ci=s.est['item']; cg=s.est['gp']; z={}
            for i in RUNES|AMMO:
                if ci.get(i,1e18)<1e15: s2.items[i]=max(1e6,s2.items.get(i,0))
            for a in fights.FIGHTS:
                if any(x>cur(st,q) for q,x in base_reqs(a)): continue
                r=finish_rates(a,rates(a,s2,False,None,extra=[]),[],None)
                if r['aps']<=0: r=finish_rates(a,rates(a,s2,False,None,extra=[(fights.EAT,{},1)]),[],None)
                if r['aps']<=0: continue
                fd=r['items'].pop('melvorD:Shark',0); inp=-fd*CB.FOOD['melvorD:Shark']*ci.get('FOOD',1e18) if fd<0 else 0.0
                inp+=sum(-q*min(ci.get(i,1e18),MATPRICE.get(i,1e18)*cg) for i,q in r['items'].items() if q<0)
                if inp>1e15: continue
                w=1+inp; f=max(0.0,r['gp'])
                for i,q in r['items'].items():
                    if q>0: z.setdefault(('item',i),[]).append((a,w/q,[])); f+=q*sells(i)
                for i,q in r['marks'].items():
                    if q>0: z.setdefault(('item','marks:'+i),[]).append((a,w/q,[]))
                if f>0: z.setdefault(('gp',),[]).append((a,w/f,[]))
                for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
                    if x>0: z.setdefault(('xp',sk),[]).append((a,w/x,[]))
            if len(s.LV)>400: s.LV.clear()
            s.LV[k]=z
        return z
    def src(s,st,what):
        """every source of an item / of XP in a skill / of money at state st"""
        l=s.money if what[0]=='gp' else (s.prod if what[0]=='item' else s.train).get(what[1],[])
        return l+s.live(st).get(what,[])
    @staticmethod
    def lt(T,sk,x):
        l=T.get(sk)
        if not l: return 1e18
        for (x0,t0,_),(x1,t1,_) in zip(l,l[1:]):
            if x<=x1+1e-6: return t0+(x-x0)/max(x1-x0,1e-9)*(t1-t0)
        return 1e18
    def ulock(s,st,rq):
        """seconds to meet the level requirements from state st"""
        t=0.0
        for q,x in rq:
            if x<=cur(st,q): continue
            if q[0]=='xp': t+=max(0.0,s.lt(s.est['T'],q[1],x)-s.lt(s.est['T'],q[1],max(st.xp.get(q[1],0),s.root.xp.get(q[1],0))))
            elif q[0]=='item': t+=s.unit(q[1])*x
            elif q[0]=='marks': t+=s.unit('marks:'+q[1])*x
            else: t+=600.0
        return t
    def choose(s,st,l,amt,only=None):
        """one of the sources l for amt units: cheap ones mostly"""
        c=[(u*amt+s.ulock(st,rq),n) for n,(a,u,rq) in enumerate(l) if only is None or only(a)]
        c=[z for z in c if z[0]<1e16]
        if not c: return None
        return l[pick_(c)[1]][0]
    def variant(s,st,a):
        if a.kind=='combat':
            s2=st.copy(); s2.items['melvorD:Shark']=1e6
            for i in RUNES|AMMO: s2.items.setdefault(i,1.0)
            return 'rest' if rates(a,s2,False,None,extra=[])['aps']>0 else 'eat'
        return next(iter(CB_[KEY_[id(a)]]))
    def trainer(s,st,sk,x):
        """blocks that train sk to x"""
        x0=st.xp.get(sk,0); out=[]
        if sk==AG: return s.course(st,x)
        s2=st.copy(); lv={x_ for a,u,rq in s.train.get(sk,[]) for q,x_ in rq if q==('xp',sk) and x0<x_<x}
        if sk in fights.CS: L=level(x0); lv|={X(l) for l in range(L-L%10+10,99,10) if x0<X(l)<x}
        for y in sorted(lv)+[x]:
            s2.xp[sk]=x0; l=s.src(s2,('xp',sk)); c=[(u*(y-x0)+s.ulock(s2,rq),n) for n,(a,u,rq) in enumerate(l) if all(not (q==('xp',sk) and x_>x0+1) for q,x_ in rq)]
            c=[z for z in c if z[0]<1e15]
            if not c: return None
            if out:                                        # stay with the action unless another one is clearly better
                prev=next((z for z in c if KEY_[id(l[z[1]][0])]==out[-1][1]),None)
                if prev and prev[0]<=1.05*min(c)[0]: out[-1]=out[-1][:3]+(('xp',sk,y),); x0=y; continue
            a=l[pick_(c)[1]][0]; out.append(('do',KEY_[id(a)],s.variant(s2,a),('xp',sk,y))); x0=y
        return out
    def course(s,st,x):
        """agility: obstacles for the slots as they open up, most of them, cheap ones rather"""
        out=[]; have={GLOBAL[g]['group'][1] for g in st.gown if g[:4]=='agi:'}; lo=st.xp.get(AG,0); L=lo
        for n in sorted(OBST):
            c=[g for g in OBST[n] if max([q for z,q in GLOBAL[g]['reqs'] if z==('xp',AG)] or [0])<x and all(z==('xp',AG) or cur(st,z)>=q for z,q in GLOBAL[g]['reqs'])]
            if n in have: continue
            if not c or out and n>0 and random.random()<.3: break
            l=[(1+gprice_(g)*s.est['gp']+sum(s.unit(i)*q for i,q in (GLOBAL[g].get('cost') or {}).items()),g) for g in c]
            if min(l)[0]>1e16: break
            g=pick_(l)[1]; r=max([q for z,q in GLOBAL[g]['reqs'] if z==('xp',AG)] or [0])
            if r>L and (out or have): out.append(('do',AGI,'',('xp',AG,r))); L=r
            out.append(('buy',g))
        return out+[('do',AGI,'',('xp',AG,x))] if out or have else None
    # ---- repair
    def repair(s,pl,limit=INF,start=0,fixes=80):
        """play pl and add or lengthen blocks until it reaches the goal; False if that fails"""
        k0=start; n=0
        while True:
            try: s.simulate(pl,k0,limit); return True
            except Short as e: z=e
            n+=1
            if n>fixes or z.kind in ('no','late') or len(pl.genes)>400: return False
            k0=s.fix(pl,z)
            if k0 is None: return False
    def fix(s,pl,z):
        k=z.k; g=pl.genes; t,st=pl.snap[k]; req=s.req
        def ins(new):
            if not new: return None
            g[k:k]=new; return k
        if z.kind=='goal':                                             # the list ends before the goal: append what is missing
            for sk,x in req.xp.items():
                if st.xp.get(sk,0)<x: 
                    l=s.trainer(st,sk,x); return ins(l)
            for i,q in req.items.items():
                if st.items.get(i,0)<q-1e-6: z=Short(k,'item',i,q-st.items.get(i,0)); break
            else:
                for i,x in req.mxp.items():
                    if st.mxp.get(i,0)<x: return ins([('do',i,s.variant(st,ACT[i]),('mxp',i,x))]) if i in ACT else None
                if req.gp:
                    a=s.choose(st,s.src(st,('gp',)),req.gp-funds(st,req)); return ins([('do',KEY_[id(a)],s.variant(st,a),('goal',))]) if a else None
                return None
        if z.kind=='xp': return ins(s.trainer(st,z.what,z.amt+1e-3))
        if z.kind=='mxp': return ins([('do',z.what,s.variant(st,ACT[z.what]),('mxp',z.what,z.amt+1e-3))]) if z.what in ACT else None
        if z.kind=='course':
            l=[(1+gprice_(o)*s.est['gp']+sum(s.unit(i)*q for i,q in (GLOBAL[o].get('cost') or {}).items()),o) for o in OBST[0]]; return ins([('buy',pick_(l)[1])])
        if z.kind=='marks':
            a=s.choose(st,s.src(st,('item','marks:'+z.what)),z.amt); return ins([('do',KEY_[id(a)],s.variant(st,a),('marks',z.what,z.amt))]) if a else None
        if z.kind=='glove': return ins([('buy','item:'+z.what)])
        if z.kind=='gp':
            need=z.amt
            if k and g[k-1][0]=='do' and g[k-1][3][0]=='gp':           # the money block before was too short (stock kept for later)
                g[k-1]=g[k-1][:3]+(('gp',max(g[k-1][3][1],funds(st,req))+max(1.0,need*1.01)),); return k-1
            a=s.choose(st,s.src(st,('gp',)),need); return ins([('do',KEY_[id(a)],s.variant(st,a),('gp',max(need,st.gp+1.0)))]) if a else None
        if z.kind=='item':
            i,q=z.what,z.amt
            if i in CB.FOOD and k<len(g) and g[k][0]=='do' and ACT[g[k][1]].kind=='combat' and random.random()<.9:      # rather more of the food the plan makes already
                j=next((g[p][3][1] for p in range(k-1,-1,-1) if g[p][0]=='do' and g[p][3][0]=='have' and g[p][3][1] in CB.FOOD),None)
                if j: q*=CB.FOOD[i]/CB.FOOD[j]; i=j
            have=st.items.get(i,0)
            for p in range(k-1,-1,-1):                                 # lengthen an earlier block that makes it
                if g[p][0]=='do' and g[p][3][0]=='have' and g[p][3][1]==i:
                    if have<q*3 or p>=k-2:
                        g[p]=g[p][:3]+(('have',i,max(g[p][3][2],pl.snap[p][1].items.get(i,0))+q),); return p
                    break
            if i in SHOPI and i not in MATPRICE: return ins([('buy',i)])
            if i in MATPRICE:                                          # not in stock because the action lists it as a requirement
                return None
            l=s.src(st,('item',i))
            if not l: return None
            a=s.choose(st,l,q); return ins([('do',KEY_[id(a)],s.variant(st,a),('have',i,have+q))]) if a else None
        return None
RUNES={i for z in CB.STD_SPELLS for i in z['runes']}; AMMO={i for i,e in fights.EQ.items() if e['slot']=='Quiver' or e['thrown']}
TEMP=[4.0]
def pick_(l):
    """one of [(cost, ...)], cheaper ones far more often"""
    m=max(min(z[0] for z in l),1e-9); w=[(m/max(z[0],m))**TEMP[0] for z in l]; return random.choices(l,w)[0]

class Plan:
    __slots__=('genes','snap','steps','T')
    def __init__(s,env,genes): s.genes=list(genes); s.snap=[(0.0,env.root)]; s.steps=[]; s.T=INF
    def copy(s,upto=None):
        n=object.__new__(Plan); n.genes=list(s.genes); u=len(s.genes) if upto is None else upto; n.snap=s.snap[:u+1]; n.steps=s.steps[:u]; n.T=s.T; return n
    def score(s): return s.T+BLOCK_S*len(s.steps)
    def events(s):
        """the plan in the words of the search: (t, 'do'|'buy'|'sell', ...)"""
        out=[]
        for (t,_),(log,steps),g in zip(s.snap,s.steps,s.genes):
            out+=[(t,*e) for e in log]; u=g[3] if g[0]=='do' else ('',)
            c={'xp':lambda:{'type':'level','skill':u[1],'level':level(u[2])},'have':lambda:{'type':'item','item':u[1],'qty':u[2]},'gp':lambda:{'type':'funds','gp':u[1]},
               'marks':lambda:{'type':'marks','familiar':u[1],'qty':u[2]},'mxp':lambda:{'type':'mastery','action':u[1],'level':level(u[2])},'sec':lambda:{'type':'time','seconds':u[1]}}.get(u[0],lambda:None)()
            for n,(nm,dt) in enumerate(steps): out.append((t,'do',nm,dt)+((c,) if n==len(steps)-1 and c else ())); t+=dt
        return out
def clean(pl):
    """drop blocks that did nothing, join equal neighbours"""
    g=[]; 
    for x,(log,steps) in zip(pl.genes,pl.steps):
        if not steps and not log: continue
        if g and x[0]=='do' and g[-1][0]=='do' and g[-1][1:3]==x[1:3] and x[3][0]!='sec' and g[-1][3][0]!='sec': g[-1]=x; continue
        g.append(x)
    return g

class Improver:
    def __init__(s,req,seed=0,root=None):
        random.seed(seed); s.E=Env(req,root); s.E.estimate(); s.boosts=[g for g in GLOBAL if GLOBAL[g]['kind']!='pet' and g not in s.E.P.goalbuy]; s.stat={}
        s.ship=[i for i in SHOPI if i in fights.EQ]
    def start(s,tries=20,limit=INF,secs=60):
        best=None; t0=time.time()
        for _ in range(tries):
            if best and time.time()-t0>secs: break
            pl=Plan(s.E,[])
            if s.E.repair(pl,limit,fixes=300) and (best is None or pl.score()<best.score()): best=pl; limit=pl.T*1.5
        return best
    # ---- changes: (new Plan with genes, first changed block) or None
    def mutate(s,pl):
        g=pl.genes; n=len(g); E=s.E; m=random.choices(MOVES,WEIGHTS)[0]; k=random.randrange(n); q=pl.copy(); h=q.genes
        dur=lambda i: pl.snap[i+1][0]-pl.snap[i][0]
        if random.random()<.6: k=random.choices(range(n),[dur(i)+5 for i in range(n)])[0]        # long blocks matter most
        x=g[k]; t,st=pl.snap[k]
        if m=='drop':
            w=random.choice((1,1,1,2,3,6)); del h[k:k+w]; return m,q,k
        if m=='move':
            j=random.randrange(n) if random.random()<.5 else max(0,min(n-1,k+random.choice((-3,-2,-1,1,2,3))))
            if j==k: return None
            w=random.choice((1,1,2,3)); b=h[k:k+w]; del h[k:k+w]; h[min(j,len(h)):min(j,len(h))]=b; return m,q,min(j,k)
        if m=='source':                                          # the same result from another action
            if x[0]!='do': return None
            u=x[3]; l={'have':lambda:E.src(st,('item',u[1])),'xp':lambda:E.src(st,('xp',u[1])),'marks':lambda:E.src(st,('item','marks:'+u[1])),'gp':lambda:E.src(st,('gp',)),'goal':lambda:E.src(st,('xp',next(iter(E.req.xp)))) if E.req.xp and not E.req.gp else E.src(st,('gp',))}.get(u[0],lambda:None)()
            if not l: return None
            amt={'have':lambda:u[2],'xp':lambda:u[2]-st.xp.get(u[1],0),'gp':lambda:u[1],'marks':lambda:u[2],'goal':lambda:E.req.gp or 1e5}[u[0]]()
            a=E.choose(st,l,amt,lambda a:KEY_[id(a)]!=x[1])
            if a is None: return None
            h[k]=('do',KEY_[id(a)],E.variant(st,a),u); return m,q,k
        if m=='amount':
            if x[0]!='do': return None
            u=x[3]; f=random.choice((.5,.8,.9,.97,1.03,1.1,1.25,1.5,2.0))
            if u[0]=='have': u=('have',u[1],u[2]*f)
            elif u[0]=='sec': u=('sec',u[1]*f)
            elif u[0]=='gp': u=('gp',u[1]*f)
            elif u[0]=='xp':
                L=level(u[2])+random.choice((-10,-5,-3,-2,-1,1,2,3,5,10)); ul=UNLOCKS.get(u[1],[99])
                if random.random()<.5: L=random.choice(ul)
                L=max(2,min(99,L)); u=('xp',u[1],XPS(L))
                if u[2]<=st.xp.get(u[1],0): return None
            else: return None
            h[k]=x[:3]+(u,); return m,q,k
        if m=='split':                                           # another action for the second part of a long block
            if x[0]!='do' or x[3][0]=='sec': return None
            d=dur(k)
            if d<20: return None
            t1=d*random.random(); a2=None; u=x[3]
            if u[0]=='xp' or u[0]=='goal' and E.req.xp:
                sk=u[1] if u[0]=='xp' else ACT[x[1]].skill; L0=level(st.xp.get(sk,0)); L1=level(pl.snap[k+1][1].xp.get(sk,0))
                if L1<=L0+1: return None
                L=random.choice([l for l in range(L0+1,L1+1)]); l=[l for l in UNLOCKS.get(sk,()) if L0<l<=L1]
                if l and random.random()<.7: L=random.choice(l)
                s2=st.copy(); s2.xp[sk]=X(L); a2=E.choose(s2,E.src(s2,('xp',sk)),1e4 if L1>=L else 1,lambda a:KEY_[id(a)]!=x[1])
                if a2 is None: return None
                h[k:k+1]=[x[:3]+(('xp',sk,XPS(L)),),('do',KEY_[id(a2)],E.variant(s2,a2),u)] if random.random()<.8 else [('do',KEY_[id(a2)],E.variant(s2,a2),('xp',sk,XPS(L))),x]
            else: h[k:k+1]=[x[:3]+(('sec',t1),),x]
            return m,q,k
        if m=='tool':                                            # buy an upgrade that helps a block, some time before it
            js=[j for j in range(n) if g[j][0]=='do' and ACT[g[j][1]].kind!='combat']
            if not js: return None
            j=random.choices(js,[dur(i)+1 for i in js])[0]; a=ACT[g[j][1]]; st=pl.snap[j][1]
            c=[b for b in (INFL[a] if a is not COURSE else AGIB) if b not in st.gown and b in GLOBAL and GLOBAL[b]['kind']!='pet' and b not in E.P.goalbuy and gprice_(b)<INF and not (GLOBAL[b]['kind']=='shop' and GLOBAL[b]['pid'] in st.owned)]
            if not c: return None
            w=[(1+max(0.0,E.est['gp']*gprice_(b))+sum(E.unit(i)*z for i,z in (GLOBAL[b].get('cost') or {}).items())+E.ulock(st,GLOBAL[b].get('reqs',[])),n_) for n_,b in enumerate(c)]
            TEMP[0]=1.0; b=c[pick_(w)[1]]; TEMP[0]=4.0
            h[j:j]=[('buy',b)]; return m,q,j
        if m=='wear':                                            # equipment for a fight
            js=[j for j in range(n) if g[j][0]=='do' and ACT[g[j][1]].kind=='combat']
            if not js: return None
            j=random.choices(js,[dur(i)+1 for i in js])[0]; st=pl.snap[j][1]; at=CB.STYLES[ACT[g[j][1]].extra['style']]['attackType']
            c=[(E.unit(i)+30 if i not in SHOPI else SHOPI[i][0]['gp']*E.est['gp'],i) for i,e in fights.EQ.items() if st.items.get(i,0)<1 and (E.src(st,('item',i)) or i in SHOPI) and (e['atype'] or at)==at and all(level(z)<=level(st.xp.get(r_[1],0))+5 for r_,z in e['reqs'] if r_[0]=='xp')]
            if not c: return None
            TEMP[0]=1.0; i=pick_(c)[1]; TEMP[0]=4.0
            if i in SHOPI: h[j:j]=[('buy',i)]
            else:
                a=E.choose(st,E.src(st,('item',i)),1.0)
                if a is None: return None
                h[j:j]=[('do',KEY_[id(a)],E.variant(st,a),('have',i,1.0))]
            return m,q,j
        if m=='train':                                           # raise some skill early
            j=k; sk=random.choice([z for z in UNLOCKS if z in E.train or z in fights.CS]); L0=level(st.xp.get(sk,0)); l=[l for l in UNLOCKS[sk] if l>L0][:4]
            if a_:=ACT.get(x[1]) if x[0]=='do' else None:
                if random.random()<.5: sk=a_.skill; L0=level(st.xp.get(sk,0)); l=[l for l in UNLOCKS.get(sk,()) if l>L0][:4]
            if not l: return None
            z=E.trainer(st,sk,XPS(random.choice(l)))
            if not z: return None
            h[j:j]=z; return m,q,j
        if m=='variant':                                         # potion, tablets, gloves, food or not
            if x[0]!='do' or len(CB_[x[1]])<2: return None
            c=random.choice(list(CB_[x[1]]))
            if c==x[2]: return None
            h[k]=(x[0],x[1],c,x[3]); return m,q,k
        if m=='join':                                            # do two blocks of the same action in one go
            j=[i for i in range(n) if i!=k and g[i][:3]==x[:3] and x[0]=='do']
            if not j: return None
            j=random.choice(j); a_,b_=min(j,k),max(j,k)
            u,v=g[a_][3],g[b_][3]
            if random.random()<.5: h[a_]=x[:3]+((('have',u[1],u[2]+v[2]) if u[0]==v[0]=='have' and u[1]==v[1] else v),); del h[b_]
            else: h[b_]=x[:3]+((('have',u[1],u[2]+v[2]) if u[0]==v[0]=='have' and u[1]==v[1] else v),); del h[a_]
            return m,q,a_
        if m=='trim':                                            # make only as much as is used in the end
            e=pl.snap[-1][1]; f=n; 
            for j in range(n-1,-1,-1):
                u=g[j][3] if g[j][0]=='do' else ('',)
                if u[0]=='have' and u[1] not in s.E.req.items:
                    r=e.items.get(u[1],0)-(1.0 if u[1] in KEEP else 0.0)
                    if r>1e-3*u[2] and r>1e-6: h[j]=g[j][:3]+(('have',u[1],max(1e-3,u[2]-r)),); f=j; break
            return (m,q,f) if f<n else None
    def anneal(s,pl,secs,T0=.02,log=False,share=None):
        """simulated annealing from pl for secs seconds"""
        best=cur_=pl; t0=time.time(); n=0; last=t0
        while True:
            f=(time.time()-t0)/secs
            if f>=1: break
            n+=1; T=max(1e-4,T0*(1-f)**2)*cur_.score()
            z=s.mutate(cur_)
            if not z: continue
            m,q,k=z; c=s.stat.setdefault(m,[0,0,0]); c[0]+=1
            lim=cur_.score()-T*math.log(max(random.random(),1e-12))            # slower than that is refused anyway
            try: ok=s.E.repair(q,lim,min(k,len(q.snap)-1),fixes=25)
            except (KeyError,ZeroDivisionError,OverflowError,RecursionError): ok=False
            if not ok: continue
            c[1]+=1
            g=clean(q)
            if len(g)<len(q.genes):
                r=Plan(s.E,g)
                if s.E.repair(r,lim,0,fixes=5) and r.score()<=q.score(): q=r
            if q.score()<lim:
                if q.score()<cur_.score()-1e-6: c[2]+=1
                cur_=q
                if q.score()<best.score()-1e-6:
                    best=q
            if log and time.time()-last>log: last=time.time(); print(f"    {last-t0:.0f}s  {best.T/3600:.4f} h  {len(best.steps)} blocks  now {cur_.T/3600:.4f}  tries {n}",flush=True)
        s.tries=getattr(s,'tries',0)+n; return best
AGIB=[g for g in GLOBAL if GLOBAL[g]['kind']=='agility' or any('skillID' not in sc or sc['skillID']==AG for k,sc,v in GLOBAL[g]['mods']) and GLOBAL[g]['kind']!='pet']
MOVES=('drop','move','source','amount','split','tool','wear','train','variant','join','trim'); WEIGHTS=(18,14,14,16,8,8,5,6,3,5,3)
def gprice_(g):
    p=gprice(g)
    if GLOBAL[g]['kind']=='shop': return INF if p is None else p
    return p or 0.0
def _island(a):
    req,seed,secs,genes,root=a; I=Improver(req,seed,root)
    pl=None
    if genes:
        pl=Plan(I.E,genes)
        if not I.E.repair(pl): pl=None
    else: pl=I.start(12)
    if pl is None: return None
    pl=I.anneal(pl,secs,.03 if not genes else .02); return pl.T,pl.score(),pl.genes,pl.events(),I.stat,I.tries
def optimize(req,secs=600,workers=None,rounds=6,log=True,root=None,seed=1,genes=None):
    """islands: every round each process anneals on; the better half of the results seeds the next round. (time s, plan events, genes)"""
    W=workers or len(os.sched_getaffinity(0)) if hasattr(os,'sched_getaffinity') else os.cpu_count(); t0=time.time(); best=None; pool=[genes]*W
    with mp.get_context('spawn').Pool(W) as P:
        for rd in range(rounds):
            res=[z for z in P.map(_island,[(req,seed*1000+rd*100+w,secs/rounds,pool[w],root) for w in range(W)]) if z]
            if not res: continue
            res.sort(key=lambda z:z[1])
            if best is None or res[0][1]<best[1]: best=res[0]
            if log: print(f"  round {rd+1}/{rounds} after {time.time()-t0:.0f} s: "+'  '.join(f"{z[0]/3600:.4f}" for z in res)+f" h   best {best[0]/3600:.4f} h, {len(best[2])} blocks, {sum(z[5] for z in res)} tries",flush=True)
            half=[best]+res[:max(1,W//2)]; pool=[half[w%len(half)][2] for w in range(W)]
            if rd<rounds//3: pool[-1]=None                        # one fresh start in the early rounds
    return (best[0],best[3],best[2]) if best else (INF,None,None)
if __name__=='__main__':
    from t_search import G
    goal=sys.argv[1]; secs=float(sys.argv[2]) if len(sys.argv)>2 else 300; W=int(sys.argv[3]) if len(sys.argv)>3 else None
    if len(sys.argv)>4 and sys.argv[4]=='one':
        t=time.time(); I=Improver(G[goal](),1); print('estimate',time.time()-t); t=time.time(); pl=I.start(12); print('start',pl and pl.T/3600,time.time()-t, I.E.nsim)
        if pl: pl=I.anneal(pl,secs,.03,log=10); print(pl.T/3600,I.stat,I.E.nsim,I.E.ngene); [print(z,round(pl.snap[k+1][0]-pl.snap[k][0],1)) for k,z in enumerate(pl.genes)]
    else:
        T,ev,ge=optimize(G[goal](),secs,W)
        if ev:
            from t_psearch import save
            save(goal,G[goal](),ev,T,0.0,.05,{})
