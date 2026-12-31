#!/usr/bin/env python3
"""mknear.py <mixes.json> <level of the plan> <index among them> <level wanted> <out.json>: a mixture for "all skills L" out of the plan for another level: aims above the wanted level come down to it (plan of a higher level), aims at the plan's own level go up to it (plan of a lower level)"""
import json,sys
F,a,n,b,O=sys.argv[1:6]; a=int(a); b=int(b); T=json.load(open('/tmp/m17/dist_332/tables.json'))['xpt']; X=lambda l: T[l-1]
z=[z for z in json.load(open(F)) if z['for']==[['all:%d'%a,1]] and z.get('farm')][int(n)]; c=[0]
def w(x):
    if isinstance(x,list):
        if len(x)>=3 and x[0]=='xp' and isinstance(x[1],str) and isinstance(x[2],(int,float)):
            if b<a and x[2]>X(b) or b>a and abs(x[2]-X(a))<2: c[0]+=1; return [x[0],x[1],X(b)]+x[3:]
        return [w(y) for y in x]
    return x
json.dump([{'for':[['all:%d'%b,1]],'genes':w(z['genes']),'farm':1}],open(O,'w'),separators=(',',':')); print(O,len(z['genes']),'genes',c[0],'aims')
