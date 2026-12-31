#!/usr/bin/env python3
"""mxtake.py <folder of status files> <cmd number> <out folder>: the PLAN lines of pline.js back into plan files <out>/<name>; prints them by length (field seconds)"""
import sys,glob,gzip,base64,json,os,re
D,c,O=sys.argv[1:4]; os.makedirs(O,exist_ok=True); R=[]; bad=0
for f in glob.glob(f'{D}/check-*-{c}-*.txt'):
    for l in open(f,errors='replace'):
        m=re.search(r'PLAN (\S+) ([\d.]+|NaN) (\S+)\s*$',l)
        if m:
            try: d=json.loads(gzip.decompress(base64.b64decode(m[3])))
            except Exception as e: bad+=1; continue
            if 'plan' in d: d={**d['plan'],'state':d['state'],'goals':d['goals'],'name':m[1]}; d.pop('blocks',None)
            d['T']=d['seconds']=d.get('seconds') or d['T']; open(f'{O}/{m[1]}','w').write(json.dumps(d,separators=(',',':'))); R.append((d['seconds']/3600,m[1],len(d['genes'])))
R.sort(); print(len(R),'plans','broken lines',bad)
by={}
for h,n,g in R: by.setdefault(n.rsplit('_',1)[0],[]).append((h,n,g))
for b,l in sorted(by.items()): print(b,len(l),'mean',round(sum(x[0] for x in l)/len(l),2),'best',' '.join(f'{h:.2f}({n.rsplit("_",1)[1]},{g})' for h,n,g in l[:8]),'worst %.2f'%l[-1][0])
