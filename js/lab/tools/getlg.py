#!/usr/bin/env python3
"""getlg.py <tag> <dir of the status files> <out dir>: the plans of the PLAN lines (name, gzip+base64), one file each; a table best first per name"""
import sys,glob,re,base64,gzip,json,os,collections
tag,d,o=sys.argv[1:4]; os.makedirs(o,exist_ok=True); R=collections.defaultdict(list); bad=[]
for f in glob.glob(d+'/*.txt'):
    for l in open(f,errors='replace'):
        m=re.match(r'PLAN '+tag+r' (\S+) (\S+)',l)
        if not m: continue
        try: j=json.loads(gzip.decompress(base64.b64decode(m[2])))
        except Exception as e: bad.append(m[1]); continue
        json.dump(j,open(o+'/'+m[1]+'.json','w')); n,s=m[1].rsplit('_',1); R[n].append((j['seconds']/3600,int(s)))
for n in sorted(R): print('%-8s'%n,' '.join('%.2f(%d)'%z for z in sorted(R[n])))
if bad: print('bad',bad)
