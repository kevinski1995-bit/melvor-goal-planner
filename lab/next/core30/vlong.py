#!/usr/bin/env python3
"""vlong.py <view file of x_view.js> [minutes]: only the steps that take at least that long"""
import re,sys
L=[l.rstrip('\n') for l in open(sys.argv[1])]; M=int(sys.argv[2]) if len(sys.argv)>2 else 400; R=[]
for l in L:
    m=re.match(r'\s*(\d+)\s+([\d.]+)\s+(\d+)\'\s+(.*)',l)
    if m and int(m[3])>=M: R.append((int(m[1]),float(m[2]),int(m[3])/60,re.sub(r'\s{2,}',' | ',m[4])))
print(len(R),'steps',round(sum(r[2] for r in R),1),'h')
for r in R: print('%4d %7.1f %6.1f h %s'%(r[0],r[1],r[2],r[3][:170]))
