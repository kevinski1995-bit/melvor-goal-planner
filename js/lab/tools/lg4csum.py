#!/usr/bin/env python3
"""lg4asum.py <folder>: goals with several things: core before and after, per case the mean of all seeds after a minute, first plan"""
import re,glob,sys,json
R={}; bad=[]
for f in glob.glob(sys.argv[1]+'/*'):
    for l in open(f,errors='replace'):
        m=re.search(r'\b(old|new)([a-z]) s(\d+) \| (.*?) \| first slots \S+ ([\d.]+) s ([\d.]+) h, (\d+) plans, ([\d.]+) h (\d+) steps',l)
        if m: R.setdefault((m[2],m[4][:70]),{}).setdefault(m[1],{})[m[3]]=(float(m[5]),float(m[6]),float(m[8]))
        elif 'BAD' in l and not l.lstrip().startswith('PLAN'): bad.append(l[:200])
t=[0,0]; n=0; D=[]
for k,v in sorted(R.items()):
    s=sorted(set(v.get('old',{}))&set(v.get('new',{}))); 
    if not s: continue
    o=[sum(v['old'][x][i] for x in s)/len(s) for i in range(3)]; w=[sum(v['new'][x][i] for x in s)/len(s) for i in range(3)]; D.append((100*(w[2]/o[2]-1),100*(w[1]/o[1]-1),w[0]-o[0]))
    print(f"{k[0]} {k[1][:66]:66s} {len(s)} first {o[0]:5.1f}>{w[0]:5.1f} s {o[1]:6.1f}>{w[1]:6.1f} h | minute {o[2]:6.1f}>{w[2]:6.1f} h {D[-1][0]:+5.1f} %")
if D: print(len(D),'goals, mean after a minute %.1f %%, first plan %.1f %%, first plan later by %.1f s'%tuple(sum(d[i] for d in D)/len(D) for i in range(3)))
print(len(bad),'BAD'); [print(' ',b.strip()) for b in bad[:6]]
