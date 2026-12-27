#!/usr/bin/env python3
"""lg8in.py <out folder> <folders with long plans ..>: the best and the second best plan of every long goal: <goal>.json, <goal>~2.json"""
import json,glob,os,sys
O=sys.argv[1]; os.makedirs(O,exist_ok=True); B={}
for d in sys.argv[2:]:
    for f in glob.glob(d+'/all*.json'):
        x=json.load(open(f)); g=x.get('goal') or os.path.basename(f).split('_')[0]
        B.setdefault(x['goal'],[]).append((x['seconds'],f,x))
for g,l in sorted(B.items()):
    l.sort(key=lambda z:z[0]); u=[]
    for z in l:
        if all(abs(z[0]-y[0])>1 for y in u): u.append(z)
    for n,z in enumerate(u[:2]): json.dump(z[2],open(f"{O}/{g}{'~2' if n else ''}.json",'w'))
    print(g,[round(z[0]/3600,2) for z in u[:4]],[z[1] for z in u[:2]])
