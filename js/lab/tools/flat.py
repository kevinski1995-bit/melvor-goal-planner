#!/usr/bin/env python3
"""flat.py <SAVE1 file of logic.js> <best plan file of the same case or -> <out>: flat plan file for xp4.js (state, goals, begun, loot, genes)"""
import json,sys
s=json.load(open(sys.argv[1])); p=s['plan']; o={k:v for k,v in p.items() if k!='blocks'}; o['state']=s['state']; o['goals']=s['goals']; json.dump(o,open(sys.argv[3],'w')); print('%.1f h'%(p['seconds']/3600),len(p['genes']),'genes, begun',p.get('begun'),'loot',p.get('loot'))
