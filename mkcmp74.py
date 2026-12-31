#!/usr/bin/env python3
"""mkcmp74.py <dist no> <js no>: HOP74: the 114 games of HOP73 played on for four steps with the next build (same seeds), and the same lists with other seeds (+20)"""
import sys
D=sys.argv[1]; J=sys.argv[2]; O=open('/tmp/m17/cmp73.q').read().split('\n'); L=[]
new=lambda x: x.replace('dist_472','dist_'+D).replace('js85q','js'+J).replace(' 472;',f' {D};').replace('HOP73','HOP74')
for x in O:
    if 'echo HOP73 ' in x: L.append(new(x))
for x in list(L):
    p=x.split('; ',2); w=p[1].split(' '); s=w[-2]; t=str(int(s)+20); w[-2]=t; y=x.replace(p[1],' '.join(w),1); a=f' {s} 2>&1'; assert y.count(a)==1,(y[:80],a); L.append(y.replace(a,f' {t} 2>&1'))
open('/tmp/m17/cmp74.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
