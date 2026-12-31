#!/usr/bin/env python3
"""gctrend.py <log of --trace-gc> [seconds per line, 60]: what is left of each heap after the full collections (MB, least and mean of the span), and the largest size before one: does it grow with the hours?"""
import re,sys
S=float(sys.argv[2]) if len(sys.argv)>2 else 60; R={}
for l in open(sys.argv[1],errors='replace'):
    m=re.search(r'\[(\d+):(0x[0-9a-f]+)[^\]]*\]\s+(\d+) ms: (?:Incremental )?Mark-Compact[^\d]*([\d.]+) \(([\d.]+)\) -> ([\d.]+) \(([\d.]+)\) MB',l)
    if m: R.setdefault((m[1],m[2]),{}).setdefault(int(float(m[3])/1000//S),[]).append((float(m[4]),float(m[5]),float(m[6]),float(m[7])))
for k,z in R.items():
    if sum(len(v) for v in z.values())<10: continue
    print('heap',k[1][-5:]); print('  left, least ',' '.join('%5.0f'%min(x[2] for x in z[t]) for t in sorted(z))); print('  left, mean  ',' '.join('%5.0f'%(sum(x[2] for x in z[t])/len(z[t])) for t in sorted(z))); print('  before, most',' '.join('%5.0f'%max(x[0] for x in z[t]) for t in sorted(z))); print('  taken, most ',' '.join('%5.0f'%max(x[1] for x in z[t]) for t in sorted(z)))
