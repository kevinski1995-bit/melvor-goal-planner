# mkden.py <queue> <dist> <js> <tag> <seeds,..> <secs>: every skill alone and every pair of skills, for a new character (level 65) and for one like kko's (level 75): what does a second skill cost on top of the first?
import sys,json
q,dist,js,tag,seeds,secs=sys.argv[1:7]
G={s:[s] for s in ['Woodcutting','Fishing','Firemaking','Cooking','Mining','Smithing','Thieving','Fletching','Crafting','Runecrafting','Herblore','Agility','Summoning','Astrology','Magic']}
G['Melee']=['Attack','Strength','Defence']; G['Ranged']=['Ranged']; G['Prayer']=['Prayer']; G['Slayer']=['Slayer']
N=list(G); cases=[]; names=[]
dem=['Woodcutting','Fishing','Firemaking','Cooking','Mining','Smithing','Thieving','Fletching','Crafting','Runecrafting','Herblore','Agility','Summoning','Astrology']
sk=lambda s:'melvorD:'+s
for st,L in (('new',65),('/tmp/m17/ev/stC52.json',75)):
    for a in range(len(N)):
        for b in range(a,len(N)):
            g=[{'t':'level','skill':sk(s),'level':L} for s in G[N[a]]]+([{'t':'level','skill':sk(s),'level':L} for s in G[N[b]]] if b>a else [])
            cases.append([st,g]); names.append((('new' if st=='new' else 'C52'),N[a],N[b] if b>a else ''))
json.dump(cases,open('/tmp/m17/dencases.json','w')); json.dump(names,open('/tmp/m17/dennames.json','w'))
l=[]
for s in seeds.split(','):
    for i in range(len(cases)): l.append(f"mkdir -p ev/LPV; CASES=/tmp/m17/dencases.json CHECK=2 SAVEALL=/tmp/m17/ev/LPV/{tag}s{s} ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js /tmp/m17/{dist}/ /tmp/m17/{js}/ 0/1 400 {secs} 15 0 {s} 2>&1 | cut -c1-300; echo PLAN {tag}s{s} {i} $(gzip -9 -c ev/LPV/{tag}s{s}_g{i}_0.json | base64 -w0)")
open('/tmp/m17/'+q,'w').write('\n'.join(l)+'\n'); print(len(cases),'cases',len(l),'lines')
