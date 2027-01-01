#!/usr/bin/env python3
"""(lists of mkcmp93.py with a fair number of rare finds in the bank after a cut: EVEN=1; lists of mkcmp90.py for a core that was changed once more: the same seeds, the old core is not run again) mkcmp93.py <new dist no> <new js no> <old dist no>: last checks of the core for mod 0.5.40: CUTG93 (cmp93.q): a plan from scratch for each list of goals with another seed, cut at 16 places, the order of the pools goes along (logic_pb.js of 23:04 CET);
ORDER + G16 (cmp93o.q): the core delivered last against this one; HOP93 (cmp93h.q): the first half of the games of HOP74"""
import sys,json
D,J,O,OJ=sys.argv[1:5]; L=[]; S=130
for c in 'few2 few hb herbfarm3 allfarm hard7 pairs kk1 farmkko near2 stock s99 dark3 nofarm sm1'.split():
    for g in range(len(json.load(open(f'/tmp/m17/ev/{c}.json')))): L.append(f'cd /tmp/m17; echo CUTG93 {c}_{g}_{S} {D}; EVEN=1 bash cutg2.sh dist_{D} js{J} {c} {g} {S} 30 16')
open('/tmp/m17/cmp93.q','w').write('\n'.join(L)+'\n'); print(len(L),'lists')
C=[('farmkko',[0,1,2,3]),('kk1',[1,6,10,15]),('hard7',range(7)),('few2',range(0,36,3)),('few',range(0,18,2)),('pairs',range(2,18,2)),('s99',range(0,16,2)),('near2',[5,7,9]),('herbfarm3',[1,4,7]),('dark3',[1,7,14]),('sm1',[0,2])]
T=[(c,g) for c,l in C for g in l if len(json.load(open(f'/tmp/m17/ev/{c}.json'))[g][1])>1]; L=[]
for s in range(2):
    for c,g in T:
        for t,d in (('new',D),('old',O)): L.append(f'cd /tmp/m17; EVD=dist_{d} EVJ=js{J if d == D else OJ} bash ordrun.sh dist_{d} {c} {g} 40 {270+s} {t}{d}')
for s in range(75,78):
    for i in (0,1):
        for d in (D,O): L.append(f'cd /tmp/m17; echo G16 {d} {i} {s} $(timeout 400 node -r ./cpuclock.js --max-old-space-size=3600 msgrun.js dist_{d}/ goals16.json {i} 2 40 {s} 2>&1 < /dev/null | grep "^PLAN\\|^FAIL" | cut -c1-90 | awk \'{{print $2":"$5"("$7")"}}\' | tr "\\n" " ")')
open('/tmp/m17/cmp93o.q','w').write('\n'.join(L)+'\n'); print(len(T),'lists',len(L),'runs')
H=[x.replace('dist_475','dist_'+D).replace('js85s','js'+J).replace(' 475;',f' {D};').replace('HOP74','HOP93') for x in [l for l in open('/tmp/m17/cmp74.q').read().split('\n') if l][:114]]
open('/tmp/m17/cmp93h.q','w').write('\n'.join(H)+'\n'); print(len(H),'games')
