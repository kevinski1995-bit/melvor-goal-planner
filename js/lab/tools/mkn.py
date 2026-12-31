#!/usr/bin/env python3
"""mkn.py <plan> <K>: the files that rw.sh made for a cut (/tmp/hp14/cu_<plan>_<K>_*) as one PLAYB file /tmp/hp14/n_<plan>_<K>.json"""
import json,sys
p,k=sys.argv[1:3]; B=f'/tmp/hp14/cu_{p}_{k}'; r=json.load(open(B+'_run.json')); s=json.load(open(B+'_state.json')); c=json.load(open(B+'_case.json')); json.dump({'state':s.get('state',s),'goals':c[0][1],'plan':{'genes':r['genes'],'seconds':r['seconds'],'loot':r.get('loot')}},open(f'/tmp/hp14/n_{p}_{k}.json','w')); print(p,k,len(r['genes']),round(r['seconds']/3600,2),r.get('loot'))
