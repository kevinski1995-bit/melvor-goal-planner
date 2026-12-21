"""Combat as ordinary actions of the search: one action per monster and attack style (formulas in combat.py).

Two variants (combos): 'rest' needs nothing -- fight, then wait until the hitpoints are back, so the time share of the fight is
regeneration / incoming damage -- and 'eat', which fights without a break and pays the missing healing with food.
Planner (real): current levels, best owned equipment per slot (a two-handed weapon also takes the shield slot), food, ammo and
runes from the bank. A fight is only allowed if one hit of the monster cannot kill a player with full hitpoints.
Bound (optimistic): levels at the caps, per slot the best value of all equipment obtainable so far (closure), food at its
healing value (item FOOD_HP, conversions eat:*), no ammo and no runes. Not modelled, in neither: prayers, combat potions, slayer tasks,
dungeons, special attacks, combat bonuses of boosts."""
import combat as CB
from data import Action, ITEMS, X, level
HP='melvorD:Hitpoints'; CS=CB.CS; EAT='eatFood'
VARIANTS=[('rest',[],[],None,[]),('eat',[(EAT,{},1)],[],None,[])]
def _fights():
    out=[]
    for mid,ar in CB.MAREA.items():
        m=CB.MON.get(mid); ar=[(k,q) for k,q in ar if not any(x[0][0]=='unsupported' for x in q)]
        if not m or not ar: continue
        kind,rq=min(ar,key=lambda z:(len(z[1]),z[0]))          # the same monster in several areas: the easiest entry
        for sid,s in CB.STYLES.items():
            out.append(Action(id=f'combat:{mid}:{sid}',skill=s['experienceGain'][0]['skillID'],name=f"{mid.split(':')[1]}/{sid}",level=1,base_ms=1000,mint='actual',
                              xp=0,kind='combat',mastery=False,extra={'mon':mid,'style':sid,'area':kind,'req_area':rq}))
    return out
FIGHTS=_fights()
EQ={}
for _e in CB.EQUIP:
    if not any(k[0]=='unsupported' for k,_ in _e['reqs']): EQ.setdefault(_e['item'],_e)
EQ_LEVELS={}
for _e in EQ.values():
    for (_t,_s),_q in _e['reqs']: EQ_LEVELS.setdefault(_s,set()).add(level(_q))
_LV={k:sorted(v) for k,v in EQ_LEVELS.items()}
MAXHIT={mid:CB.monster_offense(CB.MON[mid])[1] for mid in CB.MAREA if mid in CB.MON}
_C={}; _S={}
class _Set(tuple):
    """interned tuple of pieces: the hash is computed once"""
    def __hash__(s):
        h=s.__dict__.get('h')
        if h is None: h=s.h=tuple.__hash__(s)
        return h
_SETS={}
def pieces(it):
    t=_Set(sorted(it)); return _SETS.setdefault(t,t)
def levels(st,opt):
    if opt:
        z=getattr(st,'flv',None)
        if z is not None: return z
    c=getattr(st,'lcap',{}) if opt else {}
    return tuple(c.get(k,level(st.xp.get(k,0))) for k in CS)
def equipment(st,opt):
    """what can be worn: owned pieces, or (bound) everything the closure can obtain (st.cgear)"""
    if opt: return getattr(st,'cgear',None) or ()
    return pieces(i for i,q in st.items.items() if q>=1-1e-9 and i in EQ)
def _stats(L,eq,sid,opt):
    k=(L,eq,sid,opt); z=_S.get(k)
    if z is None:
        if len(_S)>50000: _S.clear()
        lv=dict(zip(CS,L)); at=CB.STYLES[sid]['attackType']; c=[EQ[i] for i in eq if all(level(q)<=lv.get(s,1) for (_,s),q in EQ[i]['reqs'])]
        if at=='ranged': c=[e for e in c if e['slot']!='Quiver' or True]
        if opt: z=(_best_each(c,at),())
        else: z=CB.best_stats(c,sid,at)
        _S[k]=z
    return z
def _best_each(c,at):
    """every stat at its maximum per slot, separately (nobody can wear more)"""
    sl={}
    for e in c:
        if e['slot']=='Weapon' and e['atype'] and e['atype']!=at: continue
        d=sl.setdefault(e['slot'],{})
        for k,v in e['stats'].items():
            if k=='attackSpeed': d[k]=min(d.get(k,1e9),v) if v>0 else d.get(k,4000)
            else: d[k]=max(d.get(k,0),v)
    t={}
    for d in sl.values():
        for k,v in d.items(): t[k]=min(t.get(k,4000),v) if k=='attackSpeed' else t.get(k,0)+v
    return t
def front(acts,stx,st,rel):
    """the fights a bound needs: one that another fight beats or equals in every resource (same variant, no harder entry) can be
    left out, the optimum stays the same. rel = items that matter by themselves, all others count as their price."""
    k=(tuple(a.id for a in acts),levels(stx,True),stx.cgear,frozenset(rel),tuple(all(st.xp.get(x[1],0)>=q for x,q in a.extra['req_area']) for a in acts)); z=_FR.get(k)
    if z is not None: return z
    import numpy as np
    from planner2 import sells
    ix={}; row=[]
    for a in acts:
        v={}
        for j,ex in enumerate(([],[(EAT,{},1)])):
            r=rates(a,stx,True,ex)
            if j and r['aps']<=0: r=rates(a,stx,True,[])              # no food needed: at least as good
            d={('xp',a.skill):r['xp'],'gp':r['gp']}
            for q,x in r['xp2'].items(): d['xp',q]=d.get(('xp',q),0)+x
            for i,x in r['items'].items():
                if i in rel or x<0: d[i]=x
                else: d['gp']+=x*sells(i)
            for q,x in d.items():
                if x: v[ix.setdefault((j,q),len(ix))]=x
        row.append(v)
    M=np.zeros((len(acts),len(ix)))
    for i,v in enumerate(row):
        for q,x in v.items(): M[i,q]=x
    rq=[{x:q for x,q in a.extra['req_area'] if st.xp.get(x[1],0)<q} for a in acts]; order=sorted(range(len(acts)),key=lambda i:(-M[i].sum(),i)); keep=[]
    for i in order:
        if keep:
            c=np.flatnonzero((M[keep]>=M[i]-1e-12*np.abs(M[i])).all(1))
            if any(all(q<=rq[i].get(x,0) for x,q in rq[keep[j]].items()) for j in c): continue
        keep.append(i)
    if len(_FR)>20000: _FR.clear()
    z=_FR[k]=frozenset(acts[i] for i in keep); return z
_FR={}
def _one_hit(m,sid,stats):
    at=CB.STYLES[sid]['attackType']; mat=m['atype'] if m['atype'] in CB.TRI else 'melee'
    dr=min(95,stats.get('damageReduction',0)*CB.TRI_RED[at][mat])/100
    return MAXHIT[m['id']]*CB.TRI[mat][at]*(1-dr)
_V={}
def survives(a,st,opt):
    if not opt: return _survives(a,st,opt)
    k=(a.id,levels(st,opt),st.cgear); z=_V.get(k)
    if z is None:
        if len(_V)>200000: _V.clear()
        z=_V[k]=_survives(a,st,opt)
    return z
def _survives(a,st,opt):
    sid=a.extra['style']; L=levels(st,opt); stats=_stats(L,equipment(st,opt),sid,opt)[0]
    return _one_hit(CB.MON[a.extra['mon']],sid,stats)<L[CS.index(HP)]*CB.NUM
NONE={'aps':0.0,'I':1000,'xp':0.0,'items':{},'xp2':{},'marks':{},'gp':0.0,'mxp':0.0,'pool':0.0,'pet':0.0,'succ':1.0,'S':{}}
def _none(): return dict(NONE,items={},xp2={},marks={},S={})
def best_food(st):
    """the food with the most healing in the bank"""
    f=[(st.items.get(i,0)*h,i) for i,h in CB.FOOD.items() if st.items.get(i,0)>1e-9]
    return max(f)[1] if f else None
def rates(a,st,opt,extra):
    eat=any(k==EAT for k,_,_ in extra); L=levels(st,opt); eq=equipment(st,opt); sid=a.extra['style']; at=CB.STYLES[sid]['attackType']; spell=None; ammo=None
    stats,worn=_stats(L,eq,sid,opt); lv=dict(zip(CS,L))
    if at=='magic':
        ok=[s for s in CB.STD_SPELLS if s['level']<=lv['melvorD:Magic'] and (opt or all(st.items.get(r,0)>1e-9 for r in s['runes']))]
        if not ok: return _none()
        spell=max(ok,key=lambda z:z['maxHit'])
    if at=='ranged':
        if opt:
            if not any(EQ[i]['slot']=='Weapon' and EQ[i]['atype']=='ranged' for i in eq): return _none()
        else:
            w=next((EQ[i] for i in worn if EQ[i]['slot']=='Weapon'),None); ammo=next((i for i in worn if EQ[i]['slot']=='Quiver'),None)
            if w is None or w['atype']!='ranged' or w['ammo'] is not None and (ammo is None or EQ[ammo]['ammo']!=w['ammo']): return _none()
            if w['ammo'] is None: ammo=None
    k=(a.id,L,eq,opt,spell and spell['id'],eat); z=_C.get(k)
    if z is None:
        if len(_C)>200000: _C.clear()
        z=_C[k]=_fight(a,lv,stats,sid,spell,opt)
    if z is None: return _none()
    f,need,share=z; r=_none(); s=1.0
    if not eat: s=share
    r['aps']=f['kps']*s; r['xp2']={q:x*s for q,x in f['xp'].items() if q!=a.skill}; r['xp']=f['xp'].get(a.skill,0)*s
    m=CB.MON[a.extra['mon']]
    if a.extra['area']=='slayer': r['xp2']['melvorD:Slayer']=r['xp2'].get('melvorD:Slayer',0)+m['hp']/CB.NUM/2*r['aps']
    r['items']={i:q*s for i,q in f['items'].items()}; r['gp']=f['gp']*s; it=r['items']
    if eat and need>1e-12:
        if opt: it['FOOD_HP']=it.get('FOOD_HP',0)-need
        else:
            fd=best_food(st)
            if fd is None: return _none()
            it[fd]=it.get(fd,0)-need/(CB.FOOD[fd]*CB.NUM)
    elif eat: return _none()                                    # nothing to heal: same as 'rest'
    if not opt:
        if spell:
            for ru,q in spell['runes'].items(): it[ru]=it.get(ru,0)-q*f['attacks']*s
        if ammo: it[ammo]=it.get(ammo,0)-f['attacks']*s
    return r
def _fight(a,lv,stats,sid,spell,opt):
    m=CB.MON[a.extra['mon']]; hp=lv[HP]*CB.NUM
    if _one_hit(m,sid,stats)>=hp: return None
    f=CB.fight(m,lv,stats,sid,spell,exact=not opt)
    if not f: return None
    regen=hp/100/10; d=f['dpsin']; return f,max(0.0,d-regen),min(1.0,regen/d) if d>0 else 1.0
def worn(a,st):
    return _stats(levels(st,False),equipment(st,False),a.extra['style'],False)[1]
