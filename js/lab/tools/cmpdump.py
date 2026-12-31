#!/usr/bin/env python3
"""cmpdump.py <log with DUMP lines> <n> <plan saved by firstly.js SAVE=>: hours for each action in the rest of the old plan (dts of the dump) and in the new one"""
import sys,json,zlib,base64,gzip,collections
L=[l for l in open(sys.argv[1],errors='replace') if l.startswith('DUMP H')]; d=json.loads(gzip.decompress(base64.b64decode(L[int(sys.argv[2])][5:]))); n=json.load(open(sys.argv[3]))['plan']
A=collections.Counter(); B=collections.Counter(); g=d['genes']; t=d['dts']; print('old genes',len(g),'times',len(t),'sum',round(sum(t)/3600,2),'was',round(d['was']/3600,2) if d.get('was') else None,'seconds',round(d['seconds']/3600,2))
nm=lambda x: x[1].split(':')[-1] if x[0]=='do' and ':' in x[1] else x[1] if x[0]=='do' else x[0]
for x,y in zip(g,t): A[nm(x)]+=y/3600
for b in n['blocks']: a=b.get('act') or b.get('k') or '?'; B[a.split(':')[-1]]+=b['dt']/3600
print('new',round(n['seconds']/3600,2),round(sum(B.values()),2))
for k in sorted(set(A)|set(B),key=lambda k:-abs(A[k]-B[k]))[:16]: print(f'{A[k]:8.2f} {B[k]:8.2f} {B[k]-A[k]:+8.2f} {k}')
