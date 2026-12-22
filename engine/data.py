"""Generic game-data layer: loads Melvor base-game data (1.3.1, no DLC) and compiles a
uniform ACTION CATALOG. Every skill action becomes the same structure, so the planner
never needs skill-specific code paths beyond this compiler."""
import bisect, json, math
from collections import defaultdict
import os
G=os.environ.get('MELVOR_DATA') or (os.path.join(os.path.dirname(os.path.abspath(__file__)),'gamedata') if os.path.isdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gamedata')) else '/home/user/game/')
if not G.endswith(('/','\\')): G+='/'
def _load():
    D=json.load(open(G+'melvorDemo.json'))['data']; F=json.load(open(G+'melvorFull.json'))['data']
    sk=defaultdict(lambda: defaultdict(list)); ns={}
    for src,nsn in ((D,'melvorD'),(F,'melvorF')):
        for s in src.get('skillData',[]):
            for k,v in s['data'].items():
                if isinstance(v,list): sk[s['skillID']][k]+= [dict(x,_ns=nsn) if isinstance(x,dict) else x for x in v]
                else: sk[s['skillID']][k]=v
    def cat(key): return D.get(key,[])+F.get(key,[])
    items={}
    for src,nsn in ((D,'melvorD'),(F,'melvorF')):
        for it in src.get('items',[]): items[nsn+':'+it['id']]=dict(it,_ns=nsn)
    shop={}
    for src,nsn in ((D,'melvorD'),(F,'melvorF')):
        for p in src.get('shopPurchases',[]): shop[nsn+':'+p['id']]=dict(p,_ns=nsn)
    return D,F,sk,items,shop,cat
D,F,SK,ITEMS,SHOP,cat=_load()

def xp_table(n=121):
    t=[0]; s=0
    for l in range(1,n):
        s+=math.floor(l+300*2**(l/7)); t.append(math.floor(s/4))
    return t
XPT=xp_table()
def X(L): return XPT[L-1]
def level(x,cap=99):
    return max(1,min(cap,bisect.bisect_right(XPT,x)))
def sells(i): it=ITEMS.get(i,{}); return it.get('sellsFor',{}).get('price',0) if isinstance(it.get('sellsFor'),dict) else it.get('sellsFor',0) or 0

class Action:
    __slots__=('id','skill','name','level','base_ms','mint','xp','inputs','outputs','gp','mastery','kind','extra','alt')
    def __init__(s,**k):
        s.extra={}; s.alt=None; s.gp=0; s.inputs={}; s.outputs={}; s.mastery=True
        for a,b in k.items(): setattr(s,a,b)
    def __repr__(s): return f"<{s.skill.split(':')[1]}:{s.name} L{s.level}>"
def fid(x,ns): return x if ':' in x else ns+':'+x
def costs(lst): return {c['id']:c['quantity'] for c in lst or []}

def compile_actions():
    A=[]
    S=lambda n:'melvorD:'+n
    for t in SK[S('Woodcutting')]['trees']:
        A.append(Action(id=fid(t['id'],t['_ns']),skill=S('Woodcutting'),name=t['id'],level=t['level'],base_ms=t['baseInterval'],
            mint='actual',xp=t['baseExperience'],outputs={t['productId']:1},kind='gather'))
    areas=SK[S('Fishing')]['areas']
    for f in SK[S('Fishing')]['fish']:
        fidn=fid(f['id'],f['_ns']); ar=[a for a in areas if fidn in a['fishIDs'] or f['productId'] in a['fishIDs']]
        if not ar: continue
        a=ar[0]; fc=a['fishChance']/100; jc=a['junkChance']/100; sc=a['specialChance']/100
        A.append(Action(id=fidn,skill=S('Fishing'),name=f['id'],level=f['level'],base_ms=(f['baseMinInterval']+f['baseMaxInterval'])/2,
            mint='actual',xp=f['baseExperience']*(fc+sc)+jc,outputs={f['productId']:fc},kind='gather',extra={'area':a['id'],'fc':fc,'jc':jc,'sc':sc,'bxp':f['baseExperience']}))
    for r in SK[S('Mining')]['rockData']:
        A.append(Action(id=fid(r['id'],r['_ns']),skill=S('Mining'),name=r['id'],level=r['level'],base_ms=3000,mint='actual',
            xp=r['baseExperience'],outputs={r['productId']:r.get('baseQuantity',1)},kind='mining',extra={'respawn':r['baseRespawnInterval'],'cat':r.get('category')}))
    for l in SK[S('Firemaking')]['logs']:
        A.append(Action(id=fid(l['id'],l['_ns']),skill=S('Firemaking'),name=l['id'],level=l['level'],base_ms=l['baseInterval'],
            mint=0.6*l['baseInterval'],xp=l['baseExperience'],inputs={l['logID']:1},outputs={'melvorD:Coal_Ore':0.4},kind='artisan',
            extra={'bonfire':(l['baseBonfireInterval'],l['bonfireXPBonus'],l.get('bonfireCost',10))}))
    for r in SK[S('Cooking')]['recipes']:
        A.append(Action(id=fid(r['id'],r['_ns']),skill=S('Cooking'),name=r['id'],level=r['level'],base_ms=r['baseInterval'],
            mint=0.85*r['baseInterval'],xp=r['baseExperience'],inputs=costs(r['itemCosts']),outputs={r['productID']:r.get('baseQuantity',1)},
            kind='cooking',extra={'cat':r['categoryID'],'perfect':r.get('perfectCookID')}))
    fixed={'Smithing':(2000,1700),'Fletching':(2000,1300),'Crafting':(3000,1650),'Runecrafting':(2000,1700),'Herblore':(2000,1700),'Summoning':(5000,4850)}
    for sn,(iv,mi) in fixed.items():
        for r in SK[S(sn)]['recipes']:
            if r.get('realm','melvorD:Melvor')!='melvorD:Melvor': continue
            ins=costs(r.get('itemCosts')); alt=None
            if r.get('alternativeCosts'): alt=[(costs(c['itemCosts']),c.get('quantityMultiplier',1)) for c in r['alternativeCosts']]
            if sn=='Summoning' and r.get('nonShardItemCosts'): alt=[({**ins, x:math.ceil(1000/max(20,sells(x)))},1) for x in r['nonShardItemCosts']]
            prod=r.get('productID') or (r.get('potionIDs') or [None])[0]
            if sn=='Herblore': prod=r['potionIDs'][0]
            a=Action(id=fid(r['id'],r['_ns']),skill=S(sn),name=r['id'],level=r['level'],base_ms=iv,mint=mi,xp=r['baseExperience'],
                inputs=ins,outputs={prod:r.get('baseQuantity',1)},kind='artisan')
            a.extra={'cat':r.get('categoryID'),'subcats':set(r.get('subcategories',[]))|({r['subcategoryID']} if r.get('subcategoryID') else set())}
            if alt:
                # expand alternatives into separate catalog entries (same mastery id)
                for j,(c,qm) in enumerate(alt):
                    b=Action(**{k:getattr(a,k) for k in a.__slots__}); b.inputs=c; b.outputs={prod:r.get('baseQuantity',1)*qm}
                    b.alt=j; A.append(b)
            else: A.append(a)
    for n in SK[S('Thieving')]['npcs']:
        gp=sum(c['quantity'] for c in n.get('currencyDrops',[]) if c['id']=='melvorD:GP')
        A.append(Action(id=fid(n['id'],n['_ns']),skill=S('Thieving'),name=n['id'],level=n['level'],base_ms=3000,mint='actual',
            xp=n['baseExperience'],gp=(gp+1)/2,kind='thieving',extra={'perception':n['perception']}))
    for c in SK[S('Astrology')]['recipes']:
        A.append(Action(id=fid(c['id'],c['_ns']),skill=S('Astrology'),name=c['id'],level=c['level'],base_ms=3000,mint='actual',
            xp=c['baseExperience'],outputs={'melvorF:Stardust':0.05},kind='gather'))
    for sp in SK[S('Magic')]['altSpells']:
        A.append(Action(id=fid(sp['id'],sp['_ns']),skill=S('Magic'),name=sp['id'],level=sp['level'],base_ms=2000,mint=2000,
            xp=sp['baseExperience'],inputs=costs(sp['runesRequired']),kind='altmagic',mastery=False,extra={'spell':sp}))
    for o in SK[S('Agility')]['obstacles']:
        if o.get('realm','melvorD:Melvor')!='melvorD:Melvor': continue
        A.append(Action(id=fid(o['id'],o['_ns']),skill=S('Agility'),name=o['id'],level=1,base_ms=o['baseInterval'],mint='actual',
            xp=o['baseExperience'],gp=o.get('gpReward',0) if isinstance(o.get('gpReward',0),(int,float)) else 0,kind='agility',
            extra={'category':o['category'],'cost':o.get('itemCosts',[]),'gpCost':o.get('gpCost',0)}))
    return A
ACTIONS=compile_actions()
SKILLS=sorted(set(a.skill for a in ACTIONS))
def mastery_actions(s):
    seen={}
    for a in ACTIONS:
        if a.skill==s and a.mastery: seen.setdefault(a.id,a)
    return list(seen.values())
NM={s:len(mastery_actions(s)) for s in SKILLS}
if __name__=='__main__':
    for s in SKILLS: print(s, sum(a.skill==s for a in ACTIONS),'actions', NM[s],'masteries')
    print(len(ACTIONS),'actions total')
