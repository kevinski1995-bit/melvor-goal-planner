#!/usr/bin/env python3
"""hoplong.py <folder> <prefix> [build]: every new calculation after a step that is over 1.5 % + 15 min longer (without '!'), with the change of the bank slots (that is the rule of 10 free slots, no fault)"""
import sys,os,re
d,p=sys.argv[1:3]; only=sys.argv[3] if len(sys.argv)>3 else None; n=0
for f in sorted(os.listdir(d)):
    if not f.startswith(p): continue
    key=''
    for l in open(d+'/'+f,errors='replace'):
        m=re.match(r'HOP\d+ (.*)',l)
        if m: key=m[1].strip(); continue
        if not re.match(r'g\d+ ',l) or not key or (only and not key.endswith(' '+only)): continue
        for h in re.finditer(r'\| ((?:in )?\d+[*!]*)( slots \S+)?: ([\d.]+) -> ([\d.]+)',l):
            if '!' in h[1]: continue
            a,z=float(h[3]),float(h[4]); n+=1
            if z>1.015*a+0.25: print(key,'|',h[1]+(h[2] or ''),':',a,'->',z,'| goals',l.split('|')[1].strip()[:70])
print(n,'hops')
