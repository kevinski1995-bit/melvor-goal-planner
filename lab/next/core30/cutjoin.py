#!/usr/bin/env python3
"""cutjoin.py <folder,prefix> <TAG> <out>: the lines 'K n rest ..' of the cloud lists of cuts (cmp72.q, cmp77.q) with the name of the plan in front, as cutstat.py wants them"""
import sys,os
d,p=sys.argv[1].split(','); tag=sys.argv[2]; n=0
with open(sys.argv[3],'w') as o:
    for f in sorted(os.listdir(d)):
        if not f.startswith(p): continue
        name=None
        for l in open(os.path.join(d,f),errors='replace'):
            if l.startswith(tag+' '): name=l.split()[1]
            elif l.startswith('K ') and name: o.write(name+' '+l); n+=1
print(n,'cuts')
