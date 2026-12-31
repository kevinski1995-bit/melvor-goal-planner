#!/usr/bin/env python3
"""mkcmp71.py: HOP71: the games of HOP69 (all 99, 90, 80, 70, with masteries, Herblore, hard lists) played on for four steps with dist_461 (js85h)"""
import sys
D=sys.argv[1] if len(sys.argv)>1 else '461'; J=sys.argv[2] if len(sys.argv)>2 else '85h'
L=[x.replace('HOP69','HOP71').replace('dist_457','dist_'+D).replace('js85d','js'+J).replace(' 457;',f' {D};').replace('cut -c1-9000','cut -c1-60000') for x in open('/tmp/m17/cmp69.q').read().split('\n') if 'echo HOP69 ' in x]
open('/tmp/m17/cmp71.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs')
