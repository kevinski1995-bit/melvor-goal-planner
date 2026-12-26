# fighth.py <plan.json..>: hours of each fight in plans of the worker (blocks with act and dt)
import json,sys,collections
rows=[]
for f in sys.argv[1:]:
    d=json.load(open(f)); m=collections.Counter()
    for b in d['blocks']:
        a=b.get('act') or b.get('dungeon') or ''
        if any(a.startswith(x) for x in ('combat:','dungeon:','tasks:')) or b.get('skill') in ('Attack','Strength','Defence'): m[a.replace('melvorD:','').replace('melvorF:','').replace('combat:','')[-34:]]+=b['dt']/3600
    rows.append((f.split('_')[-1],d['seconds']/3600,m))
for n,t,m in rows: print(n,'%.1f'%t,', '.join('%s %.0f'%(k,v) for k,v in m.most_common(7)))
