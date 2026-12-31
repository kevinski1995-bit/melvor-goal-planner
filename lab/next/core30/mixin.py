#!/usr/bin/env python3
"""mixin.py <plan file> <firsts in> <firsts out> [tables.json]: puts the plan of several goals into `mixes` of firsts.json (one entry: the goals it is for with their amounts, and its genes)"""
import json,sys
d=json.load(open(sys.argv[1])); F=json.load(open(sys.argv[2])); T=json.load(open(sys.argv[4] if len(sys.argv)>4 else '/tmp/m17/dist_332/tables.json')); L=[]
for g in d['goals']:
    if g['t']=='item': L.append([g['item'],g['qty']])
    elif g['t']=='level': L.append(['skill:'+g['skill'],T['xpt'][g['level']-1]])
    elif g['t']=='pool': L.append(['pool:'+g['skill'],g['xp']])
    else: print('no entry for',g)
assert all(isinstance(g,list) for g in d['genes']), 'genes must be arrays'
F['mixes']=[{'for':L,'genes':d['genes']}]; json.dump(F,open(sys.argv[3],'w'),separators=(',',':')); print(len(L),'goals',len(d['genes']),'genes',round((d.get('seconds') or d['T'])/3600,2),'h')
