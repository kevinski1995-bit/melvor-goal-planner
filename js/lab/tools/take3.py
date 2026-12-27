#!/usr/bin/env python3
"""take3.py <plans> <changed plans> <files with PLAN lines ..>: the best plan of each goal goes into both folders when it is shorter than the one there"""
import sys,json,gzip,base64,os
P,N=sys.argv[1:3]; B={}
for f in sys.argv[3:]:
    for l in open(f):
        w=l.split()
        if len(w)==4 and w[0]=='PLAN':
            d=json.loads(gzip.decompress(base64.b64decode(w[3]))); g=w[2].rsplit('_',1)[0]
            if g not in B or d['seconds']<B[g]['seconds']: B[g]=d
for g,d in sorted(B.items()):
    p=f'{P}/{g}.json'; o=json.load(open(p)); a=o['seconds']; b=d['seconds']
    if b<a-0.5:
        extra=set(o)-set(d)-{'way','events'}
        s=json.dumps(d,separators=(',',':'))
        open(p,'w').write(s); open(f'{N}/{g}.json','w').write(s)
        print(g,round(a/3600,3),'->',round(b/3600,3),'missing keys '+str(extra) if extra else '')
    else: print(g,'stays',round(a/3600,3),round(b/3600,3))
