"""Everything the block planner in js/planner.js needs, compiled from the engine's catalogue into js/tables.json.
(In the finished mod the same tables are built at runtime from the game's registries.)"""
import json, os
from improve import *
from planner2 import _mastery_milestones
import model, bound3, fights, combat as CB
from model import MLB, MPB, SHOP_BOOST, FAMILIARS, match, parse_mods, r50
SPECIAL={'randomProductChance','additionalItemBasedOnPrimaryQuantityChance','additionalRandomSkillItemChance','flatAdditionalSkillItem'}
items={}; skills=list(SKILLS)+['melvorD:Farming']+[s for s in model.COMBAT_SKILLS if s not in SKILLS]; SI={s:i for i,s in enumerate(skills)}
def I(i): return items.setdefault(i,len(items))
mids={}
for s in SKILLS:
    for a in mastery_actions(s): mids.setdefault(a.id,len(mids))
fam={f['id']:i for i,f in enumerate(FAMILIARS)}
G_=[g for g in GLOBAL if GLOBAL[g]['kind']!='pet']; GI={g:i for i,g in enumerate(G_)}
def mm(mods,a):
    """[key, value] for what counts for a; item bound ones as [key, value, item]"""
    out=[]
    for k,sc,v in mods:
        if k in SPECIAL:
            if 'itemID' in sc and match(sc,a): out.append([k,v,I(sc['itemID'])])
        elif not sc or match(sc,a): out.append([k,v])
    return out
def rq(reqs):
    out=[]
    for (k,i),x in reqs:
        if k=='xp' and i in SI: out.append([0,SI[i],x])
        elif k=='mxp': out.append([1,mids[i],x])
        elif k=='item': out.append([2,I(i),x])
        elif k=='marks': out.append([3,fam[i],x])
        else: out.append([9,0,x])
    return out
def il(d): return [[I(i),q] for i,q in d.items()]
def mastery(a):
    out=[]
    for b in MLB.get(a.skill,[]):
        if b.get('filter') and not a.name.endswith(b['filter']): continue
        l=[]
        for k,sc,v in parse_mods(b['modifiers']): sc=dict(sc); sc.pop('actionID',None); l.append((k,sc,v))
        l=mm(l,a)
        if l: out.append([b['level'],b.get('levelScalingSlope') or 0,b.get('levelScalingMax',b['level']),l])
    return out
def pool(a): return [[b['percent'],mm(parse_mods(b['modifiers']),a)] for b in MPB.get(a.skill,[]) if b.get('realm','melvorD:Melvor')=='melvorD:Melvor']
SETS=[([q if ':' in q else 'melvorF:'+q for q in z['itemIDs']],parse_mods(z['playerModifiers'])) for d in (CB.D0,CB.F0) for z in d.get('itemSynergies',[]) if z.get('playerModifiers')]      # worn together they do more
def action(key,a):
    d=dict(key=key,id=a.id,name=a.name,skill=SI[a.skill],kind=a.kind,level=a.level,reqs=rq(base_reqs(a)))
    if a.kind=='combat': d.update(mon=a.extra['mon'],style=a.extra['style'],slayer=a.extra['area']=='slayer'); return d
    e=a.extra
    d.update(ms=a.base_ms,mint=0 if a.mint=='actual' else a.mint,xp=a.xp,gp=a.gp or 0,m=mids[a.id] if a.mastery else -1,inp=[[I(i),q,1 if ITEMS.get(i,{}).get('type')=='Shard' else 0,1 if 'Rune' in i else 0,1 if 'Dragonhide' in i else 0] for i,q in a.inputs.items() if i!='ANY_ITEM'],out=il(a.outputs),
      boost=[[GI[g],mm(GLOBAL[g]['mods'],a)] for g in G_ if (GLOBAL[g]['kind']=='shop' or g in GREL[a]) and mm(GLOBAL[g]['mods'],a)],mast=mastery(a),pool=pool(a),side=il(e.get('side',{})),
      fams=[[fam[f['id']],2000*(f['tier']+1)**2] for f in FAMILIARS if a.skill in f['skills']])
    if a.kind!='agility':
        d['gear']=[[I(g['item']),g['slot'],mm(g['mods'],a),rq(g['reqs'])] for g in GEAR_REL[a]]
        sets=[[[I(q) for q in l],mm(m,a)] for l,m in SETS if all(any(g['item']==q for g in GEAR_REL[a]) for q in l)]; sets=[z for z in sets if z[1]]
        if sets: d['sets']=sets
        d['combos']=[dict(name=n,mods=mm([m for m in mods if m[0][0]!='@'],a),tabs=[[I(f['item']),n[0],f['level'],fam[f['id']],*(n[1:] if n[1] or n[2] else ())] for f,n in zip(fl,consumed(a,fl,p))],pot=[I(p['item']),p['charges']] if p else None,
                          reqs=rq(c),gl=1 if any(k[0]=='item' and k[1] in CB_GLOVES for k,_ in c) else 0,use=[I(m[0][5:]) for m in mods if m[0][0]=='@' and m[0][5:] in CB_GLOVES],cons=[[I(m[0][5:]),int(m[0][5:]=='melvorF:Thiefs_Moneysack')] for m in mods if m[0][0]=='@' and m[0][5:] not in CB_GLOVES]) for n,mods,fl,p,c in combos(a)]
    if a.kind=='thieving': d.update(perc=e['perception'],gpmax=e.get('gpmax') or 0,loot=il(e.get('loot',{})),auniq=il(e.get('auniq',{})),nu=[I(e['npc_unique'][0]),e['npc_unique'][1]] if 'npc_unique' in e else None)
    if a.kind=='mining': d.update(respawn=e['respawn'],bar=[I(bound3.ORE2BAR[o]) for o in a.outputs if o in bound3.ORE2BAR])
    if 'gems' in e: d['gems']=il(e['gems'])
    if a.kind=='cooking': d['perfect']=I(e['perfect']) if e.get('perfect') else -1
    if a.skill=='melvorD:Fishing' and 'area' in e: d['fish']=dict(fc=e['fc'],jc=e['jc'],sc=e['sc'],bxp=e['bxp'],junk=il(e['junk']),special=[[I(i),q,1 if ITEMS.get(i,{}).get('type')=='Gem' else 0] for i,q in e['special'].items()],cooked=[I(bound3.RAW2COOKED[o]) for o in a.outputs if o in bound3.RAW2COOKED])
    if a.skill=='melvorD:Firemaking': d['log']=I(list(a.inputs)[0])
    if a.skill=='melvorD:Summoning': d['tier']=model.SUMM_TIER.get(a.id,0)
    return d
T={}
acts=[]; tiers={}
for k,l in TIERS.items():
    if k!=AGI:
        tiers[k]=list(range(len(acts),len(acts)+len(l))); acts+=[action(k,a) for a in l]
obs={}
for n in OBST:
    for g in OBST[n]: obs[GI[g]]=len(acts); acts.append(action('obst:'+g[4:],ACT1[g[4:]]))
DUNG=[]                                      # dungeons: one action per fighting style; its monster entry carries the rewards
def _area(d,key):
    out=[]
    for u in d.get(key,[]):
        if u['type']=='SkillLevel': out.append([0,SI[u['skillID']],X(u['level'])])
        elif u['type']=='DungeonCompletion': out.append([2,I('cleared:'+u['dungeonID']),u['count']])
        elif u['type']=='SlayerItem': out.append([2,I(u['itemID']),1])
        else: return None
    return out
MIST='melvorF:Into_the_Mist'; SWAP='upgrade:Dungeon_Equipment_Swapping'; MISTMON={}      # copies of monsters inside the dungeon: no loot, no gp but the last one's; passive Afflicted
def mist(d,i,reqs):
    """Into the Mist: 20 random monsters, then three bosses that are immune to all but melee, ranged, magic. Every phase is an action that uses up the phase before;
    changing the gear between them needs the shop upgrade."""
    prev=None; pool=CB.F0['itmMonsters']; it=lambda x:I('cleared:'+i+x)
    for tag,name,mons,at,done,n in (('/mob','Into the Mist (random monster)',pool,None,it('/mob'),20),('/1','Into the Mist (boss 1)',['melvorF:MysteriousFigurePhase1'],'melee',it('/1'),1),('/2','Into the Mist (boss 2)',['melvorF:MysteriousFigurePhase2'],'ranged',it('/2'),1),('','Into the Mist (Ahrenia)',['melvorF:Ahrenia'],'magic',it(''),1)):
        for m in mons: MISTMON['mist:'+m]=(m,at is None,at=='magic')
        DUNG.append(dict(id=i+tag,name=name,mons=[['mist:'+m,1/len(mons)] for m in mons],loot=[[I(q),1] for q in d['rewardItemIDs']] if tag=='' else [],done=done,bones=False,use=[prev] if prev else []))
        for sid in CB.STYLES:
            if at and CB.STYLES[sid]['attackType']!=at: continue
            k=f'dungeon:{i}{tag}:{sid}'; tiers[k]=[len(acts)]; PNAME[k]=k; acts.append(dict(key=k,id=k,name=name,skill=next(a['skill'] for a in acts if a['kind']=='combat' and a['style']==sid),kind='combat',level=1,reqs=reqs+[[2,I(SWAP),1]]+([[2]+prev] if prev else []),mon='dungeon:'+i+tag,dung=len(DUNG)-1,style=sid,slayer=False))
        prev=[done,n]
for _src,_ns in ((CB.D0,'melvorD'),(CB.F0,'melvorF')):
    for d in _src.get('dungeons',[]):
        r1,r2=_area(d,'entryRequirements'),_area(d,'unlockRequirement'); i=_ns+':'+d['id']
        if r1 is None or r2 is None or any(m not in CB.MON for m in d['monsterIDs']) or d.get('eventID'): print('dungeon left out:',i); continue
        if i==MIST: mist(d,i,r1+r2); continue
        n={}
        for m in d['monsterIDs']: n[m]=n.get(m,0)+1
        DUNG.append(dict(id=i,name=d['name'],mons=list(n.items()),loot=[[I(q),1] for q in d.get('rewardItemIDs',[])],done=I('cleared:'+i),bones=bool(d.get('dropBones'))))
        for sid in CB.STYLES:
            k=f'dungeon:{i}:{sid}'; tiers[k]=[len(acts)]; PNAME[k]=k; acts.append(dict(key=k,id=k,name=d['name'],skill=next(a['skill'] for a in acts if a['kind']=='combat' and a['style']==sid),kind='combat',level=1,reqs=r1+[q for q in r2 if q not in r1],mon='dungeon:'+i,dung=len(DUNG)-1,style=sid,slayer=False))
SHMON={}                                     # strongholds: dungeons in three grades, the two higher ones only with the three pieces of the grade before worn; every grade counts as a completion
for s in CB.F0['strongholds']:
    i='melvorF:'+s['id']; r=_area(s,'entryRequirements'); n={}
    for m in s['monsterIDs']: n[m]=n.get(m,0)+1
    for t,x in s['tiers'].items():
        for m in n: SHMON[f"sh:{s['id'][12:]}{t[:3]}:{m}"]=(m,x['passives'],s['bossOnlyPassives'])
        w=[I(q) for q in x['requiredItems']]; DUNG.append(dict(id=i+'/'+t,name=s['id'].replace('StrongholdOf','Stronghold of ').replace('The','the ')+f' ({t})',mons=[[f"sh:{s['id'][12:]}{t[:3]}:{m}",q] for m,q in n.items()],loot=[[I(z['id']),z['quantity']*x['rewards']['chance']/100] for z in x['rewards']['items']],done=I('cleared:'+i),bones=False,wear=w))
        for sid in CB.STYLES:
            k=f'dungeon:{i}/{t}:{sid}'; tiers[k]=[len(acts)]; PNAME[k]=k; acts.append(dict(key=k,id=k,name=DUNG[-1]['name'],skill=next(a['skill'] for a in acts if a['kind']=='combat' and a['style']==sid),kind='combat',level=1,reqs=r+[[2,q,1] for q in w],mon='dungeon:'+i+'/'+t,dung=len(DUNG)-1,style=sid,slayer=False))
T['dung']=DUNG
T.update(acts=acts,tiers=tiers,pname=PNAME,obs=obs,obst={n:[GI[g] for g in l] for n,l in OBST.items()})
T['boosts']=[]
for g in G_:
    b=GLOBAL[g]; d=dict(key=g,kind=b['kind'],group='/'.join(map(str,b['group'])) if b.get('group') else '',gp=b.get('gp') or 0,cost=il(b.get('cost') or {}),reqs=rq(b.get('reqs',[])),anc=[GI[h] for h in ancestors(g) if h in GI],ok=1,general=1 if any('skillID' not in sc or sc['skillID']==AG for k,sc,v in b['mods']) else 0)
    if b['kind']=='shop':
        p=SHOP[b['pid']]; z=[]
        for u in p.get('unlockRequirements',[])+p.get('purchaseRequirements',[]):
            if u['type']=='SkillLevel': z.append([0,SI[u['skillID']],X(u['level'])])
            elif u['type']=='DungeonCompletion' and 'skillInterval' in p['contains'].get('modifiers',{}): z.append([2,I('cleared:'+u['dungeonID']),u['count']])
            elif u['type']!='ShopPurchase' or 'shop:'+u['purchaseID'] not in GI: d['ok']=0
        pr=gprice(g)
        if pr is None: d['ok']=0
        d.update(gp=pr or 0,reqs=z,cost=[[I(c['id']),c['quantity']] for c in p['cost'].get('items',[])])
    T['boosts'].append(d)
for i,b in enumerate(T['boosts']): b['order']=BUYORDER[b['key']]
COINS='currency:SlayerCoins'; TASKS=lambda c:'tasks:'+c.split(':')[-1]; CLEARED=lambda d:'cleared:'+d          # slayer coins, finished tasks and cleared dungeons are counted like items
T['shop']=[[I(i),si['gp'],q,rq(si['req']),[]] for i,(si,q) in SHOPI.items() if i not in CB_GLOVES]
def shopreq(l):
    out=[]
    for u in l:
        if u['type']=='SkillLevel' and u['skillID'] in SI: out.append([0,SI[u['skillID']],X(u['level'])])
        elif u['type']=='SlayerTask': out.append([2,I(TASKS(u['category'])),u['count']])
        elif u['type']=='DungeonCompletion': out.append([2,I(CLEARED(u['dungeonID'])),u['count']])
        else: return None
    return out
_have={z[0] for z in T['shop']}
_map=SHOP['melvorF:Map_To_The_Unhallowed_Wasteland']; T['shop'].append([I('upgrade:Map_To_The_Unhallowed_Wasteland'),0,1,shopreq(_map['purchaseRequirements']),[[I(COINS),_map['cost']['currencies'][0]['cost']]]])
T['shop'].append([I(SWAP),SHOP['melvorD:Dungeon_Equipment_Swapping']['cost']['currencies'][0]['cost'],1,[],[]])
for pid,pp in SHOP.items():
    its=pp.get('contains',{}).get('items',[]); cur=pp['cost'].get('currencies',[])
    if len(its)!=1 or pp['contains'].get('modifiers') or any(z['type']!='Fixed' or z['currency'] not in('melvorD:GP','melvorD:SlayerCoins') for z in cur): continue
    i,q=its[0]['id'],its[0]['quantity']; r=shopreq(pp.get('purchaseRequirements',[])+pp.get('unlockRequirements',[]))
    if r is None or i in CB_GLOVES or I(i) in _have: continue
    _have.add(I(i)); T['shop'].append([I(i),sum(z['cost'] for z in cur if z['currency']=='melvorD:GP'),q,r,[[I(COINS),z['cost']] for z in cur if z['currency']!='melvorD:GP']+[[I(z['id']),z['quantity']] for z in pp['cost'].get('items',[])]])
for z in bound3.CONV if hasattr(bound3,'CONV') else __import__('sources').CONV:
    if z['id'][:4]!='upg:' or I(z['id'][4:]) in _have: continue
    _have.add(I(z['id'][4:])); T['shop'].append([I(z['id'][4:]),-z['gp'],1,[],il(z['in'])])
T['coins']=I(COINS)
T['gloves']=[[I(i),z['gp'],z['n']] for i,z in CB_GLOVES.items()]
T['mat']=[[I(i),p] for i,p in MATPRICE.items()]; T['gearitems']=[I(i) for i in GEAR_ITEMS]; T['keep']=[I(i) for i in KEEP]
T['open']=[[I(i),il(o)] for i,o in bound3.OPEN.items()]; T['gems']=il(bound3.RANDOM_GEMS); T['bars']=[I(i) for i in bound3.BARS]
T['marks']=[f['id'] for f in FAMILIARS]; T['fam']=[dict(skills=[SI[s] for s in f['skills'] if s in SI],d=2000*(f['tier']+1)**2,xp=X(f['level']),m=list(mids).index(f['id'])) for f in FAMILIARS]; T['skills']=skills; T['nm']=[NM.get(s,0) for s in skills]; T['mids']=list(mids)
T['mskill']=[None]*len(mids); T['ulev']=[sorted(a.level for a in mastery_actions(s)) if s in SKILLS else [] for s in skills]
for s in SKILLS:
    for a in mastery_actions(s): T['mskill'][mids[a.id]]=SI[s]
T['milestones']=[MILESTONES.get(s,[99]) for s in skills]; T['unlocks']=[UNLOCKS.get(s,[99]) for s in skills]; T['mm']=[_mastery_milestones(s) if s in MLB else [99] for s in skills]
T['pct']=[[b['percent'] for b in MPB.get(s,[])] for s in skills]; T['xpt']=[X(l) for l in range(1,100)]
T['cs']=[SI[s] for s in fights.CS]; T['nest']=I('melvorD:Bird_Nest'); T['sack']=I('melvorF:Herb_Sack'); T['coal']=I('melvorD:Coal_Ore'); T['shark']=I('melvorD:Shark')
eq=sorted(fights.EQ); T['eq']=[dict(i=I(i),slot=e['slot'],stats=e['stats'],reqs=[[SI.get(s,-1),level(q)] for (_,s),q in e['reqs']],atype=e['atype'],two=bool(e['twohand']),ammo=e['ammo'],needs=e['needs'],thrown=bool(e['thrown'])) for i in eq for e in [fights.EQ[i]]]
T['food']=[[I(i),h] for i,h in sorted(CB.FOOD.items())]; T['spells']=[dict(id=s['id'],max=s['maxHit'],level=s['level'],runes=il(s['runes'])) for s in CB.STD_SPELLS]
def off(m): a,mh,iv,at=CB.monster_offense(m); return [a,mh,iv,at if at in CB.TRI else 'melee']
T['mon']={i:dict(name=m['name'],hp=m['hp'],res=m['res'],atype=m['atype'] if m['atype'] in CB.TRI else 'melee',loot=il(m['loot']),lc=m['lootChance'],bones=[I(m['bones'][0]),m['bones'][1]] if m['bones'] else None,gp=m['gp'],frost=bool(m['frost']),special=bool(m['special']),off=off(m),
          eva={t:CB.monster_evasion(m,t) for t in CB.TRI}) for i,m in CB.MON.items() if any(a['kind']=='combat' and a['mon']==i for a in acts) or any(i==q for d in DUNG for q,_ in d['mons']) or any(i==z[0] for z in [*MISTMON.values(),*SHMON.values()])}
T['styles']={i:dict(at=s['attackType'],iv=s.get('modifiers',{}).get('flatAttackInterval',0) if isinstance(s.get('modifiers',{}).get('flatAttackInterval',0),(int,float)) else 0,hid={SI[k]:CB.hidden(s,k) for k in fights.CS if CB.hidden(s,k)},gain=[[SI[g['skillID']],g['ratio']] for g in s['experienceGain']]) for i,s in CB.STYLES.items()}
T['tri']=CB.TRI; T['red']=CB.TRI_RED
root=fresh(State()); T['root']=dict(xp=[[SI[k],x] for k,x in root.xp.items() if x])
T['items']=list(items); T['sell']=[sells(i) for i in items]
from t_search import G as GOALS
from goals import g_all99
def goal(r): return dict(label=r.label,xp=[[SI[k],x] for k,x in r.xp.items()],items=[[I(i),q] for i,q in r.items.items() if i in items],gp=r.gp,mxp=[[mids[i],x] for i,x in r.mxp.items()],buy=[GI['shop:'+p] for p in r.purchases if 'shop:'+p in GI],lost=[i for i in r.items if i not in items])
T['goals']={g:goal(f()) for g,f in GOALS.items()}
def allskills(L,m=False):
    r=g_all99(m)
    for k in list(r.xp): r.xp[k]=X(L)
    for k in fights.CS:
        r.xp[k]=max(X(L),r.xp.get(k,0))
    r.xp.pop('melvorD:Farming',None); r.xp.pop('melvorD:Township',None); return r
for L in (20,30,40,50,60,70,80,90,99): T['goals'][f'all{L}']=goal(allskills(L))
_none=lambda **k: dict(dict(label='',xp=[],items=[],gp=0,mxp=[],buy=[],lost=[]),**k)
for L in (10,20,30,40,50,60,70,80,90,99):
    for n,s in (('slay','melvorD:Slayer'),('pray','melvorD:Prayer')): T['goals'][f'{n}{L}']=_none(label=f'{s} {L}',xp=[[SI[s],X(L)]])
for d in DUNG:
    if '/' not in d['id'] or d['id'].endswith('/Standard'): T['goals']['dung_'+d['id'].split(':')[1].split('/')[0]]=_none(label=d['name'].split(' (')[0],items=[[d['done'],1]])
T['goals']['all99m']=goal(allskills(99,True))
import export_combat
from data import SK, fid
_RAW={}
for _c in SK['melvorD:Astrology']['recipes']:
    for _k in ('standardModifiers','uniqueModifiers'):
        for _n,_m in enumerate(_c.get(_k,[])):
            for _r in range(_m['maxCount']): _RAW[f"astro:{fid(_c['id'],_c['_ns'])}:{_k[0]}{_n}:{_r+1}"]=_m['modifiers']
for _o in SK['melvorD:Agility']['obstacles']: _RAW['agi:'+fid(_o['id'],_o['_ns'])]=_o.get('modifiers')
for _o in SK['melvorD:Agility']['pillars']: _RAW['pillar:'+_o['id']]=_o.get('modifiers')
def boost_mods(k): return SHOP[k[5:]].get('contains',{}).get('modifiers') if k.startswith('shop:') else _RAW.get(k)
export_combat.fill(T,I,SI,boost_mods)
# the passive slot opens with the first Into the Mist: one more piece, its modifiers without its stats. The dungeon stands in the list of equipment as a piece of its own
T['pas']=[I(i) for i,it in ITEMS.items() if 'Passive' in (it.get('validSlots') or [])]; T['mist']=next(d['done'] for d in T['dung'] if d['id']=='melvorF:Into_the_Mist')
T['eq'].append(dict(i=T['mist'],slot='Key',stats={},mods=[],reqs=[],spec=0))
for z in T['slay']: z['done']=I(TASKS(z['id']))
T['items']=list(items); T['sell']=[sells(i) for i in items]
p=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'js','tables.json')
for k,(m,hard,_) in MISTMON.items():
    c=dict(T['mon'][m],loot=[],lc=0,bones=None,gp=T['mon'][m]['gp'] if m=='melvorF:Ahrenia' else 0,canSlayer=False,area=None)
    if hard: c['res']+=20; c['afflict']=True
    T['mon'][k]=c
for k,(m,l,b) in SHMON.items(): T['mon'][k]=export_combat.passives(dict(T['mon'][m],loot=[],lc=0,bones=None,canSlayer=False,area=None),l+(b if T['mon'][m]['boss'] else []))
# what other skills or later purchases can use although no action or purchase of the tables does: -1 = without limit
_use={}
def _costs(x,paid=False):
    if isinstance(x,list):
        for y in x: _costs(y,paid)
    elif isinstance(x,dict):
        if paid and x.get('id') in ITEMS: _use[x['id']]=-1
        for k,y in x.items(): _costs(y,paid or 'cost' in k.lower())
for _s in SK.values(): _costs(_s.get('recipes',[]))
for _r in SK['melvorD:Farming']['recipes']:
    if _r['categoryID']=='melvorD:Herb': _use[_r['productId']]=-1
for i,_it in ITEMS.items():
    if 'Compost' in i or i=='melvorD:Weird_Gloop' or 'Consumable' in (_it.get('validSlots') or []) or _it.get('itemType')=='Potion' or 'Mastery_Token' in i or _it.get('type') in ('Seeds','Potion'): _use[i]=-1
_shop={z[0] for z in T['shop']}
def _some(i,q):
    if _use.get(i,0)>=0: _use[i]=_use.get(i,0)+q
for _u in cat('itemUpgrades'):
    if items.get(_u.get('upgradedItemID')) not in _shop:
        for z in _u.get('itemCosts',[]): _some(z['id'],z['quantity'])
for _t in SK['melvorD:Township']['tasks']+SK['melvorD:Township']['casualTasks']:
    for z in _t.get('goals',{}).get('items',[]): _some(z['id'],z['quantity'])
for i,_it in ITEMS.items():
    if _it.get('validSlots') and i not in _use: _use[i]=1
T['useful']=[[items[i],q] for i,q in _use.items() if i in items]
json.dump(T,open(p,'w'),separators=(',',':')); print(len(items),'items',len(acts),'actions',os.path.getsize(p)>>10,'KB',{g:x['lost'] for g,x in T['goals'].items() if x['lost']})
