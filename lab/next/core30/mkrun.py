#!/usr/bin/env python3
"""mkrun.py <DUMP json (undumpb.js)> <out prefix>: <prefix>_s.json (state), <prefix>_c.json (CASES), <prefix>_r.json (RUNS) for logic_runs.js"""
import json,sys
d=json.load(open(sys.argv[1])); o=sys.argv[2]; json.dump({'state':d['state']},open(o+'_s.json','w')); json.dump([[o+'_s.json',d['goals']]],open(o+'_c.json','w')); p=d['plan']; json.dump({'genes':p['genes'],'T':p['seconds'],'seconds':p['seconds'],'loot':p.get('loot',1800)},open(o+'_r.json','w')); print(o,len(p['genes']),round(p['seconds']/3600,2))
