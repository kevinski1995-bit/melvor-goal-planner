#!/usr/bin/env python3
"""mkcmp87.py <new dist no> <new js no> <old dist no>: CUTG87 (cmp87.q): a plan from scratch for each list of goals with another seed, cut without chance at 16 places; ORDER87 + G16 (cmp87o.q): the core delivered last against this one, whole searches from
scratch for lists with two goals and more (the old plans are played by the new core too) and the case with 16 goals recorded in the full version; HOP87 (cmp87h.q): the second half of the games of HOP74"""
import sys,json
D,J,O=sys.argv[1:4]; L=[]; S=127
for c in 'few2 few hb herbfarm3 allfarm hard7 pairs kk1 farmkko near2 stock s99 dark3 nofarm'.split():
    for g in range(len(json.load(open(f'/tmp/m17/ev/{c}.json')))): L.append(f'cd /tmp/m17; echo CUTG87 {c}_{g}_{S} {D}; bash cutg2.sh dist_{D} js{J} {c} {g} {S} 30 16')
open('/tmp/m17/cmp87.q','w').write('\n'.join(L)+'\n'); print(len(L),'lists')
C=[('farmkko',[0,1,2,3]),('kk1',[0,5,9,14]),('hard7',range(7)),('few2',range(1,36,3)),('few',range(1,18,2)),('pairs',range(1,18,2)),('s99',range(1,16,2)),('near2',[4,8,12]),('herbfarm3',[0,3,6]),('dark3',[0,6,13])]
T=[(c,g) for c,l in C for g in l if len(json.load(open(f'/tmp/m17/ev/{c}.json'))[g][1])>1]; L=[]
for s in range(3):
    for c,g in T:
        for t,d in (('new',D),('old',O)): L.append(f'cd /tmp/m17; EVD=dist_{D} EVJ=js{J} bash ordrun.sh dist_{d} {c} {g} 40 {230+s} {t}{d}')
for s in range(21,33):
    for i in (0,1):
        for d in (D,O): L.append(f'cd /tmp/m17; echo G16 {d} {i} {s} $(timeout 400 node -r ./cpuclock.js --max-old-space-size=3600 msgrun.js dist_{d}/ goals16.json {i} 2 40 {s} 2>&1 < /dev/null | grep "^PLAN\\|^FAIL" | cut -c1-90 | awk \'{{print $2":"$5"("$7")"}}\' | tr "\\n" " ")')
open('/tmp/m17/cmp87o.q','w').write('\n'.join(L)+'\n'); print(len(T),'lists',len(L),'runs')
H=[x.replace('dist_475','dist_'+D).replace('js85s','js'+J).replace(' 475;',f' {D};').replace('HOP74','HOP87') for x in [l for l in open('/tmp/m17/cmp74.q').read().split('\n') if l][114:]]
open('/tmp/m17/cmp87h.q','w').write('\n'.join(H)+'\n'); print(len(H),'games')
