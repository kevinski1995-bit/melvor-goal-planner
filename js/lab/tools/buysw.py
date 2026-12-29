# buysw.py <worker plan A> <B> ..: what they buy and when, side by side (hours), only what differs by more than 5 h or is missing in one
import json,sys,re
L=[]
for f in sys.argv[1:]:
    d=json.load(open(f)); o={}
    for b in d['blocks']:
        k=b.get('k')
        if k in('do','ord'): continue
        n=re.sub(r'melvor[A-Za-z]*:','',str(b.get('own') or b.get('item') or b.get('key') or b.get('g') or b.get('n') or '')); key=k+':'+n; o.setdefault(key,[]).append(b['t']/3600)
    L.append(o)
keys=sorted({k for o in L for k in o},key=lambda k:min(o[k][0] for o in L if k in o))
for k in keys:
    v=[o.get(k) for o in L]; a=[x[0] for x in v if x]
    if len(a)==len(L) and max(a)-min(a)<5: continue
    print('%-46s'%k[:46],'  '.join('%8s'%('-' if not x else '%.1f'%x[0]+('x%d'%len(x) if len(x)>1 else '')) for x in v))
