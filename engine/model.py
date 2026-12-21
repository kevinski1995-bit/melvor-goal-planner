"""Generic expected-value rate model + simulator state. One code path for every skill:
rates are derived from the catalog entry and a modifier query, exactly like the game's
getActionModifierQuery()/modifiers.getValue()."""
import math
from data import *
SK_ID=lambda n:'melvorD:'+n
def parse_mods(md):
    out=[]
    for k,v in (md or {}).items():
        if isinstance(v,(int,float)): out.append((k,{},v))
        else:
            for e in v: out.append((k,{x:y for x,y in e.items() if x!='value'},e['value']))
    return out
# ---- settings.json (optional, next to README.md; path from MELVOR_SETTINGS if set)
#   {"farming": false, "inflow_per_hour": {"gp": 0, "items": {"melvorD:Garum_Herb": 0}}}
# Farming and Township run in the background (user rule): nothing of them is planned, what they deliver is a constant
# inflow. farming: true brings back the old farming columns of bound3 / the greedy planner.
def _settings():
    f=os.environ.get('MELVOR_SETTINGS') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'settings.json')
    if not os.path.exists(f): return {}
    with open(f,encoding='utf8') as h: return json.load(h)
SETTINGS=_settings(); FARMING=bool(SETTINGS.get('farming',False)); _in=SETTINGS.get('inflow_per_hour') or {}
INFLOW={i:q/3600 for i,q in (_in.get('items') or {}).items() if q}; INFLOW_GP=(_in.get('gp') or 0)/3600      # per second
_bad=[i for i in INFLOW if i not in ITEMS]+[i for i,q in list(INFLOW.items())+[('gp',INFLOW_GP)] if q<0]
if _bad: raise ValueError(f'settings.json: unknown item or negative inflow: {_bad}')
def _unlimited():
    """items that never run out ("unlimited_items" in settings.json: a list, or "herbs" = every herb Farming grows, the default;
    [] switches it off). No action needs them as an input any more, so there is no stock of them to sell either; what
    is found on the way (Thieving) is ordinary loot."""
    u=SETTINGS.get('unlimited_items','herbs'); H=[r['productId'] for r in SK['melvorD:Farming']['recipes'] if r['categoryID']=='melvorD:Herb']
    u=set(H) if u=='herbs' else {x for i in u for x in (H if i=='herbs' else [i])}
    bad=[i for i in u if i not in ITEMS]
    if bad: raise ValueError(f'settings.json: unknown item in unlimited_items: {bad}')
    return u
UNLIMITED=_unlimited()
# TEMPORARY, until combat is planned (then make the default []): second ingredients of the first potions that come from combat or
# Farming. Only Herblore gets them for nothing, else free chicken would also be free Cooking XP and money.
UNLIMITED_HERBLORE=set(SETTINGS.get('unlimited_in_herblore',['melvorD:Potato_Seed','melvorD:Bones','melvorD:Raw_Chicken','melvorD:Raw_Beef','melvorF:Goo']))
if any(i not in ITEMS for i in UNLIMITED_HERBLORE): raise ValueError('settings.json: unknown item in unlimited_in_herblore')
for _a in ACTIONS:
    _u=UNLIMITED|UNLIMITED_HERBLORE if _a.skill=='melvorD:Herblore' else UNLIMITED
    if any(i in _u for i in _a.inputs): _a.inputs={i:q for i,q in _a.inputs.items() if i not in _u}
def net(r):
    """rates of an action plus the background inflow (the action's own dict stays untouched)"""
    if not INFLOW and not INFLOW_GP: return r
    r=dict(r); r['items']=dict(r['items']); r['gp']=(r.get('gp',0) or 0)+INFLOW_GP
    for i,q in INFLOW.items(): r['items'][i]=r['items'].get(i,0)+q
    return r
# ---- mastery level / pool bonuses from data, per skill
MLB={}; MPB={}
NM.setdefault('melvorD:Farming',len(SK['melvorD:Farming']['recipes']))
for s in list(SKILLS)+['melvorD:Farming']:
    MLB[s]=SK[s].get('masteryLevelBonuses',[]); MPB[s]=SK[s].get('masteryPoolBonuses',[])
# ---- shop boosts (permanent purchases with skilling modifiers)
SHOP_BOOST={pid:parse_mods(p.get('contains',{}).get('modifiers',{})) for pid,p in SHOP.items() if p.get('contains',{}).get('modifiers')}

def match(scope,a,cat=None):
    if 'skillID' in scope and scope['skillID']!=a.skill: return False
    if 'actionID' in scope and scope['actionID']!=a.id: return False
    if 'categoryID' in scope and scope['categoryID']!=a.extra.get('cat'): return False
    if 'subcategoryID' in scope and scope['subcategoryID'] not in a.extra.get('subcats',()): return False
    if 'realmID' in scope and scope['realmID']!='melvorD:Melvor': return False
    if 'currencyID' in scope and scope['currencyID']!='melvorD:GP': return False
    return True
_MM={}; _PM={}                 # memo: the lists are read only
def mastery_mods(a,mlev):
    k=(a.skill,a.id,a.name,mlev); z=_MM.get(k)
    if z is None: z=_MM[k]=_mastery_mods(a,mlev)
    return z
def _mastery_mods(a,mlev):
    out=[]
    for b in MLB[a.skill]:
        if b.get('filter') and not a.name.endswith(b['filter']): continue
        L0=b['level']; sl=b.get('levelScalingSlope'); mx=b.get('levelScalingMax',L0)
        if mlev<L0: continue
        n=1 if not sl else (min(mlev,mx)-L0)//sl+1
        for k,sc,v in parse_mods(b['modifiers']):
            sc=dict(sc); sc.pop('actionID',None); out.append((k,sc,v*n))
    return out
def pool_mods(s,pct):
    k=(s,sum(pct>=b['percent'] for b in MPB[s])); z=_PM.get(k)
    if z is None: z=_PM[k]=_pool_mods(s,pct)
    return z
def _pool_mods(s,pct):
    out=[]
    for b in MPB[s]:
        if b.get('realm','melvorD:Melvor')!='melvorD:Melvor': continue
        if pct>=b['percent']: out+=parse_mods(b['modifiers'])
    return out

COMBAT_SKILLS=['melvorD:Attack','melvorD:Strength','melvorD:Defence','melvorD:Hitpoints','melvorD:Ranged','melvorD:Magic','melvorD:Prayer','melvorD:Slayer']
class State:
    def __init__(s):
        s.xp={k:0.0 for k in list(SKILLS)+['melvorD:Farming']+COMBAT_SKILLS}; s.xp['melvorD:Hitpoints']=1154.0; s.mxp={}; s.pool={k:0.0 for k in list(SKILLS)+['melvorD:Farming']}
        s.items={}; s.gp=0.0; s.owned=set(); s.extra_mods=[]   # extra_mods: potions/tablets/... (generic sources)
        s.t=0.0
    def lvl(s,sk): return level(s.xp[sk])
    def mlvl(s,a): return level(s.mxp.get(a.id,0))
    def copy(s):
        n=State(); n.xp=dict(s.xp); n.mxp=dict(s.mxp); n.pool=dict(s.pool); n.items=dict(s.items); n.gp=s.gp
        n.owned=set(s.owned); n.extra_mods=list(s.extra_mods); n.t=s.t
        for k in ('marks','pets','owned_items','gown','gban','noshop','banned'):
            if hasattr(s,k): v=getattr(s,k); setattr(n,k,v.copy() if hasattr(v,'copy') else v)
        return n
def poolcap(s): return NM[s]*500000
def unlocked(st,s): return sum(1 for a in mastery_actions(s) if a.level<=st.lvl(s))
def total_mlvl(st,s): return sum(st.mlvl(a) for a in mastery_actions(s))

def modsum(mods,a,key):
    return sum(v for k,sc,v in mods if k==key and match(sc,a))
# successor closure of shop chains (banning Iron Axe bans Steel Axe ... Dragon Axe)
SUCC={p:set() for p in SHOP}
for p,d in SHOP.items():
    for u in d.get('unlockRequirements',[]):
        if u['type']=='ShopPurchase' and u['purchaseID'] in SUCC: SUCC[u['purchaseID']].add(p)
def succ_closure(ps):
    out=set(ps); st=list(ps)
    while st:
        x=st.pop()
        for y in SUCC.get(x,()):
            if y not in out: out.add(y); st.append(y)
    return out
def active_mods(st,a,optimistic=False,mlev=None):
    m=[]
    for pid in ((set(SHOP_BOOST)-getattr(st,'banned',set()))|st.owned if optimistic and not getattr(st,'noshop',False) else st.owned):
        m+=SHOP_BOOST.get(pid,[])
    ml=mlev if mlev is not None else (99 if optimistic else st.mlvl(a))
    pp=min(100,getattr(st,'pcap',{}).get(a.skill,100)) if optimistic else 100*st.pool[a.skill]/poolcap(a.skill) if a.mastery else 0
    if a.mastery: m+=mastery_mods(a,ml)+pool_mods(a.skill,pp)
    m+=st.extra_mods
    return m,ml
SUMM_TIER={fid(r['id'],r['_ns']):r['tier'] for r in SK['melvorD:Summoning']['recipes']}
SPECIAL_KEYS=('additionalRandomGemChance','fishingCookedChance','fishingAdditionalSpecialItemChance','summoningSynergy_4_5',
 'miningBarChance','summoningSynergy_Leprechaun_Devil','summoningSynergy_Ent_Leprechaun','summoningSynergy_Octopus_Leprechaun',
 'thievingAutoSellPrice','thievingMinerRandomBarChance','thievingFarmerHerbSackChance','thievingAreaUniqueChance',
 'thievingAreaUniqueChancePercent','randomHerblorePotionChance','flatAdditionalThievingCommonDropQuantity','woodcuttingJewelryChance')
def r50(x): return max(250,round(x/50)*50)
MARK_LEVELS=[1,6,16,31,46,61]
def rates(a,st,optimistic=False,mlev=None,extra=(),tablets=()):
    """expected per-second rates for doing action a in state st, with extra modifier
    sources (potion, tablets, synergy, astrology, agility, equipment ...).
    optimistic=True gives a valid UPPER bound on every rate (used by the lower bound)."""
    mods,ml=active_mods(st,a,optimistic,mlev); mods=mods+list(extra)
    sums={}                                      # every key once, instead of a pass over all modifiers per key
    for k,sc,v in mods:
        if not sc or match(sc,a): sums[k]=sums.get(k,0)+v
    S=lambda k: sums.get(k,0)
    pct=S('skillInterval')+(S('summoningSynergy_Octopus_Leprechaun') if a.id=='melvorF:FISHERMAN' else 0); flat=S('flatSkillInterval')
    I=r50(a.base_ms*(1+pct/100)+flat)
    dbl=min(100,max(0,S('skillItemDoublingChance')+S('globalItemDoublingChance')))
    if S('halveWoodcuttingDoubleChance') and a.skill=='melvorD:Woodcutting': dbl/=2
    pres=min(80+S('skillPreservationCap'),max(0,S('skillPreservationChance')))
    xpm=S('skillXP')+S('nonCombatSkillXP')+(S('altMagicSkillXP') if a.kind=='altmagic' else 0)
    mxm=S('masteryXP')
    succ=1.0; cycle=I
    if a.kind=='cooking': succ=min(1,(70+S('successfulCookChance'))/(100+S('cookingSuccessCap')))
    if a.kind=='thieving':
        stealth=(getattr(st,'lcap',{}).get(a.skill,99) if optimistic else st.lvl(a.skill))+S('thievingStealth')
        succ=min(1,(100+stealth)/(100+a.extra['perception']))
        cycle=I+(1-succ)*3000*(1+S('thievingStunInterval')/100)
    if a.kind=='mining':
        hp=5+S('flatMiningNodeHP'); nd=min(100,S('noMiningNodeDamageChance'))/100
        resp=max(250,a.extra['respawn']*(1+S('miningNodeRespawnInterval')/100))
        cycle=I+resp/(hp/(1-nd) if nd<1 else 1e9)
    aps=1000/cycle
    gpbase=a.gp
    if a.kind=='thieving' and a.extra.get('gpmax'):
        mx=a.extra['gpmax']; mn=max(1,math.floor(mx*S('minThievingCurrencyGain')/100)); gpbase=(mn+mx)/2+S('flatThievingCurrencyGain')
    r={'aps':aps,'I':I,'xp':aps*a.xp*succ*(1+xpm/100),'items':{},'xp2':{},'marks':{},
       'gp':aps*succ*gpbase*(1+S('currencyGain')/100)}
    # fishing: area chances with special shift / bonus / no-junk
    fishq=1.0
    if a.skill=='melvorD:Fishing' and 'area' in a.extra:
        fc,jc,sc=a.extra['fc'],a.extra['jc'],a.extra['sc']
        sc+=S('bonusFishingSpecialChance')/100; fc-=S('bonusFishingSpecialChance')/100
        sh=min(fc,S('fishingSpecialChance')/100); fc-=sh; sc+=sh
        if S('cannotFishJunk'): fc+=jc; jc=0
        fc=max(0,fc)
        r['xp']=aps*(a.extra['bxp']*(fc+sc)+jc)*(1+xpm/100)
        fishq=fc; r['fish_js']=(jc,sc)
        dbl2=min(100,S('fishingMasteryDoublingChance'))
        dbl_f=(1+dbl/100)*(1+dbl2/100)
    else: dbl_f=1+dbl/100
    red=S('skillCostReduction')
    for it,q in a.outputs.items():
        if a.skill=='melvorD:Fishing': q=fishq
        base=(q+S('flatBasePrimaryProductQuantity')+min(100,S('flatBasePrimaryProductQuantityChance'))/100)*(1+S('basePrimaryProductQuantity')/100)
        qty=base*dbl_f*2**S('doubleItemsSkill')+S('flatAdditionalPrimaryProductQuantity')+S('additionalPrimaryProductChance')/100
        if a.kind=='cooking':
            pc=min(100,max(0,S('perfectCookChance')))/100; pid=a.extra.get('perfect')
            if pid: r['items'][pid]=r['items'].get(pid,0)+aps*succ*qty*pc; qty*=(1-pc)
        r['items'][it]=r['items'].get(it,0)+aps*succ*qty
        # stardust etc. based on primary quantity (astrology unique on magic trees)
        for k,sc_,v in mods:
            if k=='additionalItemBasedOnPrimaryQuantityChance' and match(sc_,a) and 'itemID' in sc_:
                r['items'][sc_['itemID']]=r['items'].get(sc_['itemID'],0)+aps*qty*v/100
    for k,sc_,v in mods:
        if k=='randomProductChance' and match(sc_,a) and 'itemID' in sc_:
            r['items'][sc_['itemID']]=r['items'].get(sc_['itemID'],0)+aps*v/100*(1+S('flatBaseRandomProductQuantity'))
        if k=='additionalRandomSkillItemChance' and match(sc_,a) and 'itemID' in sc_:
            r['items'][sc_['itemID']]=r['items'].get(sc_['itemID'],0)+aps*v/100
        if k=='flatAdditionalSkillItem' and match(sc_,a) and 'itemID' in sc_:
            r['items'][sc_['itemID']]=r['items'].get(sc_['itemID'],0)+aps*v
    r['succ']=succ
    r['S']={k:S(k) for k in SPECIAL_KEYS}
    if a.kind=='mining':
        if S('bonusCoalMining'): r['items']['melvorD:Coal_Ore']=r['items'].get('melvorD:Coal_Ore',0)+aps*S('bonusCoalMining')
        r['gemmult']=(1+S('miningGemChance'))*(1+S('offItemChance')/100)
    if a.skill=='melvorD:Firemaking':
        lid=list(a.inputs)[0]; r['gp']+=aps*sells(lid)*S('firemakingLogCurrencyGain')/100
    rpres=min(80,S('runePreservationChance')+S('altMagicRunePreservationChance')) if a.kind=='altmagic' else 0
    for it,q in a.inputs.items():
        if it=='ANY_ITEM': r['items'][it]=-aps*q; continue
        qq=q
        if red or (a.skill=='melvorD:Smithing' and it=='melvorD:Coal_Ore'):
            rr=red+(S('smithingCoalCost')*-1 if a.skill=='melvorD:Smithing' and it=='melvorD:Coal_Ore' else 0)
            qq=max(1,math.ceil(q*(1-min(80,max(-1e9,rr))/100))-(-S('flatSmithingCoalCost') if a.skill=='melvorD:Smithing' and it=='melvorD:Coal_Ore' else 0)) if rr or S('flatSmithingCoalCost') else q
        if a.skill=='melvorD:Summoning':
            if ITEMS.get(it,{}).get('type')=='Shard':
                tier=a.extra.get('tier',0)
                qq=max(1,q+S('flatSummoningShardCost')+{1:S('flatTier1SummoningShardCost'),2:S('flatTier2SummoningShardCost'),3:S('flatTier3SummoningShardCost')}.get(SUMM_TIER.get(a.id,0),0))
            else: qq=max(1,math.ceil(q*(1-min(80,S('nonShardSummoningCostReduction'))/100)))
        if a.skill=='melvorD:Crafting' and 'Dragonhide' in it and S('flatCraftingDragonhideCost'): qq=max(1,qq+S('flatCraftingDragonhideCost'))
        p_=rpres if (a.kind=='altmagic' and 'Rune' in it) else pres
        r['items'][it]=r['items'].get(it,0)-aps*qq*(1-p_/100)
    # side XP (e.g. woodcuttingXPAddedAsFiremakingXP)
    w=S('woodcuttingXPAddedAsFiremakingXP')
    if w and a.skill=='melvorD:Woodcutting': r['xp2']['melvorD:Firemaking']=r['xp']*w/100
    # summoning: tablet consumption (1 per matching action, preservation) -> Summoning XP + item use
    tp=min(80,max(0,S('summoningChargePreservationChance')))/100
    for f in tablets:
        if a.skill in f['consume_skills']:
            r['items'][f['item']]=r['items'].get(f['item'],0)-aps*(1-tp)
            r['xp2']['melvorD:Summoning']=r['xp2'].get('melvorD:Summoning',0)+aps*(I/1000)*f['level']/((f['level']+10)/10)
    # marks: every action of a linked skill rolls for each familiar of that skill
    eq={f['id'] for f in tablets}
    for f in FAMILIARS:
        if a.skill in f['skills']:
            mult=(2.5 if a.mastery else 2) if f['id'] in eq else 1
            r['marks'][f['id']]=aps*min(1,mult*I/(2000*(f['tier']+1)**2)/100)
    if a.mastery:
        mi=I if a.mint=='actual' else a.mint
        s=a.skill; N=NM[s]
        if optimistic: U,Tc_over=getattr(st,'mcap',{}).get(s,(N,1.0))      # mcap: reachable unlocks / mastery share (reach.py)
        else: U=unlocked(st,s); Tc_over=total_mlvl(st,s)/(99*N)
        base=(U*Tc_over+ml*N/10)*(mi/1000)/2
        m=aps*base*(1+mxm/100)
        r['mxp']=m
        fr=0.5 if (optimistic or st.lvl(s)>=99) else 0.25
        cap=poolcap(s)*(1+S('masteryPoolCap')/100)
        tok=aps*(U/185/100)*math.floor(cap*0.001)*(1+S('flatMasteryTokens'))
        r['pool']=fr*m+tok
    else: r['mxp']=0; r['pool']=0
    return r
# ---------------- summoning familiars (skilling relevant data from the game files)
def _familiars():
    out=[]
    for rcp in SK['melvorD:Summoning']['recipes']:
        it=ITEMS.get(rcp['productID'],{})
        cons=set()
        for c in it.get('consumesOn',[]):
            t=c.get('type','')
            if t.endswith('Action'):
                sk='melvorD:'+t[:-6]
                cons.add(sk)
        out.append({'id':fid(rcp['id'],rcp['_ns']),'item':rcp['productID'],'tier':rcp['tier'],'level':rcp['level'],
                    'skills':set(rcp['skillIDs']),'consume_skills':cons,'mods':parse_mods(it.get('modifiers',{}))})
    return out
FAMILIARS=_familiars()
FAM_BY_ID={f['id']:f for f in FAMILIARS}
SYNERGIES=[{'a':s['summonIDs'][0],'b':s['summonIDs'][1],'mods':parse_mods(s.get('modifiers',{})),
            'consume_skills':{'melvorD:'+c['type'][:-6] for c in s.get('consumesOn',[]) if c['type'].endswith('Action')}}
           for s in SK['melvorD:Summoning']['synergies']]
