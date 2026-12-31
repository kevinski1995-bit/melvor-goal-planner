#!/usr/bin/env python3
"""bestof.py <folder of plans <case>_<seed>> [number, 1] [only these cases ..]: the shortest plan file(s) of every case"""
import sys,os,json
D=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 1; O=set(sys.argv[3:]); B={}
for f in os.listdir(D):
    c,_,s=f.rpartition('_')
    if not c or O and c not in O: continue
    t=json.load(open(f'{D}/{f}'))['seconds']; B.setdefault(c,[]).append((t,f))
for c in sorted(B,key=lambda x:(len(x),x)):
    for t,f in sorted(B[c])[:n]: print(f'{D}/{f}')
