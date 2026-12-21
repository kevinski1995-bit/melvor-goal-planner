"""Expected item/GP sources for every action (mean model), straight from the game data
and the reward code of 1.3.1:
- thieving: 75% common loot table, general rare items, area uniques (0.2%), NPC unique
  (pickpocket chance), GP uniform 1..max
- woodcutting: bird nest randomProducts; all gathering skills: rareDrops (rings etc.)
- mining: 1% random gem per ore on gem-giving rocks (randomGems table)
- fishing: junk / special tables; firemaking: coal, ash, stardust, fire spirit
- astrology: stardust / golden stardust
- alt magic: superheat (bars), alchemy (GP), rags to riches (gems), bones, holy dust, urns, essence
- zero-time conversions: opening chests/nests/sacks (drop tables), item upgrades, shop items"""
import json
from data import *
D0=json.load(open(G+'melvorDemo.json'))['data']; F0=json.load(open(G+'melvorFull.json'))['data']
def table_ev(drops,key='itemID'):
    tw=sum(d['weight'] for d in drops) or 1
    out={}
    for d in drops:
        q=(d.get('minQuantity',1)+d.get('maxQuantity',1))/2
        out[d[key]]=out.get(d[key],0)+d['weight']/tw*q
    return out
RANDOM_GEMS=table_ev(D0['randomGems'])
FISH_SPECIAL=table_ev(SK['melvorD:Fishing']['specialItems'][0]['drops'])
JUNK=SK['melvorD:Fishing'].get('junkItemIDs',[])
def add(d,i,q): d[i]=d.get(i,0)+q
def patch_actions(ACTIONS):
    th=SK['melvorD:Thieving']; areas=th['areas']; gen=th['generalRareItems']
    for a in ACTIONS:
        s=a.skill.split(':')[1]
        a.extra.setdefault('side',{})      # extra expected outputs per successful action
        side=a.extra['side']
        if s=='Thieving':
            n=next(x for x in th['npcs'] if fid(x['id'],x['_ns'])==a.id)
            if n.get('lootTable'):
                a.extra['loot']={i:0.75*q for i,q in table_ev(n['lootTable']).items()}
            for g in gen:
                if 'npcs' in g and a.id not in g['npcs']: continue
                add(side,g['itemID'],g['chance']/100)
            ar=next((x for x in areas if a.id in x['npcIDs']),None)
            if ar:
                a.extra['auniq']={u['id']:0.2/100*u['quantity'] for u in ar.get('uniqueDrops',[])}
            if n.get('uniqueDrop'): a.extra['npc_unique']=(n['uniqueDrop']['id'],n['uniqueDrop']['quantity'])
            a.extra['gpmax']=sum(c['quantity'] for c in n.get('currencyDrops',[]) if c['id']=='melvorD:GP')
        if s=='Woodcutting':
            for rp in SK['melvorD:Woodcutting'].get('randomProducts',[]): add(side,rp['itemID'],rp['chance']/100*rp.get('quantity',1))
        if s=='Mining':
            r=next(x for x in SK['melvorD:Mining']['rockData'] if fid(x['id'],x['_ns'])==a.id)
            if r.get('giveGems'):
                a.extra['gems']={i:0.01*q for i,q in RANDOM_GEMS.items()}
        if s=='Fishing':
            fc=a.extra.get('fc',0); sc=a.extra.get('sc',0); jc=a.extra.get('jc',0)
        if s=='Firemaking':
            a.outputs={}
            for p in SK['melvorD:Firemaking'].get('primaryProducts',[])+SK['melvorD:Firemaking'].get('secondaryProducts',[]):
                q=p.get('quantity',1)
                if p.get('quantityScaling',{}).get('type')=='BaseInterval': q=max(1,a.base_ms*p['quantityScaling']['factor'])
                add(side,p['itemID'],p['chance']/100*q)
        if s=='Astrology':
            a.outputs={}
            for p in SK['melvorD:Astrology']['baseRandomItemChances']: add(side,p['itemID'],p['chance']/100)
        # generic rare drops of every skill (rings, signet halves, ...)
        for rd in SK[a.skill].get('rareDrops',[]):
            ch=rd['chance']
            if ch.get('type')=='Fixed': c=ch['chance']
            elif ch.get('type')=='LevelScaling': c=min(ch['maxChance'],ch.get('baseChance',0)+ch['scalingFactor']*99*99)  # optimistic at max level
            else: c=0
            add(side,rd['itemID'],c/100*rd.get('quantity',1))
    # fishing: area tables (fish chance already in outputs); junk + special
    for a in ACTIONS:
        if a.skill=='melvorD:Fishing':
            ar=next(x for x in SK['melvorD:Fishing']['areas'] if x['id']==a.extra['area'])
            jc=ar['junkChance']/100; sc=ar['specialChance']/100
            a.extra['junk']={j:1/len(JUNK) for j in JUNK}; a.extra['special']=FISH_SPECIAL
# ---------------- alt magic expansion: concrete spell columns
def altmagic_columns(ACTIONS):
    out=[]
    smith=[r for r in SK['melvorD:Smithing']['recipes'] if r['categoryID']=='melvorD:Bars']
    base=[a for a in ACTIONS if a.kind=='altmagic']
    for a in base:
        sp=a.extra['spell']; runes={c['id']:c['quantity'] for c in sp['runesRequired']}
        kind=sp['specialCost']['type']; prod=sp['produces']; ratio=sp['productionRatio']
        def mk(name,ins,outs,gp=0):
            b=Action(**{k:getattr(a,k) for k in a.__slots__}); b.extra=dict(a.extra,spellvar=name)
            b.inputs=dict(runes); [add(b.inputs,i,q) for i,q in ins.items()]; b.outputs=outs; b.gp=gp; out.append(b)
        fixed={c['id']:c['quantity'] for c in sp.get('fixedItemCosts',[])}
        if kind=='BarIngredientsWithCoal' or kind=='BarIngredientsWithoutCoal':
            for r in smith:
                ins={c['id']:c['quantity'] for c in r['itemCosts'] if not(kind=='BarIngredientsWithoutCoal' and c['id']=='melvorD:Coal_Ore')}
                mk(r['id'],ins,{r['productID']:ratio})
        elif prod=='GP':
            mk('alch',{'ANY_ITEM':1},{},gp=ratio)     # gp = ratio x sale price of consumed item (handled in LP)
        elif prod=='RandomGem':
            if kind=='JunkItem':
                for j in JUNK: mk('r2r_'+j,{j:1},dict(RANDOM_GEMS))
            else: mk('r2r_coal',fixed,dict(RANDOM_GEMS))
        elif kind=='AnyItem':
            mk('essence',{'ANY_ITEM':1},{prod:ratio})
        else:
            mk(prod,fixed,{prod:ratio})
    return out
# ---------------- zero-time conversions
def conversions():
    conv=[]
    for src in (D0,F0):
        for it in src['items']:
            if it.get('dropTable'):
                iid=('melvorD:' if src is D0 else 'melvorF:')+it['id']
                conv.append({'id':'open:'+iid,'in':{iid:1},'out':table_ev(it['dropTable']),'gp':0})
        for u in src.get('itemUpgrades',[]):
            if u.get('isDowngrade'): continue
            gp=sum(c['quantity'] for c in u.get('currencyCosts',[]) if c['id']=='melvorD:GP')
            conv.append({'id':'upg:'+u['upgradedItemID'],'in':{c['id']:c['quantity'] for c in u['itemCosts']},'out':{u['upgradedItemID']:1},'gp':-gp})
    return conv
CONV=conversions()
if __name__=='__main__':
    patch_actions(ACTIONS)
    for a in ACTIONS:
        if a.extra['side'] and a.name in('Normal','MAN','BOB_THE_FARMER','Copper_Ore','Raw_Shrimp','Normal_Logs','Deedree'): print(a,{k.split(':')[1]:round(v,5) for k,v in a.extra['side'].items()})
    am=altmagic_columns(ACTIONS); print(len(am),'alt magic columns'); print(len(CONV),'conversions', CONV[0])
