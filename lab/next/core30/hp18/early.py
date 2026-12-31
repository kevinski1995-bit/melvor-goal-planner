#!/usr/bin/env python3
"""early.py <run.json> [skill]: small combat steps with a low level as their end: when, how long, what for (why, whyby) and what the later block is"""
import json,sys
d=json.load(open(sys.argv[1])); B=d['plan']['blocks']; sk=sys.argv[2] if len(sys.argv)>2 else 'Ranged'
nm=lambda b:(b.get('act') or b.get('k') or '?')+' '+json.dumps(b.get('cond'))[:90]
for i,b in enumerate(B):
    c=b.get('cond') or {}
    if c.get('t')=='xp' and c.get('skill','').endswith(sk) and (c.get('level') or 99)<30:
        w=b.get('why'); print(i,nm(b),'at %.2f h, %.2f h'%(b['t']/3600,b['dt']/3600),'| for',w,b.get('whyby'),'|',nm(B[w]) if w is not None else '-','at %.1f h'%(B[w]['t']/3600) if w is not None else '')
print(len(B),'blocks')
