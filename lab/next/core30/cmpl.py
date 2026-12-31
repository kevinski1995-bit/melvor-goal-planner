#!/usr/bin/env python3
"""cmpl.py <dir> <cases> <labels>: mean end per case and label, only seeds that all labels have; sum over the cases"""
import subprocess,sys,re
o=subprocess.run(['python3','/tmp/m17/lgv.py',sys.argv[1],sys.argv[2]],capture_output=True,text=True).stdout.split('\n'); L=sys.argv[3].split(','); case=None; cols=[]; D={}
for l in o:
    m=re.match(r'([a-z]\d+)\s+(.*)',l)
    if m and 'mean' not in l: case=m[1]; cols=m[2].split(); continue
    m=re.match(r'\s+(\d+)\s+(.*)',l)
    if m and case:
        v=m[2].split()
        for c,x in zip(cols,v):
            if c in L and '>' in x: D.setdefault((case,int(m[1])),{})[c]=float(x.split('>')[1])
tot={x:[] for x in L}
for c in sys.argv[2].split(','):
    R=[d for (k,s),d in D.items() if k==c and all(x in d for x in L)]
    if R: M={x:sum(d[x] for d in R)/len(R) for x in L}; [tot[x].append(M[x]) for x in L]; print(c,len(R),' '.join('%s %.1f'%(x,M[x]) for x in L))
if tot[L[0]]: b=sum(tot[L[0]]); print('all',' '.join('%s %.1f (%+.1f %%)'%(x,sum(tot[x])/len(tot[x]),100*(sum(tot[x])/b-1)) for x in L))
