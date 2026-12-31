#!/usr/bin/env python3
"""stsum.py <folder> <prefix>: what each piece of work after the first plan took and brought (log lines of stlog.py), over all cases"""
import sys,glob,re,math,collections
A=collections.defaultdict(lambda:[0,0.0,0.0,0,[]]); case=''
for f in sorted(glob.glob(f'{sys.argv[1]}/{sys.argv[2]}*.txt')):
    for l in open(f,errors='replace'):
        m=re.match(r'CMP51 (\S+) (\d+)',l)
        if m: case=m[1]+' '+m[2]; continue
        m=re.match(r'ST ([\d.]+) (\S+) ([\d.]+) (\S+) -> (\S+)',l)
        if m:
            k='ST '+m[2]; t=float(m[3]); a=A[k]; a[0]+=1; a[1]+=t
            if m[4]!='-' and m[5]!='-':
                g=math.log(float(m[4])/float(m[5])); a[2]+=g; a[3]+=g>1e-3
                if g>0.01: a[4].append('%s %.1f%%'%(case,100*g))
            continue
        m=re.match(r'GR (\d+) (\S+) ([\d.]+) -> ([\d.]+) ([\d.]+) s',l)
        if m: k='GR '+m[2]; a=A[k]; g=math.log(float(m[3])/float(m[4])); a[0]+=1; a[1]+=float(m[5]); a[2]+=g; a[3]+=g>1e-3; (g>0.01 and a[4].append('%s %.1f%%'%(case,100*g)))
for k,a in sorted(A.items(),key=lambda z:(z[0][:2]!='ST',-z[1][2]/max(1,z[1][1]))): print('%-14s n %3d  %6.1f s each %5.1f  gain %6.2f %% each, %5.2f %% per 10 s, helped %d  | %s'%(k,a[0],a[1],a[1]/a[0],100*a[2]/a[0],1000*a[2]/max(1,a[1]),a[3],', '.join(a[4][:6])))
