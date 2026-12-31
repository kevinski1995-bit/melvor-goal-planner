#!/usr/bin/env python3
"""mkf.py <firsts.json> <mixes.json> <out.json>: the stored first plans with the mixtures"""
import json,os,sys
a,b,o=sys.argv[1:4]; assert not os.path.exists(o),'exists: '+o
F=json.load(open(a)); M=json.load(open(b)); M=M.get('mixes',M) if isinstance(M,dict) else M; F['mixes']=M; json.dump(F,open(o,'w'),separators=(',',':')); print(o,os.path.getsize(o),len(F),len(M),sum(len(x['genes']) for x in M))
