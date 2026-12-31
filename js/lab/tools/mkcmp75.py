#!/usr/bin/env python3
"""mkcmp75.py <dist no> <js no>: HOP75: the 228 games of HOP74 played on for four steps with the next build (same seeds)"""
import sys
D=sys.argv[1]; J=sys.argv[2]; O=[x for x in open('/tmp/m17/cmp74.q').read().split('\n') if x]
L=[x.replace('dist_475','dist_'+D).replace('js85s','js'+J).replace(' 475;',f' {D};').replace('HOP74','HOP75') for x in O]; assert all('HOP75' in x and 'dist_'+D in x and 'js'+J in x for x in L)
open('/tmp/m17/cmp75.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
