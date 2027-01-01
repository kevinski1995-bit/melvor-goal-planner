#!/usr/bin/env python3
"""mkcmp96.py <dist no> <js no> <old dist no> <old js no>: checks of the final core for mod 0.5.43 in the cloud. ORDER96 (cmp96o.q): the released core (0.5.39 to 0.5.42) against this one, 58 lists with two new seeds, and this one alone with the two seeds of cmd 29; CUTG96 (cmp96.q): the lists of cmp95.q with another seed; HOP96 (cmp96h.q): the games of cmp95h.q with other seeds"""
import sys,json,re
D,J,O,OJ=sys.argv[1:5]
C=[('farmkko',[0,1,2,3]),('kk1',[1,6,10,15]),('hard7',range(7)),('few2',range(0,36,3)),('few',range(0,18,2)),('pairs',range(2,18,2)),('s99',range(0,16,2)),('near2',[5,7,9]),('herbfarm3',[1,4,7]),('dark3',[1,7,14]),('sm1',[0,2])]
T=[(c,g) for c,l in C for g in l if len(json.load(open(f'/tmp/m17/ev/{c}.json'))[g][1])>1]; L=[]
for s in (272,270,273,271):
    for c,g in T:
        for t,d in (('new',D),('old',O)):
            if t=='old' and s<272: continue
            L.append(f'cd /tmp/m17; EVD=dist_{d} EVJ=js{J if d==D else OJ} bash ordrun.sh dist_{d} {c} {g} 40 {s} {t}{d}')
open('/tmp/m17/cmp96o.q','w').write('\n'.join(L)+'\n'); print(len(T),'lists',len(L),'runs')
q=[l for l in open('/tmp/m17/cmp95.q').read().split('\n') if l]
q=[l.replace('CUTG95','CUTG96').replace('_132 602',f'_133 {D}').replace('dist_602 js89i',f'dist_{D} js{J}').replace(' 132 30 16',' 133 30 16') for l in q]
assert all(f'_133 {D}' in l and f'dist_{D} js{J}' in l and ' 133 30 16' in l for l in q); open('/tmp/m17/cmp96.q','w').write('\n'.join(q)+'\n'); print(len(q),'lists of cuts',q[0][:160])
h=[l for l in open('/tmp/m17/cmp95h.q').read().split('\n') if l]; print(h[0][:300])
