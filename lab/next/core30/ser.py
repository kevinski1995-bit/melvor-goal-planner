#!/usr/bin/env python3
"""ser.py <tag>: results of all106.sh: jumps and time before and after for each plan"""
import re,sys,glob,os
R=[]
for f in sorted(glob.glob(f'/tmp/hp17/{sys.argv[1]}_*.txt')):
    t=open(f).read(); n=os.path.basename(f)[len(sys.argv[1])+1:-4]; p=re.search(r'PLAN ([\d.]+) h (\d+) steps (\d+) goals jumps (\d+)',t)
    if not p: print(n,'NO PLAN',t[:80].replace('\n',' ')); continue
    for w,T,pc,new,a,b,m0,m1,pl,mv,fi,ms in re.findall(r'SERIAL (\w+) +([\d.]+) h (-?[\d.]+) %, new (-?\d+) jumps (\d+) -> (\d+) .*?mean goal ([\d.]+) -> ([\d.]+) h, (\d+) plays (\d+) moves .*?(\d+) firm (\d+) ms',t): R.append((n,w,float(p[1]),int(p[2]),int(p[3]),float(pc),int(a),int(b),float(m0),float(m1),int(pl),int(mv),int(fi),int(ms)))
for w in ('done','least','adapt'):
    r=[x for x in R if x[1]==w]
    if not r: continue
    if '-v' in sys.argv: 
        for x in r: print(x)
    k=len(r); print(w,k,'plans, jumps',sum(x[6] for x in r),'->',sum(x[7] for x in r),'| time %.4f %% (max %.4f, min %.4f)'%(sum(x[5] for x in r)/k,max(x[5] for x in r),min(x[5] for x in r)),'| mean goal %.2f -> %.2f h'%(sum(x[8] for x in r)/k,sum(x[9] for x in r)/k),'| ms mean',sum(x[13] for x in r)//k,'max',max(x[13] for x in r))
