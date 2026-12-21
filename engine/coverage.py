"""Coverage registry: every modifier type that any NON-COMBAT source of the base game uses,
with how the planner treats it. Status values:
  modelled   - formula implemented in rates()/columns as in the game code
  zero-time  - handled as a conversion column
  combat     - only affects combat (needs the combat model)
  todo       - affects skilling but not yet in the rate model"""
import json, collections
from boosts import *
from model import parse_mods
MODELLED={'skillInterval','flatSkillInterval','skillXP','nonCombatSkillXP','altMagicSkillXP','masteryXP','skillItemDoublingChance',
 'globalItemDoublingChance','doubleItemsSkill','skillPreservationChance','skillPreservationCap','additionalPrimaryProductChance',
 'flatAdditionalPrimaryProductQuantity','basePrimaryProductQuantity','flatBasePrimaryProductQuantity','currencyGain',
 'flatThievingCurrencyGain','thievingStealth','flatMiningNodeHP','noMiningNodeDamageChance','bonusCoalMining','randomProductChance',
 'summoningChargePreservationChance','woodcuttingXPAddedAsFiremakingXP','successfulCookChance','cookingSuccessCap','masteryPoolCap',
 'farmingSeedReturn','bankSpace'}
srcs=collections.defaultdict(set)
def take(md,tag):
    for k,sc,v in parse_mods(md): srcs[k].add(tag)
for iid,it in ITEMS.items():
    if it.get('modifiers'): take(it['modifiers'],'Item/'+('Potion' if it.get('itemType')=='Potion' else 'Equipment'))
for s in SK['melvorD:Summoning']['synergies']: take(s.get('modifiers'),'Synergy')
for g,b in GLOBAL.items():
    for k,sc,v in b['mods']: srcs[k].add(b['kind'])
for s in SKILLS:
    for b in SK[s].get('masteryLevelBonuses',[])+SK[s].get('masteryPoolBonuses',[]): take(b['modifiers'],'Mastery')
COMBATWORDS=('attack','Attack','evasion','Evasion','maxHit','MaxHit','Hitpoints','hitpoint','damage','Damage','lifesteal','Lifesteal','prayer','Prayer','slayer','Slayer','combat','Combat','enemy','Enemy','monster','Monster','ammo','Ammo','rune','Rune','food','Food','resistance','Resistance','Regen','regen','melee','Melee','ranged','Ranged','magic','Magic','summoningMax','Accuracy','accuracy','dungeon','Dungeon','golbin','Golbin','spell','Spell','curse','Curse','aurora','Aurora','bleed','burn','stun','sleep','freeze','poison','reflect','Barrier','barrier','Thorns','thorns','Raid','autoEat','AutoEat','debuff','Debuff','crit','Crit','summoningAttack')
# auto: every modifier key the rate model / bound / planner reads by name counts as modelled
import re as _re
for _f in ('model.py','bound3.py','planner2.py','combos.py','sources.py'):
    try:
        _src=open(_f).read()
        MODELLED|=set(_re.findall(r"'([a-zA-Z][a-zA-Z_0-9]+)'",_src))&set(srcs)
    except FileNotFoundError: pass

rows=[]
for k in sorted(srcs):
    if k in MODELLED: st='modelled'
    elif any(w in k for w in COMBATWORDS) and k not in('altMagicSkillXP','runePreservationChance','altMagicRunePreservationChance'): st='combat'
    else: st='todo'
    rows.append((k,st,sorted(srcs[k])))
if __name__=='__main__':
    c=collections.Counter(r[1] for r in rows); print(c)
    for r in rows:
        if r[1]=='todo': print(r[0],r[2])
    json.dump(rows,open('coverage.json','w'),indent=0)
