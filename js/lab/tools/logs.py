# logs.py <plan> <words,..>: the blocks of a plan of trace2k.js that have one of the words in their action, in order: start, hours, action, end, what it brings
import json,sys
d=json.load(open(sys.argv[1])); W=sys.argv[2].split(','); t=0
for i,b in enumerate(d['blocks']):
    dt=(b.get('dt') or 0)/3600; a=(b.get('act') or b.get('k') or '').replace('melvorD:','').replace('melvorF:','')
    if any(w in a for w in W) and dt>0.05: print('%4d %7.1f %6.2f %-34s %s %s'%(i,t,dt,a[:34],json.dumps(b.get('cond')).replace('melvorD:','').replace('melvorF:','')[:90],'luck '+str(b.get('luck'))[:60] if b.get('luck') else ''))
    t+=dt
