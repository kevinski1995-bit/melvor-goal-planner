#!/usr/bin/env python3
"""mkcmp72.py <dist no> <js no>: CUT72: every stored plan for several goals cut at every 10th step, mended as the worker does it now (playx77: loan, recover); HOP72: the 114 games of HOP70 played on for four steps; CMP70 (same tag, cases and seeds as in cmp70, to be compared with 461): from the start, new build only"""
import sys
D=sys.argv[1]; J=sys.argv[2]; O=open('/tmp/m17/cmp70.q').read().split('\n'); L=[]
new=lambda x: x.replace('dist_461','dist_'+D).replace('js85h','js'+J).replace(' 461;',f' {D};')
for x in O:
    if 'echo CUT70 ' in x: L.append(new(x).replace('CUT70','CUT72').replace('playx70.js','playx77.js'))
for x in O:
    if 'echo HOP70 ' in x: L.append(new(x).replace('HOP70','HOP72').replace('cut -c1-9000','cut -c1-120000'))
for x in O:
    if 'echo CMP70 ' in x and ' 98 461;' in x: L.append(new(x))
open('/tmp/m17/cmp72.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
