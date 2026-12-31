#!/usr/bin/env python3
"""mkcmp79.py <dist no> <js no>: CUTG79 (cmp79.q): a plan from scratch for each of 224 lists of goals, cut without chance at 16 places (cutg2.sh); HOP79 (cmp79h.q): the first half of the games of HOP74 with this build"""
import sys,json
D,J=sys.argv[1:3]; L=[]; S=121
for c in 'few2 few hb herbfarm3 allfarm hard7 pairs kk1 farmkko near2 stock s99 dark3 nofarm'.split():
    for g in range(len(json.load(open(f'/tmp/m17/ev/{c}.json')))): L.append(f'cd /tmp/m17; echo CUTG79 {c}_{g}_{S} {D}; bash cutg2.sh dist_{D} js{J} {c} {g} {S} 30 16')
open('/tmp/m17/cmp79.q','w').write('\n'.join(L)+'\n'); print(len(L),'lists')
O=[l for l in open('/tmp/m17/cmp74.q').read().split('\n') if l]; H=[x.replace('dist_475','dist_'+D).replace('js85s','js'+J).replace(' 475;',f' {D};').replace('HOP74','HOP79') for x in O[:114]]
open('/tmp/m17/cmp79h.q','w').write('\n'.join(H)+'\n'); print(len(H),'games')
