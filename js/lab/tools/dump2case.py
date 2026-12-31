#!/usr/bin/env python3
"""dump2case.py <file of undumpb.js> <out prefix>: a cut state from the cloud as files for firstly.js"""
import json,sys
d=json.load(open(sys.argv[1])); o=sys.argv[2]
json.dump({'state':d['state']},open(o+'_state.json','w')); json.dump([[o+'_state.json',d['goals'],*([1] if d.get('pools') else [])]],open(o+'_case.json','w'))
json.dump({'genes':d['plan']['genes'],'seconds':d['plan']['seconds'],'loot':d['plan']['loot']},open(o+'_run.json','w')); print(o,'was %.2f h'%(d['plan']['seconds']/3600),len(d['plan']['genes']),'genes, limit',d['plan']['loot'])
