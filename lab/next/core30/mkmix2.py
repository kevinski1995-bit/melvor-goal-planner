#!/usr/bin/env python3
"""mkmix.py <out.json> <plan file[:farm]> ..: a list of mixtures for MIX= of logic_mix.js or for `mixes` in firsts.json ([{for, genes, farm?}])"""
import json,sys
T=json.load(open('/tmp/m17/dist_332/tables.json')); O=[]
for a in sys.argv[2:]:
    f,_,fm=a.partition(':'); d=json.load(open(f)); L=[]
    for g in d['goals']:
        if g['t']=='item': L.append([g['item'],g['qty']])
        elif g['t']=='level': L.append(['skill:'+g['skill'],T['xpt'][g['level']-1]])
        elif g['t']=='pool': L.append(['pool:'+g['skill'],g['xp']])
        elif g['t']=='all': L.append(['all:'+str(g['level'])+('m' if g.get('mastery') else ''),1])
        elif g['t']=='dungeon': L.append(['dungeon:'+g['dungeon'],g['qty']])
        else: raise SystemExit('no entry for '+str(g))
    assert all(isinstance(g,list) for g in d['genes']); z={'for':L,'secs':round(d['seconds']),'genes':d['genes']}
    if fm: z['farm']=1
    O.append(z)
json.dump(O,open(sys.argv[1],'w'),separators=(',',':')); print(sys.argv[1],[len(z['genes']) for z in O])
