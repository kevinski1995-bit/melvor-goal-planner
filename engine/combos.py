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
def combos(a):
    """list of (name, extra_mods, tablets(list of familiar dicts), potion or None, reqs)"""
    if a.kind=='combat':
        import fights; return fights.VARIANTS
    pots=[None]+[p for p in POTIONS.get(a.skill,[]) if rel(p['mods'],a)]
    tabs=[((),[],[])]
    fams=[f for f in FAMILIARS if a.skill in f['consume_skills'] or (a.skill in f['skills'])]
    for f in fams:
        if a.skill in f['consume_skills'] and rel(f['mods'],a): tabs.append(((f['id'],),[f],f['mods']))
        elif a.skill in f['skills']: tabs.append(((f['id'],),[f],f['mods']))   # equipped only for 2.5x marks
    for s in SYNERGIES:
        if not s['mods'] or not rel(s['mods'],a): continue
        fa,fb=FAM_BY_ID[s['a']],FAM_BY_ID[s['b']]
        if a.skill not in fa['consume_skills'] and a.skill not in fb['consume_skills']: continue
        tabs.append(((fa['id'],fb['id']),[fa,fb],fa['mods']+fb['mods']+s['mods']))
    out=[]
    for p in pots:
        for names,fl,tm in tabs:
            reqs=[]
            if len(fl)==2:
                reqs=[(('marks',fl[0]['id']),MARK_LEVELS[fl[1]['tier']]),(('marks',fl[1]['id']),MARK_LEVELS[fl[0]['tier']])]
            nm=(p['item'].split(':')[1] if p else '')+('+'+'+'.join(n.split(':')[1] for n in names) if names else '')
            out.append((nm,(p['mods'] if p else [])+tm, fl, p, reqs))
            for g in gloves_for(a): out.append((nm+'+'+g['item'].split(':')[1],(p['mods'] if p else [])+tm+g['mods'],fl,p,reqs+[(('item',g['item']),1)]))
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
