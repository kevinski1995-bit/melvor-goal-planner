"""Combat model v0 (base game 1.3.1, formulas from character.js / player.js / enemy.js /
combatManager.js / combatTriangle.js).

Per (monster, attack style) a fight "action": kills per second, XP per skill (style ratio x
damage/10, Hitpoints 1.33 x damage/10, Slayer hp/10 on task (+hp/20 in slayer areas)),
expected drops (lootChance x table, bones, GP), consumption (food, ammo, runes).

Two evaluations:
  optimistic (lower bound): levels = node caps (default 99), per slot the best bonus of any
      equippable item (no ownership needed), no food/ammo/rune cost, damage x OPT_DMG.
  real (planner): current levels, owned gear chosen greedily per slot, food from the bank.
"""
import json, math
from data import ITEMS, SK, X, level, fid, G, sells
NUM=10
CS=['melvorD:Attack','melvorD:Strength','melvorD:Defence','melvorD:Hitpoints','melvorD:Ranged','melvorD:Magic','melvorD:Prayer','melvorD:Slayer']
D0=json.load(open(G+'melvorDemo.json'))['data']; F0=json.load(open(G+'melvorFull.json'))['data']
def _ns(x,ns): return x if ':' in x else ns+':'+x
STYLES={s['id']:s for s in D0['attackStyles']}
def _tri(t):
    return t
TRI={'melee':{'melee':1,'ranged':1.1,'magic':0.85},'ranged':{'melee':0.85,'ranged':1,'magic':1.1},'magic':{'melee':1.1,'ranged':0.85,'magic':1}}
TRI_RED={'melee':{'melee':1,'ranged':1.25,'magic':0.75},'ranged':{'melee':0.95,'ranged':1,'magic':1.25},'magic':{'melee':1.25,'ranged':0.85,'magic':1}}
OPT_DMG=1.0+0.25   # upper factor for % damage modifiers not modelled yet (prayers/potions/passives); documented approximation
def ev_table(drops):
    tw=sum(d['weight'] for d in drops) or 1; out={}
    for d in drops:
        out[d['itemID']]=out.get(d['itemID'],0)+d['weight']/tw*(d.get('minQuantity',1)+d.get('maxQuantity',1))/2
    return out
MON={}
for src,ns in ((D0,'melvorD'),(F0,'melvorF')):
    for m in src.get('monsters',[]):
        eq={e['key']:e['value'] for e in m.get('equipmentStats',[]) if 'key' in e}
        res=sum(e.get('value',0) for e in m.get('equipmentStats',[]) if e.get('key') in ('resistance','damageReduction'))
        MON[ns+':'+m['id']]=dict(id=ns+':'+m['id'],name=m['name'],lv=m['levels'],hp=m['levels'].get('Hitpoints',1)*NUM,eq=eq,res=res,
            atype=m.get('attackType','melee'),speed=eq.get('attackSpeed',2400),lootChance=m.get('lootChance',0)/100,
            loot=ev_table(m.get('lootTable',[])),bones=(m['bones']['itemID'],m['bones'].get('quantity',1)) if m.get('bones') else None,
            gp=sum((c['min']+c['max'])/2 for c in m.get('currencyDrops',[]) if c['currencyID']=='melvorD:GP'),
            slayer=m.get('canSlayer',False),boss=m.get('isBoss',False),spell=m.get('selectedSpell'),frost=m.get('specialAttacks')==['melvorD:Frostburn'] and not m.get('overrideSpecialChances'),
            special=bool(m.get('specialAttacks') or m.get('passives')))
SPELLS={}
for src,ns in ((D0,'melvorD'),(F0,'melvorF')):
    for s in src.get('attackSpells',[]):
        SPELLS[ns+':'+s['id']]=dict(id=ns+':'+s['id'],book=s.get('spellbook'),maxHit=s.get('maxHit',0),level=s.get('level',1),
            runes={r['id']:r['quantity'] for r in s.get('runesRequired',[])},item=s.get('requiredItemID'),special=s.get('specialAttackID'))
STD_SPELLS=[s for s in SPELLS.values() if s['book'] in ('melvorD:Standard','melvorF:Standard','Standard') and not s['item']]   # spells of a special staff left out or list(SPELLS.values())
# areas: monster -> list of (kind, reqs)
def area_reqs(a):
    out=[]
    for r in a.get('entryRequirements',[]):
        if r['type']=='SkillLevel': out.append((('xp',r['skillID']),X(r['level'])))
        elif r['type']=='SlayerItem': out.append((('item',r['itemID']),1))
        elif r['type']=='DungeonCompletion': out.append((('item','cleared:'+r['dungeonID']),r['count']))
        elif r['type']=='ShopPurchase': out.append((('item','upgrade:'+r['purchaseID'].split(':')[1]),1))      # counted like an item
        else: out.append((('unsupported',r['type']),1))
    return out
MAREA={}
for src,ns in ((D0,'melvorD'),(F0,'melvorF')):
    for a in src.get('combatAreas',[]):
        for mid in a['monsterIDs']: MAREA.setdefault(mid,[]).append(('combat',area_reqs(a)))
    for a in src.get('slayerAreas',[]):
        for mid in a['monsterIDs']: MAREA.setdefault(mid,[]).append(('slayer',area_reqs(a)))
DUNGEONS=[]
for src,ns in ((D0,'melvorD'),(F0,'melvorF')):
    for d in src.get('dungeons',[]):
        DUNGEONS.append(dict(id=ns+':'+d['id'],name=d['name'],monsters=d['monsterIDs'],rewards=d.get('rewardItemIDs',[]),reqs=area_reqs(d),bones=d.get('dropBones',False)))
# equipment
EQUIP=[]; WORN=('Helmet','Platebody','Platelegs','Boots','Gloves','Cape','Amulet','Ring','Weapon','Shield','Enhancement1','Enhancement2','Enhancement3')      # pieces without stats count too when they do something in a fight
TOGETHER={i if ':' in i else ns+':'+i for src,ns in ((D0,'melvorD'),(F0,'melvorF')) for z in src.get('itemSynergies',[]) for i in z['itemIDs']}      # or when they do with another piece
ENTRY={r['itemID'] for src in (D0,F0) for a in src.get('slayerAreas',[]) for r in a.get('entryRequirements',[]) if r['type']=='SlayerItem'}      # or when an area asks for them: they take a slot
for iid,it in ITEMS.items():
    if (it.get('equipmentStats') or iid in TOGETHER or iid in ENTRY or (it.get('modifiers') or it.get('conditionalModifiers') or it.get('combatEffects')) and it.get('validSlots',['-'])[0] in WORN) and it.get('validSlots') and 'DEBUG' not in iid and it.get('category')!='Events' and not it.get('golbinRaidExclusive'):
        st={}
        for e in it.get('equipmentStats') or []:
            if 'key' in e: st[e['key']]=st.get(e['key'],0)+e['value']
        rq=[(('xp',r['skillID']),X(r['level'])) for r in it.get('equipRequirements',[]) if r['type']=='SkillLevel']
        if any(r['type']!='SkillLevel' for r in it.get('equipRequirements',[])): rq.append((('unsupported','equipreq'),1))
        EQUIP.append(dict(item=iid,slot=it['validSlots'][0] if not (it['validSlots'][0].startswith('Enhancement') and len(it['validSlots'])>1) else 'EnhancementS',stats=st,reqs=rq,atype=it.get('attackType'),twohand='Shield' in it.get('occupiesSlots',[]),ammo=it.get('ammoType'),needs=None if it.get('ammoTypeRequired') in (None,'None') else it['ammoTypeRequired'],thrown='Weapon' in it.get('occupiesSlots',[])))
FOOD={i:it['healsFor'] for i,it in ITEMS.items() if it.get('healsFor')}

def std_stat(lvl,bonus): return (lvl+9)*(bonus+64)
def std_maxhit(lvl,sb): e=lvl+9; return math.floor(NUM*(1.3+e/10+sb/80+e*sb/640))
def hitchance(acc,eva):
    if acc<eva: return 0.5*acc/eva
    return 1-0.5*eva/acc
def style_of(sid): return STYLES[sid]
def hidden(style,skill):
    return sum(m['value'] for m in style.get('modifiers',{}).get('flatHiddenSkillLevel',[]) if m['skillID']==skill)
ACC_KEY={'Stab':'stabAttackBonus','Slash':'slashAttackBonus','Block':'blockAttackBonus'}
def player_offense(L,stats,sid,spell=None):
    """L: skill->level; stats: summed equipment stats. Returns (accuracy, maxhit, interval ms, atype)"""
    s=style_of(sid); at=s['attackType']
    interval=stats.get('attackSpeed',4000) if stats.get('attackSpeed') else 4000
    interval+=s.get('modifiers',{}).get('flatAttackInterval',0) if isinstance(s.get('modifiers',{}).get('flatAttackInterval',0),(int,float)) else 0
    if at=='melee':
        acc=std_stat(L['melvorD:Attack']+hidden(s,'melvorD:Attack'),stats.get(ACC_KEY[sid],0))
        mh=std_maxhit(L['melvorD:Strength']+hidden(s,'melvorD:Strength'),stats.get('meleeStrengthBonus',0))
    elif at=='ranged':
        acc=std_stat(L['melvorD:Ranged']+hidden(s,'melvorD:Ranged'),stats.get('rangedAttackBonus',0))
        mh=std_maxhit(L['melvorD:Ranged']+hidden(s,'melvorD:Ranged'),stats.get('rangedStrengthBonus',0))
    else:
        ml=L['melvorD:Magic']+hidden(s,'melvorD:Magic')
        acc=std_stat(ml,stats.get('magicAttackBonus',0))
        mh=math.floor(NUM*(spell['maxHit'] if spell else 0)*(1+stats.get('magicDamageBonus',0)/100)*(1+(ml+1)/200)) if spell else 0
    return acc,mh,max(250,interval),at
def monster_evasion(m,at):
    lv=m['lv']; eq=m['eq']
    if at=='melee': return std_stat(lv.get('Defence',1),eq.get('meleeDefenceBonus',0))
    if at=='ranged': return std_stat(lv.get('Defence',1),eq.get('rangedDefenceBonus',0))
    return std_stat(math.floor(lv.get('Defence',1)*0.3+lv.get('Magic',1)*0.7),eq.get('magicDefenceBonus',0))
def monster_offense(m):
    lv=m['lv']; eq=m['eq']; at=m['atype'] if m['atype'] in TRI else 'melee'
    if at=='melee': acc=std_stat(lv.get('Attack',1),eq.get('stabAttackBonus',0)); mh=std_maxhit(lv.get('Strength',1),eq.get('meleeStrengthBonus',0))
    elif at=='ranged': acc=std_stat(lv.get('Ranged',1),eq.get('rangedAttackBonus',0)); mh=std_maxhit(lv.get('Ranged',1),eq.get('rangedStrengthBonus',0))
    else:
        sp=SPELLS.get(m['spell'] or '',{'maxHit':2})
        acc=std_stat(lv.get('Magic',1),eq.get('magicAttackBonus',0)); mh=math.floor(NUM*sp['maxHit']*(1+eq.get('magicDamageBonus',0)/100)*(1+(lv.get('Magic',1)+1)/200))
    return acc,mh,m['speed'],at
def player_evasion(L,stats,sid,at_in):
    s=style_of(sid); dl=L['melvorD:Defence']+hidden(s,'melvorD:Defence')
    if at_in=='melee': return std_stat(dl,stats.get('meleeDefenceBonus',0))
    if at_in=='ranged': return std_stat(dl,stats.get('rangedDefenceBonus',0))
    return std_stat(math.floor(dl*0.3+(L['melvorD:Magic']+hidden(s,'melvorD:Magic'))*0.7),stats.get('magicDefenceBonus',0))

FROST=0.30
def exp_attacks(hp,p,mn,mh):
    """Expected number of attacks until cumulative damage >= hp (hit chance p, damage uniform mn..mh).
    Includes overkill on the last hit. Verified against the real game engine (combatsim/ on main):
    melee kill rates within ~1-3 %, whereas hp/dps over-estimated them by 7-24 %."""
    mn=max(1,min(mn,mh)); n=mh-mn+1
    if hp>20*mh:                                  # renewal theory: the overshoot has settled
        mu=(mn+mh)/2; d2=((n*n-1)/12+mu*mu-mu)/(2*mu); return (hp+d2)/mu/p
    E=[0.0]*(hp+1); P=[0.0]*(hp+1)                # P = prefix sums of E
    for r in range(1,hp+1):
        lo=max(1,r-mh); hi=r-mn                   # E[r-d] for d in mn..mh with r-d>0
        s=(P[hi]-P[lo-1]) if hi>=lo else 0.0
        E[r]=(1+p/n*s)/p; P[r]=P[r-1]+E[r]
    return E[hp]

def fight(m,L,stats,sid,spell=None,dmg_mult=1.0,exact=False):
    """expected per-second rates fighting monster m. exact: discrete kill time with overkill (for plans); otherwise hp/dps, which is
    never slower (lower bound)."""
    acc,mh,iv,at=player_offense(L,stats,sid,spell)
    if mh<=0: return None
    hc=hitchance(acc,monster_evasion(m,at))
    mat_=m['atype'] if m['atype'] in TRI else 'melee'
    avg=(1+mh)/2*TRI[at][mat_]*dmg_mult*(1-min(95,m['res'])/100)
    dps=hc*avg/(iv/1000)
    if dps<=0: return None
    tkill=m['hp']/dps; burn=0.0
    if exact:
        if m['frost']: burn=0.3                # Frostburn, 30 % of its attacks: 3 % of the current hitpoints per turn. Share of turns that burn: fitted
                                               # to the game engine (table on main), which also shows no slower attacks
        fac=TRI[at][mat_]*dmg_mult*(1-min(95,m['res'])/100)
        tkill=max(tkill,exp_attacks(int(m['hp']),hc,max(1,math.floor(fac)),max(1,math.floor(mh*fac)))*iv/1000)
    natt=tkill/(iv/1000); tkill+=3.0                                 # + spawn time 3 s
    kps=1/tkill
    s=style_of(sid); dmg=m['hp']/NUM          # damage dealt per kill (HP units)
    xp={g['skillID']:g['ratio']*dmg*kps for g in s['experienceGain']}
    xp['melvorD:Hitpoints']=xp.get('melvorD:Hitpoints',0)+1.33*dmg*kps
    items={}
    for i,q in m['loot'].items(): items[i]=items.get(i,0)+kps*m['lootChance']*q
    if m['bones']: items[m['bones'][0]]=items.get(m['bones'][0],0)+kps*m['bones'][1]
    # incoming damage
    macc,mmh,miv,mat=monster_offense(m); mat=mat if mat in TRI else 'melee'
    mhc=hitchance(macc,player_evasion(L,stats,sid,mat))
    if burn: mhc=(1-FROST)*mhc+FROST            # the special attack cannot miss
    dr=min(95,stats.get('damageReduction',0)*TRI_RED[at][mat])/100
    dpsin=mhc*(1+mmh)/2*TRI[mat][at]*(1-dr)/(miv/1000)*(1-3.0/tkill)
    if burn: dpsin+=burn*0.03*0.8*L['melvorD:Hitpoints']*NUM*(1-dr)/(iv/1000)*(1-3.0/tkill)      # current hitpoints: 80 % on average
    return dict(kps=kps,xp=xp,items=items,gp=kps*m['gp'],dpsin=dpsin,attacks=kps*natt,at=at,interval=iv)

def best_stats(cands,sid,atype):
    """per slot the item maximising a style score; returns summed stats + chosen items"""
    key={'melee':(ACC_KEY.get(sid,'stabAttackBonus'),'meleeStrengthBonus'),'ranged':('rangedAttackBonus','rangedStrengthBonus'),'magic':('magicAttackBonus','magicDamageBonus')}[atype]
    slots={}
    for e in cands:
        if e['slot']=='Weapon' and e['atype'] and e['atype']!=atype: continue
        sc=e['stats'].get(key[0],0)+2*e['stats'].get(key[1],0)+0.3*(e['stats'].get('meleeDefenceBonus',0)+e['stats'].get('rangedDefenceBonus',0)+e['stats'].get('magicDefenceBonus',0))+3*e['stats'].get('resistance',0)
        if e['slot']=='Weapon':
            sp=e['stats'].get('attackSpeed',4000) or 4000; sc=sc*2400/sp
        if sc>slots.get(e['slot'],(0,None))[0]: slots[e['slot']]=(sc,e)
    if 'Weapon' in slots and slots['Weapon'][1]['twohand']: slots.pop('Shield',None)
    tot={}; chosen=[]
    for sc,e in slots.values():
        chosen.append(e['item'])
        for k,v in e['stats'].items(): tot[k]=tot.get(k,0)+v
    return tot,chosen
def opt_stats(levels_cap,sid,atype):
    """optimistic: every stat at its per-slot maximum over equippable items (separately)"""
    cands=[e for e in EQUIP if all(k[0]=='xp' and v<=X(levels_cap.get(k[1],99)) for k,v in e['reqs'])]
    slots={}
    for e in cands:
        if e['slot']=='Weapon' and e['atype'] and e['atype']!=atype: continue
        d=slots.setdefault(e['slot'],{})
        for k,v in e['stats'].items():
            if k=='attackSpeed': d[k]=min(d.get(k,1e9),v) if v>0 else d.get(k,4000)
            else: d[k]=max(d.get(k,0),v)
    tot={}
    for d in slots.values():
        for k,v in d.items():
            tot[k]=(min(tot.get(k,1e9),v) if k=='attackSpeed' else tot.get(k,0)+v)
    return tot
def best_spell(maglvl):
    ok=[s for s in STD_SPELLS if s['level']<=maglvl]
    return max(ok,key=lambda s:s['maxHit']) if ok else None
STYLE_IDS=list(STYLES)

PRAYERS=[]
for src,ns in ((D0,'melvorD'),(F0,'melvorF')):
    for p in src.get('prayers',[]): PRAYERS.append(dict(id=ns+':'+p['id'],level=p['level'],ppp=p.get('pointsPerPlayer',0),ppe=p.get('pointsPerEnemy',0)))
BURY=[{'id':'bury:'+i,'in':{i:1},'out':{'PRAYER_POINTS':it['prayerPoints']},'gp':0} for i,it in ITEMS.items() if it.get('prayerPoints')]
def prayer_ratio(plevel,n=2):
    ps=sorted([p for p in PRAYERS if p['level']<=plevel],key=lambda p:-p['ppp'])[:n]
    return sum(p['ppp'] for p in ps)/3, sum(p['ppp'] for p in ps)
def to_rates(m,f,slayer_area,prayer=None):
    """fight result -> generic rate dict (bound3 / planner format)"""
    r={'aps':f['kps'],'xp':0,'xp2':dict(f['xp']),'items':dict(f['items']),'gp':f['gp'],'marks':{},'mxp':0,'pool':0,'pet':0,'combat':f}
    dmg=m['hp']/NUM
    if slayer_area: r['xp2']['melvorD:Slayer']=r['xp2'].get('melvorD:Slayer',0)+dmg/2*f['kps']
    if prayer:
        ratio,ppp=prayer
        r['xp2']['melvorD:Prayer']=r['xp2'].get('melvorD:Prayer',0)+ratio*dmg*f['kps']
        r['items']['PRAYER_POINTS']=-ppp*f['attacks']
    return r

EAT=[{'id':'eat:'+i,'in':{i:1},'out':{'FOOD_HP':h*NUM},'gp':0} for i,h in FOOD.items()]
