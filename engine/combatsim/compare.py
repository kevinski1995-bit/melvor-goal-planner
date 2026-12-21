import sys,json,subprocess
sys.path.insert(0,__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..'))
import combat as c
D='melvorD:'
def L(a=1,s=1,d=1,h=10,r=1,m=1,p=1):
    return {'Attack':a,'Strength':s,'Defence':d,'Hitpoints':h,'Ranged':r,'Magic':m,'Prayer':p}
cases=[
 ('Chicken lvl1 unarmed','Chicken',L(),[],'Stab',None),
 ('Cow 10/10/10 bronze sword','Cow',L(10,10,10,15),['Bronze_Sword'],'Stab',None),
 ('Golbin 20/20/20 iron scim','Golbin',L(20,20,20,20),['Iron_Scimitar','Iron_Shield','Iron_Helmet','Iron_Platebody'],'Slash',None),
 ('Skeleton 40/40/40 mithril','Skeleton',L(40,40,40,40),['Mithril_Scimitar','Mithril_Shield','Mithril_Helmet','Mithril_Platebody','Mithril_Platelegs'],'Slash',None),
 ('Hill Giant 50/50/50 adamant','HillGiant',L(50,50,50,50),['Adamant_Scimitar','Adamant_Shield','Adamant_Helmet','Adamant_Platebody','Adamant_Platelegs','Adamant_Boots'],'Slash',None),
 ('Moss Giant 60/60/60 rune','MossGiant',L(60,60,60,60),['Rune_Scimitar','Rune_Shield','Rune_Helmet','Rune_Platebody','Rune_Platelegs','Rune_Boots'],'Slash',None),
 ('Cow ranged 10 oak shortbow','Cow',L(1,1,10,15,10),['Oak_Shortbow','Bronze_Arrows'],'Accurate',None),
 ('Golbin ranged 30 willow','Golbin',L(1,1,30,30,30),['Willow_Shortbow','Iron_Arrows'],'Rapid',None),
 ('Cow magic 10 wind strike','Cow',L(1,1,10,15,1,10),['Staff_of_Air'],'Magic','WindStrike'),
 ('Skeleton magic 40 fire bolt','Skeleton',L(1,1,40,40,1,40),['Staff_of_Fire'],'Magic','FireBolt'),
]
RUNES=[D+x for x in ['Air_Rune','Water_Rune','Earth_Rune','Fire_Rune','Mind_Rune','Chaos_Rune','Death_Rune','Blood_Rune']]
def ns(x):
    return D+x if D+x in c.ITEMS else 'melvorF:'+x
cfgs=[]
for n,mon,lv,eq,st,sp in cases:
    cfgs.append(dict(name=n,monster=D+mon,levels=lv,equip=[ns(e) for e in eq],style=D+st,spell=D+sp if sp else None,runes=RUNES if sp else [],food=D+'Shrimp',purchases=[D+'Auto_Eat_Tier_I'],ticks=360000))
json.dump(cfgs,open('cfgs.json','w'))
out=subprocess.run(['node',''+__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/run.js','cfgs.json'],capture_output=True,text=True).stdout.strip().split('\n')
real={}
for line in out:
    if line.startswith('{'): r=json.loads(line); real[r['name']]=r
    else: print(line)
print(f"{'Fall':32s} {'Kills/h echt':>12s} {'Kills/h wir':>11s} {'Abw.':>6s} | {'StilXP/h echt':>13s} {'wir':>8s} | Treffer/Gen. echt vs wir | Tode/h | Essen/h")
rows=[]
for n,mon,lv,eq,st,sp in cases:
    r=real.get(n); 
    if not r: print(n,'fehlt'); continue
    Lc={D+k:v for k,v in lv.items()}; Lc.setdefault(D+'Slayer',1)
    stats={}
    for e in c.EQUIP:
        if e['item'] in [ns(x) for x in eq]:
            for k,v in e['stats'].items(): stats[k]=stats.get(k,0)+v
    spell=c.SPELLS.get(D+sp) if sp else None
    f=c.fight(c.MON[D+mon],Lc,stats,st,spell)
    acc,mh,iv,at=c.player_offense(Lc,stats,st,spell)
    ours=f['kps']*3600 if f else 0
    sx_real=sum(v for k,v in r['xpPerHour'].items() if k in ('Attack','Strength','Defence','Ranged','Magic'))
    sx_our=sum(v for k,v in (f['xp'] if f else {}).items() if k!=D+'Hitpoints')*3600
    dev=(ours/r['killsPerHour']-1)*100 if r['killsPerHour'] else float('nan')
    print(f"{n:32s} {r['killsPerHour']:12.1f} {ours:11.1f} {dev:+5.0f}% | {sx_real:13.0f} {sx_our:8.0f} | acc {r['stats']['accuracy']}/{acc} mh {r['stats']['maxHit']}/{mh} iv {r['stats']['interval']}/{iv} | {r['deathsPerHour']} | {r['foodPerHour']} {r['err'] or ''}")
    rows.append(dict(case=n,real=r,ours=dict(kph=ours,acc=acc,maxhit=mh,interval=iv,style_xph=sx_our)))
json.dump(rows,open('compare_result.json','w'),indent=1)
print()
print(f"{'Fall':32s} {'GP/h echt':>9s} {'wir':>7s} | {'Schaden rein/h echt(Essen)':>26s} {'wir':>8s} | Knochen/h echt/wir")
for (n,mon,lv,eq,st,sp),row in zip(cases,rows):
    r=row['real']; Lc={D+k:v for k,v in lv.items()}; Lc.setdefault(D+'Slayer',1)
    stats={}
    for e in c.EQUIP:
        if e['item'] in [ns(x) for x in eq]:
            for k,v in e['stats'].items(): stats[k]=stats.get(k,0)+v
    f=c.fight(c.MON[D+mon],Lc,stats,st,c.SPELLS.get(D+sp) if sp else None)
    heal=c.FOOD[D+'Shrimp']*c.NUM
    b=c.MON[D+mon]['bones']
    print(f"{n:32s} {r['gpPerHour']:9.0f} {f['gp']*3600:7.0f} | {r['damageInPerHour']:12.0f} ({r['foodPerHour']*heal:6.0f} Essen) {f['dpsin']*3600:8.0f} | {r['lootPerHour'].get(b[0],0) if b else '-'} / {f['items'].get(b[0],0)*3600 if b else '-'}")
