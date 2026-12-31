#!/usr/bin/env python3
"""mkcmp73.py <dist no> <js no>: HOP73: the 114 games of HOP72 played on for four steps (same seeds) with the next build; CMP70 (same tag, cases and seeds as in cmp70 and cmp72, to be compared with 468 and 461): from the start"""
import sys
D=sys.argv[1]; J=sys.argv[2]; O=open('/tmp/m17/cmp72.q').read().split('\n'); L=[]
new=lambda x: x.replace('dist_468','dist_'+D).replace('js85n','js'+J).replace(' 468;',f' {D};')
for x in O:
    if 'echo HOP72 ' in x: L.append(new(x).replace('HOP72','HOP73'))
for x in O:
    if 'echo CMP70 ' in x: L.append(new(x))
open('/tmp/m17/cmp73.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
