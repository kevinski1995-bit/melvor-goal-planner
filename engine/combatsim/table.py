"""Build a combat rate table with the real game engine (see README). Output: JSON lines."""
import sys,os,json,subprocess,math
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(HERE,'..'))
import combat as c, data
D='melvorD:'
def ns(x): return D+x if D+x in c.ITEMS else 'melvorF:'+x
REQ={e['item']:e['reqs'] for e in c.EQUIP}
def ok(items,lv):
    return all(lv.get(k[1].split(':')[1],1)>=data.level(v) for i in items for k,v in REQ.get(i,[]) if k[0]=='xp')
MELEE={'Bronze':'Bronze','Iron':'Iron','Steel':'Steel'}
def melee_set(t,w): return [ns(f'{t}_{w}')]+[ns(f'{t}_{p}') for p in ('Shield','Helmet','Platebody','Platelegs','Boots')]
RANGED=[('Normal_Shortbow','Bronze_Arrows',['Leather_Cowl','Leather_Body','Leather_Chaps','Leather_Boots','Leather_Vambraces']),
        ('Oak_Shortbow','Iron_Arrows',['Leather_Cowl','Leather_Body','Leather_Chaps','Leather_Boots','Leather_Vambraces']),
        ('Willow_Shortbow','Steel_Arrows',['Hard_Leather_Cowl','Hard_Leather_Body','Hard_Leather_Chaps','Hard_Leather_Boots','Hard_Leather_Vambraces'])]
WIZ=[['Green_Wizard_Hat','Green_Wizard_Robes','Green_Wizard_Bottoms','Green_Wizard_Boots'],['Blue_Wizard_Hat','Blue_Wizard_Robes','Blue_Wizard_Bottoms','Blue_Wizard_Boots']]
RUNES=[D+x for x in ['Air_Rune','Water_Rune','Earth_Rune','Fire_Rune','Mind_Rune','Chaos_Rune','Death_Rune','Blood_Rune','Body_Rune']]
MONS0=[D+'Plant',D+'Chicken',D+'Cow',D+'Golbin',D+'JuniorFarmer',D+'Skeleton',D+'FrozenArcher','melvorF:GooMonster']
MONS=[(x if ':' in x else (D+x if D+x in c.MON else 'melvorF:'+x)) for x in os.environ['MONS'].split(',')] if os.environ.get('MONS') else MONS0
# PROFILES: ';'-separated 'Attack=20,Strength=5,Defence=5,Hitpoints=15' (other combat skills = 1); overrides LEVELS
PROFILES=[dict((k,int(v)) for k,v in (kv.split('=') for kv in p.split(','))) for p in os.environ['PROFILES'].split(';')] if os.environ.get('PROFILES') else None
OUT=os.environ.get('OUT','combat_rates.jsonl')
LEVELS=[int(x) for x in os.environ.get('LEVELS','1,5,10,15,20,25,30,35,40').split(',')]
HOURS=float(os.environ.get('HOURS','5'))
cfgs=[]
PROFS=PROFILES or [{'Attack':L,'Strength':L,'Defence':L,'Hitpoints':max(10,L),'Ranged':L,'Magic':L} for L in LEVELS]
for pr in PROFS:
    lv={'Attack':1,'Strength':1,'Defence':1,'Hitpoints':10,'Ranged':1,'Magic':1,'Prayer':1,'Slayer':1}; lv.update(pr); L=max(lv['Attack'],lv['Ranged'],lv['Magic'])
    sets=[]
    for t in MELEE:
        for w,st in (('Sword','Stab'),('Scimitar','Slash'),('Scimitar','Block')):
            sets.append((melee_set(t,w),D+st,None,t+' '+w))
    for bow,ar,arm in RANGED:
        for st in ('Accurate','Rapid','Longrange'):
            sets.append(([ns(bow),ns(ar)]+[ns(a) for a in arm],D+st,None,bow))
    sp=max((s for s in c.STD_SPELLS if s['level']<=lv['Magic'] and 'Strike' in s['id'] or s['level']<=lv['Magic'] and 'Bolt' in s['id']),key=lambda s:(s['maxHit'],s['level']))
    for w in WIZ:
        sets.append(([ns('Staff_of_Air')]+[ns(a) for a in w],D+'Magic',sp['id'],w[0].split('_')[0]+' wizard'))
    for items,st,spell,label in sets:
        if not ok(items,lv): continue
        for m in MONS:
            cfgs.append(dict(name=f'{m}|{st}|{json.dumps(lv,sort_keys=True)}|{label}',monster=m,levels=lv,equip=items,style=st,spell=spell,runes=RUNES if spell else [],
                             food=D+'Shrimp',purchases=[D+'Auto_Eat_Tier_I'],ticks=int(HOURS*72000)))
print(len(cfgs),'configs',file=sys.stderr)
NP=int(os.environ.get('NPROC',os.cpu_count() or 4))
os.makedirs(os.path.join(HERE,'table'),exist_ok=True)
procs=[]
for k in range(NP):
    fn=f'/tmp/cs_{OUT}_{k}.json'; json.dump(cfgs[k::NP],open(fn,'w'))
    procs.append(subprocess.Popen(['node',os.path.join(HERE,'run.js'),fn],stdout=subprocess.PIPE,text=True))
res={}
for p in procs:
    for line in p.communicate()[0].split('\n'):
        if line.startswith('{'): r=json.loads(line); res[r['name']]=r
out=open(os.path.join(HERE,'table',OUT),'w')
for cf in cfgs:
    r=res.get(cf['name'],{'err':'missing'})
    row=dict(monster=cf['monster'],style=cf['style'],levels=cf['levels'],equipment=cf['equip'],spell=cf['spell'],food=cf['food'],purchases=cf['purchases'],
             hours=HOURS,selected=r.get('selected'),err=r.get('err'),killsPerHour=r.get('killsPerHour'),xpPerHour=r.get('xpPerHour'),
             damageInPerHour=r.get('damageInPerHour'),foodHealPerHour=r.get('foodHealPerHour'),regenPerHour=r.get('regenPerHour'),
             foodPerHour=r.get('foodPerHour'),deathsPerHour=r.get('deathsPerHour'),gpPerHour=r.get('gpPerHour'),lootPerHour=r.get('lootPerHour'),stats=r.get('stats'))
    out.write(json.dumps(row)+'\n')
out.close(); print('written',len(cfgs),file=sys.stderr)
