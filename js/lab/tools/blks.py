# blks.py <plan result> [min hours]: the long blocks of a worker plan in order
import json,sys,re
d=json.load(open(sys.argv[1])); m=float(sys.argv[2]) if len(sys.argv)>2 else 0.5
print(round(d['seconds']/3600,2),'h',len(d['blocks']),'blocks')
for k,b in enumerate(d['blocks']):
    if b.get('dt',0)/3600<m: continue
    n=re.sub(r'melvor[A-Za-z]*:','',str(b.get('act') or b.get('dungeon') or b.get('own') or b.get('item') or b.get('k'))); print('%3d %7.2f h + %6.2f  %-28s %s'%(k,b['t']/3600,b['dt']/3600,n[:28],re.sub(r'melvor[A-Za-z]*:','',json.dumps(b.get('cond') or b.get('qty') or ''))[:90]))
