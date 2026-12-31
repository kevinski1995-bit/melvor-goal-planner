#!/usr/bin/env python3
"""gcsum.py <log of node --trace-gc> [n]: what is left after each full collection (MB): n lines over the run, and the largest"""
import sys,re
L=[]
for l in open(sys.argv[1],errors='replace'):
    m=re.search(r'\]\s+(\d+) ms: (?:Incremental )?Mark-Compact.*?([\d.]+) \(([\d.]+)\) -> ([\d.]+) \(([\d.]+)\) MB',l)
    if m: L.append((int(m[1])/1000,float(m[2]),float(m[3]),float(m[4]),float(m[5])))
n=int(sys.argv[2]) if len(sys.argv)>2 else 12
print(sys.argv[1].split('/')[-1],'full collections',len(L),'largest before',max((x[1] for x in L),default=0),'largest left',max((x[3] for x in L),default=0))
for x in L[::max(1,len(L)//n)]: print('  %6.1f s  %7.0f -> %7.0f MB'%(x[0],x[1],x[3]))
