#!/usr/bin/env python3
"""modscan.py <modifier name part>: everything in the game's data that has a modifier with that name (base game files only)"""
import json,sys
P=sys.argv[1].lower(); R=[]
def walk(o,path,name):
    if isinstance(o,dict):
        n=o.get('id') or o.get('name') or name
        for k,v in o.items():
            if k.lower()==P or (P in k.lower() and len(sys.argv)>2): 
                if not isinstance(v,(dict,)) or 'skillID' in str(v) or True: R.append((path,name if not isinstance(o.get('id'),str) else o['id'],k,json.dumps(v)[:200]))
            walk(v,path+'/'+k if len(path)<120 else path,n if isinstance(n,str) else name)
    elif isinstance(o,list):
        for i,x in enumerate(o): walk(x,path,name)
for f in ('melvorDemo','melvorFull'):
    d=json.load(open(f'/tmp/melvor_game/{f}.json')); walk(d,f[6:],'')
for r in R: print(' | '.join(r)[:260])
