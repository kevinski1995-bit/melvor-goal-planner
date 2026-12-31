#!/usr/bin/env python3
"""fstg.py <files> <label prefix>: first plan (s, h) and end by case, from the STAGES lines right before the line of the case"""
import re,glob,sys
R={}
for f in glob.glob(sys.argv[1]):
    last=None
    for l in open(f,errors='replace'):
        m=re.match(r'(\S+) s(\d+) \| STAGES ([\d.]+) s first ([\d.]+).*?([\d.]+) s done ([\d.]+)',l)
        if m: last=(float(m[3]),float(m[4]),float(m[6])); continue
        m=re.match(r'(\S+) s(\d+) \| g(\d+) ',l)
        if m and last and m[1].startswith(sys.argv[2]): R.setdefault((m[1],int(m[3])),[]).append(last); last=None
for k,v in sorted(R.items()): print(k[0],k[1],len(v),'first %.1f s (max %.1f) %.1f h, end %.1f h (%.1f to %.1f)'%(sum(z[0] for z in v)/len(v),max(z[0] for z in v),sum(z[1] for z in v)/len(v),sum(z[2] for z in v)/len(v),min(z[2] for z in v),max(z[2] for z in v)))
