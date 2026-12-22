"""Registry of every NON-COMBAT boost source of the base game, in two families:
 (1) per-action configuration (can be switched between actions at no cost):
     potion tier, summoning tablets / synergy, equipment per slot (rings, amulets,
     capes incl. skillcapes, gloves with charges, helmets ...)
 (2) global, permanent once obtained (B&B decides owned / banned):
     shop upgrades, astrology ranks (stardust), agility obstacles + pillars (GP/items,
     one per course slot), pets (found by chance -> mean model threshold)."""
import json
from combos import *
D0=json.load(open(G+'melvorDemo.json'))['data']; F0=json.load(open(G+'melvorFull.json'))['data']
GEAR_SLOTS=['Helmet','Platebody','Platelegs','Boots','Gloves','Cape','Amulet','Ring','Weapon','Shield','Enhancement1','Enhancement2','Enhancement3']
def _gear():
    g=[]
    for iid,it in ITEMS.items():
        vs=[s for s in it.get('validSlots',[]) if s in GEAR_SLOTS]
        if not vs or not it.get('modifiers') or it.get('itemType')=='Potion' or iid.split(':')[1].startswith('Summoning_Familiar'): continue
        mods=parse_mods(it['modifiers'])
        reqs=[]
        for u in it.get('equipRequirements',[]):
            if u['type']=='SkillLevel': reqs.append((('xp',u['skillID']),X(u['level'])))
            else: reqs.append((('unsupported',u['type']),1))
        g.append({'item':iid,'slot':'EnhancementS' if len(vs)==3 else vs[0],'mods':mods,'reqs':reqs+[(('item',iid),1)],'charges':it.get('charges'),
                  'consumes':{'melvorD:'+c['type'][:-6] for c in it.get('consumesChargesOn',[]) if c.get('type','').endswith('Action')}})
    return g
GEAR=_gear()
def gear_options(a,maxopt=12):
    per={}
    for g in GEAR:
        if rel(g['mods'],a): per.setdefault(g['slot'],[]).append(g)
    opts=[[]]
    for slot,cands in per.items():
        new=[]
        for o in opts:
            new.append(o)
            for c in cands: new.append(o+[c])
        opts=new
        if len(opts)>maxopt*4: break
    # keep the empty set, every single item, and the 'all slots filled' sets with most items
    opts.sort(key=lambda o:-len(o))
    keep=[[]]+[[g] for c in per.values() for g in c]+[o for o in opts if len(o)>1][:maxopt]
    seen=set(); out=[]
    for o in keep:
        k=tuple(sorted(x['item'] for x in o))
        if k not in seen: seen.add(k); out.append(o)
    return out
# ---------------- global boosts
GLOBAL={}
for pid,mods in SHOP_BOOST.items():
    GLOBAL['shop:'+pid]={'kind':'shop','pid':pid,'mods':mods}
for c in SK['melvorD:Astrology']['recipes']:
    cid=fid(c['id'],c['_ns'])
    for kind,item in (('standardModifiers','melvorF:Stardust'),('uniqueModifiers','melvorF:Golden_Stardust')):
        for mi,m in enumerate(c.get(kind,[])):
            req=[(('mxp',cid),X(u['level'])) for u in m.get('unlockRequirements',[]) if u['type']=='MasteryLevel']
            for r in range(m['maxCount']):
                GLOBAL[f'astro:{cid}:{kind[0]}{mi}:{r+1}']={'kind':'astro','mods':parse_mods(m['modifiers']),
                    'cost':{item:m['costs'][r]},'reqs':req,'prev':(f'astro:{cid}:{kind[0]}{mi}:{r}' if r else None)}
slots=SK['melvorD:Agility']['courses'][0]['obstacleSlots']
for o in SK['melvorD:Agility']['obstacles']:
    if o.get('realm','melvorD:Melvor')!='melvorD:Melvor': continue
    oid=fid(o['id'],o['_ns']); lv=slots[o['category']]['level']
    if lv>99: continue
    GLOBAL['agi:'+oid]={'kind':'agility','group':('agi',o['category']),'mods':parse_mods(o.get('modifiers',{})),
        'cost':{**{c['id']:c['quantity'] for c in o.get('itemCosts',[])}},
        'gp':sum(c['quantity'] for c in o.get('currencyCosts',[]) if c['id']=='melvorD:GP'),
        'reqs':[(('xp','melvorD:Agility'),X(lv))]+[(('xp',u['skillID']),X(u['level'])) for u in o.get('skillRequirements',[]) if u['type']=='SkillLevel']}
for p in SK['melvorD:Agility']['pillars']:
    if p.get('realm','melvorD:Melvor')!='melvorD:Melvor': continue
    GLOBAL['pillar:'+p['id']]={'kind':'agility','group':('pillar',0),'mods':parse_mods(p.get('modifiers',{})),
        'cost':{c['id']:c['quantity'] for c in p.get('itemCosts',[])},
        'gp':sum(c['quantity'] for c in p.get('currencyCosts',[]) if c['id']=='melvorD:GP'),
        'reqs':[(('xp','melvorD:Agility'),X(99))]}
for p in D0['pets']+F0['pets']:
    if p.get('skillID') and p.get('modifiers'):
        GLOBAL['pet:'+p['id']]={'kind':'pet','skill':p['skillID'],'mods':parse_mods(p['modifiers']),'reqs':[(('pet',p['id']),1)]}
def pet_rate(a,r,lvl=99):
    """expected pets per second: chance per action = interval(s) * virtual level / 250000 %"""
    return r['aps']*min(1,(r['I']/1000)*lvl/25000000)
if __name__=='__main__':
    import collections
    print(len(GEAR),'gear items;', collections.Counter(v['kind'] for v in GLOBAL.values()))
    a=ACTIONS[0]; print([[x['item'].split(':')[1] for x in o] for o in gear_options(a)])
