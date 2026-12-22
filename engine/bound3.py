"""Lower bound v3: every non-combat mechanic of the base game in one LP + B&B.
Columns (time-consuming): action x potion tier x tablets/synergy x gear (none | all allowed
relevant items), mastery bands for mastery goals, farming cycles (plot-time, parallel),
alt-magic spell variants incl. alchemy per item.
Zero-time columns: sell, shop items, open chests/nests/sacks, item upgrades.
Thresholds (B&B): xp, mastery, marks, pets, owned items. Global boosts (shop, astrology
ranks, agility obstacles/pillars, pets): owned (cost+reqs enforced) / banned (no effect)."""
import numpy as np, scipy.sparse as sp, time, copy, heapq
from scipy.optimize import linprog
from boosts import *
from sources import patch_actions, altmagic_columns, CONV, RANDOM_GEMS
import combat as CB
CONV.extend(CB.BURY); CONV.extend(CB.EAT)
from goals import *
from goals import _purchase
patch_actions(ACTIONS2)
AM=altmagic_columns(ACTIONS2)
import fights
CAT=[a for a in ACTIONS2 if a.kind!='altmagic']+AM+fights.FIGHTS
ACT1={}
for a in CAT: ACT1.setdefault(a.id,a)
# relevant global boosts per action (precomputed)
GREL={}
for a in CAT:
    GREL[a]=[g for g,b in GLOBAL.items() if rel(b['mods'],a)]
GEAR_REL={a:[g for g in GEAR if rel(g['mods'],a) and not any(k[0]=='unsupported' for k,_ in g['reqs'])] for a in CAT}
# farming
FARM_CAT={c['id']:c for c in SK['melvorD:Farming']['categories']}
PLOTS={}
for p in SK['melvorD:Farming']['plots']: PLOTS.setdefault('melvorD:'+p['categoryID'].split(':')[1] if ':' in p['categoryID'] else 'melvorD:'+p['categoryID'],[]).append(p)
COMPOSTS=[(None,0,0),('melvorD:Compost',5,0),('melvorF:Weird_Gloop',1,20)]
LOWER_BETTER={'skillInterval','flatSkillInterval','miningNodeRespawnInterval','passiveCookingInterval','firemakingBonfireInterval',
 'thievingStunInterval','flatSummoningShardCost','flatTier1SummoningShardCost','flatTier2SummoningShardCost','flatTier3SummoningShardCost',
 'smithingCoalCost','flatSmithingCoalCost','agilityObstacleCost','agilityObstacleItemCost','flatFarmingSeedCost','halveWoodcuttingDoubleChance'}
def good(m): k,sc,v=m; return (v<0) if k in LOWER_BETTER else (v>0)
def gmods_for(a,own,banned):
    out=[]
    for g in GREL[a]:
        if g in banned: continue
        ms=GLOBAL[g]['mods']
        if g in own:
            # negative obstacle modifiers can be halved (obstacle mastery 99) -> optimistic: halve
            out+= [m if (GLOBAL[g]['kind']!='agility' or good(m)) else (m[0],m[1],m[2]*0.5) for m in ms]
        else: out+=[m for m in ms if good(m)]
    return out
def cur(st,key):
    k,i=key
    if k=='xp': return st.xp.get(i,0)
    if k=='mxp': return st.mxp.get(i,0)
    if k=='marks': return getattr(st,'marks',{}).get(i,0)
    if k=='item': return 1 if st.items.get(i,0)>=1 or i in getattr(st,'owned_items',set()) else 0
    if k=='pet': return 1 if i in getattr(st,'pets',set()) else 0
    if k=='own': return 1 if i in getattr(st,'gown',set()) else 0
    if k=='pool': return st.pool.get(i,0)
    return 0
INF=float('inf')
class Col:
    __slots__=('a','name','band','r','reqs','kind','extra')
    def __init__(s,a,name,band,r,reqs,kind='act',extra=None): s.a=a;s.name=name;s.band=band;s.r=r;s.reqs=reqs;s.kind=kind;s.extra=extra
def base_reqs(a):
    r=[]
    if a.kind=='agility':
        r.append((('own','agi:'+a.id),1))
        r+=GLOBAL.get('agi:'+a.id,{}).get('reqs',[])
    if a.level>1: r.append((('xp',a.skill),X(a.level)))
    if 'req_area' in a.extra: r+=a.extra['req_area']
    if 'req_mxp' in a.extra: r.append((('mxp',a.id),a.extra['req_mxp']))
    if 'req_marks' in a.extra: r.append((('marks',a.extra['req_marks'][0]),1))
    return r
NONCOMBAT=set(SKILLS)|{'melvorD:Farming'}|set(CB.CS)   # combat model v0 present
def allowed(reqs,caps,st):
    if any(key[0]=='own' and key[1] in getattr(st,'gban',()) for key,amt in reqs): return False
    if any(key[0]=='xp' and key[1] not in NONCOMBAT and amt>st.xp.get(key[1],0) for key,amt in reqs): return False   # combat model missing
    if any(key[0]=='unsupported' for key,amt in reqs): return False
    return all(not(amt>caps.get(key,(0,INF))[1] and amt>cur(st,key)) for key,amt in reqs)
BARS=[fid(r['productID'],r['_ns']) if ':' not in r['productID'] else r['productID'] for r in SK['melvorD:Smithing']['recipes'] if r['categoryID']=='melvorD:Bars']
ORE2BAR={}
for _r in SK['melvorD:Smithing']['recipes']:
    if _r['categoryID']=='melvorD:Bars':
        for _c in _r['itemCosts']:
            if _c['id']!='melvorD:Coal_Ore' and '_Ore' in _c['id'] and _c['id'] not in ORE2BAR: ORE2BAR[_c['id']]=_r['productID']
RAW2COOKED={}
for _r in SK['melvorD:Cooking']['recipes']:
    if len(_r.get('itemCosts',[]))==1: RAW2COOKED.setdefault(_r['itemCosts'][0]['id'],_r['productID'])
MULTI_TREE='shop:melvorD:Multi_Tree'
def combine_pair(a,rA,b,rB):
    """two trees cut at once (treeCutLimit): interval = slower tree; per-action gains of both"""
    if rA['aps']<rB['aps']: a,rA,b,rB=b,rB,a,rA      # a = faster tree, b = slower (sets the interval)
    f=rB['aps']/rA['aps']
    r=dict(rB); r['items']=dict(rB['items']); r['xp2']=dict(rB['xp2'])
    r['xp']=rB['xp']+rA['xp']*f; r['gp']=rB.get('gp',0)+rA.get('gp',0)*f
    for i,q in rA['items'].items():
        if q>0: r['items'][i]=r['items'].get(i,0)+q*f
    for k,q in rA['xp2'].items(): r['xp2'][k]=r['xp2'].get(k,0)+q*f
    r['mxp2']={a.id:rA.get('mxp',0),b.id:rB.get('mxp',0)}; r['mxp']=0; r['pool']=rB.get('pool',0)+rA.get('pool',0)
    r['pet']=rB.get('pet',0)+rA.get('pet',0)*f
    return b,r

CCACHE={}
def lvcap(caps,sk): return level(min(X(99),caps.get(('xp',sk),(0,INF))[1]))
CTIERS=[15,30,45,60,75,90]
CMAIN={'melee':'melvorD:Strength','ranged':'melvorD:Ranged','magic':'melvorD:Magic'}
def combat_columns(caps,st):
    """Combat at level tiers (valid relaxation): a column of tier T computes the fight with the
    style's damage skill (Strength / Ranged / Magic) at level T and every other combat skill at its
    cap (optimistic). A real fighter whose damage skill is in (T_prev, T] is dominated by it and
    satisfies its requirement 'damage skill >= T_prev+1', so no real plan is cut off; but the LP
    can no longer fight with level-99 damage without first earning that XP."""
    out=[]
    Lc={sk:lvcap(caps,sk) for sk in CB.CS}
    prev=None
    for T in CTIERS+[None]:
        L2=dict(Lc)
        if T is not None:
            if all(T>=Lc[sk] for sk in CMAIN.values()): T=None
            else:
                for sk in CMAIN.values(): L2[sk]=min(T,Lc[sk])
        out+=combat_set(L2,caps,st,None,minlvl=prev)
        if T is None: break
        prev=T+1
    # level split (B&B): before a combat skill reaches its lower cap l, every fight runs at level(l)-1
    for sk in CB.CS:
        l=caps.get(('xp',sk),(0,INF))[0]
        if l>cur(st,('xp',sk)) and level(l)-1<Lc[sk]:
            L2=dict(Lc); L2[sk]=level(l)-1
            out+=combat_set(L2,caps,st,('pre',sk,l))
    return out
def combat_set(Lc,caps,st,tag,minlvl=None):
    out=[]
    key=tuple(sorted(Lc.items()))
    if key not in CCACHE:
        res=[]
        for sid in CB.STYLE_IDS:
            at=CB.STYLES[sid]['attackType']
            stats=CB.opt_stats(Lc,sid,at); spell=CB.best_spell(Lc['melvorD:Magic']) if at=='magic' else None
            if at=='magic' and not spell: continue
            pr=CB.prayer_ratio(Lc['melvorD:Prayer'])
            for mid,m in CB.MON.items():
                areas=CB.MAREA.get(mid,[])
                if not areas: continue
                f=CB.fight(m,Lc,stats,sid,spell,CB.OPT_DMG)
                if not f: continue
                for kind,arq in areas:
                    for pv in ([None,pr] if pr[1]>0 else [None]):
                        r=CB.to_rates(m,f,kind=='slayer',pv)
                        if m['slayer']: r['xp2']['melvorD:Slayer']=r['xp2'].get('melvorD:Slayer',0)+m['hp']/CB.NUM*f['kps']   # optimistic: always on task
                        res.append((mid,sid,kind,arq,pv is not None,r))
            # dungeons: all monsters in order, reward per completion
            for d in CB.DUNGEONS:
                T=0; xp2={}; ok=True; items={}
                for mid in d['monsters']:
                    m=CB.MON.get(mid)
                    if not m: ok=False; break
                    f=CB.fight(m,Lc,stats,sid,spell,CB.OPT_DMG)
                    if not f: ok=False; break
                    T+=1/f['kps']
                    for k,v in f['xp'].items(): xp2[k]=xp2.get(k,0)+v/f['kps']
                    if d['bones'] and m['bones']: items[m['bones'][0]]=items.get(m['bones'][0],0)+m['bones'][1]
                if not ok or T<=0: continue
                for i in d['rewards']: items[i]=items.get(i,0)+1
                r={'aps':1/T,'xp':0,'xp2':{k:v/T for k,v in xp2.items()},'items':{i:q/T for i,q in items.items()},'gp':0,'marks':{},'mxp':0,'pool':0,'pet':0}
                res.append((d['id'],sid,'dungeon',d['reqs'],False,r))
        CCACHE[key]=res
    for mid,sid,kind,arq,pr,r in CCACHE[key]:
        if minlvl:
            arq=list(arq)+[(('xp',CMAIN[CB.STYLES[sid]['attackType']]),X(minlvl))]
        if not allowed(arq,caps,st): continue
        sk=CB.STYLES[sid]['experienceGain'][0]['skillID']
        fake=COMBAT_ACT.setdefault((mid,sid),Action(id='combat:'+mid+':'+sid,skill=sk,name=mid.split(':')[1]+'/'+sid,level=1,base_ms=1000,mint='actual',xp=0,kind='combat',extra={}))
        GREL.setdefault(fake,[])
        out.append(Col(fake,kind+('+prayer' if pr else '')+(f' pre-{tag[1].split(":")[1]}' if tag else ''),None,r,list(arq),extra=tag))
    return out
COMBAT_ACT={}
def _openable():
    """chests, sacks and presents whose contents sell for at least as much as they do: opening takes no time, so they are
    opened as soon as they are found. {item: contents}. The others (bird nests) stay stock that is sold."""
    o={}
    for c in CONV:
        i,=c['in'] if len(c['in'])==1 else (None,)
        if i and c['id'].startswith('open:') and c['out'] and not c['gp'] and i not in c['out'] and sum(q*sells(x) for x,q in c['out'].items())>=sells(i): o[i]=c['out']
    for _ in range(3): o={i:_flat(z,o) for i,z in o.items()}         # chests in chests
    return o
def _flat(z,o):
    d={}
    for i,q in z.items():
        for x,y in (o[i].items() if i in o else ((i,1),)): d[x]=d.get(x,0)+q*y
    return d
OPEN=_openable()
def finish_rates(a,r,ext,p):
    """side products, junk/special fish, gems, potion-charge use, npc uniques, pet chance"""
    r=dict(r); r['items']=dict(r['items']); r['xp2']=dict(r['xp2'])
    Sx=r.get('S',{}); g=lambda k: Sx.get(k,0); su=r.get('succ',1.0)
    def addi(i,q): r['items'][i]=r['items'].get(i,0)+q
    for i,q in a.extra.get('side',{}).items():
        if i=='melvorD:Bird_Nest' and g('woodcuttingJewelryChance'): q*=1-min(100,g('woodcuttingJewelryChance'))/100   # (jewelry not credited)
        addi(i,r['aps']*su*q)
    if a.kind=='thieving':
        imult=1.0; gmult=1.0
        if g('summoningSynergy_Leprechaun_Devil')>0: imult=0.5+0.35*4; gmult=0.5*2+0.35
        if g('summoningSynergy_Ent_Leprechaun')>0 and a.id=='melvorF:LUMBERJACK':
            addi('melvorD:Bird_Nest',r['aps']*su*g('summoningSynergy_Ent_Leprechaun')); gmult=0
        r['gp']*=gmult
        bonus=2 if (g('summoningSynergy_Octopus_Leprechaun')>0 and a.id=='melvorF:FISHERMAN') else 0
        loot=a.extra.get('loot',{}); pdrop=sum(loot.values()) and 0.75
        if g('thievingAutoSellPrice')>0:
            r['gp']+=r['aps']*su*sum(q*sells(i) for i,q in loot.items())*g('thievingAutoSellPrice')*(1+0)  # sold on the spot
        else:
            tot=sum(loot.values()) or 1
            for i,q in loot.items():
                addi(i,r['aps']*su*imult*(q+bonus*q/tot*0.75+g('flatAdditionalThievingCommonDropQuantity')*q/tot*0.75))
        if a.id=='melvorF:MINER' and g('thievingMinerRandomBarChance')>0:
            for b in BARS: addi(b,r['aps']*su*pdrop*g('thievingMinerRandomBarChance')/100/len(BARS))
        if a.id=='melvorF:BOB_THE_FARMER' and g('thievingFarmerHerbSackChance')>0:
            addi('melvorF:Herb_Sack',r['aps']*su*pdrop*g('thievingFarmerHerbSackChance')/100)
        um=(1+g('thievingAreaUniqueChancePercent')/100)
        for i,q in a.extra.get('auniq',{}).items(): addi(i,r['aps']*su*(q+g('thievingAreaUniqueChance')/100)*um)
    if a.kind=='cooking':
        fc_=sum(v for k,sc,v in ext if k=='flatCoalGainedOnCookingFailure')
        if fc_>0: addi('melvorD:Coal_Ore',r['aps']*(1-su)*fc_)
    if g('additionalRandomGemChance')>0:
        for i,q in RANDOM_GEMS.items(): addi(i,r['aps']*min(100,g('additionalRandomGemChance'))/100*q)
    if a.kind=='mining' and g('miningBarChance')>0:
        for o in a.outputs:
            if o in ORE2BAR: addi(ORE2BAR[o],r['aps']*min(100,g('miningBarChance'))/100)
    if a.kind=='herblore' and g('randomHerblorePotionChance')>0:
        for o,q in list(a.outputs.items()): addi(o,r['aps']*q*min(100,g('randomHerblorePotionChance'))/100)   # (credited to same tier)
    if 'fish_js' in r:
        jc,sc=r['fish_js']
        for i,q in a.extra['junk'].items(): r['items'][i]=r['items'].get(i,0)+r['aps']*jc*q
        sm=1+min(100,g('fishingAdditionalSpecialItemChance'))/100
        for i,q in a.extra['special'].items():
            r['items'][i]=r['items'].get(i,0)+r['aps']*sc*q*sm
            if ITEMS.get(i,{}).get('type')=='Gem' and g('summoningSynergy_4_5')>0:
                for gi,gq in RANDOM_GEMS.items(): addi(gi,r['aps']*sc*q*min(100,g('summoningSynergy_4_5'))/100*gq)
        if g('fishingCookedChance')>0:
            for o in a.outputs:
                if o in RAW2COOKED: addi(RAW2COOKED[o],r['aps']*(1-jc-sc)*min(100,g('fishingCookedChance'))/100)
    if 'gems' in a.extra:
        gm2=1+min(100,g('summoningSynergy_4_5'))/100
        for i,q in a.extra['gems'].items(): r['items'][i]=r['items'].get(i,0)+r['aps']*q*r.get('gemmult',1)*gm2
    if p:
        ch=(p['charges']+modsum(ext,a,'flatPotionCharges'))*(1+modsum(ext,a,'potionCharges')/100)
        ch=max(1,math.floor(ch))/(1-min(80,modsum(ext,a,'potionChargePreservationChance'))/100)
        r['items'][p['item']]=r['items'].get(p['item'],0)-r['aps']/ch
    if a.kind=='thieving' and 'npc_unique' in a.extra:
        i,q=a.extra['npc_unique']; r['items'][i]=r['items'].get(i,0)+r['aps']*q*(100+99)/100/a.extra['perception']/100
    for k,sc,v in ext:
        if k[0]=='@': addi(k[5:],-r['aps'])           # a charge of the worn gloves
    for i in [i for i,q in r['items'].items() if q>0 and i in OPEN]:       # chests are opened at once
        q=r['items'].pop(i)
        for o,x in OPEN[i].items(): r['items'][o]=r['items'].get(o,0)+q*x
    r['pet']=pet_rate(a,r)
    return r
RCACHE={}
def build(req,st,node):
    caps,own,ban=node
    banned=set(ban)
    # chains: banning a shop upgrade bans its successors; banning astro rank r bans r+1..
    for g in list(banned):
        if g.startswith('shop:'): banned|={'shop:'+p for p in succ_closure({g[5:]})}
    for g,b in GLOBAL.items():
        p=b.get('prev')
        while p:
            if p in banned: banned.add(g); break
            p=GLOBAL[p].get('prev')
    stx=st.copy(); stx.noshop=True; stx.marks=getattr(st,'marks',{})
    stx.pcap={k[1]:100*min(1,h/poolcap(k[1])) for k,(l,h) in caps.items() if k[0]=='pool' and poolcap(k[1])>0}
    banded={aid:level(x) for aid,x in req.mxp.items()}
    cols=[]
    for a in CAT:
        gmods=gmods_for(a,getattr(st,'gown',set()),banned)
        gear=[g for g in GEAR_REL[a] if allowed(g['reqs'],caps,st)]
        base=[g for g in gear if all(k[0]=='item' for k,_ in g['reqs'])]
        lvl=[g for g in gear if g not in base]
        other=[g for g in lvl if all(k[0]=='item' or (k[0]=='xp' and k[1]!=a.skill) for k,_ in g['reqs'])]
        gearopts=[[]]+([base] if base else [])+([base+other] if other else [])+([gear] if len(lvl)>len(other) else [])
        for cb in combos(a):
            name,mods,fl,p,creqs=cb
            for go in gearopts:
                rq=base_reqs(a)+list(creqs)+[x for g in go for x in g['reqs']]
                if not allowed(rq,caps,st): continue
                ext=gmods+mods+slot_merge(go)
                bands=[None]
                if a.id in banded and a.mastery:
                    Lt=banded[a.id]; L0=st.mlvl(a); bands=list(range(L0,Lt))+[None]
                for k in bands:
                    mk=None if k is None else k
                    if a.id in banded and k is None: mk=max(banded[a.id],st.mlvl(a))
                    rr=rq
                    if mk is not None and 'req_mxp' in a.extra:
                        if a.extra['req_mxp']>X(mk): continue
                        rr=[x for x in rq if x[0]!=('mxp',a.id)]
                    if mk is None and a.mastery and ('mxp',a.id) in caps and caps[('mxp',a.id)][1]<X(99):
                        mk=level(caps[('mxp',a.id)][1])      # B&B: mastery of this action stays below the cap
                        if 'req_mxp' in a.extra and a.extra['req_mxp']>X(mk): continue
                    ck=(id(a),stx.pcap.get(a.skill,100),name,tuple(g['item'] for g in go),mk,tuple(g for g in GREL[a] if g in banned),tuple(g for g in GREL[a] if g in getattr(st,'gown',())),tuple(sorted(st.owned)))
                    if ck in RCACHE: r=RCACHE[ck]          # cached rates (bonfire variant below is still added)
                    else:
                        r=rates(a,stx,True,mk,extra=ext,tablets=fl)
                        r=finish_rates(a,r,ext,p)
                        RCACHE[ck]=r
                    cols.append(Col(a,name+('+gear' if go else ''),k,r,rr))
                    if 'bonfire' in a.extra:
                        bi,bxp,bc=a.extra['bonfire']
                        b=dict(r); b['items']=dict(r['items']); b['xp']=r['xp']*(1+bxp/100)
                        if not modsum(ext,a,'freeBonfires'):
                            lid=list(a.inputs)[0]
                            iv=max(250,r50(bi*(1+modsum(ext,a,'firemakingBonfireInterval')/100)))
                            b['items'][lid]=b['items'].get(lid,0)-bc/(iv/1000)
                        cols.append(Col(a,name+('+gear' if go else '')+'+bonfire',k,b,rr))
    # combat v0: (monster x style [x prayer]) at optimistic levels = node caps
    cols+=combat_columns(caps,st)
    # multi-tree woodcutting: pairs of trees with the same combo / gear option
    if not any(MULTI_TREE==g for g in banned):
        wc={}
        for c in cols:
            if c.a.skill=='melvorD:Woodcutting' and c.kind=='act' and c.band is None:
                key=(c.name,); wc.setdefault(key,{}).setdefault(c.a.id,[]).append(c)
        for key,byt in wc.items():
            ids=sorted(byt)
            for x in range(len(ids)):
                for y in range(x+1,len(ids)):
                    for ca,cb in zip(byt[ids[x]],byt[ids[y]]):
                        b,r=combine_pair(ca.a,ca.r,cb.a,cb.r)
                        rq=list({k:v for k,v in ca.reqs+cb.reqs}.items())
                        rq=[(k,max(v for k2,v in ca.reqs+cb.reqs if k2==k)) for k,_ in rq]+[(('own',MULTI_TREE),1)]
                        if allowed(rq,caps,st): cols.append(Col(b,ca.name+'+multi:'+(ca.a.name if b is cb.a else cb.a.name),None,r,rq))
    # passive cooking: other cooking categories cook at 5x interval in parallel, no XP
    for a in CAT:
        if a.kind!='cooking': continue
        rq=base_reqs(a)
        if not allowed(rq,caps,st): continue
        mods,_=active_mods(stx,a,True)
        gm=gmods_for(a,getattr(st,'gown',set()),banned)
        S=lambda k: modsum(mods+gm,a,k)
        I=r50(a.base_ms*(1+S('skillInterval')/100)+S('flatSkillInterval'))
        Ip=max(250,r50(I*5*(1+S('passiveCookingInterval')/100)))
        r={'items':{i:q for i,q in a.outputs.items()},'gp':0,'xp':0,'xp2':{},'marks':{},'mxp':0,'pool':0,'aps':0,'pet':0}
        for i,q in a.inputs.items(): r['items'][i]=r['items'].get(i,0)-q
        r['passive']=(a.extra['cat'],Ip/1000)
        cols.append(Col(a,'passive',None,r,rq,kind='passive'))
    # farming cycles: per recipe x compost
    for rc in SK['melvorD:Farming']['recipes'] if FARMING else []:
        rid=fid(rc['id'],rc['_ns']); catid=rc['categoryID']; cat=FARM_CAT[catid.split(':')[1]]
        fake=Action(id=rid,skill='melvorD:Farming',name=rc['id'],level=rc['level'],base_ms=rc['baseInterval'],mint='actual',xp=rc['baseExperience'],kind='farming',extra={'cat':catid})
        rq=[(('xp','melvorD:Farming'),X(rc['level']))] if rc['level']>1 else []
        if not allowed(rq,caps,st): continue
        mods,_=active_mods(stx,fake,True)
        gm=[m for g,b in GLOBAL.items() if g not in banned and rel(b['mods'],fake) for m in b['mods'] if good(m) or g in getattr(st,'gown',())]
        fg=[g for g in GEAR if rel(g['mods'],fake) and allowed(g['reqs'],caps,st) and not any(k[0]=='unsupported' for k,_ in g['reqs'])]
        fbase=[g for g in fg if all(k[0]=='item' for k,_ in g['reqs'])]
        gopts=[[]]+([fbase] if fbase else [])+([fg] if len(fg)>len(fbase) else [])
        for go in gopts:
          grq=rq+[x for g in go for x in g['reqs']]
          if not allowed(grq,caps,st): continue
          allm=mods+gm+slot_merge(go)
          S=lambda k: modsum(allm,fake,k)
          G_=rc['baseInterval']*(1+S('skillInterval')/100)/1000
          for comp,cq,hb in COMPOSTS:
            ch=1.0 if comp else 0.5
            qty=(5+S('flatBasePrimaryProductQuantity'))*(1+(S('basePrimaryProductQuantity')+hb)/100)*(1+min(100,S('skillItemDoublingChance'))/100)*cat['harvestMultiplier']
            sq=max(1,math.floor(rc['seedCost']['quantity']*(1+S('farmingSeedCost')/100))+S('flatFarmingSeedCost'))
            r={'items':{rc['productId']:ch*qty, rc['seedCost']['id']:-sq},'gp':0,'xp2':{},'marks':{},'mxp':0,'pool':0,'aps':0,'pet':0}
            if comp: r['items'][comp]=r['items'].get(comp,0)-cq*(1-min(100,S('compostPreservationChance'))/100)
            if cat.get('returnSeeds'): r['items'][rc['seedCost']['id']]+=ch*S('farmingSeedReturn')/2
            xp=rc['baseExperience']*(1 if cat.get('giveXPOnPlant') else 0)+ch*rc['baseExperience']*(qty if cat.get('scaleXPWithQuantity') else 1)
            r['xp']=xp*(1+(S('skillXP')+S('nonCombatSkillXP'))/100)
            N=NM.get('melvorD:Farming',len(SK['melvorD:Farming']['recipes']))
            r['mxp']=ch*(N+99*N/10)*G_/2*(1+S('masteryXP')/100)*qty/cat['masteryXPDivider']/max(G_,1e-9)*G_  # per cycle, optimistic
            r['plot']=(catid,G_)
            cols.append(Col(fake,'farm'+('+'+comp.split(':')[1] if comp else '')+('+gear' if go else ''),None,r,grq,kind='farm'))
    return cols
def plots_of(catid): return len([p for k,v in PLOTS.items() for p in v if p['categoryID']==catid or 'melvorD:'+p['categoryID']==catid])
SLOT_LOWER=('Interval','Cost','cost')
_SM={}
def slot_merge(go):
    k=tuple(id(g) for g in go)
    if k not in _SM: _SM[k]=_slot_merge(go)
    return _SM[k]
def _slot_merge(go):
    """one item per equipment slot: optimistic merge = per slot and modifier the best value of any item
    in that slot (never the sum of two items that cannot be worn together)"""
    best={}
    for g in go:
        for k,sc,v in g['mods']:
            key=(g['slot'],k,tuple(sorted(sc.items())))
            lb=any(t in k for t in SLOT_LOWER)
            if key not in best or (v<best[key] if lb else v>best[key]): best[key]=v
    return [(k,dict(sc),v) for (sl,k,sc),v in best.items()]
FUND_CACHE={}
def solve(req,st=None,node=None,UB=None):
    for _c,_n in ((RCACHE,60000),(CCACHE,40),(_SM,20000),(FUND_CACHE,500)):   # bounded memory in long searches
        if len(_c)>_n: _c.clear()
    st=st or State(); node=node or ({},frozenset(),frozenset()); caps,own,ban=node; t0=time.time()
    req=copy.deepcopy(req); lo={}
    # owned global boosts: costs + requirements
    ownall=set(own)
    for g in list(own):
        p=GLOBAL[g].get('prev')
        while p: ownall.add(p); p=GLOBAL[p].get('prev')
    seen=set(st.owned)
    for g in ownall:
        b=GLOBAL[g]
        if b['kind']=='shop':
            if b['pid'] not in st.owned: _purchase(req,b['pid'],seen)
        else:
            # agility first build: best possible reductions without the obstacle's own mastery
            # (pool 50%: -10% all, pool 95%: -15% items, Agility skillcape -20%)
            fi,fg=(0.55,0.7) if b['kind']=='agility' else (1,1)
            for i,q in b.get('cost',{}).items(): req.add_item(i,q*fi)
            req.gp+=b.get('gp',0)*fg
            for key,amt in b.get('reqs',[]): lo[key]=max(lo.get(key,0),amt)
    st=st.copy(); st.gown=set(ownall); st.gban=set(ban)
    cols=build(req,st,node)
    ctau=None
    if UB:
        tau=compute_tau(cols,st)
        def tauof(c): return max([0.0 if amt<=cur(st,k) else tau.get((k,amt),0.0) for k,amt in c.reqs]+[0.0])
        ctau=[tauof(c) for c in cols]
        keep=[j for j,c in enumerate(cols) if ctau[j]<UB*3600]
        cols=[cols[j] for j in keep]; ctau=[ctau[j] for j in keep]
    nt=len(cols); var=[('t',c) for c in cols]; R=[]; rhs=[]
    def V(k): var.append(k); return len(var)-1
    LBL=[]
    def row(d,b,l=None): R.append(d); rhs.append(b); LBL.append(l)
    shopv={si['id']:V(('shop',si)) for si in SHOPITEM if allowed(si['req'],caps,st)}
    convv={c['id']:V(('conv',c)) for c in CONV}
    items=set(req.items)|set(INFLOW)
    for c in cols: items|=set(c.r['items'])
    for c in CONV: items|=set(c['in'])|set(c['out'])
    for si in SHOPITEM: items|=set(si['items'])
    items.discard('ANY_ITEM')
    svar={i:V(('sell',i)) for i in items if sells(i)>0}
    # alchemy / essence on any item: one column per (spell column, item)
    anyv=[]
    for j,c in enumerate(cols):
        if 'ANY_ITEM' in c.r['items']:
            for i in svar: anyv.append((V(('any',j,i)),j,i))
    banded={aid:level(x) for aid,x in req.mxp.items()}
    pvar={(aid,k):V(('p',aid,k)) for aid,Lt in banded.items() for k in range(st.mlvl(ACT1[aid]),Lt)}
    for s,x in req.xp.items(): lo[('xp',s)]=max(lo.get(('xp',s),0),x)
    for key,(l,h) in caps.items():
        if key[0]!='conv': lo[key]=max(lo.get(key,0),l)
    from bound import forced_levels
    for s,L in forced_levels(req).items(): lo[('xp',s)]=max(lo.get(('xp',s),0),X(L))
    qvar={}
    def prodcoef(c,key):
        k,i=key; r=c.r
        if k=='xp': return (r['xp'] if c.a.skill==i else 0)+r['xp2'].get(i,0)
        if k=='mxp': return (r['mxp'] if c.a.id==i else 0)+r.get('mxp2',{}).get(i,0)
        if k=='marks': return r['marks'].get(i,0)
        if k=='pet': return r['pet'] if ('pet:'+i in GLOBAL and GLOBAL['pet:'+i]['skill']==c.a.skill) else 0
        if k=='item': return max(0,r['items'].get(i,0))
        if k=='pool': return r.get('pool',0) if c.a.skill==i else 0
        return 0
    for key,L in lo.items():
        c0=cur(st,key)
        if L<=c0: continue
        if key[0]=='unsupported': return {'status':2,'LB_h':None}
        ths=sorted({amt for c in cols for k2,amt in c.reqs if k2==key and c0<amt<=L}|{L})
        prods=[]
        for j,c in enumerate(cols):
            v=prodcoef(c,key)
            if v: prods.append((j,v,max([amt for k2,amt in c.reqs if k2==key]+[-1])))
        for th in ths:
            d={j:v for j,v,ra in prods if ra<th}
            if key[0]=='item':
                for sid,v in shopv.items():
                    si=next(x for x in SHOPITEM if x['id']==sid)
                    if key[1] in si['items']: d[v]=si['items'][key[1]]
                for cid,v in convv.items():
                    cc=next(x for x in CONV if x['id']==cid)
                    if key[1] in cc['out']: d[v]=cc['out'][key[1]]
            if key[0]=='mxp' and key[1] not in banded and key[1] in ACT1:
                q=V(('q',key,th)); qvar[(key,th)]=q; d[q]=1
            row(d,th-c0,('thr',key,th))
    # item balances
    convd={c['id']:c for c in CONV}; shopd={s['id']:s for s in SHOPITEM}
    colitems={}
    for j,c in enumerate(cols):
        for i_,v in c.r['items'].items():
            if v: colitems.setdefault(i_,{})[j]=v
    for i in items:
        d=dict(colitems.get(i,{}))
        for sid,v in shopv.items():
            if i in shopd[sid]['items']: d[v]=shopd[sid]['items'][i]
        for cid,v in convv.items():
            cc=convd[cid]; x=cc['out'].get(i,0)-cc['in'].get(i,0)
            if x: d[v]=x
        for v,j,ii in anyv:
            if ii==i: d[v]=-1.0   # each cast consumes 1 item (v = number of casts)
        if i in svar: d[svar[i]]=-1
        if INFLOW.get(i):                     # background inflow for every second played
            for j,c in enumerate(cols):
                if c.kind=='act': d[j]=d.get(j,0)+INFLOW[i]
        if d: row(d,req.items.get(i,0)-st.items.get(i,0),('item',i))
    # GP
    d={j:c.r['gp'] for j,c in enumerate(cols) if c.r.get('gp')}
    if INFLOW_GP:
        for j,c in enumerate(cols):
            if c.kind=='act': d[j]=d.get(j,0)+INFLOW_GP
    for i,v in svar.items(): d[v]=sells(i)
    for sid,v in shopv.items(): d[v]=-shopd[sid]['gp']
    for cid,v in convv.items():
        if convd[cid]['gp']: d[v]=convd[cid]['gp']
    for v,j,ii in anyv:
        a=cols[j].a
        if a.extra.get('spellvar')=='alch': d[v]=a.gp*sells(ii)*cols[j].r['aps'] if False else a.gp*sells(ii)
    row(d,req.gp-st.gp,('gp',))
    # 'any item' casts are tied to the time of their spell column
    for j,c in enumerate(cols):
        if 'ANY_ITEM' in c.r['items']:
            dd={v:1 for v,jj,ii in anyv if jj==j}; dd[j]=c.r['items']['ANY_ITEM']   # casts = aps*t
            row(dd,0); R[-1]={k:(-v if k!=j else v) for k,v in dd.items()}; R[-1]={**{v:-1 for v,jj,ii in anyv if jj==j}, j:-c.r['items']['ANY_ITEM']}
    # mastery bands
    for aid,Lt in banded.items():
        for k in range(level(st.mxp.get(aid,0)),Lt):
            d={j:c.r['mxp'] for j,c in enumerate(cols) if c.a.id==aid and c.band==k and c.kind=='act'}
            for j,c in enumerate(cols):
                if c.r.get('mxp2',{}).get(aid): d[j]=d.get(j,0)+c.r['mxp2'][aid]   # (relaxation: counts in every band)
            d[pvar[(aid,k)]]=1
            row(d,X(k+1)-max(X(k),st.mxp.get(aid,0)),('band',aid,k))
    # pools
    for s in SKILLS:
        ps=[v for (aid,k),v in pvar.items() if ACT1[aid].skill==s]+[v for (key,th),v in qvar.items() if ACT1[key[1]].skill==s]
        tgt=req.pool.get(s,0)
        if not ps and not tgt: continue
        d={j:c.r['pool'] for j,c in enumerate(cols) if c.a.skill==s and c.r.get('pool')}
        for v in ps: d[v]=-1
        row(d,tgt-st.pool[s],('pool',s))
    # farming plot-time: sum(cycles*growth) <= plots * total active time
    for catid in {c.r['plot'][0] for c in cols if c.kind=='farm'}:
        n=plots_of(catid) or 1
        d={j:-c.r['plot'][1] for j,c in enumerate(cols) if c.kind=='farm' and c.r['plot'][0]==catid}
        for j,c in enumerate(cols):
            if c.kind=='act': d[j]=n
        row(d,0)
    if ctau is not None:      # late-start cuts
        U=UB*3600
        levels=sorted({t for t in ctau if t>0})
        if levels:
            grid=sorted(set(levels[int(i*(len(levels)-1)/15)] for i in range(16)))
            for th in grid:
                d={j:-(1+th/U) for j,c in enumerate(cols) if c.kind=='act' and ctau[j]>=th}
                for j,c in enumerate(cols):
                    if c.kind=='act': d[j]=d.get(j,0)+1
                row(d,0)
    # agility course runs slots 0..m in order each lap: runs(slot k) <= runs(slot k-1)
    def slot(c): return GLOBAL.get('agi:'+c.a.id,{}).get('group',(None,None))[1] if c.a.kind=='agility' else None
    sl={}
    for j,c in enumerate(cols):
        if c.kind=='act' and slot(c) is not None and slot(c)<100: sl.setdefault(slot(c),[]).append(j)
    for k in sorted(sl):
        if k==0: continue
        d={j:cols[j].r['aps'] for j in sl[k]}
        for j in sl.get(k-1,[]): d[j]=d.get(j,0)-cols[j].r['aps']
        R.append({j:-v for j,v in d.items()}); rhs.append(0); LBL.append(None)
    for tg in {c.extra for c in cols if c.kind=='act' and c.a.kind=='combat' and c.extra}:
        _,sk,l=tg
        d={j:c.r['xp2'].get(sk,0) for j,c in enumerate(cols) if c.extra==tg}
        row(d,l-cur(st,('xp',sk)),('cband',sk,l))
    for catid in {c.r['passive'][0] for c in cols if c.kind=='passive'}:
        d={j:-c.r['passive'][1] for j,c in enumerate(cols) if c.kind=='passive' and c.r['passive'][0]==catid}
        for j,c in enumerate(cols):
            if c.kind=='act' and c.a.kind=='cooking' and c.a.extra.get('cat')!=catid: d[j]=1
        row(d,0)
    n=len(var); ri=[];ci=[];vv=[]
    for ii,dd in enumerate(R):
        for j,v in dd.items():
            if v: ri.append(ii); ci.append(j); vv.append(-v)
    A=sp.csr_matrix((vv,(ri,ci)),shape=(len(R),n))
    cost=np.zeros(n)
    for j,c in enumerate(cols):
        if c.kind=='act': cost[j]=1.0
    bnds=[(0,None)]*n
    for cid,v in convv.items():               # B&B integrality of expensive conversions: 0 or >= 1
        b=caps.get(('conv',cid))
        if b: bnds[v]=(b[0],b[1] if b[1]<INF else None)
    res=linprog(cost,A_ub=A,b_ub=-np.array(rhs,float),bounds=bnds,method='highs')
    out={'status':res.status,'LB_h':res.fun/3600 if res.status==0 else None,'secs':time.time()-t0,'ncol':nt,'nrow':len(R),'msg':res.message}
    if res.status!=0: return out
    # funding cut (valid): a conversion forced to run >= 1 time needs its full GP + item inputs on hand
    # before its first run, i.e. earned without that conversion -> total time >= min time to fund it
    convd_=None
    for k,b in caps.items():
        if k[0]=='conv' and b[0]>=1:
            convd_=convd_ or {c['id']:c for c in CONV}; c=convd_[k[1]]
            if -c.get('gp',0)<100000: continue
            key=(k[1],id(st))
            if key not in FUND_CACHE:
                fr=Req(); fr.label='fund '+k[1]; fr.gp=-c['gp']
                for i,q in c['in'].items(): fr.add_item(i,q)
                fo=solve(fr,st,({('conv',k[1]):(0,0)},frozenset(),frozenset()))
                FUND_CACHE[key]=fo['LB_h'] if fo['status']==0 else INF
            if FUND_CACHE[key]>out['LB_h']: out['LB_h']=FUND_CACHE[key]; out['fundcut']=k[1]
    x=res.x; out['x']=x; out['var']=var; out['cols']=cols
    red=cost-A.T@res.ineqlin.marginals; rc=out['redc']={}      # smallest reduced cost per action (see search.kid_bound)
    for j,c in enumerate(cols):
        if c.kind=='act' and red[j]<rc.get(id(c.a),INF): rc[id(c.a)]=float(red[j])
    out['redc']={i:rc[id(a)] for i,a in enumerate(CAT) if id(a) in rc}
    mg=res.ineqlin.marginals; out['duals']={l:-mg[i] for i,l in enumerate(LBL) if l is not None and abs(mg[i])>1e-12}
    use={}
    for j,c in enumerate(cols):
        if x[j]>1 and c.kind!='farm': kk=f"{c.a} {c.name}"; use[kk]=use.get(kk,0)+x[j]/3600
        if c.kind=='farm' and x[j]>1e-3: kk=f"farm {c.a.name} {c.name}"; use[kk]=use.get(kk,0)+x[j]
    out['use']=dict(sorted(use.items(),key=lambda z:-z[1])[:12])
    viol={}; violw={}
    for j,c in enumerate(cols):
        if x[j]>1e-3:
            for key,amt in c.reqs:
                if amt>max(lo.get(key,0),cur(st,key)):
                    viol[key]=max(viol.get(key,0),amt); violw[key]=violw.get(key,0)+x[j]
    out['viol']=viol; out['violw']=violw
    fb={}
    for j,c in enumerate(cols):
        if x[j]>1 and c.kind=='act':
            for g in GREL[c.a]:
                if g not in own and g not in ban: fb[g]=fb.get(g,0)+x[j]
    out['freeboosts']=fb; out['lo']=lo
    # combat columns are evaluated at the node's level caps: report skills worth splitting
    cc={}
    for j,c in enumerate(cols):
        if x[j]>1 and c.a.kind=='combat':
            for sk in CB.CS:
                l,h=caps.get(('xp',sk),(0,INF))
                if level(min(X(99),h))>max(level(max(l,cur(st,('xp',sk)))),1)+1: cc[sk]=cc.get(sk,0)+x[j]
    out['combatcaps']=cc
    mc={}
    for j,c in enumerate(cols):
        if x[j]>60 and c.kind=='act' and c.a.mastery and c.a.id not in banded and c.a.kind not in ('combat',):
            l,h=caps.get(('mxp',c.a.id),(0,INF))
            if level(min(X(99),h))>level(max(l,st.mxp.get(c.a.id,0)))+1: mc[c.a.id]=mc.get(c.a.id,0)+x[j]
    out['mastcaps']=mc
    pc={}
    for j,c in enumerate(cols):
        if x[j]>60 and c.kind=='act' and c.a.mastery and NM.get(c.a.skill,0)>0:
            sk=c.a.skill; l,h=caps.get(('pool',sk),(0,INF)); P=100*min(1,h/poolcap(sk)); P0=100*max(l,st.pool.get(sk,0))/poolcap(sk)
            ths=[t for t in (95,50,25,10) if P0<t<=P]
            if ths: pc[sk]=pc.get(sk,0)+x[j]
    out['poolcaps']=pc
    fr={}
    for cid,v in convv.items():
        c=convd[cid]
        if 1e-6<x[v]<1-1e-6 and -c.get('gp',0)>=100000: fr[cid]=-c['gp']*x[v]
    out['fracconv']=fr
    return out
def bnb(req,st=None,UB=INF,maxnodes=300,tlimit=600,log=False,ubfn=None,ubevery=10):
    ub=UB if UB<INF else None
    st=st or State(); t0=time.time()
    root=solve(req,st,None,ub)
    if root['status']!=0: return None,0,None,root
    heap=[(root['LB_h'],0,({},frozenset(),frozenset()),root)]; cnt=1; nodes=0
    while heap and nodes<maxnodes and time.time()-t0<tlimit:
        lb,_,node,o=heap[0]; caps,own,ban=node
        fb=o.get('freeboosts',{})
        if lb>=UB or (not o['viol'] and not fb and not o.get('combatcaps') and not o.get('mastcaps') and not o.get('poolcaps') and not o.get('fracconv')): break
        if ubfn and nodes%ubevery==0:
            u=ubfn(node)
            if u is not None and u<UB:
                UB=u; ub=u
                if log: print(f"  new UB {UB:.3f}",flush=True)
                heap=[h for h in heap if h[0]<UB]; heapq.heapify(heap)
                if not heap: break
                continue
        heapq.heappop(heap); nodes+=1; kids=[]
        ownv=[k for k in o['viol'] if k[0]=='own']
        # pick the most time-weighted branching candidate across kinds
        W={'viol':max(o.get('violw',{}).values() or [0]),'combat':max(o.get('combatcaps',{}).values() or [0]),
           'mast':max(o.get('mastcaps',{}).values() or [0]),'pool':max(o.get('poolcaps',{}).values() or [0])}
        kind=max(W,key=lambda k:W[k]) if any(W.values()) else None
        if kind in ('combat','mast','pool') and not o['viol']:
            oo_=dict(o); 
            if kind!='combat': oo_['combatcaps']={}
            if kind!='mast': oo_['mastcaps']={}
            if kind!='pool': oo_['poolcaps']={}
            oo_['viol']={}; o=oo_
        if o.get('fracconv'):
            fr=o['fracconv']; cid=max(fr,key=lambda k:fr[k])
            kids=[]
            for b in ((0,0),(1,INF)):
                c=dict(caps); c[('conv',cid)]=b; kids.append((c,own,ban))
        elif ownv:
            g=ownv[0][1]; kids=[(caps,own|{g},ban),(caps,own,ban|{g})]
        elif o['viol']:
            order={'xp':3,'item':2,'mxp':1,'marks':1,'pet':0}
            key,th=max(o['viol'].items(),key=lambda z:(order.get(z[0][0],0),z[1]))
            l,h=caps.get(key,(0,INF))
            for c2 in ((l,th-1e-6),(th,h)):
                c=dict(caps); c[key]=c2; kids.append((c,own,ban))
        elif o.get('combatcaps'):
            cc=o['combatcaps']; sk=max(cc,key=lambda k:cc[k]); key=('xp',sk)
            l,h=caps.get(key,(0,INF)); lo_l=level(max(l,cur(st,key))); hi_l=level(min(X(99),h))
            mid=(lo_l+hi_l+1)//2
            kids=[]
            for c2 in ((l,X(mid)-1e-6),(X(mid),h)):
                c=dict(caps); c[key]=c2; kids.append((c,own,ban))
        elif o.get('poolcaps'):
            pc=o['poolcaps']; sk=max(pc,key=lambda k:pc[k]); key=('pool',sk); cap=poolcap(sk)
            l,h=caps.get(key,(0,INF)); P=100*min(1,h/cap); P0=100*max(l,st.pool.get(sk,0))/cap
            th=max(t for t in (95,50,25,10) if P0<t<=P)
            kids=[]
            for c2 in ((l,th/100*cap-1e-6),(th/100*cap,h)):
                c=dict(caps); c[key]=c2; kids.append((c,own,ban))
        elif o.get('mastcaps'):
            mc=o['mastcaps']; aid=max(mc,key=lambda k:mc[k]); key=('mxp',aid)
            l,h=caps.get(key,(0,INF)); lo_l=level(max(l,st.mxp.get(aid,0))); hi_l=level(min(X(99),h))
            mid=(lo_l+hi_l+1)//2
            kids=[]
            for c2 in ((l,X(mid)-1e-6),(X(mid),h)):
                c=dict(caps); c[key]=c2; kids.append((c,own,ban))
        else:
            b=max(fb,key=lambda p:fb[p]); kids=[(caps,own|{b},ban),(caps,own,ban|{b})]
        for k in kids:
            oo=solve(req,st,k,ub)
            if oo['status']==0 and oo['LB_h']<UB: heapq.heappush(heap,(oo['LB_h'],cnt,k,oo)); cnt+=1
        if log and nodes%10==0: print(f"  node {nodes} LB={heap[0][0]:.2f} open={len(heap)} t={time.time()-t0:.0f}s",flush=True)
    bnb.last_UB=UB
    if not heap: return UB,nodes,None,None
    return heap[0][0],nodes,heap[0][2],heap[0][3]
if __name__=='__main__':
    import sys
    r=g_level('melvorD:Woodcutting',99)
    o=solve(r); print(o['status'],o.get('msg'),'LB',o['LB_h'],o['ncol'],'cols',o['nrow'],'rows',round(o['secs'],1),'s'); print(o.get('use')); print(o.get('viol')); print(sorted(o.get('freeboosts',{}).items(),key=lambda z:-z[1])[:10])

# ------------------------------------------------------------------------------------------
# Acquisition-time bounds tau(key, amount): a valid lower bound on the time before which no
# plan can have reached the threshold.  Used for (1) UB pruning: thresholds with tau >= UB are
# banned; (2) the "late-start" cut: a column whose requirements need tau_c can only run in
# [tau_c, T]:  sum_{tau_c>=th} t_c * (1 + th/UB) <= sum_all t_c   (valid for every plan <= UB).
def compute_tau(cols,st,iters=4):
    import bisect
    tau={}
    act=[c for c in cols if c.kind=='act']
    creq=[{} for _ in act]
    for j,c in enumerate(act):
        for k,a in c.reqs: creq[j][k]=max(creq[j].get(k,0),a)
    keys={}
    for d in creq:
        for k,a in d.items(): keys.setdefault(k,set()).add(a)
    def T(key,amt): return 0.0 if amt<=cur(st,key) else tau.get((key,amt),0.0)
    # xp: per skill, columns sorted by their requirement on that skill
    xpidx={}
    for s in {k[1] for k in keys if k[0]=='xp'}:
        key=('xp',s); lst=[]
        for j,c in enumerate(act):
            v=(c.r['xp'] if c.a.skill==s else 0)+c.r['xp2'].get(s,0)
            if v>0: lst.append((creq[j].get(key,0),v))
        lst.sort(); lv=[x[0] for x in lst]; pm=[]; m=0
        for x in lst: m=max(m,x[1]); pm.append(m)
        xpidx[s]=(lv,pm)
    def maxrate_below(s,lvl):
        lv,pm=xpidx[s]; i=bisect.bisect_right(lv,lvl)-1
        return pm[i] if i>=0 else 0
    for key,amts in keys.items():
        if key[0]!='xp': continue
        c0=cur(st,key); ths=sorted(a for a in amts if a>c0)
        tt=0.0; prev=c0
        for th in ths:
            r=maxrate_below(key[1],prev)
            tt=tt+(th-prev)/r if r>0 else float('inf'); prev=th; tau[(key,th)]=tt
    others={k:a for k,a in keys.items() if k[0]!='xp'}
    # production lists per key are state-independent within this call: build once (speed)
    prodj={}
    for key in others:
        if key[0]=='own': continue
        lst=[]
        for j,c in enumerate(act):
            if key[0]=='item': v=max(0,c.r['items'].get(key[1],0))
            elif key[0]=='marks': v=c.r['marks'].get(key[1],0)
            elif key[0]=='mxp': v=((c.r['mxp']+c.r['pool']) if c.a.id==key[1] else 0)+c.r.get('mxp2',{}).get(key[1],0)
            elif key[0]=='pet': v=c.r['pet'] if GLOBAL.get('pet:'+key[1],{}).get('skill')==c.a.skill else 0
            else: v=0
            if v>0: lst.append((creq[j].get(key,0),v,j))
        prodj[key]=lst
    creql=[[(k,a) for k,a in d.items() if a>cur(st,k)] for d in creq]
    for _ in range(iters):
        ct=[max([tau.get(ka,0.0) for ka in d]+[0.0]) if d else 0.0 for d in creql]
        for key,amts in others.items():
            c0=cur(st,key)
            if key[0]=='own':
                for a in amts: tau[(key,a)]=0.0
                continue
            extra_t=[]
            if key[0]=='item':
                for si in SHOPITEM:
                    if key[1] in si['items']: extra_t.append(max([T(k,a) for k,a in si['req']]+[0.0]))
                for cc in CONV:
                    if key[1] in cc['out']: extra_t.append(max([T(('item',i),1) for i in cc['in']]+[0.0]))
            prod=[(rq,v,ct[j]) for rq,v,j in prodj[key]]
            for a in amts:
                need=a-c0
                if need<=0: continue
                ok=[(v,t0) for rq,v,t0 in prod if rq<a]
                t1=(min(t0 for v,t0 in ok)+need/max(v for v,t0 in ok)) if ok else float('inf')
                if extra_t: t1=min(t1,min(extra_t))
                tau[(key,a)]=t1
    return tau
