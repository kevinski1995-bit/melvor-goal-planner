"""Combat as ordinary actions of the search: one action per monster and attack style (formulas in combat.py).

Two variants (combos): 'rest' needs nothing, but regeneration must cover the incoming damage (the player uses an auto-eat mod that
flees when the food is gone, so there is no fighting and waiting in turns), and 'eat', which pays the missing healing with food.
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
TIER=sorted({1,3,5,8,10,13,15,18,20,23,25,28,30}|set(range(35,96,5))|{99}); UP=[next(t for t in TIER if t>=l) for l in range(100)]
_CN={}
def canon(raw,flv):
    """the pieces of a set that can matter at these levels: usable, and no other usable piece of the slot is at least as good"""
    k=(raw,flv); z=_CN.get(k)
    if z is None:
        lv=dict(zip(CS,flv)); g={}
        for i in raw:
            e=EQ[i]
            if all(level(q)<=lv.get(s,1) for (_,s),q in e['reqs']):
                g.setdefault((e['slot'],e['atype'],e['ammo'],e['needs'],e['twohand'],e['thrown']),[]).append(i)
        out=[]
        for l in g.values():
            ks=sorted({x for i in l for x in EQ[i]['stats'] if x!='attackSpeed'}); v={i:tuple(EQ[i]['stats'].get(x,0) for x in ks)+(-(EQ[i]['stats'].get('attackSpeed',4000) or 4000),) for i in l}; keep=[]
            for i in sorted(l,key=lambda i:(-sum(v[i]),i)):
                if not any(all(x>=y for x,y in zip(v[j],v[i])) for j in keep): keep.append(i)
            out+=keep
        if len(_CN)>50000: _CN.clear()
        z=_CN[k]=pieces(out)
    return z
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
    """real: (stats, pieces worn). Bound: a list of stats, one per weapon worth holding, every other slot at its best"""
    k=(L,eq,sid,opt); z=_S.get(k)
    if z is None:
        if len(_S)>50000: _S.clear()
        lv=dict(zip(CS,L)); at=CB.STYLES[sid]['attackType']; c=[EQ[i] for i in eq if all(level(q)<=lv.get(s,1) for (_,s),q in EQ[i]['reqs'])]
        wp=[e for e in c if (e['slot']=='Weapon' or e['thrown']) and (e['atype'] or 'melee')==at]; rest=[e for e in c if e['slot'] not in ('Weapon','Quiver')]
        hold=[]                                             # (weapon, ammunition): thrown weapons are their own ammunition
        for w in wp:
            if at!='ranged' or w['thrown'] or not w['needs']: hold.append((w,None)); continue
            am=[e for e in c if e['slot']=='Quiver' and not e['thrown'] and e['ammo']==w['needs']]
            if am: hold.append((w,_best_each(am) if opt else max(am,key=lambda e:e['stats'].get('rangedStrengthBonus',0))))
        if at!='ranged': hold.append((None,None))           # fists; a staff is no condition for spells
        z=_hold_opt(hold,rest) if opt else _hold_real(hold,rest,sid,at)
        _S[k]=z
    return z
def _hold_real(hold,rest,sid,at):
    best=None; ac,st_={'melee':(CB.ACC_KEY.get(sid,'stabAttackBonus'),'meleeStrengthBonus'),'ranged':('rangedAttackBonus','rangedStrengthBonus'),'magic':('magicAttackBonus','magicDamageBonus')}[at]
    for w,am in hold:
        stats,worn=CB.best_stats([e for e in rest if not (w and w['twohand'] and e['slot']=='Shield')],sid,at); worn=[i for i in worn]
        for e in (w,am):
            if e is not None:
                worn.append(e['item'])
                for k,v in e['stats'].items(): stats[k]=stats.get(k,0)+v
        sc=(64+stats.get(ac,0))*(64+stats.get(st_,0))/(stats.get('attackSpeed',4000) or 4000)+1e-6*stats.get('damageReduction',0)
        if best is None or sc>best[0]: best=(sc,stats,worn)
    return (best[1],best[2]) if best else ({},[])
def _hold_opt(hold,rest):
    b2=_best_each([e for e in rest if e['slot']!='Shield']); b1=_best_each(rest); out=[]
    for w,am in hold:
        t=dict(b2 if w and w['twohand'] else b1)
        for d in (w and w['stats'],am):
            for k,v in (d or {}).items(): t[k]=t.get(k,0)+v
        out.append(t)
    keys=sorted({k for t in out for k in t if k!='attackSpeed'}); vec=[[t.get(k,0) for k in keys]+[-(t.get('attackSpeed',4000) or 4000)] for t in out]; keep=[]
    for i in sorted(range(len(out)),key=lambda i:-sum(vec[i])):
        if not any(all(x>=y for x,y in zip(vec[j],vec[i])) for j in keep): keep.append(i)
    return [out[i] for i in keep]
def _best_each(c):
    """every stat at its maximum per slot, separately (nobody can wear more)"""
    sl={}
    for e in c:
        d=sl.setdefault(e['slot'],{})
        for k,v in e['stats'].items(): d[k]=max(d.get(k,0),v)
    t={}
    for d in sl.values():
        for k,v in d.items(): t[k]=t.get(k,0)+v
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
    sid=a.extra['style']; L=levels(st,opt); z=_stats(L,equipment(st,opt),sid,opt)
    return any(_one_hit(CB.MON[a.extra['mon']],sid,x)<L[CS.index(HP)]*CB.NUM for x in (z if opt else z[:1]))
NONE={'aps':0.0,'I':1000,'xp':0.0,'items':{},'xp2':{},'marks':{},'gp':0.0,'mxp':0.0,'pool':0.0,'pet':0.0,'succ':1.0,'S':{}}
def _none(): return dict(NONE,items={},xp2={},marks={},S={})
def best_food(st):
    """the food with the most healing in the bank"""
    f=[(st.items.get(i,0)*h,i) for i,h in CB.FOOD.items() if st.items.get(i,0)>1e-9]
    return max(f)[1] if f else None
def rates(a,st,opt,extra):
    eat=any(k==EAT for k,_,_ in extra); L=levels(st,opt); eq=equipment(st,opt); sid=a.extra['style']; at=CB.STYLES[sid]['attackType']; spell=None; ammo=None
    z=_stats(L,eq,sid,opt); lv=dict(zip(CS,L)); stats,worn=(z,()) if opt else z
    if at=='magic':
        ok=[s for s in CB.STD_SPELLS if s['level']<=lv['melvorD:Magic'] and (opt or all(st.items.get(r,0)>1e-9 for r in s['runes']))]
        if not ok: return _none()
        spell=max(ok,key=lambda z:z['maxHit'])
    if at=='ranged':
        if opt:
            if not stats: return _none()
        else:
            w=next((EQ[i] for i in worn if EQ[i]['slot']=='Weapon' or EQ[i]['thrown']),None)
            if w is None: return _none()
            ammo=w['item'] if w['thrown'] else next((i for i in worn if EQ[i]['slot']=='Quiver'),None)
    k=(a.id,L,eq,opt,spell and spell['id'],eat); z=_C.get(k)
    if z is None:
        if len(_C)>200000: _C.clear()
        z=_C[k]=_fight_opt(a,lv,stats,sid,spell) if opt else _fight(a,lv,stats,sid,spell,opt)
    if z is None: return _none()
    f,need,share=z; r=_none(); s=1.0
    if not eat and need>1e-12: return _none()                   # without food the auto-eat mod flees: no waiting for hitpoints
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
def _fight_opt(a,lv,stats,sid,spell):
    """the fastest weapon, with the smallest need of food per kill and the largest share of fighting time any weapon gives"""
    l=[z for z in (_fight(a,lv,x,sid,spell,True) for x in stats) if z]
    if not l: return None
    f=max(l,key=lambda z:z[0]['kps'])[0]; return f,min(z[1]/z[0]['kps'] for z in l)*f['kps'],min(1.0,max(z[2]*z[0]['kps'] for z in l)/f['kps'])
def _fight(a,lv,stats,sid,spell,opt):
    m=CB.MON[a.extra['mon']]; hp=lv[HP]*CB.NUM
    if not opt and m['special'] and not m['frost']: return None      # special attacks this model lacks: no plan relies on them
    if _one_hit(m,sid,stats)>=hp: return None
    f=CB.fight(m,lv,stats,sid,spell,exact=not opt)
    if not f: return None
    regen=hp/100/10; d=f['dpsin']; return f,max(0.0,d-regen),min(1.0,regen/d) if d>0 else 1.0
def worn(a,st):
    return _stats(levels(st,False),equipment(st,False),a.extra['style'],False)[1]
