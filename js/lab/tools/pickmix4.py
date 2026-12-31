#!/usr/bin/env python3
"""pickmix3.py <out.json> <folders with plans ..>: the best plan of every case (names <case>_<seed> of mx6/mx7), as the list of mixtures for firsts.json: with plots four for the 28 goals (one per state), two for all 99/90, three for all 80/70, one for all 99 with masteries, Herblore 99 and lower; all 60, all 50; then three without plots"""
import sys,os,json,subprocess
O=sys.argv[1]; B={}
for D in sys.argv[2:]:
    for f in os.listdir(D):
        c,_,s=f.partition('_'); p=f'{D}/{f}'
        if not s or f.endswith('.txt') or p in os.environ.get('SKIP','').split(','): continue      # SKIP=<files>: plans that play longer with the newest core
        d=json.load(open(p)); t=d.get('plan',d).get('seconds')
        if c not in B or t<B[c][0]: B[c]=(t,p)
L=[]
def add(cs,n):
    l=sorted((B[c] for c in cs if c in B))[:n]; print(cs,[(round(t/3600,2),os.path.basename(p)) for t,p in l]); L.extend(p+':farm' for t,p in l)
for c in ('q0','q1','q2','q3'): add([c],1)
add(['a0','a1','a2','a3'],2); add(['a4','a5','a6','a7'],2); add(['a8','a9','a10','a11'],3); add(['a12','a13','a14','a15'],3); add(['a16','a17','a18','a19'],1)
for c in ('m0','m1','m2','m3','m4'): add([c],1)
for c in ('h0','h1','h2','h3','h4','h5'): add([c],1)      # Herblore 85, 90, 95
add(['h6','h7','h8','h9'],2); add(['h10','h11','h12','h13'],2)      # all 60, all 50
K=lambda a,b:['k%d'%i for i in range(a,b)]
# the 28 goals with all 99, 90, 80, 70 (with all 99 + masteries the plan for all 99 + masteries alone does as well); all 95, 85, 75
for c in (['n4','n5'],['n6','n7'],['n8','n9']+K(24,28),['n10','n11']+K(28,32),K(20,24),['n12','n13'],['n14','n15'],['n16','n17']): add(c,1)
# Impending Darkness once, five times, once with the 28 goals; the 28 goals with Herblore 99
for c in (K(0,4),K(4,8),K(8,12),K(16,20)): add(c,1)
L+=['/tmp/mx1c/real29b_22','/tmp/mx1c/real29_63','/tmp/mx1c/st29_46']; open(O+'.txt','w').write('\n'.join(x.split(':')[0].replace('/tmp/','',1) for x in L)+'\n'); subprocess.run([sys.executable,'/tmp/m17/mkmix2.py',O,*L],check=True); print(os.path.getsize(O))
