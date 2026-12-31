#!/usr/bin/env python3
"""mkcmp77.py <dist no> <js no>: HOP76 (cmp76h.q): the first 114 games of HOP74 with the final build; CUT77 (cmp77.q): all the mixtures cut at every tenth step like CUT72, mended with whole_ (playx91 WHOLE=1), the plans with their making steps ended by pieces (cutsQ/) as the worker sends them"""
import sys,os
D=sys.argv[1]; J=sys.argv[2]; O=[x for x in open('/tmp/m17/cmp74.q').read().split('\n') if x]
L=[x.replace('dist_475','dist_'+D).replace('js85s','js'+J).replace(' 475;',f' {D};').replace('HOP74','HOP76') for x in O[:114]]; open('/tmp/m17/cmp76h.q','w').write('\n'.join(L)+'\n'); C=[]
for x in open('/tmp/m17/cmp72.q').read().split('\n'):
    if 'echo CUT72 ' not in x: continue
    p=x.split('echo CUT72 ')[1].split(' ')[0]; y=x.replace('CUT72','CUT77').replace('dist_468','dist_'+D).replace('js85n','js'+J).replace('playx77.js','playx91.js').replace(' PLAYB=',' WHOLE=1 PLAYB=')
    if os.path.exists(f'/tmp/m17/cutsQ/{p}.json'): y=y.replace('/tmp/m17/cuts/','/tmp/m17/cutsQ/')
    C.append(y)
open('/tmp/m17/cmp77.q','w').write('\n'.join(C)+'\n'); print(len(L),'games',len(C),'cut runs')
