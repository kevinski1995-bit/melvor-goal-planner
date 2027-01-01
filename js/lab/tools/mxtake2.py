#!/usr/bin/env python3
"""mxtake2.py <folder of status files> <cmd> <out folder>: the plans of the long runs of mkmxl.py, named after the stored mixture (ev/mixall.json, in the order of cuts/) and the seed: several lists share the short name that the run prints"""
import sys,glob,gzip,base64,json,os,re
D,c,O=sys.argv[1:4]; os.makedirs(O,exist_ok=True); N=sorted(f[:-5] for f in os.listdir('/tmp/m17/cuts') if f.endswith('.json')); n=bad=none=0
for f in sorted(glob.glob(f'{D}/check-*-{c}-*.txt')):
    k=None
    for l in open(f,errors='replace'):
        m=re.match(r'CMP58 mixall (\d+) (\d+)',l)
        if m: k=(N[int(m[1])],m[2]); continue
        m=re.search(r'PLAN (\S+) ([\d.]+|NaN) (\S+)\s*$',l)
        if m:
            try: d=json.loads(gzip.decompress(base64.b64decode(m[3])))
            except Exception: bad+=1; continue
            if not k or k[0].split('_')[0]!=m[1].split('_')[0]: none+=1; print('no name for',m[1],k); continue
            p=d.get('plan',d); q={'state':d.get('state'),'goals':d['goals'],'plan':{'genes':p['genes'],'seconds':p.get('seconds') or p['T'],'loot':p.get('loot'),'begun':p.get('begun')}}
            if q['state'] is None: q['state']=json.load(open(f'/tmp/m17/cuts/{k[0]}.json'))['state']
            json.dump(q,open(f'{O}/{k[0]}_{k[1]}.json','w'),separators=(',',':')); n+=1
print(n,'plans, broken',bad,'without a name',none)
