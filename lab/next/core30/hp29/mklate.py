#!/usr/bin/env python3
"""mklate.py <out.json>: for every state of ev/late: two skills, two items, a dungeon at random, each alone and five pairs of them; out.idx.json: what belongs together"""
import json,os,random,sys,glob
random.seed(99127); T=json.load(open('/tmp/m17/dist_664/tables.json')); X=T['xpt']; P='/tmp/m17/pl80/'
def secs(n): return json.load(open(P+n+'.json'))['seconds']
items=[n[5:-5] for n in os.listdir(P) if n.startswith('item_')]; items=[i for i in items if 36000<secs('item_'+i)<720000]
full={x.split(':',1)[1]:x for x in T['items']}; items=[i for i in items if i in full]; dn={d['id'].split(':',1)[1]:d['id'] for d in T['dung']}
dung=[d for d in dn if os.path.exists(P+'dung_'+d+'.json') and 36000<secs('dung_'+d)<1.1e6]; print(len(items),len(dung)); L=[]; I=[]
S='Agility Astrology Cooking Crafting Firemaking Fishing Fletching Herblore Magic Mining Runecrafting Smithing Summoning Thieving Woodcutting Attack Strength Defence Hitpoints Ranged Prayer Slayer'.split()
for f in sorted(glob.glob('/tmp/m17/ev/late/*_*.json')):
    st=json.load(open(f))['state']; lv=lambda s: max(1,sum(x<=st['xp'].get('melvorD:'+s,0)+1e-6 for x in X)); q=[s for s in S if lv(s)<93]
    if len(q)<2: q=[s for s in S if lv(s)<99]
    a,b=random.sample(q,2) if len(q)>1 else (q[0],q[0]); lev=lambda s: random.choice([99,99,min(99,max(lv(s)+12,60))]); have=st['items']; it=[i for i in items if not have.get(full[i])]; i1,i2=random.sample(it,2); d=random.choice(dung)
    G=[{'t':'level','skill':'melvorD:'+a,'level':lev(a)},{'t':'level','skill':'melvorD:'+b,'level':lev(b)},{'t':'item','item':full[i1],'qty':1},{'t':'item','item':full[i2],'qty':1},{'t':'dungeon','dungeon':dn[d],'qty':1}]
    at=len(L); L+=[[f,[g]] for g in G]
    for x,y in ((0,1),(0,2),(2,4),(1,4),(2,3)): I.append([len(L),at+x,at+y]); L.append([f,[G[x],G[y]]])
json.dump(L,open(sys.argv[1],'w')); json.dump(I,open(sys.argv[1].replace('.json','.idx.json'),'w')); print(len(L),len(I)); n=lambda g:(g.get('skill') or g.get('item') or g.get('dungeon')).split(':')[1]+str(g.get('level',''))
for f,g in L[:200:10]: pass
for k in range(0,len(L),10): print(L[k][0].split('/')[-1][:-5],[n(L[k+j][1][0]) for j in range(5)])
