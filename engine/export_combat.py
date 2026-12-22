"""Combat modifiers for the JavaScript model: every modifier of equipment, prayers, potions, agility, astrology and shop upgrades that
changes a fight in the mean model, as flat [key, value] lists with resolved scopes. Unknown keys are collected in 'cmiss' (self-check)."""
import json, math
from data import ITEMS, G, X
import combat as CB
KEYS=set('''magicMinHitBasedOnMaxHit stunDurationIncreaseChance accuracyRating meleeAccuracyRating rangedAccuracyRating magicAccuracyRating maxHit meleeMaxHit rangedMaxHit magicMaxHit flatMagicMaxHit
minHitBasedOnMaxHit flatMagicMinHit attackInterval flatAttackInterval meleeCritChance rangedCritChance magicCritChance damageDealtToAllMonsters damageDealtToSlayerTasks
flatHiddenSkillLevel meleeStrengthBonus rangedStrengthBonus magicDamageBonus flatResistance flatResistanceAgainstSlayerTasks evasion meleeEvasion rangedEvasion magicEvasion
meleeProtection rangedProtection magicProtection flatMaxHitpoints maxHitpoints hitpointRegeneration flatHPRegen flatRegenerationInterval lifesteal magicLifesteal
foodHealingValue foodPreservationChance ammoPreservationChance runePreservationChance combatLootDoublingChance globalItemDoublingChance currencyGain currencyGainFromCombat
flatCurrencyGainFromMonsterDrops skillXP flatMonsterRespawnInterval flatPrayerPointCost prayerPointCost prayerPointPreservationChance attackRolls flatSlayerAreaEffectNegation
meleeLifesteal rangedLifesteal flatMinHit flatMaxHit meleeMinHitBasedOnMaxHitSlayerTask rangedMinHitBasedOnMaxHitSlayerTask magicMinHitBasedOnMaxHitSlayerTask
flatResistanceAgainstMelee flatResistanceAgainstRanged flatResistanceAgainstMagic flatStabAttackBonus flatSlashAttackBonus flatBlockAttackBonus flatMeleeStrengthBonus flatRangedAttackBonus flatRangedStrengthBonus
flatMeleeDefenceBonus flatRangedDefenceBonus flatMagicDefenceBonus flatMeleeDefenceBonusBasedOnResistance flatRangedDefenceBonusBasedOnResistance flatHPRegenBasedOnMeleeMaxHit flatHPRegenBasedOnRangedMaxHit flatHPRegenBasedOnMagicMaxHit
hitpointRegenerationAgainstSlayerTasks summoningAttackLifesteal healingOnAttackBasedOnResistance summoningChargePreservationChance summoningMaxHit summoningAttackInterval flatSummoningAttackInterval damageTaken currentHPDamageTakenOnAttack
dungeonDamage rampAcc rampHit rampEva doubleRuneProvision dragonBreathDamage autoEatEfficiency flatCurrencyGainOnEnemyHit potionChargePreservationChance flatPotionCharges'''.split())
# known, but without effect on expected rates (or only through things the plan does not use)
NONE=set('''damageDealtToMonstersInArea damageDealtToBosses effectIgnoreChance reflectDamage rolledReflectDamage autoLooting autoBurying itemProtection freeProtectItem autoEatThreshold autoEatHPLimit
allowSignetDrops seedDropConversionChance onHitSlowMagnitude bypassSlayerItems slayerTaskLength burnLifesteal poisonLifesteal allowAttackAugmentingMagic'''.split())
# money that depends on what happens in the fight: name here for GP and for slayer coins
MONEY=dict(currencyGainPerMeleeDamageDealt='PerDamage:melee',currencyGainPerRangedDamageDealt='PerDamage:ranged',currencyGainPerMagicDamageDealt='PerDamage:magic',currencyGainPerMagicDamageDealtOnSlayerTask='PerTaskDamage:magic',
 currencyGainOnMonsterKillBasedOnEvasion='PerEvasion',currencyGainFromSlayerTaskMonsterDrops='TaskDrops',flatCurrencyGainWhenHitBasedOnResistance='PerHitTaken',currencyGainOnRegenBasedOnHPGained='PerRegen',currencyGainFromLifesteal='PerLifesteal')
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
    if guard(e): return ['none',0,0,0]
    return ['?'+i,ch,0,0]
def guard(e):
    """what makes a monster harder to hit for some of its turns (Elusiveness, Stone Wall)"""
    x=EFFECTS.get(e['effectID'],{}); par={p['name']:p.get('initialValue',0) for p in x.get('parameters',[])}; par.update({p['name']:p.get('value',0) for p in e.get('initialParams',[])}); m=[g.get('modifiers',{}) for g in x.get('statGroups',[])]
    if not m or x.get('target')!='Self' or 'maxStacks' in par: return []
    d={k:v if not isinstance(v,list) else v[0]['value'] for k,v in m[0].items()}
    return [['guard',1,d,par.get('turns',1)]] if any(d.get(k,0)>0 for k in('evasion','meleeEvasion','rangedEvasion','magicEvasion','flatResistance')) else []
def specials(m):
    l=m.get('specialAttacks') or []; ov=m.get('overrideSpecialChances'); out=[]
    for n,a in enumerate(l):
        s=ATTACKS[a]; fx=[f for e in s.get('prehitEffects',[])+s.get('onhitEffects',[]) if 'effectID' in e for f in [effect(e)]+guard(e) if f[0]!='none']
        dm=[[d['damageType'] if d['damageType']=='Normal' else d['character'][0]+d['maxRoll'],d.get('amplitude',d.get('maxPercent',0)),d.get('minPercent',d.get('maxPercent',0)) if d.get('roll') else d.get('maxPercent',0)] for d in s.get('damage',[])]
        p=(ov[n] if ov else s['defaultChance'])/100; iv=next((x['value'] for x in m.get('equipmentStats',[]) if x['key']=='attackSpeed'),4000)/1000; tn=max([f[3]/iv if f[0].startswith('dot') else f[3] for f in fx if f[0] in('haste','guard','slow','stun') or f[0].startswith('dot')]+[0])
        if s.get('canNormalAttack') and fx: p=1/(1/p+tn)      # while its effect holds the monster attacks as usual instead: casts per turn
        out.append(dict(p=p,n=s.get('attackCount',1),d=s.get('attackInterval',50)/1000,cant=bool(s.get('cantMiss')),dmg=dm,fx=fx,breath=bool(s.get('isDragonbreath')),life=s.get('lifesteal',0),normal=bool(s.get('canNormalAttack')),id=a))
    return out
def mods(d,SI,src=''):
    """{'key': value | [{scope.., value}]} -> [[key, value]]; magic keys with a spell category become 'key:Category'"""
    out=[]
    for k,v in (d or {}).items():
        if k=='damageDealtToMonstersInArea': out+=[['dungeonDamage',e['value']] for e in v if e.get('categoryID')=='melvorD:Dungeons']
        if k in NONE: continue
        if k in MONEY or k=='currencyGain':
            for e in v: 
                if e['currencyID']!='melvorD:GP' or k in MONEY: out.append([('gp' if e['currencyID']=='melvorD:GP' else 'coins')+MONEY.get(k,'Gain'),e['value']])
            if k in MONEY: continue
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
            elif 'esistance' in k and 'damageTypeID' in sc:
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
def part(c):
    """share of a fight in which a condition on the player's own hitpoints holds: they fall evenly from full to nothing, where the mod eats"""
    if c.get('type')!='Hitpoints' or c.get('character')!='Player': return 0
    return c['value']/100 if c['operator'] in('<','<=') else 1-c['value']/100
def scaled(l,f): return [[k,x*f] for k,x in l]
def onhit(it):
    """effects of a worn piece: [fighting styles, 'out' with own hits | 'post' with every own attack | 'in' when hit, effect]"""
    out=[]
    for e in it.get('combatEffects') or []:
        st=always(e['condition']) if e.get('condition') else ('melee','ranged','magic'); w={'HitWithAttack':'out','PostAttack':'post','HitByFirstAttack':'in'}.get(e.get('appliesWhen'))
        if st is None or w is None: continue
        tb=[dict(e,effectID=z['effectID'],chance=e.get('chance',100)*z['weight']/sum(y['weight'] for y in TABLES[e['tableID']]),initialParams=z.get('initialParams',[])) for z in TABLES[e['tableID']]] if 'tableID' in e else [e]
        out+=[[list(st),w,x] for z in tb for x in [effect(z)] if x[0][0]!='?']
    return out
MARKS=dict(Big_Ron='bigRon',Slayer_Crossbow='slayerBow',Stormsnap='stormsnap',Obsidian_Cape='obsidian')      # pieces with rules of their own in the game code, see duel in core.js
TABLES={ns+':'+t['id']:t['table'] for d,ns in load() for t in d.get('combatEffectTables',[])}
def fill(T,I,SI,boost_mods):
    D={'melvorD':CB.D0,'melvorF':CB.F0}; ns=CB._ns
    for e in T['eq']:
        it=ITEMS[T['items'][e['i']]]
        if 'Familiar' in it['id']: e['stats']={}; e['mods']=[]; continue      # tablets are part of the variant of a fight
        e['mods']=mods(it.get('modifiers'),SI,T['items'][e['i']]); e['mods']+=[[MARKS[it['id']],1]] if it['id'] in MARKS else []; e['mods']+=[['gpPerDamage:ranged',100]] if it['id']=='Confetti_Crossbow' else [];      # 1 GP for a point of damage, more (up to 25) only with more than 2 million GP at hand
        e['spec']=specials(it) if it.get('specialAttacks') else 0
        for c in it.get('conditionalModifiers') or []:
            m=mods(c.get('modifiers'),SI,T['items'][e['i']]) if always(c['condition']) else []; f=part(c['condition'])
            if f: e['mods']+=scaled(mods(c.get('modifiers'),SI,T['items'][e['i']]),f)
            for a in always(c['condition']) or ():
                if m: e.setdefault('cond',{}).setdefault(a,[]).extend(m)
        # superior enhancements: 4 % more with every turn of a fight, five times at most; the burn of the dragons' one comes with 0 to 10 % in turn
        e['mods']+={'Undead_Enhancement_Superior':[['rampAcc',4]],'Magic_Enhancement_Superior':[['rampEva',4]],'Gods_Enhancement_Superior':[['rampHit',4]]}.get(it['id'],[])
        h=onhit(it) if it['id']!='Dragon_Enhancement_Superior' else [[['melee','ranged','magic'],'post',effect(dict(effectID='melvorD:Burn',chance=4))]]
        if h: e['hit']=h
        pr=it.get('providedRunes')
        if pr: e['prov']=[[I(r['id']),r['quantity']] for r in pr]
    # pieces that do more together, in fights: [pieces, modifiers, kind of weapon that belongs to it, equipment stats]
    KIND={'ThrowingWeapon':'thrown','Melee2HWeapon':'two'}; have={T['items'][e['i']] for e in T['eq']}; T['csets']=[]
    for n,d in D.items():
        for z in d.get('itemSynergies',[]):
            m=mods(z.get('playerModifiers'),SI,'set'); st={x['key']:x['value'] for x in z.get('equipmentStats',[])}; l=[ns(q,n) for q in z['itemIDs'] if q not in KIND]; k=[KIND[q] for q in z['itemIDs'] if q in KIND]
            if (m or st) and all(q in have for q in l): T['csets'].append([[I(q) for q in l],m,k[0] if k else 0,st])
    part_of={i for z in T['csets'] for i in z[0]}; T['eq']=[e for e in T['eq'] if e['stats'] or e['mods'] or e.get('cond') or e.get('hit') or e['i'] in part_of or T['items'][e['i']] in CB.ENTRY or e['slot'].startswith('Enh')]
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
    T['ccons']=[dict(id=x,i=I('melvorF:'+x),mods=mods(ITEMS['melvorF:'+x]['modifiers'],SI,x),on=on,at=at) for x,on,at in (('Whetstone','att','melee'),('Prayer_Scroll','pray',None),('Wizards_Scroll','rune','magic'))]      # one piece per attack, prayer use or cast
    ar={}
    for n,d in D.items():
        for a in d.get('slayerAreas',[]):
            z=a.get('areaEffect') or {}; m=mods(z.get('modifiers'),SI,a['id']) if z.get('target')=='Player' else []
            for i in a['monsterIDs']: ar[ns(i,n)]=dict(id=a['id'],mods=m,mag=z.get('magnitude',0),poison=(z.get('applicator') or {}).get('effectID')=='melvorD:Poison')
    for i,m in T['mon'].items():
        m['boss']=bool(RAWMON[i].get('isBoss')); m['afflict']=m.get('afflict',False) or 'melvorF:Purity' in RAWMON[i].get('passives',[]); lv=CB.MON[i]['lv']; g=lambda k:lv.get(k,1); base=.25*(g('Defence')+g('Hitpoints')); m['clv']=math.floor(base+max(.325*(g('Attack')+g('Strength')),.325*math.floor(3*g('Ranged')/2),.325*math.floor(3*g('Magic')/2)))
        if m['special']: m['sp']=specials(RAWMON[i]); m['passive']=RAWMON[i].get('passives') or []
        m['mlv']=g('Magic'); m['canSlayer']=bool(CB.MON[i]['slayer'])
        if i in ar: m['area']=ar[i]
        for x in RAWMON[i].get('combatEffects',[]):
            if x.get('effectID')=='melvorD:SlayerEndOfTurnCurrentHealing': q={y['name']:y['value'] for y in x['initialParams']}; m['area']['heal']=[q['XTurns'],q['percent']]      # heals so much of its current hitpoints every so many of its turns, less what negates the area
    for d in T['dung']: T['mon']['dungeon:'+d['id']]=dict(name=d['name'],hp=1,res=0,atype='melee',loot=d['loot']+[[d['done'],1]],lc=1,bones=None,gp=0,frost=False,special=False,off=[1,1,4000,'melee'],eva=dict(melee=1,ranged=1,magic=1),clv=0,canSlayer=False)
    cat={}
    for n,d in D.items():
        for s in d.get('attackSpells',[]): cat[ns(s['id'],n)]=[c.split(':')[1] and c for c in s.get('categories',[])]
    for s in T['spells']: s['cat']=cat.get(s['id'],[])
    cats=[c for d in D.values() for c in d.get('slayerTaskCategories',[])]
    T['slay']=[dict(id=c['id'],level=c['level'],roll=sum(x['quantity'] for x in c['rollCost']),lo=c['monsterSelection']['minLevel'],hi=c['monsterSelection'].get('maxLevel',9999),base=c['baseTaskLength']) for c in cats]
    familiars(T,I,SI); spells(T,I,SI,D,ns)
    T['cmiss']=miss
def passives(m,l):
    """a monster of a stronghold: its hitpoints, speed, damage (no resistance helps against it) and effects with the passives l"""
    d={p['id']:p for D,_ in load() for p in D.get('combatPassives',[])}; m=dict(m,off=list(m['off'])); hp=iv=0; fx=[]
    for p in (d[i.split(':')[1]] for i in l):
        for k,v in p.get('modifiers',{}).items():
            if k=='maxHitpoints': hp+=v
            elif k=='attackInterval': iv+=v
            elif k=='damageDealt': m['deal']=1+v/100
            elif k=='flatResistance': m['res']+=v[0]['value']
            else: miss.setdefault('passive '+k,p['id'])
        for e in p.get('combatEffects') or []:
            if e.get('effectID')=='melvorD:EndOfTurnCurrentHealing': fx.append(['regen',1,next(x['value'] for x in e['initialParams'] if x['name']=='percent')*.5,0]); continue      # of the hitpoints left: half of all in the mean
            if e.get('effectID')=='melvorD:Affliction': m['afflict']=True; continue
            t=TABLES[e['tableID']] if 'tableID' in e else [e]; s=sum(z.get('weight',1) for z in t); fx+=[[k,c*e.get("chance",100)/100*z.get("weight",1)/s,a,b] for z in t for k,c,a,b in [effect(dict(effectID=z['effectID'],initialParams=z.get('initialParams',[])))]]
    m['hp']=math.floor(m['hp']*(1+hp/100)); m['off'][2]=round(m['off'][2]*(1+iv/100)/50)*50
    if fx:
        sp=[dict(x,fx=x['fx']+fx) for x in m.get('sp') or []]; p=1-sum(x['p'] for x in sp if not x['normal'])
        if p>1e-9: sp.append(dict(p=p,n=1,d=0,cant=False,dmg=[['Normal',100,0]],fx=fx,breath=False,life=0,normal=False,id='normal'))
        m['sp']=sp; m['special']=True; m.setdefault('passive',[])
    return m
def familiars(T,I,SI):
    """tablets in fights: every summon attack uses one of each worn, and one more of both when their synergy is unlocked"""
    from model import FAMILIARS, MARK_LEVELS
    from data import SK
    T['cfam']=[]; at={}
    for f in FAMILIARS:
        it=ITEMS[f['item']]; mh=sum(x['value'] for x in it.get('equipmentStats',[]) if x['key']=='summoningMaxhit')
        if not mh: continue
        at[f['id']]=len(T['cfam']); T['cfam'].append(dict(id=f['id'].split(':')[1],i=I(f['item']),level=f['level'],mark=T['marks'].index(f['id']),max=round(10*mh),mods=mods(it.get('modifiers'),SI,f['id']),emods=mods(it.get('enemyModifiers'),SI,f['id']),hit=onhit(it)))
    tier={f['id']:f['tier'] for f in FAMILIARS}; T['csyn']=[]
    for s in SK['melvorD:Summoning']['synergies']:
        if any(i not in at for i in s['summonIDs']): continue
        a,b=s['summonIDs']; src='+'.join(i.split(':')[1] for i in (a,b)); o=dict(a=at[a],b=at[b],reqs=[[3,T['marks'].index(a),MARK_LEVELS[tier[b]]],[3,T['marks'].index(b),MARK_LEVELS[tier[a]]]],mods=mods(s.get('modifiers'),SI,src),emods=mods(s.get('enemyModifiers'),SI,src),task=[],etask=[],vs={})
        for c in s.get('conditionalModifiers',[]):
            k=c['condition']; m=mods(c.get('modifiers'),SI,src); e=mods(c.get('enemyModifiers'),SI,src)
            if k['type']=='FightingSlayerTask': o['task']+=m; o['etask']+=e
            elif k['type']=='CombatType' and k['character']=='Enemy' and k['targetAttackType']=='any': o['vs'][k['thisAttackType']]=m
            elif part(k): o['mods']+=scaled(m,part(k)); o['emods']+=scaled(e,part(k))
            else: miss.setdefault('synergy '+src,k['type'])      # depends on hitpoints or burns during the fight
        h=onhit(s)
        if h: o['hit']=h
        T['csyn'].append(o)
def spells(T,I,SI,D,ns):
    """auroras and curses: at most one of each, only with a magic attack; level and runes per cast"""
    T['auras']=[]; T['curses']=[]
    for n,d in D.items():
        for s in d.get('auroraSpells',[]): T['auras'].append(dict(id=s['id'],level=s['level'],runes=[[I(r['id']),r['quantity']] for r in s['runesRequired']],mods=mods(s['modifiers'],SI,s['id']),item=I(s['requiredItemID']) if s.get('requiredItemID') else -1))
        for s in d.get('curseSpells',[]):
            m={}
            for g in EFFECTS[s['effectID']]['statGroups']: m.update(g['modifiers'])
            T['curses'].append(dict(id=s['id'],level=s['level'],runes=[[I(r['id']),r['quantity']] for r in s['runesRequired']],mods=mods(m,SI,s['id'])))
