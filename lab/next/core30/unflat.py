#!/usr/bin/env python3
"""unflat.py <SAVEALL file> <out>: the plan of one hop (flat form) as SAVE1 form {plan, state, goals, pools} for logic_pb.js"""
import json,sys
d=json.load(open(sys.argv[1])); json.dump({'plan':{k:d[k] for k in ('loot','begun','seconds','genes') if k in d},'state':d['state'],'goals':d['goals'],'pools':d.get('pools')},open(sys.argv[2],'w'))
