#!/usr/bin/env python3
"""best.py <tag folder> <cmd> <out folder>: takes the plans of a list of long runs and prints the best of every case"""
import json,os,re,collections,subprocess,sys
D,c,o=sys.argv[1:4]; subprocess.run(['python3','/tmp/m17/mxtake.py',D,c,o],capture_output=True)
b=collections.defaultdict(list)
for f in os.listdir(o):
    try: d=json.load(open(o+'/'+f))
    except Exception as e: print(f,e); continue
    m=re.match(r'([a-z]\d+)_(\d+)',f); p=d.get('plan',d); b[m[1]].append((p['seconds']/3600,m[2]))
print('plans',sum(len(v) for v in b.values()))
for k in sorted(b,key=lambda x:(x[0],int(x[1:]))): print(k,' '.join('%.2f(_%s)'%z for z in sorted(b[k])[:4]))
