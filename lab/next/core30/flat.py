#!/usr/bin/env python3
"""flat.py <SAVE1 json> <out>: the first plan logic.js saved, in the form of the files best.py writes (for xp4.js)"""
import json,sys
d=json.load(open(sys.argv[1])); p=dict(d['plan']); p.update({k:v for k,v in d.items() if k!='plan'}); json.dump(p,open(sys.argv[2],'w'))
