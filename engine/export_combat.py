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
doubleRuneProvision autoEatEfficiency flatCurrencyGainOnEnemyHit potionChargePreservationChance flatPotionCharges'''.split())
# known, but without effect on expected rates (or only through things the plan does not use)
NONE=set('''damageDealtToMonstersInArea damageDealtToBosses effectIgnoreChance reflectDamage rolledReflectDamage autoLooting autoBurying itemProtection freeProtectItem autoEatThreshold autoEatHPLimit
allowSignetDrops seedDropConversionChance onHitSlowMagnitude dragonBreathDamage summoningMaxHit bypassSlayerItems slayerTaskLength burnLifesteal poisonLifesteal allowAttackAugmentingMagic
summoningChargePreservationChance'''.split())
NONCOMBAT=('melvorD:Woodcutting','melvorD:Fishing','melvorD:Mining','melvorD:Farming','melvorD:Agility','melvorD:Astrology','melvorD:Thieving','melvorD:Township')
miss={}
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
def fill(T,I,SI,boost_mods):
    D={'melvorD':CB.D0,'melvorF':CB.F0}; ns=CB._ns
    for e in T['eq']:
        it=ITEMS[T['items'][e['i']]]; e['mods']=mods(it.get('modifiers'),SI,T['items'][e['i']]); e['spec']=1 if it.get('specialAttacks') else 0
        pr=it.get('providedRunes'); 
        if pr: e['prov']=[[I(r['id']),r['quantity']] for r in pr]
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
        lv=CB.MON[i]['lv']; g=lambda k:lv.get(k,1); base=.25*(g('Defence')+g('Hitpoints')); m['clv']=math.floor(base+max(.325*(g('Attack')+g('Strength')),.325*math.floor(3*g('Ranged')/2),.325*math.floor(3*g('Magic')/2)))
        m['canSlayer']=bool(CB.MON[i]['slayer'])
        if i in ar: m['area']=ar[i]
    cat={}
    for n,d in D.items():
        for s in d.get('attackSpells',[]): cat[ns(s['id'],n)]=[c.split(':')[1] and c for c in s.get('categories',[])]
    for s in T['spells']: s['cat']=cat.get(s['id'],[])
    cats=[c for d in D.values() for c in d.get('slayerTaskCategories',[])]
    T['slay']=[dict(id=c['id'],level=c['level'],roll=sum(x['quantity'] for x in c['rollCost']),lo=c['monsterSelection']['minLevel'],hi=c['monsterSelection'].get('maxLevel',9999),base=c['baseTaskLength']) for c in cats]
    T['cmiss']=miss
