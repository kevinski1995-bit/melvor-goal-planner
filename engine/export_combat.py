"""Combat modifiers for the JavaScript model: every modifier of equipment, prayers, potions, agility, astrology and shop upgrades that
changes a fight in the mean model, as flat [key, value] lists with resolved scopes. Unknown keys are collected in 'cmiss' (self-check)."""
import json, math
from data import ITEMS, G, X
import combat as CB
KEYS=set('''accuracyRating meleeAccuracyRating rangedAccuracyRating magicAccuracyRating maxHit meleeMaxHit rangedMaxHit magicMaxHit flatMagicMaxHit
minHitBasedOnMaxHit flatMagicMinHit attackInterval flatAttackInterval meleeCritChance rangedCritChance magicCritChance damageDealtToAllMonsters damageDealtToSlayerTasks
flatHiddenSkillLevel meleeStrengthBonus rangedStrengthBonus magicDamageBonus flatResistance flatResistanceAgainstSlayerTasks evasion meleeEvasion rangedEvasion magicEvasion
meleeProtection rangedProtection magicProtection flatMaxHitpoints maxHitpoints hitpointRegeneration flatHPRegen flatRegenerationInterval lifesteal magicLifesteal
foodHealingValue foodPreservationChance ammoPreservationChance runePreservationChance combatLootDoublingChance globalItemDoublingChance currencyGain currencyGainFromCombat
flatCurrencyGainFromMonsterDrops skillXP flatMonsterRespawnInterval flatPrayerPointCost prayerPointCost prayerPointPreservationChance attackRolls flatSlayerAreaEffectNegation
doubleRuneProvision dragonBreathDamage autoEatEfficiency flatCurrencyGainOnEnemyHit potionChargePreservationChance flatPotionCharges'''.split())
# known, but without effect on expected rates (or only through things the plan does not use)
NONE=set('''damageDealtToMonstersInArea damageDealtToBosses effectIgnoreChance reflectDamage rolledReflectDamage autoLooting autoBurying itemProtection freeProtectItem autoEatThreshold autoEatHPLimit
allowSignetDrops seedDropConversionChance onHitSlowMagnitude summoningMaxHit bypassSlayerItems slayerTaskLength burnLifesteal poisonLifesteal allowAttackAugmentingMagic
summoningChargePreservationChance'''.split())
NONCOMBAT=('melvorD:Woodcutting','melvorD:Fishing','melvorD:Mining','melvorD:Farming','melvorD:Agility','melvorD:Astrology','melvorD:Thieving','melvorD:Township')
miss={}
def load(): return ((CB.D0,'melvorD'),(CB.F0,'melvorF'))
ATTACKS={ns+':'+a['id']:a for d,ns in load() for a in d.get('attacks',[])}
EFFECTS={ns+':'+e['id']:e for d,ns in load() for e in d.get('combatEffects',[])}
RAWMON={ns+':'+m['id']:m for d,ns in load() for m in d.get('monsters',[])}
def effect(e):
    """what an effect does to its target in the mean model: [kind, chance, size, turns or seconds]"""
    i=e['effectID'].split(':')[1]; x=EFFECTS.get(e['effectID'],{}); par={p['name']:p.get('initialValue',0) for p in x.get('parameters',[])}; par.update({p['name']:p.get('value',0) for p in e.get('initialParams',[])}); ch=e.get('chance',100)/100
    dot=x.get('damageGroups') and x['damageGroups'][0]['damage'][0]
    if i in('Stun','Sleep','Freeze'): return ['stun',ch,1,par.get('turns',1)]
    if i=='Slow': return ['slow',ch,par.get('magnitude',0),par.get('turns',1)]
    if i=='Frostburn': return ['frost',ch,3,2]
    if dot and x.get('templateID')=='melvorD:Regen': return ['regen',ch,dot['maxPercent'],par['procs']*par['interval']/1000]      # heals the attacker
    if dot and 'procs' in par: return ['dot'+dot['maxRoll'],ch,dot['maxPercent'],par['procs']*par['interval']/1000]
    m=[g.get('modifiers',{}) for g in x.get('statGroups',[])]
    if m and 'maxStacks' in par: return ['combo' if x.get('templateID')=='melvorD:Combo' else 'stack',ch,{k:v if not isinstance(v,list) else v[0]['value'] for k,v in m[0].items()},par['maxStacks']]
    if m and x.get('target')=='Target' and any(k.endswith('vasion') or k=='accuracyRating' for k in m[0]): return ['weak',ch,m[0],0]
    if m and x.get('target')=='Target' and 'damageTaken' in m[0]: return ['open',ch,30,par.get('turns',1)]
    if m and x.get('target')=='Self' and 'attackInterval' in m[0]: return ['haste',ch,m[0]['attackInterval'],par.get('turns',1)]
    return ['?'+i,ch,0,0]
def specials(m):
    l=m.get('specialAttacks') or []; ov=m.get('overrideSpecialChances'); out=[]
    for n,a in enumerate(l):
        s=ATTACKS[a]; fx=[effect(e) for e in s.get('prehitEffects',[])+s.get('onhitEffects',[]) if 'effectID' in e]
        dm=[[d['damageType'] if d['damageType']=='Normal' else d['character'][0]+d['maxRoll'],d.get('amplitude',d.get('maxPercent',0)),d.get('minPercent',d.get('maxPercent',0)) if d.get('roll') else d.get('maxPercent',0)] for d in s.get('damage',[])]
        out.append(dict(p=(ov[n] if ov else s['defaultChance'])/100,n=s.get('attackCount',1),d=s.get('attackInterval',50)/1000,cant=bool(s.get('cantMiss')),dmg=dm,fx=fx,breath=bool(s.get('isDragonbreath')),life=s.get('lifesteal',0),normal=bool(s.get('canNormalAttack')),id=a))
    return out
def mods(d,SI,src=''):
    """{'key': value | [{scope.., value}]} -> [[key, value]]; magic keys with a spell category become 'key:Category'"""
    out=[]
    for k,v in (d or {}).items():
        if k in NONE: continue
        if k not in KEYS: miss.setdefault(k,src); continue
        for e in (v if isinstance(v,list) else [{'value':v}]):
            x=e['value']; sc={a:b for a,b in e.items() if a!='value'}; sc.pop('realmID',None)
            if k in('currencyGain','currencyGainFromCombat','flatCurrencyGainFromMonsterDrops','flatCurrencyGainOnEnemyHit'):
                if sc.pop('currencyID',None)!='melvorD:GP' or sc: continue
            elif k in('skillXP','flatHiddenSkillLevel'):
                s=sc.pop('skillID',None)
                if s is not None:
                    if s not in CB.CS: continue
                    out.append([f'{k}:{SI[s]}',x]); continue
            elif k in('flatResistance','flatResistanceAgainstSlayerTasks'):
                if sc.pop('damageTypeID','melvorD:Normal')!='melvorD:Normal': continue
            elif 'agic' in k and 'subcategoryID' in sc: out.append([f"{k}:{sc['subcategoryID']}",x]); continue
            if k=='foodHealingValue' and sc: continue
            if sc and k not in('foodHealingValue',): miss.setdefault(k+str(sorted(sc)),src); continue
            out.append([k,x])
    return out
NORMAL=dict(type='DamageType',character='Player',damageType='melvorD:Normal')
def always(c):
    """fighting styles in which a condition always holds (all damage is Normal in the base game), None if it depends on the fight"""
    if c==NORMAL: return ('melee','ranged','magic')
    if c.get('type')=='CombatType' and c.get('character')=='Player' and c.get('targetAttackType')=='any': return (c['thisAttackType'],)
    if c.get('type')=='Every':
        l=[always(x) for x in c['conditions']]; return None if None in l else tuple(a for a in ('melee','ranged','magic') if all(a in z for z in l))
    return None
def onhit(it):
    """effects of a worn piece: [fighting styles, 'out' with own hits | 'in' when hit, effect]"""
    out=[]
    for e in it.get('combatEffects') or []:
        st=always(e['condition']) if e.get('condition') else ('melee','ranged','magic'); w={'HitWithAttack':'out','PostAttack':'out','HitByFirstAttack':'in'}.get(e.get('appliesWhen'))
        if st is None or w is None: continue
        tb=[dict(e,effectID=z['effectID'],chance=e.get('chance',100)*z['weight']/sum(y['weight'] for y in TABLES[e['tableID']]),initialParams=z.get('initialParams',[])) for z in TABLES[e['tableID']]] if 'tableID' in e else [e]
        out+=[[list(st),w,x] for z in tb for x in [effect(z)] if x[0][0]!='?']
    return out
TABLES={ns+':'+t['id']:t['table'] for d,ns in load() for t in d.get('combatEffectTables',[])}
def fill(T,I,SI,boost_mods):
    D={'melvorD':CB.D0,'melvorF':CB.F0}; ns=CB._ns
    for e in T['eq']:
        it=ITEMS[T['items'][e['i']]]; e['mods']=mods(it.get('modifiers'),SI,T['items'][e['i']]); e['mods']+=[['bigRon',1]] if it['id']=='Big_Ron' else []; e['spec']=specials(it) if it.get('specialAttacks') else 0
        for c in it.get('conditionalModifiers') or []:
            m=mods(c.get('modifiers'),SI,T['items'][e['i']]) if always(c['condition']) else []
            for a in always(c['condition']) or ():
                if m: e.setdefault('cond',{}).setdefault(a,[]).extend(m)
        h=onhit(it)
        if h: e['hit']=h
        pr=it.get('providedRunes')
        if pr: e['prov']=[[I(r['id']),r['quantity']] for r in pr]
    T['eq']=[e for e in T['eq'] if e['stats'] or e['mods'] or e.get('cond') or e.get('hit')]; worn={T['items'][e['i']] for e in T['eq']}
    T['csets']=[]      # pieces that do more together, in fights
    for n,d in D.items():
        for z in d.get('itemSynergies',[]):
            m=mods(z.get('playerModifiers'),SI,'set'); l=[ns(q,n) for q in z['itemIDs']]
            if m and all(q in worn for q in l): T['csets'].append([[I(q) for q in l],m])
    for b in T['boosts']: b['cm']=mods(boost_mods(b['key']),SI,b['key'])
    T['prayers']=[]
    for n,d in D.items():
        for p in d.get('prayers',[]):
            m=mods(p.get('modifiers'),SI,p['id'])
            if not m or any('Abyss' in t for t in p.get('allowedDamageTypeIDs',[])): continue
            em=mods(p.get('enemyModifiers'),SI,p['id'])
            T['prayers'].append(dict(id=n+':'+p['id'],name=p['name'] if 'name' in p else p['id'].replace('_',' '),level=p['level'],pl=p['pointsPerPlayer'],en=p['pointsPerEnemy'],re=p['pointsPerRegen'],mods=m,emods=em))
    T['unlocks'][T['skills'].index('melvorD:Prayer')]=sorted({p['level'] for p in T['prayers']}|{99})
    T['bonepts']=[[I(i),it['prayerPoints']] for i,it in ITEMS.items() if it.get('prayerPoints')]
    T['cpots']=[]
    for i,it in ITEMS.items():
        if it.get('itemType')!='Potion' or it.get('action')!='melvorD:Combat': continue
        m=mods(it.get('modifiers'),SI,i); on=it['consumesOn'][0]['type']
        if m and on in('PlayerAttack','EnemyAttack','PlayerHitpointRegeneration','PrayerPointConsumption','FoodEaten'): T['cpots'].append(dict(i=I(i),charges=it['charges'],on=on,mods=m,tier=it['tier']))
    ar={}
    for n,d in D.items():
        for a in d.get('slayerAreas',[]):
            z=a.get('areaEffect') or {}; m=mods(z.get('modifiers'),SI,a['id']) if z.get('target')=='Player' else []
            for i in a['monsterIDs']: ar[ns(i,n)]=dict(id=a['id'],mods=m,mag=z.get('magnitude',0),other=bool(z) and not m)
    for i,m in T['mon'].items():
        m['boss']=bool(RAWMON[i].get('isBoss')); m['afflict']=m.get('afflict',False) or 'melvorF:Purity' in RAWMON[i].get('passives',[]); lv=CB.MON[i]['lv']; g=lambda k:lv.get(k,1); base=.25*(g('Defence')+g('Hitpoints')); m['clv']=math.floor(base+max(.325*(g('Attack')+g('Strength')),.325*math.floor(3*g('Ranged')/2),.325*math.floor(3*g('Magic')/2)))
        if m['special']: m['sp']=specials(RAWMON[i]); m['passive']=RAWMON[i].get('passives') or []
        m['canSlayer']=bool(CB.MON[i]['slayer'])
        if i in ar: m['area']=ar[i]
    for d in T['dung']: T['mon']['dungeon:'+d['id']]=dict(name=d['name'],hp=1,res=0,atype='melee',loot=d['loot']+[[d['done'],1]],lc=1,bones=None,gp=0,frost=False,special=False,off=[1,1,4000,'melee'],eva=dict(melee=1,ranged=1,magic=1),clv=0,canSlayer=False)
    cat={}
    for n,d in D.items():
        for s in d.get('attackSpells',[]): cat[ns(s['id'],n)]=[c.split(':')[1] and c for c in s.get('categories',[])]
    for s in T['spells']: s['cat']=cat.get(s['id'],[])
    cats=[c for d in D.values() for c in d.get('slayerTaskCategories',[])]
    T['slay']=[dict(id=c['id'],level=c['level'],roll=sum(x['quantity'] for x in c['rollCost']),lo=c['monsterSelection']['minLevel'],hi=c['monsterSelection'].get('maxLevel',9999),base=c['baseTaskLength']) for c in cats]
    T['cmiss']=miss
