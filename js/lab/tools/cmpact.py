#!/usr/bin/env python3
"""cmpact.py <a.json> <b.json> [min hours]: two plans side by side, hours by action and purpose (files of x_bysk2.js with JSON_=)"""
import json,sys
a,b=[json.load(open(x)) for x in sys.argv[1:3]]; m=float(sys.argv[3]) if len(sys.argv)>3 else 1.5; print('T %.1f %.1f'%(a['T'],b['T']))
S=sorted(set(a['o'])|set(b['o']),key=lambda s:-abs(a['o'].get(s,{}).get('all',0)-b['o'].get(s,{}).get('all',0))); print(' | '.join('%s %.1f %.1f'%(s,a['o'].get(s,{}).get('all',0),b['o'].get(s,{}).get('all',0)) for s in S))
for n in sorted(set(a['act'])|set(b['act']),key=lambda n:-abs(a['act'].get(n,0)-b['act'].get(n,0))):
    x,y=a['act'].get(n,0),b['act'].get(n,0)
    if abs(x-y)>m: print('%7.1f %7.1f  %s'%(x,y,n[:90]))
