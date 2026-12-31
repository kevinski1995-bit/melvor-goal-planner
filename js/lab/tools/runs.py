#!/usr/bin/env python3
"""runs.py <output of playx106 with LIST=1> [min hours]: neighbouring steps with the same goal, joined"""
import re,sys
L=[l.rstrip('\n') for l in open(sys.argv[1]) if re.match(((sys.argv[2] if len(sys.argv)>2 else '')+r'\s*\d+ +\d'),l)]; R=[]
for l in L:
    z=l.split('|'); a,lab,s=z[0],z[-2].strip(),z[-1].strip(); v=l[0] in 'vwab'; k=int(l[v:3+v]) if l[v:3+v].strip().isdigit() else int(l[v:].split()[0]); q=l[v:].split(); d=float(q[2]); n=' '.join(a[v:].split()[3:])
    if R and R[-1][0]==lab: R[-1][2]=k; R[-1][3]+=d; R[-1][4]=max(R[-1][4],(d,n))
    else: R.append([lab,k,k,d,(d,n)])
for r in R: print(r[0].rjust(3), f'{r[1]}-{r[2]}'.rjust(9), f'{r[3]:7.2f} h', r[4][1][:80])
