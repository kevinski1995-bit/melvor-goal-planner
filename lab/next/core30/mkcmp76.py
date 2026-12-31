#!/usr/bin/env python3
"""mkcmp76.py <dist no> <js no>: CUT76: all the mixtures cut at every tenth step like CUT72, mended with whole_ (playx91 WHOLE=1), the plans with their making steps ended by pieces (cutsP/) as the worker sends them"""
import sys,os
D=sys.argv[1]; J=sys.argv[2]; L=[]
for x in open('/tmp/m17/cmp72.q').read().split('\n'):
    if 'echo CUT72 ' not in x: continue
    p=x.split('echo CUT72 ')[1].split(' ')[0]; y=x.replace('CUT72','CUT76').replace('dist_468','dist_'+D).replace('js85n','js'+J).replace('playx77.js','playx91.js').replace(' PLAYB=',' WHOLE=1 PLAYB=')
    if os.path.exists(f'/tmp/m17/cutsP/{p}.json'): y=y.replace('/tmp/m17/cuts/','/tmp/m17/cutsP/')
    assert 'WHOLE=1' in y and 'playx91' in y and 'dist_'+D in y and 'js'+J in y; L.append(y)
open('/tmp/m17/cmp76.q','w').write('\n'.join(L)+'\n'); print(len(L),'runs',sum('cutsP' in y for y in L))
