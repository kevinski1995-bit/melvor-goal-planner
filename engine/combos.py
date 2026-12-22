"""Boost combinations per action: potion (any tier) x summoning tablets/synergy.
Plus extra catalog columns: herblore potion tiers (need recipe mastery 1/20/50/90),
summoning tablet crafting (needs >=1 mark), buying shop items for GP (shards etc.)."""
from model import *
TIER_ML=[1,20,50,90]
POTIONS={}   # skill -> list of potions
for iid,it in ITEMS.items():
    if it.get('itemType')=='Potion' and it.get('action'):
        POTIONS.setdefault(it['action'],[]).append({'item':iid,'tier':it.get('tier',0),'charges':it.get('charges',1),'mods':parse_mods(it.get('modifiers',{}))})
SKILL_KEYS={'skillInterval','flatSkillInterval','skillXP','nonCombatSkillXP','altMagicSkillXP','masteryXP','skillItemDoublingChance',
 'globalItemDoublingChance','doubleItemsSkill','skillPreservationChance','skillPreservationCap','additionalPrimaryProductChance',
 'flatAdditionalPrimaryProductQuantity','basePrimaryProductQuantity','flatBasePrimaryProductQuantity','currencyGain',
 'flatThievingCurrencyGain','thievingStealth','flatMiningNodeHP','noMiningNodeDamageChance','bonusCoalMining','randomProductChance',
 'summoningChargePreservationChance','woodcuttingXPAddedAsFiremakingXP','successfulCookChance','cookingSuccessCap','masteryPoolCap'}
KEY_SKILL={'thievingStealth':'Thieving','flatThievingCurrencyGain':'Thieving','flatMiningNodeHP':'Mining','bonusCoalMining':'Mining',
 'noMiningNodeDamageChance':'Mining','successfulCookChance':'Cooking','cookingSuccessCap':'Cooking',
 'woodcuttingXPAddedAsFiremakingXP':'Woodcutting','altMagicSkillXP':'Magic'}
def rel(mods,a):
    for k,sc,v in mods:
        if k not in SKILL_KEYS or not match(sc,a): continue
        if k in KEY_SKILL:
            if a.skill.endswith(KEY_SKILL[k]): return True
        elif sc.get('skillID') or k in('globalItemDoublingChance','nonCombatSkillXP','masteryXP','skillXP','currencyGain','skillPreservationChance','skillItemDoublingChance','skillInterval'):
            if k=='currencyGain' and not (a.gp or a.kind=='thieving'): continue
            return True
    return False
# gloves with charges: bought in the shop in pairs of n charges, one charge per action while worn. In st.items their
# amount is the number of charges left. The modifier USE+id makes finish_rates take the charge.
USE='@use:'; GLOVES={}
for pid,p in SHOP.items():
    c=p.get('contains',{}).get('itemCharges'); cur=p['cost'].get('currencies',[])
    if not c or len(cur)!=1 or cur[0]['currency']!='melvorD:GP' or p.get('purchaseRequirements') or p.get('unlockRequirements'): continue
    it=ITEMS[c['id']]; mods=[m for x in it.get('conditionalModifiers',[]) for m in parse_mods(x['modifiers'])]
    on=[(x['type'],x.get('categories'),x.get('actionGivesGems')) for x in it.get('consumesChargesOn',[])]
    GLOVES[c['id']]={'item':c['id'],'pid':pid,'gp':cur[0]['cost'],'n':c['quantity'],'mods':mods+[(USE+c['id'],{},1)],'on':on}
def gloves_for(a):
    """gloves that use a charge on a"""
    return [g for g in GLOVES.values() if any(t==a.skill.split(':')[1]+'Action' and (not c or a.extra.get('cat') in c) and (not gem or a.extra.get('gems')) for t,c,gem in g['on'])]
# the slot for consumables: one piece per action while worn. Pieces that only Township or its trader brings are left out, like Township itself; bags for potions and seeds
# are never worth it (one bag per charge saves less than a tenth of a charge)
CONS={}
for iid in ('melvorF:Fishing_Hook','melvorF:Runecrafting_Pouch','melvorF:Thiefs_Moneysack'):
    it=ITEMS[iid]; CONS[iid]={'item':iid,'mods':parse_mods(it['modifiers'])+[(USE+iid,{},1)],'on':it['consumesOn']}
def cons_for(a): return [c for c in CONS.values() if any(sum(_on(o,a,None)) for o in c['on'])]
RAW={i for a in ACTIONS if a.skill=='melvorD:Cooking' for i in a.inputs}; ORES={i for a in ACTIONS if a.skill=='melvorD:Smithing' for i in a.inputs}
SYN={frozenset((s['summonIDs'][0],s['summonIDs'][1])):s.get('consumesOn',[]) for s in SK['melvorD:Summoning']['synergies']}
def _on(c,a,pot):
    """how often an action of a sets off this consumption: (every time, only when it works, only when it fails)"""
    if c['type']!=a.skill.split(':')[1]+'Action': return (0,0,0)
    e=a.extra; first=next(iter(a.outputs),None)
    if 'categoryIDs' in c and e.get('cat') not in c['categoryIDs']: return (0,0,0)
    if 'subcategoryIDs' in c and not any(z in e.get('subcats',()) for z in c['subcategoryIDs']): return (0,0,0)
    if any(k in c and a.id not in c[k] for k in ('actionIDs','npcIDs')): return (0,0,0)
    if 'consumedItemIDs' in c and not any(i in a.inputs for i in c['consumedItemIDs']): return (0,0,0)
    if 'activePotionIDs' in c and not (pot and pot['item'] in c['activePotionIDs']): return (0,0,0)
    if c.get('actionGivesGems') and not e.get('gems') or c.get('nestGiven'): return (0,0,0)      # nests are rare, the few tablets for them are left out
    if c.get('smithedVersionExists') and first not in ORES or c.get('cookedVersionExists') and first not in RAW: return (0,0,0)
    if 'succesful' in c: return (0,0.75 if c.get('commonDropObtained') else 1,0) if c['succesful'] else (0,0,1)
    return (1,0,0)
def consumed(a,fl,pot):
    """tablets used per action for every familiar worn: each one's own event, and both by the event of their synergy"""
    both=[_on(c,a,pot) for c in SYN.get(frozenset(f['id'] for f in fl),[])] if len(fl)==2 else []
    return [tuple(sum(x) for x in zip((0,0,0),*both,*[_on(c,a,pot) for c in ITEMS[f['item']].get('consumesOn',[])])) for f in fl]
def combos(a):
    """list of (name, extra_mods, tablets(list of familiar dicts), potion or None, reqs)"""
    if a.kind=='combat':
        import fights; return fights.VARIANTS
    pots=[None]+[p for p in POTIONS.get(a.skill,[]) if rel(p['mods'],a)]
    tabs=[((),[],[])]
    fams=[f for f in FAMILIARS if a.skill in f['consume_skills'] or (a.skill in f['skills'])]
    for f in fams:
        if a.skill in f['consume_skills']: tabs.append(((f['id'],),[f],f['mods']))
        elif a.skill in f['skills']: tabs.append(((f['id'],),[f],f['mods']))   # equipped only for 2.5x marks
    own=[f for f in fams if a.skill in f['consume_skills']]
    for n,f in enumerate(own):                         # two that are both used up here, without a synergy
        for g in own[n+1:]:
            if frozenset((f['id'],g['id'])) not in SYN: tabs.append(((f['id'],g['id']),[f,g],f['mods']+g['mods']))
    for s in SYNERGIES:
        fa,fb=FAM_BY_ID[s['a']],FAM_BY_ID[s['b']]
        if not (rel(s['mods'],a) and (a.skill in fa['consume_skills'] or a.skill in fb['consume_skills'])) and a.skill not in s['consume_skills']: continue
        tabs.append(((fa['id'],fb['id']),[fa,fb],fa['mods']+fb['mods']+s['mods']))
    out=[]
    for p in pots:
        for names,fl,tm in tabs:
            reqs=[]
            if len(fl)==2 and frozenset(names) in SYN and not rel(sum((s['mods'] for s in SYNERGIES if {s['a'],s['b']}==set(names)),[]),a) and not any(sum(x) for x in consumed(a,fl,p)): continue      # does nothing here
            if len(fl)==2 and frozenset(names) in SYN:
                reqs=[(('marks',fl[0]['id']),MARK_LEVELS[fl[1]['tier']]),(('marks',fl[1]['id']),MARK_LEVELS[fl[0]['tier']])]
            if p: tm=[(k,{},v) if k=='potionCharges' and p['item'].rsplit('_',1)[0]==sc.get('actionID') else (k,sc,v) for k,sc,v in tm]      # more charges for this potion
            nm=(p['item'].split(':')[1] if p else '')+('+'+'+'.join(n.split(':')[1] for n in names) if names else '')
            out.append((nm,(p['mods'] if p else [])+tm, fl, p, reqs))
            gl,cl=gloves_for(a),cons_for(a)
            for worn in [[g] for g in gl]+[[c] for c in cl]+[[g,c] for g in gl for c in cl]:
                out.append((nm+''.join('+'+w['item'].split(':')[1] for w in worn),(p['mods'] if p else [])+tm+[m for w in worn for m in w['mods']],fl,p,reqs+[(('item',w['item']),1) for w in worn if w['item'] in GLOVES]))
    return out
def column_rates(a,st,opt,mlev,cb):
    name,mods,fl,p,reqs=cb
    r=rates(a,st,opt,mlev,extra=mods,tablets=fl)
    if p:
        ch=p['charges']   # potionCharges modifiers ignored here (none in base game skilling)
        r['items'][p['item']]=r['items'].get(p['item'],0)-r['aps']/ch
    return r
# ---- extra catalog: potion tiers, tablets, shop items
EXTRA=[]
herb=[a for a in ACTIONS if a.skill=='melvorD:Herblore']
for a in herb:
    rec=next(r for r in SK['melvorD:Herblore']['recipes'] if fid(r['id'],r['_ns'])==a.id)
    a.extra['ptier']=0; a.outputs={rec['potionIDs'][0]:1}
    for t in (1,2,3):
        b=Action(**{k:getattr(a,k) for k in a.__slots__}); b.extra=dict(a.extra,ptier=t,req_mxp=X(TIER_ML[t]))
        b.outputs={rec['potionIDs'][t]:1}; EXTRA.append(b)
for a in ACTIONS:
    if a.skill=='melvorD:Summoning':
        a.extra['req_marks']=(a.id,1)
SHOPITEM=[]
for pid,p in SHOP.items():
    its=p.get('contains',{}).get('items',[])
    if not its or p.get('contains',{}).get('modifiers'): continue
    cur=p['cost'].get('currencies',[])
    if p['cost'].get('items') or len(cur)!=1 or cur[0]['type']!='Fixed' or cur[0]['currency']!='melvorD:GP': continue
    if p.get('purchaseRequirements') and any(u['type'] not in('SkillLevel',) for u in p['purchaseRequirements']): continue
    SHOPITEM.append({'id':pid,'gp':cur[0]['cost'],'items':{i['id']:i['quantity'] for i in its},
                     'req':[(('xp',u['skillID']),X(u['level'])) for u in p.get('purchaseRequirements',[]) if u['type']=='SkillLevel']})
for g in GLOVES.values(): SHOPITEM.append({'id':g['pid'],'gp':g['gp'],'items':{g['item']:g['n']},'req':[]})
ACTIONS2=ACTIONS+EXTRA
if __name__=='__main__':
    n=sum(len(combos(a)) for a in ACTIONS2); print('columns',n,'potion skills',len(POTIONS),'shop items',len(SHOPITEM))
    for a in [ACTIONS[0]]+[x for x in ACTIONS if x.skill.endswith('Thieving')][:1]:
        for cb in combos(a)[:40]: print(a, cb[0], cb[4])
