#!/usr/bin/env python3
"""hop2case.py <SAVE1 file of a hop, e.g. hb13_1.json> <out prefix>: a cut state of logic.js as files for firstly.js (OUT_state.json, OUT_case.json, OUT_run.json)"""
import json,sys
d=json.load(open(sys.argv[1])); o=sys.argv[2]
json.dump({'state':d['state']},open(o+'_state.json','w')); json.dump([[o+'_state.json',d['goals'],*([1] if d.get('pools') else [])]],open(o+'_case.json','w'))
json.dump({'genes':d['genes'],'seconds':d['was'],'loot':d['limit']},open(o+'_run.json','w')); print('step',d['k'],'rest %.2f h'%(d['seconds']/3600),'was %.2f'%(d['was']/3600),len(d['genes']),'genes, limit',d['limit'])
