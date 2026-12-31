#!/usr/bin/env python3
"""mkfin.py <dist> <js> <add to the seeds> <out .q> [gap only: 1]: the random games (fin87.q) and the check for gaps in the list of steps (gap88.q) of 31.12. for another core, one list"""
import sys,re
D,J,A,O=sys.argv[1:5]; A=int(A); L=[]
for f in (['gap88.q'] if len(sys.argv)>5 else ['fin87.q','gap88.q']):
    for l in open('/tmp/m17/'+f):
        l=l.rstrip('\n'); l=re.sub(r'dist_\d+[a-z]?/',D+'/',l); l=re.sub(r'/js\d+[a-z]*/','/'+J+'/',l)
        l=re.sub(r' (\d+) 2>&1',lambda m:f' {int(m[1])+A} 2>&1',l,count=1)
        l=re.sub(r'echo (HOPS|GAP88) (\S+) (\S+) (\d+)',lambda m:f'echo {m[1]} {m[2]} {m[3]} {int(m[4])+A}',l); L.append(l)
open('/tmp/m17/'+O,'x').write('\n'.join(L)+'\n'); print(len(L),'lines')
