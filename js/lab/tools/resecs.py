#!/usr/bin/env python3
"""resecs.py <plans> <changed plans> <logs of x_whole.js ..>: plans that play in another time than they say (a later core): the time is put right, in both folders"""
import sys,json
P,N=sys.argv[1:3]; n=0
for f in sys.argv[3:]:
    for l in open(f):
        w=l.split()
        if len(w)>=4 and w[0]=='OK' and abs(float(w[2])-float(w[3]))>0.0005*float(w[3])+0.001:
            p=f'{P}/{w[1]}.json'; d=json.load(open(p))
            if abs(d['seconds']/3600-float(w[2]))>0.01: continue      # another plan by now
            d['seconds']=round(float(w[3])*3600,1); d.pop('way',None); d.pop('events',None); s=json.dumps(d,separators=(',',':')); open(p,'w').write(s); open(f'{N}/{w[1]}.json','w').write(s); n+=1
print('times put right',n)
