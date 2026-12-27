#!/usr/bin/env python3
"""lg4a.q: goals with several things, core and template before (dist_116 js56e) and after (dist_120 js56f), then the short tests of lg3 with the new one"""
import json,re
T=json.load(open('/tmp/m17/dist_120/tables.json')); I=set(T['items']); st={k:f'/tmp/m17/ev/stC{k}.json' for k in (46,52,58,64)}
C=[('kko',{'Magic_Tree_Seed':50,'Yew_Tree_Seed':50}),('kko',{'Apple_Tree_Seeds':60,'Poraxx_Seed':60}),('new',{'Onion_Seed':100,'Tomato_Seed':100,'Strawberry_Seed':100}),(st[52],{'Magic_Tree_Seed':40,'Barrentoe_Seed':40}),
 ('new',{'Diamond':20,'Ruby':30,'Emerald':40,'Sapphire':50}),('kko',{'Dragon_Bones':50,'Big_Bones':200}),('new',{'Raw_Swordfish':200,'Raw_Lobster':200}),('kko',{'Air_Rune':500,'Fire_Rune':500,'Chaos_Rune':300}),(st[46],{'Diamond':20,'Runite_Ore':50}),
 ('kko',{'Watermelon_Seed':60,'Snape_Grass_Seed':60,'Lemontyle_Seed':40}),(st[58],{'Magic_Tree_Seed':60,'Yew_Tree_Seed':60,'Maple_Tree_Seed':60,'Apple_Tree_Seeds':60}),('new',{'Potato_Seed':100,'Garum_Seed':60}),(st[64],{'Poraxx_Seed':80,'Pigtayle_Seed':80,'Barrentoe_Seed':80}),
 ('kko',{'Green_Dragonhide':100,'Dragon_Bones':50}),('new',{'Leather':300,'Raw_Beef':300}),('kko',{'Mithril_Bar':200,'Adamantite_Bar':100,'Runite_Bar':20})]
out=[]
for s,g in C:
    l=[]
    for k,q in g.items():
        i=next((f'{n}:{k}' for n in ('melvorD','melvorF') if f'{n}:{k}' in I),None)
        if not i: print('unknown',k); continue
        l.append({'t':'item','item':i,'qty':q})
    out.append([s,l])
json.dump(out,open('/tmp/m17/ev/pcases.json','w')); L=[]
def run(tag,cases,i,seed,d,j,secs=60): return f'mkdir -p ev/LPR; CHECK=4 SAVEALL=/tmp/m17/ev/LPR/{tag} CASES=/tmp/m17/ev/{cases}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js /tmp/m17/{d}/ /tmp/m17/{j}/ 0/1 400 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-360 | sed "s/^/{tag} s{seed} | /"'
for seed in (1,2,3):
    for cs,n in (('pcases',len(out)),('xcases',8),('vcases',4)):
        for i in range(n):
            for t,d,j in (('old','dist_116','js56e'),('new','dist_120','js56f')): L.append(run(f'{t}{cs[0]}',cs,i,seed,d,j))
S=[]
for l in open('/tmp/m17/lg3s.q').read().split('\n'):
    if l: S.append(re.sub(r'\b(mod8|mod9|typ8|sum8|sum9|sum10|vie8|xca8|roam8)\b',lambda m:{'mod8':'mod11','mod9':'mod12','typ8':'typ11','sum8':'sum11','sum9':'sum12','sum10':'sum13','vie8':'vie11','xca8':'xca11','roam8':'roam11'}[m[0]],l.replace('dist_115','dist_120').replace('js56d','js56f')))
open('/tmp/m17/lg4a.q','w').write('\n'.join(L+S)+'\n'); print(len(L),len(S))
