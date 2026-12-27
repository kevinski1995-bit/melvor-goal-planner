#!/usr/bin/env python3
"""cmp2.py <dir A> <tag A> <dir B> <tag B> [...more tag pairs]: the same short tests with two builds, case by case"""
import sys,glob,re
def read(d,tag):
    R={}
    for f in glob.glob(d+'/*.txt'):
        for l in open(f,errors='replace'):
            m=re.match(r'(\w+) \| (g\d+) (.*?)\| first.*? ([\d.]+) h, \d+ plans?, ([\d.]+) h (\d+) steps',l)
            if m and m[1]==tag: R[(m[2],re.sub(r'\s+',' ',m[3]).strip())]=(float(m[4]),float(m[5]),int(m[6]))
    return R
a=sys.argv[1:]; A=read(a[0],a[1]); B=read(a[2],a[3]); s=[]; 
for k in sorted(set(A)&set(B),key=lambda k:int(k[0][1:])):
    x=B[k][1]/A[k][1]-1; s.append(x); 
    if abs(x)>0.02: print('  %-4s %-62s %8.1f -> %8.1f  %+.1f %%'%(k[0],k[1][:62],A[k][1],B[k][1],100*x))
print(a[1],'->',a[3],len(s),'pairs of',len(A),len(B),'mean %+.2f %%'%(100*sum(s)/max(1,len(s))),'first plan %+.2f %%'%(100*sum(B[k][0]/A[k][0]-1 for k in set(A)&set(B))/max(1,len(s))))
