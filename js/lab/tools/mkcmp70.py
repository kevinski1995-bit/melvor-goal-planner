#!/usr/bin/env python3
"""mkcmp70.py: HOP70: the 114 games of HOP68 played on for four steps with dist_459 (js85f: p84o reseed, p84p recover, a set of equipment only for the slots that are asked for); CMP70: from the start, dist_459 against dist_457; CUT70: every stored plan for several goals cut at every 10th step, mended as the worker does it now (loan, reseed, recover)"""
import sys
D=sys.argv[1] if len(sys.argv)>1 else '459'; J=sys.argv[2] if len(sys.argv)>2 else '85f'
L=[x.replace('HOP68','HOP70').replace('dist_455','dist_'+D).replace('js85c',f'js{J}').replace(' 455;',f' {D};') for x in open('/tmp/m17/cmp68.q').read().split('\n') if 'echo HOP68 ' in x]
for s in (98,99):
    for f,l in (('allfarm',range(4,16)),('hard7',range(7)),('herbfarm3',range(8)),('farmkko',range(4)),('few',range(0,18,2)),('kk1',range(0,18,2)),('s99',range(0,16,2))):
        for i in l:
            for t,j in (('457','85d'),(D,J)): L.append(f"cd /tmp/m17; echo CMP70 {f} {i} {s} {t}; STAGES=1 CASES=/tmp/m17/ev/{f}.json ONLY={i} node -r /tmp/m17/cpuclock.js --max-old-space-size=3300 logic.js /tmp/m17/dist_{t}/ /tmp/m17/js{j}/ 0/1 2000 100 1 0 {s} 2>&1 | grep \"^CMP70\\|STAGES\\|^games\\|^BAD\" | cut -c1-1200")
for x in open('/tmp/m17/cmp69.q').read().split('\n'):
    if ' CUT69 ' in x: L.append(x.replace('CUT69','CUT70').replace('dist_457','dist_'+D).replace('js85d','js'+J).replace('playx42.js','playx70.js').replace(' RES=1 ',' RES=1 SHED=2 MOVES=recover ').replace('cut -c1-200','cut -c1-240'))
open('/tmp/m17/cmp70.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
