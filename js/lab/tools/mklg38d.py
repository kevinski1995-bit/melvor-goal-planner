#!/usr/bin/env python3
"""mklg38d.py <parts> <out.q>: js75c (label bid: less time for showing, better tablets for steps that train Summoning, bide) against js72c (tid) and js74p (tem) in short and middling goals with Summoning, against js74l (gem) from stored plans,
against js74p on the big goals"""
import sys
N=int(sys.argv[1]); out=[]; V={'tid':('dist_253','js72c'),'gem':('dist_276','js74l'),'tem':('dist_280','js74p'),'bid':('dist_283','js75c')}
def run(LB,L,F,i,SE,sd):
    D,J=V[LB]; out.append((SE+(20 if SE>100 else 12),f"CHECK=4 STAGES=1 CASES=/tmp/m17/ev/{F}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/{D}/ /tmp/m17/{J}/ 0/1 2000 {SE} 15 0 {sd} 2>&1 | grep -v \"^LONE\" | cut -c1-700 | sed \"s/^/{LB}{L} s{sd} | /\""))
for F,L,IX in (('wcases','w',(3,4)),('sumcases','s',(0,2,4,6)),('k29sub','u',(1,4))):
    for i in IX:
        for sd in range(401,409):
            for LB in ('tid','tem','bid'): run(LB,L,F,i,60,sd)
for F,L,IX,SE,SEEDS in (('r30cases','h',(0,),100,range(401,409)),('r30cases','l',(0,),250,range(401,407)),('k29cases','k',(0,),100,range(401,405)),('f29cases','f',(0,),100,range(401,405)),('r29cases','r',(0,),100,range(401,405)),('k30cases','n',(14,3),60,range(401,405))):
    for i in IX:
        for sd in SEEDS:
            for LB in ('tem','bid'): run(LB,L,F,i,SE,sd)
P="dung_StrongholdOfDragons dung_StrongholdOfDragons_100 item_Aeris_God_Helmet item_Ancient_Dhide_Body item_Ancient_Dhide_Chaps item_Ancient_Helmet_T_S item_Ancient_Platebody item_Book_of_Eli item_Burning_Madness_Ring item_Desecrated_Bones item_Dragon_Platelegs_T_S item_Fire_Expert_Wizard_Boots item_Hitpoints_Skillcape item_Slayer_Crossbow_Head item_Slayer_Wizard_Robes_Elite mast_Occultist50 wc99m_over summ80 summ70 summ90 summ60".split()
for p in P:
    for sd in (1,2):
        for LB in ('gem','bid'): out.append((112,f"ONLY={p} node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 gild9.js /tmp/m17/{V[LB][1]}/ /tmp/m17/pl71 0/1 100 {LB} {sd} 2>&1 | grep -E '^(GILD|PLAN)' | sed 's/^GILD/GILD {LB}/'"))
Q=[[0,[]] for _ in range(N)]
for s,l in sorted(out,key=lambda x:-x[0]): p=min(Q,key=lambda t:t[0]); p[0]+=s; p[1].append(l)
m=max(len(t[1]) for t in Q); o=[t[1][k] if k<len(t[1]) else 'true' for k in range(m) for t in Q]
while o[-1]=='true': o.pop()
open(sys.argv[2],'w').write('\n'.join(o)+'\n'); print(len(out),'runs',len(o),'lines, sum',round(sum(t[0] for t in Q)/12/60,1),'min on 12 cores, longest part',round(max(t[0] for t in Q)/60,1))
