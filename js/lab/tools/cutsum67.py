#!/usr/bin/env python3
"""cutsum67.py <folder> <prefix> [min %]: CUT67 lines: per stored mixture the cuts, the mean change after the loan repair and after whilst; the worst cuts"""
import sys,os,re
d,p=sys.argv[1:3]; lim=float(sys.argv[3]) if len(sys.argv)>3 else 1; R={}; W=[]; bad=[]
for f in sorted(os.listdir(d)):
    if not f.startswith(p): continue
    key=None
    for l in open(d+'/'+f,errors='replace'):
        if l.startswith('CUT67'): key=' '.join(l.split()[1:4]); continue
        if l.startswith('BAD') and key: bad.append((key,l[:160].strip()))
        m=re.match(r'\s*K (\d+).*?rest ([\d.]+).*?mended ([\d.]+).*?whilst ([\d.]+)',l)
        if m and key: R.setdefault(key.split()[0],[]).append((float(m[4])/float(m[2])-1,int(m[1]),float(m[2]),float(m[3]),float(m[4])))
n=sum(len(v) for v in R.values()); print(len(R),'plans',n,'cuts, mean',f"{100*sum(x[0] for v in R.values() for x in v)/max(1,n):.2f} %",'mended',f"{100*sum(x[3]/x[2]-1 for v in R.values() for x in v)/max(1,n):.2f} %")
for k,v in sorted(R.items(),key=lambda z:-sum(x[0] for x in z[1])/len(z[1]))[:12]: print(f"{k:14} n {len(v)} mean {100*sum(x[0] for x in v)/len(v):+.2f} % worst {100*max(v)[0]:+.1f} % at K {max(v)[1]}: {max(v)[2]:.1f} -> {max(v)[4]:.1f}")
for k,v in R.items():
    for x in v:
        if x[0]>lim/100 and x[4]-x[2]>0.5: W.append((x[4]-x[2],k,x))
print('longer over',lim,'% and half an hour:',len(W)); 
for h,k,x in sorted(W,reverse=True)[:14]: print(f"  {k} K {x[1]}: {x[2]:.1f} -> {x[3]:.1f} -> {x[4]:.1f}")
for b in bad[:8]: print('BAD',b)
